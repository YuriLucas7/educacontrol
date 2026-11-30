import { apiRequest, authMode } from './apiClient.js'

export { authMode }

export async function signIn({ email, password }) {
  const payload = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  if (!payload?.user?.email)
    throw new Error('Resposta de autenticação sem usuário válido.')
  return { user: payload.user, demo: false }
}

export async function restoreSession() {
  const payload = await apiRequest('/api/auth/session', {}, true)
  if (!payload?.user?.email) return null
  return { user: payload.user, demo: false }
}

export async function signOut() {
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

export async function updatePassword(passwords) {
  return apiRequest('/api/auth/password', {
    method: 'PUT',
    body: JSON.stringify({
      senhaAtual: passwords.currentPassword,
      novaSenha: passwords.newPassword,
    }),
  })
}
