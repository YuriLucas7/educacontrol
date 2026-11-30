const configuredMode = import.meta.env.VITE_AUTH_MODE

export const authMode =
  import.meta.env.DEV && configuredMode !== 'api' ? 'demo' : 'api'

const apiBaseUrl = (import.meta.env.VITE_AUTH_API_URL || '').replace(/\/$/, '')

export const unauthorizedEvent = 'educontrol:unauthorized'

export async function apiRequest(
  path,
  options = {},
  allowUnauthorized = false,
) {
  let response

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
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
    if (response.status === 401)
      window.dispatchEvent(new Event(unauthorizedEvent))
    const validation = payload?.errors?.map((item) => item.error).join(' ')
    throw new Error(
      validation || payload?.message || 'Não foi possível concluir a operação.',
    )
  }

  return payload
}
