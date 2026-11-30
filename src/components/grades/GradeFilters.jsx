import { gradeStatuses } from '../../config/appData.js'

export default function GradeFilters({
  filters,
  onChange,
  students,
  records,
  activities,
  statusOptions = gradeStatuses,
}) {
  const classes = [
    ...new Set([
      ...students.map((student) => student.className),
      ...records.map((record) => record.className),
    ]),
  ].sort()
  const subjects = [
    ...new Set([
      ...activities.map((activity) => activity.subject),
      ...records.map((record) => record.subject),
    ]),
  ].sort()

  function updateFilter(event) {
    onChange({ ...filters, [event.target.name]: event.target.value })
  }

  return (
    <div className="grade-filters">
      <label>
        Aluno
        <select
          name="studentId"
          value={filters.studentId}
          onChange={updateFilter}
        >
          <option value="">Todos os estudantes</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Turma
        <select
          name="className"
          value={filters.className}
          onChange={updateFilter}
        >
          <option value="">Todas as turmas</option>
          {classes.map((className) => (
            <option key={className}>{className}</option>
          ))}
        </select>
      </label>
      <label>
        Disciplina
        <select name="subject" value={filters.subject} onChange={updateFilter}>
          <option value="">Todas as disciplinas</option>
          {subjects.map((subject) => (
            <option key={subject}>{subject}</option>
          ))}
        </select>
      </label>
      <label>
        Status
        <select name="status" value={filters.status} onChange={updateFilter}>
          <option value="">Todos os status</option>
          {statusOptions.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
    </div>
  )
}
