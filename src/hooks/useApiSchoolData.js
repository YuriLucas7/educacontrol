import { useCallback, useEffect, useMemo, useState } from 'react'
import { schoolApi } from '../services/dataService.js'

export default function useApiSchoolData({
  currentUser,
  isProfessor,
  isDirector,
  search,
  modalState,
  addNotification,
}) {
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [activities, setActivities] = useState([])
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    if (!currentUser) return
    try {
      const [nextClasses, nextStudents, nextActivities] = await Promise.all([
        schoolApi.listClasses(),
        schoolApi.listStudents(),
        schoolApi.listActivities(),
      ])
      setClasses(nextClasses)
      setStudents(nextStudents)
      setActivities(nextActivities)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [currentUser])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sincroniza dados remotos após autenticação.
    reload()
  }, [reload])

  const availableClasses = useMemo(
    () => classes.filter((item) => item.active).map((item) => item.name),
    [classes],
  )
  const assignedClasses = isProfessor ? availableClasses : null
  const filteredStudents = useMemo(
    () =>
      students.filter((student) =>
        `${student.name} ${student.className} ${student.email}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [students, search],
  )
  const canManageStudents = isDirector
  const canManageClasses = isDirector
  const canManageActivities = isProfessor && availableClasses.length > 0
  const canEnterGrades = isProfessor && availableClasses.length > 0
  const isClassAllowed = (className) =>
    !isProfessor || availableClasses.includes(className)
  const classId = (className) =>
    classes.find((item) => item.name === className)?.id

  function openStudentForm(student = null) {
    if (canManageStudents) modalState.openStudentForm(student)
  }

  function openActivityForm(activity = null) {
    if (
      canManageActivities &&
      (!activity || isClassAllowed(activity.className))
    )
      modalState.openActivityForm(activity)
  }

  function openClassForm(schoolClass = null) {
    if (canManageClasses) modalState.openClassForm(schoolClass)
  }

  async function saveClass(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const body = {
      nome: String(form.get('name') ?? '').trim(),
      ano: Number(form.get('year')),
      identificador: String(form.get('identifier') ?? '').trim(),
      ativa: form.get('active') === 'on',
    }
    try {
      if (modalState.classToEdit)
        await schoolApi.updateClass(modalState.classToEdit.id, body)
      else await schoolApi.createClass(body)
      await reload()
      modalState.closeModal()
    } catch (requestError) {
      modalState.setFormError(requestError.message)
    }
  }

  async function toggleClass(schoolClass) {
    if (!canManageClasses) return
    if (
      schoolClass.active &&
      !window.confirm(
        `Desativar a turma ${schoolClass.name}? Ela deixará de aparecer em novos cadastros.`,
      )
    )
      return
    try {
      await schoolApi.updateClass(schoolClass.id, {
        nome: schoolClass.name,
        ano: schoolClass.year,
        identificador: schoolClass.identifier,
        ativa: !schoolClass.active,
      })
      await reload()
    } catch (requestError) {
      window.alert(requestError.message)
    }
  }

  async function deleteClass(schoolClass) {
    if (
      !canManageClasses ||
      !window.confirm(`Excluir permanentemente a turma ${schoolClass.name}?`)
    )
      return
    try {
      await schoolApi.deleteClass(schoolClass.id)
      await reload()
    } catch (requestError) {
      window.alert(requestError.message)
    }
  }

  async function addStudent(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '')
      .trim()
      .toLowerCase()
    const selectedClassId = String(form.get('classId') ?? '')
    const birthDate = String(form.get('birthDate') ?? '')
    const sex = String(form.get('sex') ?? '')

    const body = {
      nome: name,
      email,
      turmaId: selectedClassId,
      dataNascimento: birthDate || null,
      sexo: sex || null,
      cor: modalState.studentToEdit?.color ?? 'blue',
    }
    try {
      if (modalState.studentToEdit)
        await schoolApi.updateStudent(modalState.studentToEdit.id, body)
      else await schoolApi.createStudent(body)
      await reload()
      await addNotification()
      modalState.closeModal()
    } catch (requestError) {
      modalState.setFormError(requestError.message)
    }
  }

  async function addActivity(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const subject = String(form.get('subject') ?? '').trim()
    const className = String(form.get('className') ?? '').trim()
    const period = String(form.get('period') ?? '').trim()
    const due = String(form.get('due') ?? '')

    const body = {
      titulo: title,
      disciplina: subject,
      turmaId: classId(className),
      periodo: period,
      avaliacaoObrigatoria: form.get('requiredAssessment') === 'on',
      prazo: due,
      icone: modalState.activityToEdit?.icon ?? '✳',
      tom: modalState.activityToEdit?.tone ?? 'lavender',
    }
    try {
      if (modalState.activityToEdit)
        await schoolApi.updateActivity(modalState.activityToEdit.id, body)
      else await schoolApi.createActivity(body)
      await reload()
      await addNotification()
      modalState.closeModal()
    } catch (requestError) {
      modalState.setFormError(requestError.message)
    }
  }

  async function deleteStudent(student) {
    if (
      !canManageStudents ||
      !window.confirm(`Excluir o cadastro de ${student.name}?`)
    )
      return
    try {
      await schoolApi.deleteStudent(student.id)
      await reload()
    } catch (requestError) {
      window.alert(requestError.message)
    }
  }

  async function deleteActivity(activity) {
    if (
      !canManageActivities ||
      !window.confirm(`Excluir a atividade "${activity.title}"?`)
    )
      return
    try {
      await schoolApi.deleteActivity(activity.id)
      await reload()
    } catch (requestError) {
      window.alert(requestError.message)
    }
  }

  async function updateActivityStatus(id, status) {
    try {
      await schoolApi.reviewActivity(id, status)
      await reload()
      await addNotification()
    } catch (requestError) {
      window.alert(requestError.message)
    }
  }

  return {
    classes,
    students,
    activities,
    visibleStudents: students,
    visibleActivities: activities,
    filteredStudents,
    assignedClasses,
    availableClasses,
    isClassAllowed,
    canManageStudents,
    canManageClasses,
    canManageActivities,
    canEnterGrades,
    openStudentForm,
    openActivityForm,
    openClassForm,
    addStudent,
    addActivity,
    saveClass,
    deleteStudent,
    deleteActivity,
    toggleClass,
    deleteClass,
    updateActivityStatus,
    error,
    reload,
  }
}
