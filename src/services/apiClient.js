export const authMode = 'api'

const apiBaseUrl = (import.meta.env.VITE_AUTH_API_URL || '').replace(/\/$/, '')

export const unauthorizedEvent = 'educontrol:unauthorized'

function readValidationMessage(errors) {
  if (Array.isArray(errors))
    return errors
      .map((item) => item?.error || item?.message || String(item))
      .join(' ')
  if (errors && typeof errors === 'object')
    return Object.values(errors).flat().filter(Boolean).join(' ')
  return ''
}

export async function apiRequest(
  path,
  options = {},
  allowUnauthorized = false,
) {
  let response
  const method = (options.method || 'GET').toUpperCase()
  const csrfHeaders = ['GET', 'HEAD', 'OPTIONS'].includes(method)
    ? {}
    : { 'X-EduControl-CSRF': '1' }

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...csrfHeaders,
        ...options.headers,
      },
      cache: 'no-store',
    })
  } catch {
    throw new Error('Não foi possível conectar ao servidor do EduControl.')
  }

  if (allowUnauthorized && response.status === 401) return null
  const body = await response.text()
  let payload = null

  try {
    payload = body ? JSON.parse(body) : null
  } catch {
    throw new Error('O servidor retornou uma resposta inválida.')
  }

  if (!response.ok) {
    if (response.status === 401 && path !== '/api/auth/login')
      window.dispatchEvent(new Event(unauthorizedEvent))
    const validation = readValidationMessage(payload?.errors)
    throw new Error(
      validation || payload?.message || 'Não foi possível concluir a operação.',
    )
  }

  return payload
}
