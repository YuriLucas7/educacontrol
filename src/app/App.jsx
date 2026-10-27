import { useEffect, useMemo, useState } from 'react'
import Login from '../features/auth/Login.jsx'
import { authMode, restoreSession, signIn, signOut } from '../services/authService.js'

const initialStudents = [
  { id: 'student-sofia', name: 'Sofia Martins', email: 'sofia.martins@email.com', className: '9º A', initials: 'SM', color: 'coral' },
  { id: 'student-gabriel', name: 'Gabriel Costa', email: 'gabriel.costa@email.com', className: '8º B', initials: 'GC', color: 'blue' },
  { id: 'student-beatriz', name: 'Beatriz Almeida', email: 'beatriz.almeida@email.com', className: '9º A', initials: 'BA', color: 'gold' },
  { id: 'student-lucas', name: 'Lucas Ferreira', email: 'lucas.ferreira@email.com', className: '7º C', initials: 'LF', color: 'green' },
  { id: 'student-mariana', name: 'Mariana Oliveira', email: 'mariana.oliveira@email.com', className: '8º A', initials: 'MO', color: 'lilac' },
]

const initialActivities = [
  { id: 'activity-equations', title: 'Revisão de equações', subject: 'Matemática', className: '9º A', period: '2026 · 2º semestre', requiredAssessment: true, due: '2026-10-27T14:30', status: 'Pendente', icon: '∑', tone: 'lavender' },
  { id: 'activity-reading', title: 'Leitura: capítulo 8', subject: 'Português', className: '8º B', period: '2026 · 2º semestre', requiredAssessment: true, due: '2026-10-27T16:00', status: 'Aprovada', icon: 'Aa', tone: 'mint' },
  { id: 'activity-density', title: 'Experimento de densidade', subject: 'Ciências', className: '7º C', period: '2026 · 2º semestre', requiredAssessment: true, due: '2026-10-28T10:00', status: 'Pendente', icon: '◉', tone: 'peach' },
  { id: 'activity-map', title: 'Mapa do Brasil', subject: 'Geografia', className: '9º A', period: '2026 · 2º semestre', requiredAssessment: false, due: '2026-10-28T09:00', status: 'Aprovada', icon: '⌖', tone: 'sky' },
]

const studentStorageKey = 'educontrol.students'
const activityStorageKey = 'educontrol.activities'
const gradeEntryStorageKey = 'educontrol.gradeEntries'
const recoveryGradeStorageKey = 'educontrol.recoveryGrades'
const notificationStorageKey = 'educontrol.notifications'
const defaultAcademicPeriod = '2026 · 2º semestre'
const academicStatuses = ['Em andamento', 'Aprovado', 'Recuperação', 'Reprovado']
const profileSexOptions = [
  { value: 'feminino', label: 'Feminino' },
  { value: 'masculino', label: 'Masculino' },
  { value: 'nao-binario', label: 'Não binário' },
  { value: 'prefiro-nao-informar', label: 'Prefiro não informar' },
]

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function normalizeRole(value) {
  return typeof value === 'string'
    ? value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
    : ''
}

function readAssignedClasses(user) {
  const classes = user?.classes ?? user?.classNames ?? user?.turmas ?? user?.classrooms
  if (!Array.isArray(classes)) return null
  return [...new Set(classes.map((item) => {
    if (typeof item === 'string') return item.trim()
    if (item && typeof item === 'object') return String(item.className ?? item.name ?? item.label ?? '').trim()
    return ''
  }).filter(Boolean))]
}

function calculateStudentAge(birthDate, todayValue) {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null
  const [year, month, day] = birthDate.split('-').map(Number)
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1] || birthDate > todayValue) return null
  const [todayYear, todayMonth, todayDay] = todayValue.split('-').map(Number)
  let age = todayYear - year
  if (todayMonth < month || (todayMonth === month && todayDay < day)) age -= 1
  return age
}

