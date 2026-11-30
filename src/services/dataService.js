import { apiRequest } from './apiClient.js'

const initials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

export const mapClass = (item) => ({
  id: item.id,
  name: item.nome,
  year: item.ano,
  identifier: item.identificador,
  active: item.ativa,
})

export const mapStudent = (item) => ({
  id: item.id,
  name: item.nome,
  email: item.email,
  classId: item.turmaId,
  className: item.turma,
  birthDate: item.dataNascimento ?? '',
  sex: item.sexo ?? '',
  color: item.cor,
  initials: initials(item.nome),
})

export const mapActivity = (item) => ({
  id: item.id,
  title: item.titulo,
  subject: item.disciplina,
  classId: item.turmaId,
  className: item.turma,
  period: item.periodo,
  requiredAssessment: item.avaliacaoObrigatoria,
  due: item.prazo,
  status: item.status,
  icon: item.icone,
  tone: item.tom,
  createdBy: item.criadaPor,
})

export const mapGrade = (item) => ({
  id: item.id,
  studentId: item.alunoId,
  studentName: item.aluno,
  activityId: item.atividadeId,
  activityName: item.atividade,
  classId: item.turmaId,
  className: item.turma,
  subject: item.disciplina,
  period: item.periodo,
  grade:
    item.nota === null || item.nota === undefined ? null : Number(item.nota),
  absences: item.faltas,
  type: item.tipo ?? 'Avaliacao',
  classDate: item.dataAula ?? '',
  status: item.status,
  submittedAt: item.enviadoEm ?? '',
  justification: item.justificativa ?? '',
  reopenJustification: item.justificativaReabertura ?? '',
  reviewedBy: item.revisadoPor ?? '',
  reviewedAt: item.revisadoEm ?? '',
  createdBy: item.criadoPor,
})

export const mapRecovery = (item, classes) => {
  const className =
    classes.find((value) => value.id === item.turmaId)?.name ?? ''
  return {
    id: item.id,
    key: JSON.stringify([
      item.alunoId,
      className,
      item.disciplina,
      item.periodo,
    ]),
    studentId: item.alunoId,
    classId: item.turmaId,
    className,
    subject: item.disciplina,
    period: item.periodo,
    grade: Number(item.nota),
    recordedAt: item.registradaEm,
  }
}

export const mapNotification = (item) => ({
  id: item.id,
  eventKey: item.chaveEvento,
  title: item.titulo,
  message: item.mensagem,
  createdAt: item.criadaEm,
  read: item.lida,
})

export const mapSupportRequest = (item) => ({
  id: item.id,
  userId: item.usuarioId,
  user: item.usuario,
  category: item.categoria,
  reason: item.motivo,
  description: item.descricao,
  status: item.status,
  response: item.resposta ?? '',
  answeredBy: item.respondidoPor ?? '',
  createdAt: item.criadaEm,
  updatedAt: item.atualizadaEm,
})

export const schoolApi = {
  listClasses: async () => (await apiRequest('/api/classes')).map(mapClass),
  createClass: (body) =>
    apiRequest('/api/classes', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateClass: (id, body) =>
    apiRequest(`/api/classes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteClass: (id) => apiRequest(`/api/classes/${id}`, { method: 'DELETE' }),
  listStudents: async () => (await apiRequest('/api/students')).map(mapStudent),
  createStudent: (body) =>
    apiRequest('/api/students', { method: 'POST', body: JSON.stringify(body) }),
  updateStudent: (id, body) =>
    apiRequest(`/api/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteStudent: (id) =>
    apiRequest(`/api/students/${id}`, { method: 'DELETE' }),
  listActivities: async () =>
    (await apiRequest('/api/activities')).map(mapActivity),
  createActivity: (body) =>
    apiRequest('/api/activities', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateActivity: (id, body) =>
    apiRequest(`/api/activities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteActivity: (id) =>
    apiRequest(`/api/activities/${id}`, { method: 'DELETE' }),
  reviewActivity: (id, status) =>
    apiRequest(`/api/activities/${id}/review/${status}`, { method: 'POST' }),
}

export const gradeApi = {
  list: async () => (await apiRequest('/api/grade-entries')).map(mapGrade),
  create: (body) =>
    apiRequest('/api/grade-entries', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  update: (id, body) =>
    apiRequest(`/api/grade-entries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  remove: (id) => apiRequest(`/api/grade-entries/${id}`, { method: 'DELETE' }),
  submit: (id) =>
    apiRequest(`/api/grade-entries/${id}/submit`, { method: 'POST' }),
  approve: (id) =>
    apiRequest(`/api/grade-entries/${id}/approve`, { method: 'POST' }),
  return: (id, reason) =>
    apiRequest(`/api/grade-entries/${id}/return`, {
      method: 'POST',
      body: JSON.stringify({ justificativa: reason }),
    }),
  reopen: (id, reason) =>
    apiRequest(`/api/grade-entries/${id}/reopen`, {
      method: 'POST',
      body: JSON.stringify({ justificativa: reason }),
    }),
  listRecoveries: () => apiRequest('/api/recoveries'),
  saveRecovery: (body) =>
    apiRequest('/api/recoveries', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
}

export const notificationApi = {
  list: async () =>
    (await apiRequest('/api/notifications')).map(mapNotification),
  read: (id) => apiRequest(`/api/notifications/${id}/read`, { method: 'PUT' }),
  readAll: () => apiRequest('/api/notifications/read-all', { method: 'PUT' }),
  clear: () => apiRequest('/api/notifications', { method: 'DELETE' }),
}

export const supportApi = {
  list: async () =>
    (await apiRequest('/api/support-requests')).map(mapSupportRequest),
  create: (body) =>
    apiRequest('/api/support-requests', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  answer: (id, response) =>
    apiRequest(`/api/support-requests/${id}/answer`, {
      method: 'PUT',
      body: JSON.stringify({ resposta: response }),
    }),
  close: (id) =>
    apiRequest(`/api/support-requests/${id}/close`, { method: 'POST' }),
}
