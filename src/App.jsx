import { useEffect, useMemo, useState } from 'react'
import Avatar from './components/Avatar.jsx'
import Icon from './components/Icon.jsx'
import MetricCard from './components/MetricCard.jsx'
import Modal from './components/Modal.jsx'
import SectionTitle from './components/SectionTitle.jsx'
import AcademicSummaryTable from './components/grades/AcademicSummaryTable.jsx'
import GradeEntryForm from './components/grades/GradeEntryForm.jsx'
import GradeFilters from './components/grades/GradeFilters.jsx'
import GradeTable from './components/grades/GradeTable.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import StudentForm from './components/students/StudentForm.jsx'
import {
  academicStatuses,
  defaultAcademicPeriod,
  initialActivities,
  initialGradeEntries,
  initialStudents,
  profileSexOptions,
  storageKeys,
} from './config/appData.js'
import usePersistentCollection from './hooks/usePersistentCollection.js'
import LoginPage from './pages/LoginPage.jsx'
import { authMode, restoreSession, signIn, signOut } from './services/authService.js'
import { buildAcademicSummaries } from './utils/academic.js'
import { formatDue, formatNotificationDate } from './utils/formatters.js'
import { createId, profileStorageKey, restoreLocalProfile } from './utils/storage.js'
import { calculateStudentAge, formatStudentBirthDate, normalizeRole, readAssignedClasses } from './utils/user.js'

const studentStorageKey = storageKeys.students
const activityStorageKey = storageKeys.activities
const gradeEntryStorageKey = storageKeys.gradeEntries
const recoveryGradeStorageKey = storageKeys.recoveryGrades
const notificationStorageKey = storageKeys.notifications

