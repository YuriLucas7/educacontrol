import { useEffect, useMemo, useState } from 'react'
import {
  authMode,
  restoreSession,
  signIn,
  signOut,
  updatePassword,
  updateProfile,
} from '../services/authService.js'
import { normalizeRole } from '../utils/user.js'
import { unauthorizedEvent } from '../services/apiClient.js'

export default function useAuthSession() {
  const [auth, setAuth] = useState(null)
  const [authLoading, setAuthLoading] = useState(authMode !== 'demo')
  const [authError, setAuthError] = useState('')
  const [profileFeedback, setProfileFeedback] = useState(null)

  useEffect(() => {
    if (authMode === 'demo') return
    let active = true
    restoreSession()
      .then((session) => {
        if (active) setAuth(session)
      })
      .catch((error) => {
        if (active) setAuthError(error.message)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (authMode === 'demo') return undefined
    const handleUnauthorized = () => {
      setAuth(null)
      setAuthError('Não foi possível validar seu acesso. Entre novamente.')
    }
    window.addEventListener(unauthorizedEvent, handleUnauthorized)
    return () =>
      window.removeEventListener(unauthorizedEvent, handleUnauthorized)
  }, [])

  const identity = useMemo(() => {
    const role = normalizeRole(
      auth?.user?.role?.name ??
        auth?.user?.role ??
        auth?.user?.roles?.join(' ') ??
        auth?.user?.cargo ??
        auth?.user?.position ??
        auth?.user?.userRole ??
        auth?.user?.profile?.role?.name ??
        auth?.user?.profile?.role,
    )
    const isProfessor =
      role.includes('professor') ||
      role.includes('docente') ||
      role.includes('teacher')
    const isDirector =
      role.includes('diretoria') ||
      role.includes('diretor') ||
      role.includes('director')
    const accountName =
      auth?.user?.name || auth?.user?.email?.split('@')[0] || 'Usuário'
    const accountInitials = accountName
      .split(/[\s._-]+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
    return {
      isProfessor,
      isDirector,
      accountName,
      accountInitials,
      canApproveGrades:
        !isProfessor &&
        (auth?.demo ||
          auth?.user?.permissions?.includes('grades:approve') === true),
      canReopenGrades:
        !isProfessor &&
        (auth?.demo ||
          auth?.user?.permissions?.includes('grades:reopen') === true),
    }
  }, [auth])

  async function handleSignIn(credentials) {
    setAuthError('')
    const session = await signIn(credentials)
    setAuth(session)
  }

  async function handleSignOut() {
    setAuthError('')
    try {
      await signOut()
      setAuth(null)
      return true
    } catch (error) {
      setAuthError(error.message || 'Não foi possível encerrar a sessão.')
      return false
    }
  }

  async function saveProfile(event) {
    event.preventDefault()
    setProfileFeedback(null)
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const sex = String(form.get('sex') ?? '')
    const birthDate = String(form.get('birthDate') ?? '')
    const profile = { name, sex, birthDate }
    try {
      await updateProfile(profile)
      setAuth((current) =>
        current
          ? { ...current, user: { ...current.user, ...profile } }
          : current,
      )
      setProfileFeedback({
        type: 'success',
        message: 'Perfil atualizado com sucesso.',
      })
    } catch (error) {
      console.error('Não foi possível salvar o perfil.', error)
      setProfileFeedback({
        type: 'error',
        message: error.message || 'Não foi possível salvar o perfil.',
      })
    }
  }

  async function savePassword(event) {
    event.preventDefault()
    setProfileFeedback(null)
    const form = new FormData(event.currentTarget)
    try {
      await updatePassword({
        currentPassword: String(form.get('currentPassword') ?? ''),
        newPassword: String(form.get('newPassword') ?? ''),
      })
      event.currentTarget.reset()
      setProfileFeedback({
        type: 'success',
        message: 'Senha alterada com sucesso.',
      })
    } catch (error) {
      setProfileFeedback({
        type: 'error',
        message: error.message || 'Não foi possível alterar a senha.',
      })
    }
  }

  return {
    auth,
    authLoading,
    authError,
    authMode,
    profileFeedback,
    setProfileFeedback,
    handleSignIn,
    handleSignOut,
    saveProfile,
    savePassword,
    ...identity,
  }
}