function formatStudentBirthDate(birthDate) {
  if (calculateStudentAge(birthDate, '9999-12-31') === null) return '—'
  const [year, month, day] = birthDate.split('-')
  return `${day}/${month}/${year}`
}

function profileStorageKey(email) {
  return `educontrol.profile.${encodeURIComponent(email.trim().toLowerCase())}`
}

function restoreLocalProfile(session) {
  const email = session?.user?.email
  if (!email) return session

  try {
    const stored = window.localStorage.getItem(profileStorageKey(email))
    if (!stored) return session
    const profile = JSON.parse(stored)
    if (!profile || typeof profile !== 'object' || Array.isArray(profile)) return session
    const name = typeof profile.name === 'string' ? profile.name.trim() : ''
    const sex = profileSexOptions.some((option) => option.value === profile.sex) ? profile.sex : ''
    const birthDate = typeof profile.birthDate === 'string' ? profile.birthDate : ''
    const parsedBirthDate = birthDate ? new Date(`${birthDate}T00:00:00Z`) : null
    const validBirthDate = birthDate && /^\d{4}-\d{2}-\d{2}$/.test(birthDate)
      && Number.isFinite(parsedBirthDate?.getTime())
      && parsedBirthDate.toISOString().slice(0, 10) === birthDate
    const localName = name.length >= 3 && name.length <= 100 ? name : session.user.name
    return { ...session, user: { ...session.user, name: localName, sex, birthDate: validBirthDate ? birthDate : '' } }
  } catch (error) {
    console.error('Não foi possível carregar o perfil local.', error)
    return session
  }
}

function readCollection(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    if (stored === null) return fallback
    const collection = JSON.parse(stored)
    if (!Array.isArray(collection)) return fallback
    return collection.filter((item) => item && typeof item === 'object').map((item) => {
      const defaults = key === activityStorageKey ? fallback.find((defaultItem) => defaultItem.id === item.id) : null
      const needsActivityMetadataMigration = Boolean(defaults) && item.assessmentMetadataVersion !== 1
      return {
        ...item,
        id: item.id ?? createId(),
        ...(key === notificationStorageKey ? {
          eventKey: typeof item.eventKey === 'string' ? item.eventKey : `legacy:${item.id ?? createId()}`,
          title: typeof item.title === 'string' ? item.title : 'Notificação',
          message: typeof item.message === 'string' ? item.message : '',
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
          read: item.read === true,
        } : {}),
        ...(key === activityStorageKey ? {
          period: item.period || defaults?.period || defaultAcademicPeriod,
          requiredAssessment: needsActivityMetadataMigration ? defaults.requiredAssessment === true : item.requiredAssessment === true,
          assessmentMetadataVersion: 1,
        } : {}),
      }
    })
  } catch {
    return fallback
  }
}

function academicGroupKey(record) {
  return JSON.stringify([record.studentId, record.className, record.subject, record.period])
}

