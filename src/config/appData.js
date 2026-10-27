export const initialStudents = [
  { id: 'student-sofia', name: 'Sofia Martins', email: 'sofia.martins@email.com', className: '9º A', initials: 'SM', color: 'coral' },
  { id: 'student-gabriel', name: 'Gabriel Costa', email: 'gabriel.costa@email.com', className: '8º B', initials: 'GC', color: 'blue' },
  { id: 'student-beatriz', name: 'Beatriz Almeida', email: 'beatriz.almeida@email.com', className: '9º A', initials: 'BA', color: 'gold' },
  { id: 'student-lucas', name: 'Lucas Ferreira', email: 'lucas.ferreira@email.com', className: '7º C', initials: 'LF', color: 'green' },
  { id: 'student-mariana', name: 'Mariana Oliveira', email: 'mariana.oliveira@email.com', className: '8º A', initials: 'MO', color: 'lilac' },
]

export const initialActivities = [
  { id: 'activity-equations', title: 'Revisão de equações', subject: 'Matemática', className: '9º A', period: '2026 · 2º semestre', requiredAssessment: true, due: '2026-10-27T14:30', status: 'Pendente', icon: '∑', tone: 'lavender' },
  { id: 'activity-reading', title: 'Leitura: capítulo 8', subject: 'Português', className: '8º B', period: '2026 · 2º semestre', requiredAssessment: true, due: '2026-10-27T16:00', status: 'Aprovada', icon: 'Aa', tone: 'mint' },
  { id: 'activity-density', title: 'Experimento de densidade', subject: 'Ciências', className: '7º C', period: '2026 · 2º semestre', requiredAssessment: true, due: '2026-10-28T10:00', status: 'Pendente', icon: '◉', tone: 'peach' },
  { id: 'activity-map', title: 'Mapa do Brasil', subject: 'Geografia', className: '9º A', period: '2026 · 2º semestre', requiredAssessment: false, due: '2026-10-28T09:00', status: 'Aprovada', icon: '⌖', tone: 'sky' },
]

export const initialGradeEntries = [
  { id: 'grade-entry-sofia', studentId: 'student-sofia', className: '9º A', subject: 'Matemática', activityId: 'activity-equations', period: '2026 · 2º semestre', grade: 8.5, absences: 1, status: 'Pendente' },
  { id: 'grade-entry-gabriel', studentId: 'student-gabriel', className: '8º B', subject: 'Português', activityId: 'activity-reading', period: '2026 · 2º semestre', grade: 7, absences: 2, status: 'Aprovado' },
  { id: 'grade-entry-beatriz', studentId: 'student-beatriz', className: '9º A', subject: 'Geografia', activityId: 'activity-map', period: '2026 · 2º semestre', grade: 9.2, absences: 0, status: 'Devolvido', justification: 'Confira o total de faltas antes de reenviar.' },
  { id: 'grade-entry-lucas', studentId: 'student-lucas', className: '7º C', subject: 'Ciências', activityId: 'activity-density', period: '2026 · 2º semestre', grade: 6.8, absences: 3, status: 'Rascunho' },
]

export const storageKeys = {
  students: 'educontrol.students',
  activities: 'educontrol.activities',
  gradeEntries: 'educontrol.gradeEntries',
  recoveryGrades: 'educontrol.recoveryGrades',
  notifications: 'educontrol.notifications',
}

export const defaultAcademicPeriod = '2026 · 2º semestre'
export const academicStatuses = ['Em andamento', 'Aprovado', 'Recuperação', 'Reprovado']
export const gradeStatuses = ['Rascunho', 'Pendente', 'Aprovado', 'Devolvido']
export const profileSexOptions = [
  { value: 'feminino', label: 'Feminino' },
  { value: 'masculino', label: 'Masculino' },
  { value: 'nao-binario', label: 'Não binário' },
  { value: 'prefiro-nao-informar', label: 'Prefiro não informar' },
]
