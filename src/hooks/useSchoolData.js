import { useMemo } from 'react'
import {
  initialActivities,
  initialStudents,
  storageKeys,
} from '../config/appData.js'
import { createId } from '../utils/storage.js'
import { calculateStudentAge, readAssignedClasses } from '../utils/user.js'
import usePersistentCollection from './usePersistentCollection.js'
import { authMode } from '../services/apiClient.js'
import useApiSchoolData from './useApiSchoolData.js'

export default function useSchoolData({
  currentUser,
  isProfessor,
  isDirector,
  search,
  todayValue,
  modalState,
  addNotification,
}) {
  const apiData = useApiSchoolData({
    currentUser,
    isProfessor,
    isDirector,
    search,
    todayValue,
    modalState,
    addNotification,
  })
  const [students, setStudents] = usePersistentCollection(
    storageKeys.students,
    initialStudents,
  )
  const [activities, setActivities] = usePersistentCollection(
    storageKeys.activities,
    initialActivities,
  )
  const assignedClasses = useMemo(
    () => (isProfessor ? (readAssignedClasses(currentUser) ?? []) : null),
    [isProfessor, currentUser],
  )
  const hasClassAssignments = isProfessor
  const isClassAllowed = (className) =>
    !hasClassAssignments || assignedClasses.includes(className)
  const visibleStudents = useMemo(
    () =>
      hasClassAssignments
        ? students.filter((student) =>
            assignedClasses.includes(student.className),
          )
        : students,
    [students, hasClassAssignments, assignedClasses],
  )
  const visibleActivities = useMemo(
    () =>
      hasClassAssignments
        ? activities.filter((activity) =>
            assignedClasses.includes(activity.className),
          )
        : activities,
    [activities, hasClassAssignments, assignedClasses],
  )
  const availableClasses = useMemo(
    () =>
      hasClassAssignments
        ? assignedClasses
        : [
            ...new Set([
              ...students.map((student) => student.className),
              ...activities.map((activity) => activity.className),
            ]),
          ].sort(),
    [hasClassAssignments, assignedClasses, students, activities],
  )
  const filteredStudents = useMemo(
    () =>
      visibleStudents.filter((student) =>
        `${student.name} ${student.className} ${student.email}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [visibleStudents, search],
  )
  const canManageStudents = !isProfessor
  const canManageActivities =
    !isDirector && (!isProfessor || availableClasses.length > 0)
  const canEnterGrades =
    !isDirector && (!isProfessor || availableClasses.length > 0)

  function openStudentForm(student = null) {
    if (!canManageStudents) return
    modalState.openStudentForm(student)
  }

  function openActivityForm(activity = null) {
    if (
      !canManageActivities ||
      (activity && !isClassAllowed(activity.className))
    )
      return
    modalState.openActivityForm(activity)
  }

  function addStudent(event) {
    event.preventDefault()
    if (!canManageStudents) {
      modalState.setFormError(
        'Seu cargo não permite cadastrar ou editar alunos.',
      )
      return
    }
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '')
      .trim()
      .toLowerCase()
    const className = String(form.get('className') ?? '').trim()
    const birthDate = String(form.get('birthDate') ?? '')
    const sex = String(form.get('sex') ?? '')
    if (name.length < 3 || !className) {
      modalState.setFormError(
        'Informe um nome com pelo menos 3 caracteres e selecione uma turma.',
      )
      return
    }
    if (birthDate && calculateStudentAge(birthDate, todayValue) === null) {
      modalState.setFormError(
        'Informe uma data de nascimento válida, que não seja futura.',
      )
      return
    }
    if (
      sex &&
      !['feminino', 'masculino', 'outro', 'prefiro-nao-informar'].includes(sex)
    ) {
      modalState.setFormError('Selecione uma opção válida para sexo.')
      return
    }
    if (
      students.some(
        (student) =>
          student.email.toLowerCase() === email &&
          student.id !== modalState.studentToEdit?.id,
      )
    ) {
      modalState.setFormError('Já existe um aluno cadastrado com este e-mail.')
      return
    }
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
    const student = {
      ...modalState.studentToEdit,
      id: modalState.studentToEdit?.id ?? createId(),
      name,
      email,
      className,
      birthDate,
      sex,
      initials,
      color: modalState.studentToEdit?.color ?? 'blue',
    }
    setStudents((current) =>
      modalState.studentToEdit
        ? current.map((item) => (item.id === student.id ? student : item))
        : [...current, student],
    )
    if (!modalState.studentToEdit)
      addNotification(
        `student.created:${student.id}`,
        'Aluno cadastrado',
        `${name} foi adicionado à turma ${className}.`,
      )
    modalState.closeModal()
  }

  function addActivity(event) {
    event.preventDefault()
    if (!canManageActivities) {
      modalState.setFormError(
        'Seu cargo não permite criar ou editar atividades.',
      )
      return
    }
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const subject = String(form.get('subject') ?? '').trim()
    const className = String(form.get('className') ?? '').trim()
    const period = String(form.get('period') ?? '').trim()
    const due = String(form.get('due') ?? '')
    if (
      title.length < 3 ||
      subject.length < 2 ||
      !className ||
      !isClassAllowed(className) ||
      !period ||
      !due ||
      Number.isNaN(new Date(due).getTime())
    ) {
      modalState.setFormError('Preencha todos os campos com valores válidos.')
      return
    }
    const activity = {
      id: modalState.activityToEdit?.id ?? createId(),
      title,
      subject,
      className,
      period,
      requiredAssessment: form.get('requiredAssessment') === 'on',
      assessmentMetadataVersion: 1,
      due,
      status: modalState.activityToEdit?.status ?? 'Pendente',
      icon: modalState.activityToEdit?.icon ?? '✳',
      tone: modalState.activityToEdit?.tone ?? 'lavender',
    }
    setActivities((current) =>
      modalState.activityToEdit
        ? current.map((item) => (item.id === activity.id ? activity : item))
        : [activity, ...current],
    )
    if (!modalState.activityToEdit)
      addNotification(
        `activity.created:${activity.id}`,
        'Atividade criada',
        `${title} foi criada para ${className}.`,
      )
    modalState.closeModal()
  }

  function deleteStudent(student) {
    if (
      canManageStudents &&
      window.confirm(
        `Excluir o cadastro de ${student.name}? Esta ação não pode ser desfeita.`,
      )
    )
      setStudents((current) => current.filter((item) => item.id !== student.id))
  }

  function deleteActivity(activity) {
    if (
      canManageActivities &&
      isClassAllowed(activity.className) &&
      window.confirm(
        `Excluir a atividade "${activity.title}"? Esta ação não pode ser desfeita.`,
      )
    )
      setActivities((current) =>
        current.filter((item) => item.id !== activity.id),
      )
  }

  function updateActivityStatus(id, status) {
    if (isProfessor) return
    const activity = activities.find((item) => item.id === id)
    if (
      !activity ||
      activity.status !== 'Pendente' ||
      !['Aprovada', 'Recusada'].includes(status)
    )
      return
    setActivities((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item)),
    )
    addNotification(
      `activity.reviewed:${id}:${status}`,
      `Atividade ${status.toLowerCase()}`,
      `${activity.title} foi ${status.toLowerCase()}.`,
    )
  }

  const demoData = {
    classes: availableClasses.map((name) => ({ id: name, name, active: true })),
    students,
    activities,
    visibleStudents,
    visibleActivities,
    filteredStudents,
    assignedClasses,
    availableClasses,
    isClassAllowed,
    canManageStudents,
    canManageActivities,
    canEnterGrades,
    openStudentForm,
    openActivityForm,
    addStudent,
    addActivity,
    deleteStudent,
    deleteActivity,
    updateActivityStatus,
  }

  return authMode === 'api' ? apiData : demoData
}
