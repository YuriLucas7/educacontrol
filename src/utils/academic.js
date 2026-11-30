import { defaultAcademicPeriod } from '../config/appData.js'

function academicGroupKey(record) {
  return JSON.stringify([
    record.studentId,
    record.className,
    record.subject,
    record.period,
  ])
}

export function buildAcademicSummaries(
  gradeEntries,
  activities,
  students,
  recoveryGrades,
) {
  const groups = new Map()
  const addGroup = (studentId, className, subject, period) => {
    const key = academicGroupKey({ studentId, className, subject, period })
    if (!groups.has(key))
      groups.set(key, { key, studentId, className, subject, period })
  }

  gradeEntries
    .filter((entry) => entry.type !== 'Frequencia')
    .forEach((entry) =>
      addGroup(entry.studentId, entry.className, entry.subject, entry.period),
    )
  activities
    .filter((activity) => activity.requiredAssessment)
    .forEach((activity) => {
      students
        .filter((student) => student.className === activity.className)
        .forEach((student) =>
          addGroup(
            student.id,
            activity.className,
            activity.subject,
            activity.period || defaultAcademicPeriod,
          ),
        )
    })

  return [...groups.values()].map((group) => {
    const entries = gradeEntries.filter(
      (entry) => academicGroupKey(entry) === group.key,
    )
    const requiredActivities = activities.filter(
      (activity) =>
        activity.requiredAssessment &&
        activity.className === group.className &&
        activity.subject === group.subject &&
        (activity.period || defaultAcademicPeriod) === group.period,
    )
    const validEntries = entries.filter(
      (entry) =>
        entry.type !== 'Frequencia' &&
        entry.status !== 'Devolvido' &&
        Number.isFinite(Number(entry.grade)) &&
        entry.grade !== '' &&
        entry.grade !== null,
    )
    const average = validEntries.length
      ? validEntries.reduce((total, entry) => total + Number(entry.grade), 0) /
        validEntries.length
      : null
    const completedRequiredCount = requiredActivities.filter((activity) =>
      entries.some(
        (entry) =>
          entry.activityId === activity.id &&
          entry.status !== 'Devolvido' &&
          Number.isFinite(Number(entry.grade)) &&
          entry.grade !== '' &&
          entry.grade !== null,
      ),
    ).length
    const pendingRequired = completedRequiredCount < requiredActivities.length
    const initialSituation =
      average === null || pendingRequired
        ? 'Em andamento'
        : average >= 7
          ? 'Aprovado'
          : 'Recuperação'
    const recovery = recoveryGrades.find((item) => item.key === group.key)
    const recoveryGrade = recovery?.grade ?? null
    const finalAverage =
      initialSituation === 'Recuperação' && recoveryGrade !== null
        ? (average + Number(recoveryGrade)) / 2
        : average
    const situation =
      initialSituation === 'Recuperação' && recoveryGrade !== null
        ? finalAverage >= 6
          ? 'Aprovado'
          : 'Reprovado'
        : initialSituation
    const totalAbsences = entries
      .filter(
        (entry) =>
          entry.type === 'Frequencia' && entry.status !== 'Devolvido',
      )
      .reduce(
        (total, entry) =>
          total + (Number.isInteger(entry.absences) ? entry.absences : 0),
        0,
      )
    return {
      ...group,
      entries,
      requiredCount: requiredActivities.length,
      completedRequiredCount,
      pendingRequired,
      validCount: validEntries.length,
      totalAbsences,
      average,
      finalAverage,
      situation,
      recoveryGrade,
    }
  })
}
