import { useMemo, useState } from 'react'
import {
  defaultAcademicPeriod,
  initialGradeEntries,
  storageKeys,
} from '../config/appData.js'
import { buildAcademicSummaries } from '../utils/academic.js'
import { createId } from '../utils/storage.js'
import createGradeReviewActions from './gradeReviewActions.js'
import usePersistentCollection from './usePersistentCollection.js'
import { authMode } from '../services/apiClient.js'
import useApiGradebook from './useApiGradebook.js'
const emptyFilters = { studentId: '', className: '', subject: '', status: '' }
export default function useGradebook({
  school,
  enabled,
  isProfessor,
  accountName,
  canApproveGrades,
  canReopenGrades,
  modalState,
  addNotification,
}) {
  const apiGradebook = useApiGradebook({
    school,
    enabled,
    canApproveGrades,
    canReopenGrades,
    modalState,
    addNotification,
  })
  const [gradeEntries, setGradeEntries] = usePersistentCollection(
    storageKeys.gradeEntries,
    initialGradeEntries,
  )
  const [recoveryGrades, setRecoveryGrades] = usePersistentCollection(
    storageKeys.recoveryGrades,
    [],
  )
  const [gradeFilters, setGradeFilters] = useState(emptyFilters)
  const [academicFilters, setAcademicFilters] = useState(emptyFilters)
  const visibleGradeEntries = useMemo(
    () =>
      isProfessor
        ? gradeEntries.filter((entry) =>
            school.assignedClasses.includes(entry.className),
          )
        : gradeEntries,
    [gradeEntries, isProfessor, school.assignedClasses],
  )
  const filteredGradeEntries = useMemo(
    () =>
      visibleGradeEntries.filter(
        (entry) =>
          (!gradeFilters.studentId ||
            entry.studentId === gradeFilters.studentId) &&
          (!gradeFilters.className ||
            entry.className === gradeFilters.className) &&
          (!gradeFilters.subject || entry.subject === gradeFilters.subject) &&
          (!gradeFilters.status || entry.status === gradeFilters.status),
      ),
    [visibleGradeEntries, gradeFilters],
  )
  const academicSummaries = useMemo(
    () =>
      buildAcademicSummaries(
        visibleGradeEntries,
        school.visibleActivities,
        school.visibleStudents,
        recoveryGrades,
      ),
    [
      visibleGradeEntries,
      school.visibleActivities,
      school.visibleStudents,
      recoveryGrades,
    ],
  )
  const filteredAcademicSummaries = useMemo(
    () =>
      academicSummaries.filter(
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
    [academicSummaries, academicFilters],
  )
  const pendingGradeCount = visibleGradeEntries.filter(
    (entry) => entry.status === 'Pendente',
  ).length
  function openGradeForm(entry = null) {
    if (
      !school.canEnterGrades ||
      (entry && !school.isClassAllowed(entry.className))
    )
      return
    modalState.openGradeForm(entry)
  }
  function submitGradeEntry(event) {
    event.preventDefault()
    if (!school.canEnterGrades) {
      modalState.setFormError('Seu cargo não permite lançar notas ou faltas.')
      return
    }
    const form = new FormData(event.currentTarget)
    const studentId = String(form.get('studentId') ?? '')
    const className = String(form.get('className') ?? '').trim()
    const subject = String(form.get('subject') ?? '').trim()
    const activityId = String(form.get('activityId') ?? '')
    const period = String(form.get('period') ?? '').trim()
    const grade = Number(form.get('grade'))
    const absences = Number(form.get('absences'))
    const targetStatus =
      event.nativeEvent.submitter?.value === 'Pendente'
        ? 'Pendente'
        : 'Rascunho'
    const selectedStudent = school.visibleStudents.find(
      (student) => student.id === studentId,
    )
    const activityExists = school.visibleActivities.some(
      (activity) =>
        activity.id === activityId &&
        activity.subject === subject &&
        activity.className === className &&
        (activity.period || defaultAcademicPeriod) === period,
    )

    if (!school.isClassAllowed(className)) {
      modalState.setFormError(
        'Você só pode lançar informações das suas turmas.',
      )
      return
    }
    if (selectedStudent && selectedStudent.className !== className) {
      modalState.setFormError(
        'A turma deve corresponder à turma cadastrada para o aluno selecionado.',
      )
      return
    }
    if (
      !selectedStudent ||
      !className ||
      !subject ||
      !activityExists ||
      !period
    ) {
      modalState.setFormError(
        'Selecione aluno, turma, disciplina, atividade compatível e período letivo.',
      )
      return
    }
    if (
      !Number.isFinite(grade) ||
      grade < 0 ||
      grade > 10 ||
      !Number.isInteger(absences) ||
      absences < 0
    ) {
      modalState.setFormError(
        'Informe uma nota entre 0 e 10 e uma quantidade inteira de faltas igual ou maior que zero.',
      )
      return
    }
    if (
      gradeEntries.some(
        (item) =>
          item.id !== modalState.gradeToEdit?.id &&
          item.studentId === studentId &&
          item.activityId === activityId &&
          item.period === period,
      )
    ) {
      modalState.setFormError(
        'Este aluno já tem um lançamento para esta atividade e período.',
      )
      return
    }

    const submittedAt =
      targetStatus === 'Pendente'
        ? new Date().toISOString()
        : (modalState.gradeToEdit?.submittedAt ?? '')
    const entry = {
      id: modalState.gradeToEdit?.id ?? createId(),
      studentId,
      className,
      subject,
      activityId,
      period,
      grade,
      absences,
      status: targetStatus,
      submittedAt,
      justification: '',
      reopenJustification: modalState.gradeToEdit?.reopenJustification ?? '',
      reopenedBy: modalState.gradeToEdit?.reopenedBy ?? '',
      reopenedAt: modalState.gradeToEdit?.reopenedAt ?? '',
      reviewedBy: modalState.gradeToEdit?.reviewedBy ?? '',
      reviewedAt: modalState.gradeToEdit?.reviewedAt ?? '',
    }
    setGradeEntries((current) =>
      modalState.gradeToEdit
        ? current.map((item) => (item.id === entry.id ? entry : item))
        : [entry, ...current],
    )
    if (targetStatus === 'Pendente')
      addNotification(
        `grade.submitted:${entry.id}:${submittedAt}`,
        'Lançamento enviado para aprovação',
        `${selectedStudent.name} · ${subject} · ${className}.`,
      )
    modalState.closeModal()
  }

  const { sendGradeForApproval, approveGrade, returnGrade, reopenGrade } =
    createGradeReviewActions({
      school,
      accountName,
      canApproveGrades,
      canReopenGrades,
      modalState,
      setGradeEntries,
      addNotification,
    })
  function openRecoveryForm(summary) {
    if (school.canEnterGrades && school.isClassAllowed(summary.className))
      modalState.openRecoveryForm(summary)
  }
  function saveRecoveryGrade(event) {
    event.preventDefault()
    const summary = modalState.summaryToRecover
    if (
      !school.canEnterGrades ||
      !summary ||
      !school.isClassAllowed(summary.className) ||
      summary.situation !== 'Recuperação'
    )
      return
    const grade = Number(new FormData(event.currentTarget).get('grade'))
    if (!Number.isFinite(grade) || grade < 0 || grade > 10) {
      modalState.setFormError('Informe uma nota de recuperação entre 0 e 10.')
      return
    }
    const currentEntry = recoveryGrades.find(
      (entry) => entry.key === summary.key,
    )
    const recoveryEntry = {
      id: currentEntry?.id ?? createId(),
      key: summary.key,
      studentId: summary.studentId,
      className: summary.className,
      subject: summary.subject,
      period: summary.period,
      grade,
      recordedAt: new Date().toISOString(),
    }
    setRecoveryGrades((current) =>
      currentEntry
        ? current.map((entry) =>
            entry.key === recoveryEntry.key ? recoveryEntry : entry,
          )
        : [recoveryEntry, ...current],
    )
    addNotification(
      `recovery.saved:${recoveryEntry.key}:${recoveryEntry.recordedAt}`,
      'Nota de recuperação salva',
      `${summary.className} · ${summary.subject}.`,
    )
    modalState.closeModal()
  }
  const demoGradebook = {
    visibleGradeEntries,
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
    returnGrade,
    reopenGrade,
    openRecoveryForm,
    saveRecoveryGrade,
    openApprovalForm: (entry) =>
      modalState.openGradeReview(entry, 'gradeApprove'),
    openReturnForm: (entry) => modalState.openGradeReview(entry, 'gradeReturn'),
    openReopenForm: (entry) => modalState.openGradeReview(entry, 'gradeReopen'),
  }
  return authMode === 'api' ? apiGradebook : demoGradebook
}
