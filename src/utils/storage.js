import {
  defaultAcademicPeriod,
  profileSexOptions,
  storageKeys,
} from '../config/appData.js'

export function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  )
}

export function profileStorageKey(email) {
  return `educontrol.profile.${encodeURIComponent(email.trim().toLowerCase())}`
}

export function restoreLocalProfile(session) {
  const email = session?.user?.email
  if (!email) return session

  try {
    const stored = window.localStorage.getItem(profileStorageKey(email))
    if (!stored) return session
    const profile = JSON.parse(stored)
    if (!profile || typeof profile !== 'object' || Array.isArray(profile))
      return session
    const name = typeof profile.name === 'string' ? profile.name.trim() : ''
    const sex = profileSexOptions.some((option) => option.value === profile.sex)
      ? profile.sex
      : ''
    const birthDate =
      typeof profile.birthDate === 'string' ? profile.birthDate : ''
    const parsedBirthDate = birthDate
      ? new Date(`${birthDate}T00:00:00Z`)
      : null
    const validBirthDate =
      birthDate &&
      /^\d{4}-\d{2}-\d{2}$/.test(birthDate) &&
      Number.isFinite(parsedBirthDate?.getTime()) &&
      parsedBirthDate.toISOString().slice(0, 10) === birthDate
    const localName =
      name.length >= 3 && name.length <= 100 ? name : session.user.name
    return {
      ...session,
      user: {
        ...session.user,
        name: localName,
        sex,
        birthDate: validBirthDate ? birthDate : '',
      },
    }
  } catch (error) {
    console.error('Não foi possível carregar o perfil local.', error)
    return session
  }
}

export function readCollection(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    if (stored === null) return fallback
    const collection = JSON.parse(stored)
    if (!Array.isArray(collection)) return fallback
    return collection
      .filter((item) => item && typeof item === 'object')
      .map((item) => {
        const defaults =
          key === storageKeys.activities
            ? fallback.find((defaultItem) => defaultItem.id === item.id)
            : null
        const needsActivityMetadataMigration =
          Boolean(defaults) && item.assessmentMetadataVersion !== 1
        return {
          ...item,
          id: item.id ?? createId(),
          ...(key === storageKeys.notifications
            ? {
                eventKey:
                  typeof item.eventKey === 'string'
                    ? item.eventKey
                    : `legacy:${item.id ?? createId()}`,
                title:
                  typeof item.title === 'string' ? item.title : 'Notificação',
                message: typeof item.message === 'string' ? item.message : '',
                createdAt:
                  typeof item.createdAt === 'string' ? item.createdAt : '',
                read: item.read === true,
              }
            : {}),
          ...(key === storageKeys.activities
            ? {
                period:
                  item.period || defaults?.period || defaultAcademicPeriod,
                requiredAssessment: needsActivityMetadataMigration
                  ? defaults.requiredAssessment === true
                  : item.requiredAssessment === true,
                assessmentMetadataVersion: 1,
              }
            : {}),
        }
      })
  } catch {
    return fallback
  }
}