function buildAcademicSummaries(gradeEntries, activities, students, recoveryGrades) {
  const groups = new Map()
  const addGroup = (studentId, className, subject, period) => {
    const key = academicGroupKey({ studentId, className, subject, period })
    if (!groups.has(key)) groups.set(key, { key, studentId, className, subject, period })
  }

  gradeEntries.forEach((entry) => addGroup(entry.studentId, entry.className, entry.subject, entry.period))
  activities.filter((activity) => activity.requiredAssessment).forEach((activity) => {
    students.filter((student) => student.className === activity.className).forEach((student) => addGroup(student.id, activity.className, activity.subject, activity.period || defaultAcademicPeriod))
  })

  return [...groups.values()].map((group) => {
    const entries = gradeEntries.filter((entry) => academicGroupKey(entry) === group.key)
    const requiredActivities = activities.filter((activity) => activity.requiredAssessment && activity.className === group.className && activity.subject === group.subject && (activity.period || defaultAcademicPeriod) === group.period)
    const validEntries = entries.filter((entry) => entry.status !== 'Devolvido' && Number.isFinite(Number(entry.grade)) && entry.grade !== '' && entry.grade !== null)
    const average = validEntries.length ? validEntries.reduce((total, entry) => total + Number(entry.grade), 0) / validEntries.length : null
    const completedRequiredCount = requiredActivities.filter((activity) => entries.some((entry) => entry.activityId === activity.id && entry.status !== 'Devolvido' && Number.isFinite(Number(entry.grade)) && entry.grade !== '' && entry.grade !== null)).length
    const pendingRequired = completedRequiredCount < requiredActivities.length
    const situation = average === null || pendingRequired ? 'Em andamento' : average >= 7 ? 'Aprovado' : 'Recuperação'
    const recovery = recoveryGrades.find((item) => item.key === group.key)
    const totalAbsences = validEntries.reduce((total, entry) => total + (Number.isInteger(entry.absences) ? entry.absences : 0), 0)
    return { ...group, entries, requiredCount: requiredActivities.length, completedRequiredCount, pendingRequired, validCount: validEntries.length, totalAbsences, average, situation, recoveryGrade: recovery?.grade ?? null }
  })
}

function formatDue(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return value
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}

function formatNotificationDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(date)
}

const initialGradeEntries = [
  { id: 'grade-entry-sofia', studentId: 'student-sofia', className: '9º A', subject: 'Matemática', activityId: 'activity-equations', period: '2026 · 2º semestre', grade: 8.5, absences: 1, status: 'Pendente' },
  { id: 'grade-entry-gabriel', studentId: 'student-gabriel', className: '8º B', subject: 'Português', activityId: 'activity-reading', period: '2026 · 2º semestre', grade: 7, absences: 2, status: 'Aprovado' },
  { id: 'grade-entry-beatriz', studentId: 'student-beatriz', className: '9º A', subject: 'Geografia', activityId: 'activity-map', period: '2026 · 2º semestre', grade: 9.2, absences: 0, status: 'Devolvido', justification: 'Confira o total de faltas antes de reenviar.' },
  { id: 'grade-entry-lucas', studentId: 'student-lucas', className: '7º C', subject: 'Ciências', activityId: 'activity-density', period: '2026 · 2º semestre', grade: 6.8, absences: 3, status: 'Rascunho' },
]

const gradeStatuses = ['Rascunho', 'Pendente', 'Aprovado', 'Devolvido']

const navigation = [
  { label: 'Painel', icon: 'grid' },
  { label: 'Meu Perfil', icon: 'user' },
  { label: 'Alunos', icon: 'users' },
  { label: 'Atividades', icon: 'book' },
  { label: 'Notas e Faltas', icon: 'chart' },
  { label: 'Aprovações', icon: 'check' },
]

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /></>,
    check: <><path d="M9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>,
    user: <><path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="8" r="4" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2M19 6l-1 14H6L5 6" /><path d="M10 11v5M14 11v5" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function Avatar({ initials, color = 'blue', small = false }) {
  return <span className={`avatar avatar-${color}${small ? ' avatar-small' : ''}`}>{initials}</span>
}

function MetricCard({ label, value, note, icon, tone, trend }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon name={icon} size={19} /></div>
      <p className="metric-label">{label}</p>
      <div className="metric-bottom"><strong>{value}</strong><span className="metric-trend">{trend}</span></div>
      <p className="metric-note">{note}</p>
    </article>
  )
}

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="section-title">
      <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p className="section-description">{description}</p></div>
      {action}
    </div>
  )
}

