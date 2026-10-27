// Mantém o contrato de autenticação isolado da interface.
const configuredMode = import.meta.env.VITE_AUTH_MODE
export const authMode = import.meta.env.DEV && configuredMode !== 'api' ? 'demo' : 'api'

const apiBaseUrl = (import.meta.env.VITE_AUTH_API_URL || '').replace(/\/$/, '')

const demoUsers = [
  {
    email: 'diretora@email.com.br',
    password: '12345678',
    name: 'Diretora',
    role: 'Diretora',
    permissions: ['grades:approve', 'grades:reopen'],
  },
  {
    email: 'professora@email.com.br',
    password: '12345678',
    name: 'Professora',
    role: 'Professora',
    classes: ['7º C', '8º A', '8º B', '9º A'],
  },
]

async function request(path, options = {}, allowUnauthorized = false) {
  let response

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      cache: 'no-store',
    })
  } catch {
    throw new Error('Não foi possível conectar ao serviço de autenticação.')
  }

  if (allowUnauthorized && response.status === 401) return null

  const body = await response.text()
  let payload = null
  try {
    payload = body ? JSON.parse(body) : null
  } catch {
    throw new Error('O serviço de autenticação retornou uma resposta inválida.')
  }

  if (!response.ok) {
    throw new Error(payload?.message || 'Não foi possível autenticar. Verifique seus dados e tente novamente.')
  }
  return payload
}

export async function signIn({ email, password }) {
  if (authMode === 'demo') {
    const normalizedEmail = email.trim().toLowerCase()
    const demoUser = demoUsers.find((user) => user.email === normalizedEmail)
    if (demoUser && demoUser.password !== password) {
      throw new Error('E-mail ou senha incorretos.')
    }
    if (demoUser) {
      const user = {
        email: demoUser.email,
        name: demoUser.name,
        role: demoUser.role,
        ...(demoUser.permissions ? { permissions: demoUser.permissions } : {}),
        ...(demoUser.classes ? { classes: demoUser.classes } : {}),
      }
      return { user, demo: true }
    }

    const name = normalizedEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    return { user: { email: normalizedEmail, name }, demo: true }
  }

  const payload = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  if (!payload?.user?.email) throw new Error('Resposta de autenticação sem usuário válido.')
  return { user: payload.user, demo: false }
}

export async function restoreSession() {
  if (authMode === 'demo') return null
  const payload = await request('/api/auth/session', {}, true)
  if (!payload?.user?.email) return null
  return { user: payload.user, demo: false }
}

export async function signOut() {
  if (authMode === 'demo') return
  await request('/api/auth/logout', { method: 'POST' })
}
