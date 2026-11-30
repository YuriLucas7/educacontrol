import { useEffect, useMemo, useState } from 'react'
import { profileSexOptions } from '../config/appData.js'
import {
  authMode,
  restoreSession,
  signIn,
  signOut,
  updateProfile,
} from '../services/authService.js'
import { profileStorageKey, restoreLocalProfile } from '../utils/storage.js'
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
      setAuthError('Sua sessão expirou. Entre novamente.')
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
    setAuth(authMode === 'api' ? session : restoreLocalProfile(session))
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
    const today = new Date()
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
    const todayValue = today.toISOString().slice(0, 10)

    if (name.length < 3 || name.length > 100) {
      setProfileFeedback({
        type: 'error',
        message: 'Informe um nome com pelo menos 3 e no máximo 100 caracteres.',
      })
      return
    }
    if (sex && !profileSexOptions.some((option) => option.value === sex)) {
      setProfileFeedback({
        type: 'error',
        message: 'Selecione uma opção válida para sexo.',
      })
      return
    }
    const parsedBirthDate = birthDate
      ? new Date(`${birthDate}T00:00:00Z`)
      : null
    const validBirthDate =
      !birthDate ||
      (/^\d{4}-\d{2}-\d{2}$/.test(birthDate) &&
        Number.isFinite(parsedBirthDate?.getTime()) &&
        parsedBirthDate.toISOString().slice(0, 10) === birthDate)
    if (!validBirthDate || birthDate > todayValue) {
      setProfileFeedback({
        type: 'error',
        message: 'Informe uma data de nascimento válida, que não seja futura.',
      })
      return
    }

    const profile = { name, sex, birthDate }
    try {
      if (authMode === 'api') await updateProfile(profile)
      else
        window.localStorage.setItem(
          profileStorageKey(auth.user.email),
          JSON.stringify(profile),
        )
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
    ...identity,
  }
}