function GradeFilters({ filters, onChange, students, records, activities, statusOptions = gradeStatuses }) {
  const classes = [...new Set([...students.map((student) => student.className), ...records.map((record) => record.className)])].sort()
  const subjects = [...new Set([...activities.map((activity) => activity.subject), ...records.map((record) => record.subject)])].sort()

  function updateFilter(event) {
    onChange({ ...filters, [event.target.name]: event.target.value })
  }

  return (
    <div className="grade-filters">
      <label>Aluno<select name="studentId" value={filters.studentId} onChange={updateFilter}><option value="">Todos os alunos</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select></label>
      <label>Turma<select name="className" value={filters.className} onChange={updateFilter}><option value="">Todas as turmas</option>{classes.map((className) => <option key={className}>{className}</option>)}</select></label>
      <label>Disciplina<select name="subject" value={filters.subject} onChange={updateFilter}><option value="">Todas as disciplinas</option>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
      <label>Status<select name="status" value={filters.status} onChange={updateFilter}><option value="">Todos os status</option>{statusOptions.map((status) => <option key={status}>{status}</option>)}</select></label>
    </div>
  )
}

function GradeTable({ records, students, activities, canEdit, canApprove, canReopen, onEdit, onSubmit, onApprove, onReturn, onReopen }) {
  return (
    <div className="table-wrap"><table className="grade-table"><thead><tr><th>Aluno</th><th>Turma</th><th>Disciplina</th><th>Atividade</th><th>Período letivo</th><th>Nota</th><th>Faltas</th><th>Status</th><th>Ações</th></tr></thead><tbody>
      {records.map((record) => {
        const student = students.find((item) => item.id === record.studentId)
        const activity = activities.find((item) => item.id === record.activityId)
        const editable = record.status === 'Rascunho' || record.status === 'Devolvido'
        return <tr key={record.id}>
          <td>{student?.name ?? 'Aluno removido'}</td><td>{record.className}</td><td>{record.subject}</td><td>{activity?.title ?? 'Atividade removida'}</td><td>{record.period}</td><td><strong className="grade-value">{Number(record.grade).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</strong></td><td>{record.absences}</td>
          <td><span className={`status grade-status-${record.status.toLowerCase()}`}><i />{record.status}</span>{record.justification && <small className="grade-review-note">Devolvido: {record.justification}</small>}{record.reopenJustification && <small className="grade-review-note">Reaberto: {record.reopenJustification}</small>}</td>
          <td><div className="grade-row-actions">
            {editable && canEdit && <button className="text-action approve-action" type="button" onClick={() => onEdit(record)}>{record.status === 'Devolvido' ? 'Corrigir' : 'Editar'}</button>}
            {editable && canEdit && <button className="text-action approve-action" type="button" onClick={() => onSubmit(record)}>Enviar</button>}
            {record.status === 'Pendente' && canApprove && <><button className="text-action approve-action" type="button" onClick={() => onApprove(record)}>Aprovar</button><button className="text-action reject-action" type="button" onClick={() => onReturn(record)}>Devolver</button></>}
            {record.status === 'Pendente' && !canApprove && <span className="locked-note">Aguardando revisor</span>}
            {record.status === 'Aprovado' && canReopen && <button className="text-action reject-action" type="button" onClick={() => onReopen(record)}>Reabrir</button>}
            {record.status === 'Aprovado' && !canReopen && <span className="locked-note">Bloqueado</span>}
          </div></td>
        </tr>
      })}
      {!records.length && <tr><td className="empty-cell" colSpan="9">Nenhum lançamento corresponde aos filtros.</td></tr>}
    </tbody></table></div>
  )
}

function AcademicSummaryTable({ summaries, students, onRecovery, canRecover }) {
  return (
    <div className="table-wrap"><table className="academic-summary-table"><thead><tr><th>Aluno</th><th>Turma</th><th>Disciplina</th><th>Período</th><th>Média atual</th><th>Faltas aprovadas</th><th>Avaliações obrigatórias</th><th>Situação acadêmica</th><th>Recuperação</th></tr></thead><tbody>
      {summaries.map((summary) => {
        const student = students.find((item) => item.id === summary.studentId)
        const situationClass = summary.situation.toLowerCase().replaceAll(' ', '-')
        return <tr key={summary.key}><td>{student?.name ?? 'Aluno removido'}</td><td>{summary.className}</td><td>{summary.subject}</td><td>{summary.period}</td><td>{summary.average === null ? '—' : summary.average.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}</td><td>{summary.totalAbsences}</td><td>{summary.completedRequiredCount} / {summary.requiredCount}{summary.pendingRequired && <small className="grade-review-note">Pendentes ou sem nota válida</small>}</td><td><span className={`status academic-status-${situationClass}`}><i />{summary.situation}</span></td><td>{summary.situation === 'Recuperação' ? <div className="recovery-cell">{summary.recoveryGrade === null ? <span>Não lançada</span> : <strong>{summary.recoveryGrade.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}</strong>}{canRecover && <button type="button" className="text-action approve-action" onClick={() => onRecovery(summary)}>{summary.recoveryGrade === null ? 'Lançar nota' : 'Atualizar'}</button>}</div> : '—'}</td></tr>
      })}
      {!summaries.length && <tr><td className="empty-cell" colSpan="9">Nenhum resultado corresponde aos filtros.</td></tr>}
    </tbody></table></div>
  )
}

function StudentForm({ student, todayValue, error, onSubmit, onCancel }) {
  const [birthDate, setBirthDate] = useState(student?.birthDate ?? '')
  const age = calculateStudentAge(birthDate, todayValue)
  const sexOptions = [
    { value: 'feminino', label: 'Feminino' },
    { value: 'masculino', label: 'Masculino' },
    { value: 'outro', label: 'Outro' },
    { value: 'prefiro-nao-informar', label: 'Prefiro não informar' },
  ]

  return <form className="modal-form" onSubmit={onSubmit}>
    <label>Nome completo<input name="name" defaultValue={student?.name ?? ''} placeholder="Ex.: Maria Silva" minLength="3" maxLength="100" autoComplete="name" required /></label>
    <label>E-mail<input name="email" type="email" defaultValue={student?.email ?? ''} placeholder="aluno@email.com" maxLength="254" autoComplete="email" required /></label>
    <label>Turma<select name="className" required defaultValue={student?.className ?? ''}><option value="" disabled>Selecione uma turma</option>{student?.className && !['7º C', '8º A', '8º B', '9º A'].includes(student.className) && <option>{student.className}</option>}<option>7º C</option><option>8º A</option><option>8º B</option><option>9º A</option></select></label>
    <label>Data de nascimento<input name="birthDate" type="date" value={birthDate} max={todayValue} onChange={(event) => setBirthDate(event.target.value)} /></label>
    <label>Idade<input type="text" value={age === null ? '—' : `${age} anos`} readOnly aria-label="Idade calculada" /></label>
    <label>Sexo<select name="sex" defaultValue={student?.sex ?? ''}><option value="">Não informar</option>{sexOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancelar</button><button className="button button-primary" type="submit">{student ? 'Salvar alterações' : 'Cadastrar aluno'}</button></div>
  </form>
}

function GradeEntryForm({ entry, students, activities, error, onSubmit, onCancel }) {
  const classes = [...new Set([...students.map((student) => student.className), ...activities.map((activity) => activity.className)])].sort()
  const subjects = [...new Set(activities.map((activity) => activity.subject))].sort()
  const [selectedClass, setSelectedClass] = useState(entry?.className ?? '')
  const [selectedSubject, setSelectedSubject] = useState(entry?.subject ?? '')
  const [selectedPeriod, setSelectedPeriod] = useState(entry?.period ?? '')
  const [selectedActivityId, setSelectedActivityId] = useState(entry?.activityId ?? '')
  const activitiesForSelection = activities.filter((activity) => activity.subject === selectedSubject && activity.className === selectedClass)
  const availablePeriods = [...new Set(activitiesForSelection.map((activity) => activity.period || defaultAcademicPeriod))]
  const matchingActivities = activitiesForSelection.filter((activity) => (activity.period || defaultAcademicPeriod) === selectedPeriod)

  function changeClass(event) {
    const nextClass = event.target.value
    setSelectedClass(nextClass)
    const compatibleActivities = activities.filter((activity) => activity.subject === selectedSubject && activity.className === nextClass)
    if (!compatibleActivities.some((activity) => (activity.period || defaultAcademicPeriod) === selectedPeriod)) {
      setSelectedPeriod('')
      setSelectedActivityId('')
    } else if (!compatibleActivities.some((activity) => activity.id === selectedActivityId && (activity.period || defaultAcademicPeriod) === selectedPeriod)) {
      setSelectedActivityId('')
    }
  }

  function changeSubject(event) {
    const nextSubject = event.target.value
    setSelectedSubject(nextSubject)
    const compatibleActivities = activities.filter((activity) => activity.subject === nextSubject && activity.className === selectedClass)
    if (!compatibleActivities.some((activity) => (activity.period || defaultAcademicPeriod) === selectedPeriod)) {
      setSelectedPeriod('')
      setSelectedActivityId('')
    } else if (!compatibleActivities.some((activity) => activity.id === selectedActivityId && (activity.period || defaultAcademicPeriod) === selectedPeriod)) {
      setSelectedActivityId('')
    }
  }

  function changePeriod(event) {
    const nextPeriod = event.target.value
    setSelectedPeriod(nextPeriod)
    if (!activitiesForSelection.some((activity) => activity.id === selectedActivityId && (activity.period || defaultAcademicPeriod) === nextPeriod)) {
      setSelectedActivityId('')
    }
  }

  return (
    <form className="modal-form grade-entry-form" onSubmit={onSubmit}>
      <label>Aluno<select name="studentId" required defaultValue={entry?.studentId ?? ''}><option value="" disabled>Selecione um aluno</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select></label>
      <div className="grade-form-grid">
        <label>Turma<select name="className" required value={selectedClass} onChange={changeClass}><option value="" disabled>Selecione</option>{classes.map((className) => <option key={className}>{className}</option>)}</select></label>
        <label>Disciplina<select name="subject" required value={selectedSubject} onChange={changeSubject}><option value="" disabled>Selecione</option>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
      </div>
      <label>Período letivo<select name="period" required value={selectedPeriod} onChange={changePeriod} disabled={!activitiesForSelection.length}><option value="" disabled>{activitiesForSelection.length ? 'Selecione o período' : 'Selecione turma e disciplina'}</option>{availablePeriods.map((period) => <option key={period}>{period}</option>)}</select></label>
      <label>Atividade<select name="activityId" required value={selectedActivityId} onChange={(event) => setSelectedActivityId(event.target.value)} disabled={!selectedPeriod}><option value="" disabled>{selectedPeriod ? matchingActivities.length ? 'Selecione uma atividade' : 'Nenhuma atividade para este período' : 'Selecione primeiro um período'}</option>{matchingActivities.map((activity) => <option key={activity.id} value={activity.id}>{activity.title}{activity.requiredAssessment ? ' · Obrigatória' : ''}</option>)}</select></label>
      <div className="grade-form-grid">
        <label>Nota (0 a 10)<input name="grade" type="number" min="0" max="10" step="0.01" defaultValue={entry?.grade ?? ''} required /></label>
        <label>Quantidade de faltas<input name="absences" type="number" min="0" max="3650" step="1" defaultValue={entry?.absences ?? ''} required /></label>
      </div>
      {entry?.justification && <p className="grade-return-context"><strong>Motivo da devolução:</strong> {entry.justification}</p>}
      {entry?.reopenJustification && <p className="grade-return-context"><strong>Motivo da reabertura:</strong> {entry.reopenJustification}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-actions grade-form-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancelar</button><button type="submit" name="targetStatus" value="Rascunho" className="button button-quiet">Salvar rascunho</button><button type="submit" name="targetStatus" value="Pendente" className="button button-primary">Enviar para aprovação</button></div>
    </form>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><div><p className="eyebrow">EDUControl</p><h2 id="modal-title">{title}</h2></div><button className="icon-button" type="button" aria-label="Fechar" onClick={onClose}><Icon name="close" /></button></div>
        {children}
      </section>
    </div>
  )
}

function App() {
  const [auth, setAuth] = useState(null)
  const [authLoading, setAuthLoading] = useState(authMode !== 'demo')
  const [authError, setAuthError] = useState('')
  const [activePage, setActivePage] = useState('Painel')
  const [students, setStudents] = useState(() => readCollection(studentStorageKey, initialStudents))
  const [activities, setActivities] = useState(() => readCollection(activityStorageKey, initialActivities))
  const [gradeEntries, setGradeEntries] = useState(() => readCollection(gradeEntryStorageKey, initialGradeEntries))
  const [recoveryGrades, setRecoveryGrades] = useState(() => readCollection(recoveryGradeStorageKey, []))
  const [notifications, setNotifications] = useState(() => readCollection(notificationStorageKey, []))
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

  useEffect(() => {
    try {
      window.localStorage.setItem(studentStorageKey, JSON.stringify(students))
    } catch {
      return
    }
  }, [students])

  useEffect(() => {
    try {
      window.localStorage.setItem(activityStorageKey, JSON.stringify(activities))
    } catch {
      return
    }
  }, [activities])

  useEffect(() => {
    try {
      window.localStorage.setItem(gradeEntryStorageKey, JSON.stringify(gradeEntries))
    } catch {
      return
    }
  }, [gradeEntries])

  useEffect(() => {
    try {
      window.localStorage.setItem(recoveryGradeStorageKey, JSON.stringify(recoveryGrades))
    } catch {
      return
    }
  }, [recoveryGrades])

  useEffect(() => {
    try {
      window.localStorage.setItem(notificationStorageKey, JSON.stringify(notifications))
    } catch (error) {
      console.error('Não foi possível salvar as notificações.', error)
    }
  }, [notifications])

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
  if (!auth) return <Login mode={authMode} initialError={authError} onSignIn={handleSignIn} />

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar${sidebarOpen ? ' sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><span /><span /><span /></div><span>Edu<span className="brand-light">Control</span></span></div>
        <div className="school-switcher"><div className="school-avatar">IP</div><div><strong>Instituto Primavera</strong><span>Unidade Centro</span></div><span className="switch-chevron">⌄</span></div>
        <p className="nav-caption">MENU PRINCIPAL</p>
        <nav className="sidebar-nav" aria-label="Navegação principal">{navigation.map((item) => <button key={item.label} className={`nav-link${activePage === item.label ? ' nav-link-active' : ''}`} onClick={() => changePage(item.label)}><Icon name={item.icon} size={18} /><span>{item.label}</span>{item.label === 'Aprovações' && pendingCount + pendingGradeCount > 0 && <span className="nav-count">{pendingCount + pendingGradeCount}</span>}</button>)}</nav>
        <div className="sidebar-footer"><div className="help-box"><div className="help-icon">?</div><strong>Precisa de ajuda?</strong><span>Acesse nossa central de suporte.</span><button>Falar com suporte <Icon name="arrow" size={14} /></button></div><div className="profile-row"><button type="button" className="profile-link" onClick={() => changePage('Meu Perfil')}><Avatar initials={accountInitials} color="profile" /><span className="profile-details"><strong>{accountName}</strong><small>{auth.demo ? `Demonstração · ${auth.user?.role || 'Acesso geral'}` : 'Conta institucional'}</small></span></button><button type="button" aria-label="Sair da conta" title="Sair da conta" className="profile-menu" onClick={handleSignOut}><Icon name="logout" size={16} /></button></div></div>
      </aside>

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
