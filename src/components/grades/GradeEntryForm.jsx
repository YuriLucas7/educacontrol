import { useState } from 'react'
import { defaultAcademicPeriod } from '../../config/appData.js'

export default function GradeEntryForm({
  entry,
  students,
  activities,
  error,
  onSubmit,
  onCancel,
}) {
  const [type, setType] = useState(entry?.type ?? 'Avaliacao')
  const [selectedClass, setSelectedClass] = useState(entry?.className ?? '')
  const [selectedStudentId, setSelectedStudentId] = useState(
    entry?.studentId ?? '',
  )
  const [selectedSubject, setSelectedSubject] = useState(entry?.subject ?? '')
  const [selectedPeriod, setSelectedPeriod] = useState(
    entry?.period ?? defaultAcademicPeriod,
  )
  const [selectedActivityId, setSelectedActivityId] = useState(
    entry?.activityId ?? '',
  )

  const classes = [
    ...new Set([
      ...students.map((item) => item.className),
      ...activities.map((item) => item.className),
    ]),
  ].sort()
  const subjects = [...new Set(activities.map((item) => item.subject))].sort()
  const studentsForClass = students.filter(
    (item) => item.className === selectedClass,
  )
  const compatibleActivities = activities.filter(
    (item) =>
      item.className === selectedClass && item.subject === selectedSubject,
  )
  const periods = [
    ...new Set(
      compatibleActivities.map((item) => item.period || defaultAcademicPeriod),
    ),
  ]
  const matchingActivities = compatibleActivities.filter(
    (item) => (item.period || defaultAcademicPeriod) === selectedPeriod,
  )

  function changeClass(event) {
    setSelectedClass(event.target.value)
    setSelectedStudentId('')
    setSelectedActivityId('')
  }

  function changeSubject(event) {
    setSelectedSubject(event.target.value)
    setSelectedActivityId('')
    if (type === 'Avaliacao') setSelectedPeriod('')
  }

  return (
    <form
      className="modal-form grade-entry-form"
      onSubmit={onSubmit}
      noValidate
    >
      <label>
        Tipo de registro
        <select
          name="type"
          value={type}
          disabled={Boolean(entry)}
          onChange={(event) => {
            setType(event.target.value)
            setSelectedActivityId('')
            setSelectedPeriod(defaultAcademicPeriod)
          }}
        >
          <option value="Avaliacao">Nota de avaliação</option>
          <option value="Frequencia">Frequência de aula</option>
        </select>
      </label>

      <div className="grade-form-grid">
        <label>
          Turma
          <select
            name="className"
            value={selectedClass}
            onChange={changeClass}
            required
          >
            <option value="" disabled>
              Selecione uma turma
            </option>
            {classes.map((className) => (
              <option key={className}>{className}</option>
            ))}
          </select>
        </label>
        <label>
          Estudante
          <select
            name="studentId"
            value={selectedStudentId}
            disabled={!selectedClass}
            onChange={(event) => setSelectedStudentId(event.target.value)}
            required
          >
            <option value="" disabled>
              {selectedClass ? 'Selecione o estudante' : 'Selecione a turma'}
            </option>
            {studentsForClass.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {type === 'Avaliacao' ? (
        <>
          <div className="grade-form-grid">
            <label>
              Disciplina
              <select
                name="subject"
                value={selectedSubject}
                onChange={changeSubject}
                required
              >
                <option value="" disabled>
                  Selecione
                </option>
                {subjects.map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </select>
            </label>
            <label>
              Período letivo
              <select
                name="period"
                value={selectedPeriod}
                disabled={!compatibleActivities.length}
                onChange={(event) => {
                  setSelectedPeriod(event.target.value)
                  setSelectedActivityId('')
                }}
                required
              >
                <option value="" disabled>
                  Selecione o período
                </option>
                {periods.map((period) => (
                  <option key={period}>{period}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Avaliação
            <select
              name="activityId"
              value={selectedActivityId}
              disabled={!selectedPeriod}
              onChange={(event) => setSelectedActivityId(event.target.value)}
              required
            >
              <option value="" disabled>
                {matchingActivities.length
                  ? 'Selecione uma avaliação'
                  : 'Nenhuma avaliação encontrada'}
              </option>
              {matchingActivities.map((activity) => (
                <option key={activity.id} value={activity.id}>
                  {activity.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Nota (0 a 10)
            <input
              name="grade"
              type="number"
              min="0"
              max="10"
              step="0.01"
              defaultValue={entry?.grade ?? ''}
              required
            />
          </label>
        </>
      ) : (
        <>
          <div className="grade-form-grid">
            <label>
              Disciplina
              <input
                name="subject"
                list="attendance-subjects"
                value={selectedSubject}
                onChange={changeSubject}
                placeholder="Ex.: Matemática"
                required
              />
              <datalist id="attendance-subjects">
                {subjects.map((subject) => (
                  <option key={subject} value={subject} />
                ))}
              </datalist>
            </label>
            <label>
              Período letivo
              <input
                name="period"
                value={selectedPeriod}
                maxLength="50"
                onChange={(event) => setSelectedPeriod(event.target.value)}
                required
              />
            </label>
          </div>
          <div className="grade-form-grid">
            <label>
              Data da aula
              <input
                name="classDate"
                type="date"
                defaultValue={entry?.classDate ?? ''}
                required
              />
            </label>
            <label>
              Quantidade de faltas
              <input
                name="absences"
                type="number"
                min="1"
                max="20"
                step="1"
                defaultValue={entry?.absences || 1}
                required
              />
            </label>
          </div>
        </>
      )}

      {entry?.justification && (
        <p className="grade-return-context">
          <strong>Motivo da devolução:</strong> {entry.justification}
        </p>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="modal-actions grade-form-actions">
        <button
          type="button"
          className="button button-quiet"
          onClick={onCancel}
        >
          Cancelar
        </button>
        <button
          type="submit"
          name="targetStatus"
          value="Rascunho"
          className="button button-quiet"
        >
          Salvar rascunho
        </button>
        <button
          type="submit"
          name="targetStatus"
          value="Pendente"
          className="button button-primary"
        >
          Enviar para revisão
        </button>
      </div>
    </form>
  )
}
