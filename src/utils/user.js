export function normalizeRole(value) {
  return typeof value === 'string'
    ? value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
    : ''
}

export function readAssignedClasses(user) {
  const classes =
    user?.classes ?? user?.classNames ?? user?.turmas ?? user?.classrooms
  if (!Array.isArray(classes)) return null
  return [
    ...new Set(
      classes
        .map((item) => {
          if (typeof item === 'string') return item.trim()
          if (item && typeof item === 'object')
            return String(
              item.className ?? item.name ?? item.label ?? '',
            ).trim()
          return ''
        })
        .filter(Boolean),
    ),
  ]
}

export function calculateStudentAge(birthDate, todayValue) {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null
  const [year, month, day] = birthDate.split('-').map(Number)
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ]
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth[month - 1] ||
    birthDate > todayValue
  )
    return null
  const [todayYear, todayMonth, todayDay] = todayValue.split('-').map(Number)
  let age = todayYear - year
  if (todayMonth < month || (todayMonth === month && todayDay < day)) age -= 1
  return age
}

export function formatStudentBirthDate(birthDate) {
  if (calculateStudentAge(birthDate, '9999-12-31') === null) return '—'
  const [year, month, day] = birthDate.split('-')
  return `${day}/${month}/${year}`
}
