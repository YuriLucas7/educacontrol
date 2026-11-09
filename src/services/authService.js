import { loadMockCollection } from './mockService.js'
import { apiRequest, authMode } from './apiClient.js'

export { authMode }

export async function signIn({ email, password }) {
  if (authMode === 'demo') {
    const normalizedEmail = email.trim().toLowerCase()
    const demoUsers = await loadMockCollection('usuarios', 'usuarios')
    const demoUser = demoUsers.find((user) => user.email === normalizedEmail)
    if (demoUser && demoUser.senha !== password) {
      throw new Error('E-mail ou senha incorretos.')
    }
    if (demoUser) {
      const user = {
        email: demoUser.email,
        name: demoUser.nome,
        role: demoUser.cargo,
        ...(demoUser.permissoes ? { permissions: demoUser.permissoes } : {}),
        ...(demoUser.turmas ? { classes: demoUser.turmas } : {}),
      }
      return { user, demo: true }
    }

    const name = normalizedEmail
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
    return { user: { email: normalizedEmail, name }, demo: true }
  }

  const payload = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  if (!payload?.user?.email)
    throw new Error('Resposta de autenticação sem usuário válido.')
  return { user: payload.user, demo: false }
}

export async function restoreSession() {
  if (authMode === 'demo') return null
  const payload = await apiRequest('/api/auth/session', {}, true)
  if (!payload?.user?.email) return null
  return { user: payload.user, demo: false }
}

export async function signOut() {
  if (authMode === 'demo') return
  await apiRequest('/api/auth/logout', { method: 'POST' })
}

export async function updateProfile(profile) {
  return apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify({
      nome: profile.name,
      sexo: profile.sex || null,
      dataNascimento: profile.birthDate || null,
    }),
  })
}