function App() {
  const [auth, setAuth] = useState(null)
  const [authLoading, setAuthLoading] = useState(authMode !== 'demo')
  const [authError, setAuthError] = useState('')
  const [activePage, setActivePage] = useState('Painel')
  const [students, setStudents] = usePersistentCollection(studentStorageKey, initialStudents)
  const [activities, setActivities] = usePersistentCollection(activityStorageKey, initialActivities)
  const [gradeEntries, setGradeEntries] = usePersistentCollection(gradeEntryStorageKey, initialGradeEntries)
  const [recoveryGrades, setRecoveryGrades] = usePersistentCollection(recoveryGradeStorageKey, [])
  const [notifications, setNotifications] = usePersistentCollection(notificationStorageKey, [])
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [todayValue] = useState(() => {
    const today = new Date()
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
    return today.toISOString().slice(0, 10)
  })
  const [modal, setModal] = useState('')
  const [studentToEdit, setStudentToEdit] = useState(null)
  const [activityToEdit, setActivityToEdit] = useState(null)
  const [gradeToEdit, setGradeToEdit] = useState(null)
  const [gradeToReview, setGradeToReview] = useState(null)
  const [summaryToRecover, setSummaryToRecover] = useState(null)
  const [approvalTab, setApprovalTab] = useState('grades')
  const [gradeFilters, setGradeFilters] = useState({ studentId: '', className: '', subject: '', status: '' })
  const [academicFilters, setAcademicFilters] = useState({ studentId: '', className: '', subject: '', status: '' })
  const [formError, setFormError] = useState('')
  const [profileFeedback, setProfileFeedback] = useState(null)
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const normalizedRole = normalizeRole(auth?.user?.role?.name ?? auth?.user?.role ?? auth?.user?.roles?.join(' ') ?? auth?.user?.cargo ?? auth?.user?.position ?? auth?.user?.userRole ?? auth?.user?.profile?.role?.name ?? auth?.user?.profile?.role)
  const isProfessor = normalizedRole.includes('professor') || normalizedRole.includes('docente') || normalizedRole.includes('teacher')
  const isDirector = normalizedRole.includes('diretoria') || normalizedRole.includes('diretor') || normalizedRole.includes('director')
  const currentUser = auth?.user
  const assignedClasses = useMemo(() => isProfessor ? (readAssignedClasses(currentUser) ?? []) : null, [isProfessor, currentUser])
  const hasClassAssignments = isProfessor
  const isClassAllowed = (className) => !hasClassAssignments || assignedClasses.includes(className)
  const visibleStudents = useMemo(() => hasClassAssignments ? students.filter((student) => assignedClasses.includes(student.className)) : students, [students, hasClassAssignments, assignedClasses])
  const visibleActivities = useMemo(() => hasClassAssignments ? activities.filter((activity) => assignedClasses.includes(activity.className)) : activities, [activities, hasClassAssignments, assignedClasses])
  const visibleGradeEntries = useMemo(() => hasClassAssignments ? gradeEntries.filter((entry) => assignedClasses.includes(entry.className)) : gradeEntries, [gradeEntries, hasClassAssignments, assignedClasses])
  const availableClasses = useMemo(() => hasClassAssignments
    ? assignedClasses
    : [...new Set([...students.map((student) => student.className), ...activities.map((activity) => activity.className)])].sort(), [hasClassAssignments, assignedClasses, students, activities])
  const canManageStudents = !isProfessor
  const canManageActivities = !isDirector && (!isProfessor || availableClasses.length > 0)
  const canEnterGrades = !isDirector && (!isProfessor || availableClasses.length > 0)
  const filteredStudents = useMemo(() => visibleStudents.filter((student) => `${student.name} ${student.className} ${student.email}`.toLowerCase().includes(search.toLowerCase())), [visibleStudents, search])
  const filteredGradeEntries = useMemo(() => visibleGradeEntries.filter((entry) => (!gradeFilters.studentId || entry.studentId === gradeFilters.studentId) && (!gradeFilters.className || entry.className === gradeFilters.className) && (!gradeFilters.subject || entry.subject === gradeFilters.subject) && (!gradeFilters.status || entry.status === gradeFilters.status)), [visibleGradeEntries, gradeFilters])
  const academicSummaries = useMemo(() => buildAcademicSummaries(visibleGradeEntries, visibleActivities, visibleStudents, recoveryGrades), [visibleGradeEntries, visibleActivities, visibleStudents, recoveryGrades])
  const filteredAcademicSummaries = useMemo(() => academicSummaries.filter((summary) => (!academicFilters.studentId || summary.studentId === academicFilters.studentId) && (!academicFilters.className || summary.className === academicFilters.className) && (!academicFilters.subject || summary.subject === academicFilters.subject) && (!academicFilters.status || summary.situation === academicFilters.status)), [academicSummaries, academicFilters])
  const pendingCount = visibleActivities.filter((activity) => activity.status === 'Pendente').length
  const pendingGradeCount = visibleGradeEntries.filter((entry) => entry.status === 'Pendente').length
  const approvedCount = visibleActivities.filter((activity) => activity.status === 'Aprovada').length
  const accountName = auth?.user?.name || auth?.user?.email?.split('@')[0] || 'Usuário'
  const accountInitials = accountName.split(/[\s._-]+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const unreadNotificationCount = notifications.filter((notification) => !notification.read).length
  const canApproveGrades = !isProfessor && (auth?.demo || auth?.user?.permissions?.includes('grades:approve') === true)
  const canReopenGrades = !isProfessor && (auth?.demo || auth?.user?.permissions?.includes('grades:reopen') === true)

  useEffect(() => {
    if (authMode === 'demo') return
    let active = true
    restoreSession()
      .then((session) => { if (active) setAuth(restoreLocalProfile(session)) })
      .catch((error) => { if (active) setAuthError(error.message) })
      .finally(() => { if (active) setAuthLoading(false) })
    return () => { active = false }
  }, [])

  function addNotification(eventKey, title, message) {
    setNotifications((current) => {
      if (current.some((notification) => notification.eventKey === eventKey)) return current
      return [{
        id: createId(),
        eventKey,
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false,
      }, ...current]
    })
  }

  function markNotificationAsRead(id) {
    setNotifications((current) => current.map((notification) => notification.id === id ? { ...notification, read: true } : notification))
  }

  function markAllNotificationsAsRead() {
    setNotifications((current) => current.map((notification) => notification.read ? notification : { ...notification, read: true }))
  }

  function clearNotifications() {
    setNotifications([])
  }

  function saveProfile(event) {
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
      setProfileFeedback({ type: 'error', message: 'Informe um nome com pelo menos 3 e no máximo 100 caracteres.' })
      return
    }
    if (sex && !profileSexOptions.some((option) => option.value === sex)) {
      setProfileFeedback({ type: 'error', message: 'Selecione uma opção válida para sexo.' })
      return
    }
    const parsedBirthDate = birthDate ? new Date(`${birthDate}T00:00:00Z`) : null
    const validBirthDate = !birthDate || (/^\d{4}-\d{2}-\d{2}$/.test(birthDate) && Number.isFinite(parsedBirthDate?.getTime()) && parsedBirthDate.toISOString().slice(0, 10) === birthDate)
    if (!validBirthDate || birthDate > todayValue) {
      setProfileFeedback({ type: 'error', message: 'Informe uma data de nascimento válida, que não seja futura.' })
      return
    }

    const profile = { name, sex, birthDate }
    try {
      window.localStorage.setItem(profileStorageKey(auth.user.email), JSON.stringify(profile))
      setAuth((current) => current ? { ...current, user: { ...current.user, ...profile } } : current)
      setProfileFeedback({ type: 'success', message: 'Perfil atualizado com sucesso.' })
    } catch (error) {
      console.error('Não foi possível salvar o perfil local.', error)
      setProfileFeedback({ type: 'error', message: 'Não foi possível salvar o perfil neste navegador. Verifique o espaço disponível e tente novamente.' })
    }
  }

  function openStudentForm(student = null) {
    if (!canManageStudents) return
    setStudentToEdit(student)
    setFormError('')
    setModal('student')
  }

  function openActivityForm(activity = null) {
    if (!canManageActivities || (activity && !isClassAllowed(activity.className))) return
    setActivityToEdit(activity)
    setFormError('')
    setModal('activity')
  }

  function closeModal() {
    setModal('')
    setStudentToEdit(null)
    setActivityToEdit(null)
    setGradeToEdit(null)
    setGradeToReview(null)
    setSummaryToRecover(null)
    setFormError('')
  }

  function addStudent(event) {
    event.preventDefault()
    if (!canManageStudents) {
      setFormError('Seu cargo não permite cadastrar ou editar alunos.')
      return
    }
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const className = String(form.get('className') ?? '').trim()
    const birthDate = String(form.get('birthDate') ?? '')
    const sex = String(form.get('sex') ?? '')
    if (name.length < 3 || !className) {
      setFormError('Informe um nome com pelo menos 3 caracteres e selecione uma turma.')
      return
    }
    if (birthDate && calculateStudentAge(birthDate, todayValue) === null) {
      setFormError('Informe uma data de nascimento válida, que não seja futura.')
      return
    }
    if (sex && !['feminino', 'masculino', 'outro', 'prefiro-nao-informar'].includes(sex)) {
      setFormError('Selecione uma opção válida para sexo.')
      return
    }
    if (students.some((student) => student.email.toLowerCase() === email && student.id !== studentToEdit?.id)) {
      setFormError('Já existe um aluno cadastrado com este e-mail.')
      return
    }
    const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    const student = { ...studentToEdit, id: studentToEdit?.id ?? createId(), name, email, className, birthDate, sex, initials, color: studentToEdit?.color ?? 'blue' }
    setStudents((current) => studentToEdit ? current.map((item) => item.id === student.id ? student : item) : [...current, student])
    if (!studentToEdit) addNotification(`student.created:${student.id}`, 'Aluno cadastrado', `${name} foi adicionado à turma ${className}.`)
    closeModal()
  }

  function addActivity(event) {
    event.preventDefault()
    if (!canManageActivities) {
      setFormError('Seu cargo não permite criar ou editar atividades.')
      return
    }
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const subject = String(form.get('subject') ?? '').trim()
    const className = String(form.get('className') ?? '').trim()
    const period = String(form.get('period') ?? '').trim()
    const due = String(form.get('due') ?? '')
    if (title.length < 3 || subject.length < 2 || !className || !isClassAllowed(className) || !period || !due || Number.isNaN(new Date(due).getTime())) {
      setFormError('Preencha todos os campos com valores válidos.')
      return
    }
    const activity = {
      id: activityToEdit?.id ?? createId(),
      title,
      subject,
      className,
      period,
      requiredAssessment: form.get('requiredAssessment') === 'on',
      assessmentMetadataVersion: 1,
      due,
      status: activityToEdit?.status ?? 'Pendente',
      icon: activityToEdit?.icon ?? '✳',
      tone: activityToEdit?.tone ?? 'lavender',
    }
    setActivities((current) => activityToEdit ? current.map((item) => item.id === activity.id ? activity : item) : [activity, ...current])
    if (!activityToEdit) addNotification(`activity.created:${activity.id}`, 'Atividade criada', `${title} foi criada para ${className}.`)
    closeModal()
  }

  function deleteStudent(student) {
    if (!canManageStudents) return
    if (window.confirm(`Excluir o cadastro de ${student.name}? Esta ação não pode ser desfeita.`)) {
      setStudents((current) => current.filter((item) => item.id !== student.id))
    }
  }

  function deleteActivity(activity) {
    if (!canManageActivities || !isClassAllowed(activity.className)) return
    if (window.confirm(`Excluir a atividade "${activity.title}"? Esta ação não pode ser desfeita.`)) {
      setActivities((current) => current.filter((item) => item.id !== activity.id))
    }
  }

  function updateActivityStatus(id, status) {
    if (isProfessor) return
    const activity = activities.find((item) => item.id === id)
    if (!activity || activity.status !== 'Pendente' || !['Aprovada', 'Recusada'].includes(status)) return
    setActivities((current) => current.map((activity) => activity.id === id ? { ...activity, status } : activity))
    addNotification(`activity.reviewed:${id}:${status}`, `Atividade ${status.toLowerCase()}`, `${activity.title} foi ${status.toLowerCase()}.`)
  }

  function openGradeForm(entry = null) {
    if (!canEnterGrades || (entry && !isClassAllowed(entry.className))) return
    setGradeToEdit(entry)
    setFormError('')
    setModal('gradeEntry')
  }

  function submitGradeEntry(event) {
    event.preventDefault()
    if (!canEnterGrades) {
      setFormError('Seu cargo não permite lançar notas ou faltas.')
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
    const targetStatus = event.nativeEvent.submitter?.value === 'Pendente' ? 'Pendente' : 'Rascunho'
    const selectedStudent = visibleStudents.find((student) => student.id === studentId)
    const activityExists = visibleActivities.some((activity) => activity.id === activityId && activity.subject === subject && activity.className === className && (activity.period || defaultAcademicPeriod) === period)

    if (!isClassAllowed(className)) {
      setFormError('Você só pode lançar informações das suas turmas.')
      return
    }
    if (selectedStudent && selectedStudent.className !== className) {
      setFormError('A turma deve corresponder à turma cadastrada para o aluno selecionado.')
      return
    }
    if (!selectedStudent || !className || !subject || !activityExists || !period) {
      setFormError('Selecione aluno, turma, disciplina, atividade compatível e período letivo.')
      return
    }
    if (!Number.isFinite(grade) || grade < 0 || grade > 10 || !Number.isInteger(absences) || absences < 0) {
      setFormError('Informe uma nota entre 0 e 10 e uma quantidade inteira de faltas igual ou maior que zero.')
      return
    }
    if (gradeEntries.some((item) => item.id !== gradeToEdit?.id && item.studentId === studentId && item.activityId === activityId && item.period === period)) {
      setFormError('Este aluno já tem um lançamento para esta atividade e período.')
      return
    }

    const submittedAt = targetStatus === 'Pendente' ? new Date().toISOString() : gradeToEdit?.submittedAt ?? ''
    const entry = {
      id: gradeToEdit?.id ?? createId(),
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
      reopenJustification: gradeToEdit?.reopenJustification ?? '',
      reopenedBy: gradeToEdit?.reopenedBy ?? '',
      reopenedAt: gradeToEdit?.reopenedAt ?? '',
      reviewedBy: gradeToEdit?.reviewedBy ?? '',
      reviewedAt: gradeToEdit?.reviewedAt ?? '',
    }
    setGradeEntries((current) => gradeToEdit ? current.map((item) => item.id === entry.id ? entry : item) : [entry, ...current])
    if (targetStatus === 'Pendente') {
      addNotification(`grade.submitted:${entry.id}:${submittedAt}`, 'Lançamento enviado para aprovação', `${selectedStudent.name} · ${subject} · ${className}.`)
    }
    closeModal()
  }

  function updateGradeEntry(id, updates) {
    setGradeEntries((current) => current.map((entry) => entry.id === id ? { ...entry, ...updates } : entry))
  }

  function sendGradeForApproval(entry) {
    if (!canEnterGrades || !isClassAllowed(entry.className) || (entry.status !== 'Rascunho' && entry.status !== 'Devolvido')) return
    updateGradeEntry(entry.id, { status: 'Pendente', justification: '' })
  }

  function approveGrade(event) {
    event.preventDefault()
    if (!canApproveGrades || !gradeToReview || gradeToReview.status !== 'Pendente') return
    updateGradeEntry(gradeToReview.id, { status: 'Aprovado', justification: '', reviewedBy: accountName, reviewedAt: new Date().toISOString() })
    addNotification(`grade.approved:${gradeToReview.id}:${gradeToReview.submittedAt ?? 'legacy'}`, 'Lançamento aprovado', `${gradeToReview.className} · ${gradeToReview.subject}.`)
    closeModal()
  }

  function openApprovalForm(entry) {
    setGradeToReview(entry)
    setFormError('')
    setModal('gradeApprove')
  }

  function returnGrade(event) {
    event.preventDefault()
    if (!canApproveGrades || !gradeToReview || gradeToReview.status !== 'Pendente') return
    const reason = String(new FormData(event.currentTarget).get('justification') ?? '').trim()
    if (reason.length < 8) {
      setFormError('A justificativa deve ter pelo menos 8 caracteres.')
      return
    }
    updateGradeEntry(gradeToReview.id, { status: 'Devolvido', justification: reason, reviewedBy: accountName, reviewedAt: new Date().toISOString() })
    addNotification(`grade.returned:${gradeToReview.id}:${gradeToReview.submittedAt ?? 'legacy'}`, 'Lançamento devolvido', `${gradeToReview.className} · ${gradeToReview.subject}: ${reason}`)
    closeModal()
  }

  function openReturnForm(entry) {
    setGradeToReview(entry)
    setFormError('')
    setModal('gradeReturn')
  }

  function reopenGrade(event) {
    event.preventDefault()
    if (!canReopenGrades || !gradeToReview || gradeToReview.status !== 'Aprovado') return
    const reason = String(new FormData(event.currentTarget).get('justification') ?? '').trim()
    if (reason.length < 8) {
      setFormError('A justificativa deve ter pelo menos 8 caracteres.')
      return
    }
    updateGradeEntry(gradeToReview.id, { status: 'Rascunho', justification: '', reopenJustification: reason, reopenedBy: accountName, reopenedAt: new Date().toISOString() })
    addNotification(`grade.reopened:${gradeToReview.id}:${gradeToReview.reviewedAt ?? 'legacy'}`, 'Lançamento reaberto', `${gradeToReview.className} · ${gradeToReview.subject}.`)
    closeModal()
  }

  function openReopenForm(entry) {
    setGradeToReview(entry)
    setFormError('')
    setModal('gradeReopen')
  }

  function openRecoveryForm(summary) {
    if (!canEnterGrades || !isClassAllowed(summary.className)) return
    setSummaryToRecover(summary)
    setFormError('')
    setModal('recoveryGrade')
  }

  function saveRecoveryGrade(event) {
    event.preventDefault()
    if (!canEnterGrades || !summaryToRecover || !isClassAllowed(summaryToRecover.className) || summaryToRecover.situation !== 'Recuperação') return
    const grade = Number(new FormData(event.currentTarget).get('grade'))
    if (!Number.isFinite(grade) || grade < 0 || grade > 10) {
      setFormError('Informe uma nota de recuperação entre 0 e 10.')
      return
    }
    const currentEntry = recoveryGrades.find((entry) => entry.key === summaryToRecover.key)
    const recoveryEntry = {
      id: currentEntry?.id ?? createId(),
      key: summaryToRecover.key,
      studentId: summaryToRecover.studentId,
      className: summaryToRecover.className,
      subject: summaryToRecover.subject,
      period: summaryToRecover.period,
      grade,
      recordedAt: new Date().toISOString(),
    }
    setRecoveryGrades((current) => currentEntry ? current.map((entry) => entry.key === recoveryEntry.key ? recoveryEntry : entry) : [recoveryEntry, ...current])
    addNotification(`recovery.saved:${recoveryEntry.key}:${recoveryEntry.recordedAt}`, 'Nota de recuperação salva', `${summaryToRecover.className} · ${summaryToRecover.subject}.`)
    closeModal()
  }

  async function handleSignIn(credentials) {
    setAuthError('')
    const session = await signIn(credentials)
    setAuth(restoreLocalProfile(session))
    setActivePage('Painel')
  }

  async function handleSignOut() {
    setAuthError('')
    try {
      await signOut()
      setAuth(null)
      setActivePage('Painel')
      setSidebarOpen(false)
    } catch (error) {
      setAuthError(error.message || 'Não foi possível encerrar a sessão.')
    }
  }

  function changePage(page) {
    setActivePage(page)
    setSidebarOpen(false)
    setNotificationsOpen(false)
    setProfileFeedback(null)
    setSearch('')
  }

  const addButton = (label, onClick) => <button className="button button-primary" type="button" onClick={onClick}><Icon name="plus" size={17} />{label}</button>

  function renderStudents(showAll = true) {
    const list = showAll ? filteredStudents : filteredStudents.slice(0, 4)
    const showActions = canManageStudents
    return (
      <div className="table-wrap"><table><thead><tr><th>Aluno</th><th>Turma</th><th>E-mail</th><th>Data de nascimento</th><th>Idade</th><th>Sexo</th><th>Situação</th>{showActions && <th className="actions-heading">Ações</th>}</tr></thead><tbody>
        {list.map((student) => {
          const age = calculateStudentAge(student.birthDate, todayValue)
          const sex = { feminino: 'Feminino', masculino: 'Masculino', outro: 'Outro', 'prefiro-nao-informar': 'Prefiro não informar' }[student.sex] ?? '—'
          return <tr key={student.id}><td><div className="person-cell"><Avatar initials={student.initials} color={student.color} /><span className="person-name">{student.name}</span></div></td><td>{student.className}</td><td className="muted-cell">{student.email}</td><td>{formatStudentBirthDate(student.birthDate)}</td><td>{age === null ? '—' : `${age} anos`}</td><td>{sex}</td><td><span className="status status-active"><i />Matriculado</span></td>{showActions && <td><div className="row-actions"><button className="row-action" type="button" title="Editar aluno" aria-label={`Editar aluno ${student.name}`} onClick={() => openStudentForm(student)}><Icon name="edit" size={15} /></button><button className="row-action row-action-delete" type="button" title="Excluir aluno" aria-label={`Excluir aluno ${student.name}`} onClick={() => deleteStudent(student)}><Icon name="trash" size={15} /></button></div></td>}</tr>
        })}
        {!list.length && <tr><td className="empty-cell" colSpan={showActions ? '8' : '7'}>Nenhum aluno encontrado.</td></tr>}
      </tbody></table></div>
    )
  }

  function renderNotifications() {
    return <section className="notification-panel" aria-label="Lista de notificações">
      <div className="notification-heading">
        <div><strong>Notificações</strong><span>{unreadNotificationCount ? `${unreadNotificationCount} não lidas` : 'Tudo em dia'}</span></div>
        <div className="notification-actions">
          <button type="button" onClick={markAllNotificationsAsRead} disabled={!unreadNotificationCount}>Marcar lidas</button>
          <button type="button" onClick={clearNotifications} disabled={!notifications.length}>Limpar</button>
        </div>
      </div>
      {notifications.length ? <ul className="notification-list">{notifications.map((notification) => <li key={notification.id}>
        <button type="button" className={`notification-item${notification.read ? ' notification-read' : ''}`} onClick={() => markNotificationAsRead(notification.id)}>
          <span className="notification-copy"><strong>{notification.title}</strong><span>{notification.message}</span><time>{formatNotificationDate(notification.createdAt)}</time></span>
          {!notification.read && <i aria-label="Não lida" />}
        </button>
      </li>)}</ul> : <p className="notification-empty">Nenhuma notificação por enquanto.</p>}
    </section>
  }

  function renderActivities(list = visibleActivities, allowActions = false, allowManagement = false) {
    return <div className="activity-list">{list.map((activity) => <article className="activity-row" key={activity.id}>
      <div className={`activity-symbol ${activity.tone}`}>{activity.icon}</div>
      <div className="activity-info"><strong>{activity.title}</strong><span>{activity.subject} <b>·</b> {activity.className}</span></div>
      <span className="activity-due">{formatDue(activity.due)}</span>
      <span className={`status ${activity.status === 'Aprovada' ? 'status-approved' : activity.status === 'Recusada' ? 'status-rejected' : 'status-pending'}`}><i />{activity.status}</span>
      {allowActions && !isProfessor && activity.status === 'Pendente' && <div className="approval-actions"><button type="button" className="text-action approve-action" onClick={() => updateActivityStatus(activity.id, 'Aprovada')}>Aprovar</button><button type="button" className="text-action reject-action" onClick={() => updateActivityStatus(activity.id, 'Recusada')}>Recusar</button></div>}
      {allowManagement && canManageActivities && <div className="row-actions"><button className="row-action" type="button" title="Editar atividade" aria-label={`Editar atividade ${activity.title}`} onClick={() => openActivityForm(activity)}><Icon name="edit" size={15} /></button><button className="row-action row-action-delete" type="button" title="Excluir atividade" aria-label={`Excluir atividade ${activity.title}`} onClick={() => deleteActivity(activity)}><Icon name="trash" size={15} /></button></div>}
    </article>)}</div>
  }

  function renderDashboard() {
    return <>
      <div className="welcome-banner"><div><span className="welcome-kicker">TERÇA-FEIRA, 27 DE OUTUBRO DE 2026</span><h2>Bom dia, {accountName} <span>✦</span></h2><p>Acompanhe o que está acontecendo na sua escola hoje.</p></div><div className="welcome-art" aria-hidden="true"><div className="art-sun" /><div className="art-book"><span /><span /><span /></div><div className="art-pencil" /></div></div>
      <div className="metrics-grid">
        <MetricCard label="Alunos matriculados" value={visibleStudents.length + 1248} note="Em 24 turmas ativas" icon="users" tone="metric-blue" trend="↑ 8,2%" />
        <MetricCard label="Atividades criadas" value={visibleActivities.length + 32} note="Neste mês letivo" icon="book" tone="metric-lilac" trend="↑ 12,4%" />
        <MetricCard label="Lançamentos pendentes" value={pendingCount + pendingGradeCount + 6} note="Precisam de atenção" icon="chart" tone="metric-orange" trend="3 recentes" />
        <MetricCard label="Aprovados no mês" value={approvedCount + 86} note="Bom trabalho, equipe!" icon="check" tone="metric-green" trend="↑ 6,8%" />
      </div>
      <div className="dashboard-grid">
        <section className="panel students-panel"><div className="panel-heading"><div><p className="eyebrow">COMUNIDADE ESCOLAR</p><h3>Alunos recentes</h3></div><button className="link-button" onClick={() => changePage('Alunos')}>Ver todos <Icon name="arrow" size={15} /></button></div>{renderStudents(false)}</section>
        <section className="panel activity-panel"><div className="panel-heading"><div><p className="eyebrow">ACOMPANHAMENTO</p><h3>Atividades recentes</h3></div><button className="link-button" onClick={() => changePage('Atividades')}>Ver todas <Icon name="arrow" size={15} /></button></div>{renderActivities(visibleActivities.slice(0, 3))}</section>
      </div>
      <section className="panel overview-panel"><div className="panel-heading"><div><p className="eyebrow">VISÃO GERAL</p><h3>Resumo do período letivo</h3></div><span className="period-label">2º semestre · 2026</span></div><div className="overview-content"><div className="overview-copy"><strong>87<span>%</span></strong><p>de presença média<br />nas turmas</p><span className="positive-note">↑ 2,4% em relação ao mês passado</span></div><div className="bar-chart" aria-label="Frequência média semanal"><div className="chart-labels"><span>Frequência média por semana</span><span>Meta: 90%</span></div><div className="chart-bars">{[{ d: 'Seg', h: 72 }, { d: 'Ter', h: 88 }, { d: 'Qua', h: 63 }, { d: 'Qui', h: 94 }, { d: 'Sex', h: 79 }].map((bar) => <div className="chart-column" key={bar.d}><div className="chart-track"><span style={{ height: `${bar.h}%` }} /></div><small>{bar.d}</small></div>)}</div></div></div></section>
    </>
  }

  function renderGrades() {
    return <><SectionTitle eyebrow="ACOMPANHAMENTO PEDAGÓGICO" title="Notas e faltas" description="Consulte médias e registre avaliações por aluno e período." action={canEnterGrades ? addButton('Novo lançamento', () => openGradeForm()) : null} />
      {isProfessor && !availableClasses.length && <p className="recovery-policy-notice" role="note">Nenhuma turma está associada a esta conta. Solicite à administração a vinculação das suas turmas para lançar notas e faltas.</p>}
      <section className="panel full-panel directory-panel academic-panel">
        <div className="panel-heading"><div><h3>Resumo acadêmico</h3><p className="panel-subtitle">A média atualiza com notas numéricas registradas; avaliações devolvidas ficam fora do cálculo.</p></div><button className="button button-quiet" type="button" onClick={() => setAcademicFilters({ studentId: '', className: '', subject: '', status: '' })}>Limpar filtros</button></div>
        <GradeFilters filters={academicFilters} onChange={setAcademicFilters} students={visibleStudents} records={visibleGradeEntries} activities={visibleActivities} statusOptions={academicStatuses} />
        <p className="recovery-policy-notice" role="note"><strong>Regra de recuperação pendente:</strong> o projeto não define uma fórmula. A nota de recuperação é armazenada, mas a situação permanece “Recuperação” até a instituição definir o cálculo; não é possível determinar “Reprovado” automaticamente.</p>
        <AcademicSummaryTable summaries={filteredAcademicSummaries} students={visibleStudents} onRecovery={openRecoveryForm} canRecover={canEnterGrades} />
      </section>
      <section className="panel full-panel directory-panel launch-panel">
        <div className="panel-heading"><div><h3>Lançamentos e aprovação</h3><p className="panel-subtitle">{visibleGradeEntries.length} avaliações · {pendingGradeCount} aguardando coordenação. Esse status é independente da situação acadêmica.</p></div><button className="button button-quiet" type="button" onClick={() => setGradeFilters({ studentId: '', className: '', subject: '', status: '' })}>Limpar filtros</button></div>
        <GradeFilters filters={gradeFilters} onChange={setGradeFilters} students={visibleStudents} records={visibleGradeEntries} activities={visibleActivities} />
        <GradeTable records={filteredGradeEntries} students={visibleStudents} activities={visibleActivities} canEdit={canEnterGrades} canApprove={canApproveGrades} canReopen={canReopenGrades} onEdit={openGradeForm} onSubmit={sendGradeForApproval} onApprove={openApprovalForm} onReturn={openReturnForm} onReopen={openReopenForm} />
      </section>
    </>
  }

  function renderProfile() {
    return <>
      <SectionTitle eyebrow="SUA CONTA" title="Meu Perfil" description="Atualize seus dados pessoais exibidos no EduControl." />
      <section className="panel full-panel profile-panel">
        <form className="modal-form profile-form" onSubmit={saveProfile}>
          <label>Nome exibido no sistema<input name="name" type="text" defaultValue={auth.user.name ?? ''} minLength="3" maxLength="100" autoComplete="name" required /></label>
          <label>Sexo<select name="sex" defaultValue={auth.user.sex ?? ''}><option value="">Não informar</option>{profileSexOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
          <label>Data de nascimento<input name="birthDate" type="date" defaultValue={auth.user.birthDate ?? ''} max={todayValue} /></label>
          {profileFeedback && <p className={profileFeedback.type === 'success' ? 'profile-success' : 'form-error'} role={profileFeedback.type === 'success' ? 'status' : 'alert'}>{profileFeedback.message}</p>}
          <div className="modal-actions"><button className="button button-primary" type="submit">Salvar alterações</button></div>
        </form>
      </section>
    </>
  }

  if (authLoading) return <main className="auth-loading" role="status">Verificando sua sessão...</main>
  if (!auth) return <LoginPage mode={authMode} initialError={authError} onSignIn={handleSignIn} />

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)} />}
      <Sidebar accountInitials={accountInitials} accountName={accountName} activePage={activePage} auth={auth} isOpen={sidebarOpen} onChangePage={changePage} onSignOut={handleSignOut} pendingCount={pendingCount + pendingGradeCount} />

      <main className="main-area">
        <header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" aria-label="Abrir menu" onClick={() => setSidebarOpen(true)}><span className="hamburger"><i /><i /><i /></span></button><span className="breadcrumb">Escola <b>/</b> <strong>{activePage}</strong></span></div><div className="topbar-actions"><label className="global-search"><Icon name="search" size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar aluno..." aria-label="Buscar aluno" /></label><div className="notification-wrapper"><button type="button" className="notification-button" aria-label={`Notificações${unreadNotificationCount ? `, ${unreadNotificationCount} não lidas` : ''}`} aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Icon name="bell" size={19} />{unreadNotificationCount > 0 && <span className="notification-badge">{unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}</span>}</button>{notificationsOpen && renderNotifications()}</div><div className="topbar-divider" /><div className="topbar-date"><span>Hoje</span><strong>27 out, 2026</strong></div></div></header>
        <div className="page-content">
          {auth.demo && <p className="demo-session-notice" role="note"><strong>Modo de demonstração:</strong> a verificação de credenciais ocorre no frontend e não protege dados. Conecte o backend de autenticação antes de usar em produção.</p>}
          {authError && <p className="auth-session-error" role="alert">{authError}</p>}
          {activePage === 'Painel' && <><SectionTitle eyebrow="VISÃO GERAL" title="Painel" description="Aqui está o resumo da sua escola." />{renderDashboard()}</>}
          {activePage === 'Alunos' && <><SectionTitle eyebrow="COMUNIDADE ESCOLAR" title="Alunos" description="Gerencie os alunos matriculados na sua escola." action={canManageStudents ? addButton('Novo aluno', () => openStudentForm()) : null} /><section className="panel full-panel directory-panel"><div className="panel-heading"><div><h3>Todos os alunos</h3><p className="panel-subtitle">{visibleStudents.length} alunos cadastrados</p></div><label className="table-search"><Icon name="search" size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filtrar alunos" /></label></div>{renderStudents()}</section></>}
          {activePage === 'Atividades' && <><SectionTitle eyebrow="ROTINA PEDAGÓGICA" title="Atividades" description="Crie atividades e acompanhe os lançamentos das turmas." action={canManageActivities ? addButton('Nova atividade', () => openActivityForm()) : null} />{isProfessor && !availableClasses.length && <p className="recovery-policy-notice" role="note">Nenhuma turma está associada a esta conta. Solicite à administração a vinculação das suas turmas para criar atividades.</p>}<section className="panel full-panel directory-panel"><div className="panel-heading"><div><h3>Atividades recentes</h3><p className="panel-subtitle">Acompanhe entregas e lançamentos da escola.</p></div><span className="period-label">{visibleActivities.length} atividades</span></div>{renderActivities(visibleActivities, false, true)}</section></>}
          {activePage === 'Notas e Faltas' && renderGrades()}
          {activePage === 'Aprovações' && <><SectionTitle eyebrow="CENTRAL DE REVISÃO" title="Aprovações" description="Revise os lançamentos acadêmicos e as atividades da escola." /><section className="panel full-panel directory-panel"><div className="panel-heading"><div><h3>Fila de aprovações</h3><p className="panel-subtitle">{pendingGradeCount} notas e faltas · {pendingCount} atividades pendentes.</p></div><span className="status status-pending"><i />{pendingGradeCount + pendingCount} pendentes</span></div><div className="approval-tabs" role="tablist" aria-label="Tipo de aprovação"><button type="button" role="tab" aria-selected={approvalTab === 'grades'} className={approvalTab === 'grades' ? 'approval-tab-active' : ''} onClick={() => setApprovalTab('grades')}>Notas e faltas</button><button type="button" role="tab" aria-selected={approvalTab === 'activities'} className={approvalTab === 'activities' ? 'approval-tab-active' : ''} onClick={() => setApprovalTab('activities')}>Atividades</button></div>{approvalTab === 'grades' ? <><GradeFilters filters={gradeFilters} onChange={setGradeFilters} students={visibleStudents} records={visibleGradeEntries} activities={visibleActivities} /><GradeTable records={filteredGradeEntries} students={visibleStudents} activities={visibleActivities} canEdit={canEnterGrades} canApprove={canApproveGrades} canReopen={canReopenGrades} onEdit={openGradeForm} onSubmit={sendGradeForApproval} onApprove={openApprovalForm} onReturn={openReturnForm} onReopen={openReopenForm} /></> : renderActivities(visibleActivities, true, true)}</section></>}
          {activePage === 'Meu Perfil' && renderProfile()}
        </div>
      </main>
      {modal === 'student' && <Modal title={studentToEdit ? 'Editar aluno' : 'Cadastrar aluno'} onClose={closeModal}><StudentForm student={studentToEdit} todayValue={todayValue} error={formError} onSubmit={addStudent} onCancel={closeModal} /></Modal>}
      {modal === 'activity' && <Modal title={activityToEdit ? 'Editar atividade' : 'Criar atividade'} onClose={closeModal}>
        <form className="modal-form" onSubmit={addActivity}>
          <label>Nome da atividade<input name="title" defaultValue={activityToEdit?.title ?? ''} placeholder="Ex.: Exercícios de revisão" minLength="3" maxLength="120" required /></label>
          <label>Disciplina<input name="subject" defaultValue={activityToEdit?.subject ?? ''} placeholder="Ex.: Matemática" minLength="2" maxLength="80" required /></label>
          <label>Turma<select name="className" required defaultValue={activityToEdit?.className ?? ''}><option value="" disabled>Selecione uma turma</option>{activityToEdit?.className && !availableClasses.includes(activityToEdit.className) && <option>{activityToEdit.className}</option>}{availableClasses.map((className) => <option key={className}>{className}</option>)}</select></label>
          <label>Período letivo<select name="period" required defaultValue={activityToEdit?.period ?? defaultAcademicPeriod}><option>2026 · 1º semestre</option><option>2026 · 2º semestre</option><option>2027 · 1º semestre</option><option>2027 · 2º semestre</option></select></label>
          <label className="checkbox-field"><input name="requiredAssessment" type="checkbox" defaultChecked={activityToEdit?.requiredAssessment ?? false} /> Avaliação obrigatória</label>
          <label>Prazo<input name="due" type="datetime-local" defaultValue={activityToEdit?.due?.slice(0, 16) ?? ''} required /></label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button className="button button-primary" type="submit">{activityToEdit ? 'Salvar alterações' : 'Criar atividade'}</button></div>
        </form>
      </Modal>}
      {modal === 'gradeEntry' && <Modal title={gradeToEdit ? 'Editar lançamento' : 'Novo lançamento'} onClose={closeModal}><GradeEntryForm entry={gradeToEdit} students={visibleStudents} activities={visibleActivities} error={formError} onSubmit={submitGradeEntry} onCancel={closeModal} /></Modal>}
      {modal === 'gradeApprove' && gradeToReview && <Modal title="Aprovar lançamento" onClose={closeModal}><form className="modal-form" onSubmit={approveGrade}><p className="grade-approval-message">Ao aprovar, a nota e as faltas ficam bloqueadas para edição. A reabertura depende de permissão específica.</p>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button type="submit" className="button button-primary">Confirmar aprovação</button></div></form></Modal>}
      {modal === 'gradeReturn' && gradeToReview && <Modal title="Devolver lançamento" onClose={closeModal}><form className="modal-form" onSubmit={returnGrade}><label>Justificativa<textarea name="justification" minLength="8" maxLength="500" rows="4" placeholder="Explique o que precisa ser corrigido" required /></label>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button type="submit" className="button button-primary">Devolver para correção</button></div></form></Modal>}
      {modal === 'gradeReopen' && gradeToReview && <Modal title="Reabrir lançamento aprovado" onClose={closeModal}><form className="modal-form" onSubmit={reopenGrade}><p className="grade-approval-message">A reabertura autoriza edição e será registrada com sua justificativa.</p><label>Justificativa da reabertura<textarea name="justification" minLength="8" maxLength="500" rows="4" placeholder="Informe o motivo da reabertura" required /></label>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button type="submit" className="button button-primary">Autorizar reabertura</button></div></form></Modal>}
      {modal === 'recoveryGrade' && summaryToRecover && <Modal title={summaryToRecover.recoveryGrade === null ? 'Lançar nota de recuperação' : 'Atualizar nota de recuperação'} onClose={closeModal}><form className="modal-form" onSubmit={saveRecoveryGrade}><p className="grade-approval-message">{students.find((student) => student.id === summaryToRecover.studentId)?.name} · {summaryToRecover.className} · {summaryToRecover.subject} · {summaryToRecover.period}</p><p className="recovery-policy-notice" role="note">A fórmula de recuperação não está definida no projeto. A nota será salva, mas a situação permanecerá “Recuperação”.</p><label>Nota da recuperação<input name="grade" type="number" min="0" max="10" step="0.01" defaultValue={summaryToRecover.recoveryGrade ?? ''} required /></label>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button type="submit" className="button button-primary">Salvar nota</button></div></form></Modal>}
    </div>
  )
}

export default App
