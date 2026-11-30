import { useCallback, useEffect, useMemo, useState } from 'react'
import { defaultAcademicPeriod } from '../config/appData.js'
import { gradeApi, mapRecovery } from '../services/dataService.js'
import { buildAcademicSummaries } from '../utils/academic.js'

const emptyFilters = { studentId: '', className: '', subject: '', status: '' }

export default function useApiGradebook({
  school,
  enabled,
  canApproveGrades,
  canReopenGrades,
  modalState,
  addNotification,
}) {
  const [gradeEntries, setGradeEntries] = useState([])
  const [recoveryGrades, setRecoveryGrades] = useState([])
  const [gradeFilters, setGradeFilters] = useState(emptyFilters)
  const [academicFilters, setAcademicFilters] = useState(emptyFilters)

  const refresh = useCallback(async () => {
    if (!enabled) {
      setGradeEntries([])
      setRecoveryGrades([])
      return
    }
    try {
      const [entries, recoveries] = await Promise.all([
        gradeApi.list(),
        gradeApi.listRecoveries(),
      ])
      setGradeEntries(entries)
      setRecoveryGrades(
        recoveries.map((item) => mapRecovery(item, school.classes)),
      )
    } catch (error) {
      console.error('Não foi possível carregar notas e recuperações.', error)
    }
  }, [enabled, school.classes])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sincroniza dados remotos após autenticação.
    refresh()
  }, [refresh])

  const filteredGradeEntries = useMemo(
    () =>
      gradeEntries.filter(
        (entry) =>
          (!gradeFilters.studentId ||
            entry.studentId === gradeFilters.studentId) &&
          (!gradeFilters.className ||
            entry.className === gradeFilters.className) &&
          (!gradeFilters.subject || entry.subject === gradeFilters.subject) &&
          (!gradeFilters.status || entry.status === gradeFilters.status),
      ),
    [gradeEntries, gradeFilters],
  )
  const summaries = useMemo(
    () =>
      buildAcademicSummaries(
        gradeEntries,
        school.visibleActivities,
        school.visibleStudents,
        recoveryGrades,
      ),
    [
      gradeEntries,
      school.visibleActivities,
      school.visibleStudents,
      recoveryGrades,
    ],
  )
  const filteredAcademicSummaries = useMemo(
    () =>
      summaries.filter(
        (summary) =>
          (!academicFilters.studentId ||
            summary.studentId === academicFilters.studentId) &&
          (!academicFilters.className ||
            summary.className === academicFilters.className) &&
          (!academicFilters.subject ||
            summary.subject === academicFilters.subject) &&
          (!academicFilters.status ||
            summary.situation === academicFilters.status),
      ),
    [summaries, academicFilters],
  )
  const pendingGradeCount = gradeEntries.filter(
    (entry) => entry.status === 'Pendente',
  ).length

  function openGradeForm(entry = null) {
    if (
      school.canEnterGrades &&
      (!entry || school.isClassAllowed(entry.className))
    )
      modalState.openGradeForm(entry)
  }

  async function submitGradeEntry(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const studentId = String(form.get('studentId') ?? '')
    const type = String(form.get('type') ?? 'Avaliacao')
    const activityId = String(form.get('activityId') ?? '')
    const student = school.visibleStudents.find((item) => item.id === studentId)
    const isAttendance = type === 'Frequencia'
    const gradeValue = String(form.get('grade') ?? '')
    const status =
      event.nativeEvent.submitter?.value === 'Pendente'
        ? 'Pendente'
        : 'Rascunho'

    const body = {
      alunoId: studentId,
      atividadeId: isAttendance ? null : activityId,
      turmaId: student?.classId ?? null,
      disciplina: isAttendance
        ? String(form.get('subject') ?? '').trim()
        : null,
      periodo: isAttendance ? String(form.get('period') ?? '').trim() : null,
      nota: isAttendance || gradeValue === '' ? null : Number(gradeValue),
      faltas: isAttendance ? Number(form.get('absences')) : 0,
      tipo: type,
      dataAula: isAttendance ? String(form.get('classDate') ?? '') : null,
      status,
    }
    try {
      if (modalState.gradeToEdit)
        await gradeApi.update(modalState.gradeToEdit.id, body)
      else await gradeApi.create(body)
      await refresh()
      await addNotification()
      modalState.closeModal()
    } catch (error) {
      modalState.setFormError(error.message)
    }
  }

  async function sendGradeForApproval(entry) {
    try {
      await gradeApi.submit(entry.id)
      await refresh()
      await addNotification()
    } catch (error) {
      window.alert(error.message)
    }
  }

  async function approveGrade(event) {
    event.preventDefault()
    if (!canApproveGrades || !modalState.gradeToReview) return
    try {
      await gradeApi.approve(modalState.gradeToReview.id)
      await refresh()
      await addNotification()
      modalState.closeModal()
    } catch (error) {
      modalState.setFormError(error.message)
    }
  }

  async function reviewGrade(event, action) {
    event.preventDefault()
    const entry = modalState.gradeToReview
    const reason = String(
      new FormData(event.currentTarget).get('justification') ?? '',
    ).trim()
    if (!entry) return
    try {
      if (action === 'return' && canApproveGrades)
        await gradeApi.return(entry.id, reason)
      else if (action === 'reopen' && canReopenGrades)
        await gradeApi.reopen(entry.id, reason)
      else return
      await refresh()
      await addNotification()
      modalState.closeModal()
    } catch (error) {
      modalState.setFormError(error.message)
    }
  }

  function openRecoveryForm(summary) {
    if (school.canEnterGrades && school.isClassAllowed(summary.className))
      modalState.openRecoveryForm(summary)
  }

  async function saveRecoveryGrade(event) {
    event.preventDefault()
    const summary = modalState.summaryToRecover
    const grade = Number(new FormData(event.currentTarget).get('grade'))
    const student = school.visibleStudents.find(
      (item) => item.id === summary?.studentId,
    )
    if (!summary || !student) return
    try {
      await gradeApi.saveRecovery({
        alunoId: summary.studentId,
        turmaId: student.classId,
        disciplina: summary.subject,
        periodo: summary.period || defaultAcademicPeriod,
        nota: grade,
      })
      await refresh()
      modalState.closeModal()
    } catch (error) {
      modalState.setFormError(error.message)
    }
  }

  return {
    visibleGradeEntries: gradeEntries,
    filteredGradeEntries,
    filteredAcademicSummaries,
    pendingGradeCount,
    gradeFilters,
    setGradeFilters,
    academicFilters,
    setAcademicFilters,
    openGradeForm,
    submitGradeEntry,
    sendGradeForApproval,
    approveGrade,
    returnGrade: (event) => reviewGrade(event, 'return'),
    reopenGrade: (event) => reviewGrade(event, 'reopen'),
    openRecoveryForm,
    saveRecoveryGrade,
    openApprovalForm: (entry) =>
      modalState.openGradeReview(entry, 'gradeApprove'),
    openReturnForm: (entry) => modalState.openGradeReview(entry, 'gradeReturn'),
    openReopenForm: (entry) => modalState.openGradeReview(entry, 'gradeReopen'),
  }
}
