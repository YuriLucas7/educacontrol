import { showToast } from './toast.js'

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

function successMessage(path, method) {
  if (path === '/api/auth/login') return 'Acesso confirmado com sucesso.'
  if (path === '/api/auth/logout') return 'Sessão encerrada com segurança.'
  if (path.endsWith('/approve')) return 'Registro aprovado com sucesso.'
  if (path.endsWith('/return')) return 'Registro devolvido para correção.'
  if (path.endsWith('/reopen')) return 'Registro reaberto para edição.'
  if (path.endsWith('/submit')) return 'Registro enviado para revisão.'
  if (path.endsWith('/answer')) return 'Resposta enviada com sucesso.'
  if (path.endsWith('/close')) return 'Chamado encerrado com sucesso.'
  if (method === 'DELETE') return 'Registro excluído com sucesso.'
  if (method === 'POST') return 'Registro criado com sucesso.'
  return 'Alterações salvas com sucesso.'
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
    const message = 'Não foi possível conectar ao servidor do EduControl.'
    showToast(message, 'error')
    throw new Error(message)
  }

  if (allowUnauthorized && response.status === 401) return null
  const body = await response.text()
  let payload = null

  try {
    payload = body ? JSON.parse(body) : null
  } catch {
    const message = 'O servidor retornou uma resposta inválida.'
    showToast(message, 'error')
    throw new Error(message)
  }

  if (!response.ok) {
    if (response.status === 401 && path !== '/api/auth/login')
      window.dispatchEvent(new Event(unauthorizedEvent))
    const validation = readValidationMessage(payload?.errors)
    const message =
      validation || payload?.message || 'Não foi possível concluir a operação.'
    showToast(message, 'error')
    throw new Error(message)
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method))
    showToast(successMessage(path, method))

  return payload
}
