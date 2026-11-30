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
  const classes = [
    ...new Set([
      ...students.map((student) => student.className),
      ...activities.map((activity) => activity.className),
    ]),
  ].sort()
  const subjects = [
    ...new Set(activities.map((activity) => activity.subject)),
  ].sort()
  const [selectedClass, setSelectedClass] = useState(entry?.className ?? '')
  const [selectedSubject, setSelectedSubject] = useState(entry?.subject ?? '')
  const [selectedPeriod, setSelectedPeriod] = useState(entry?.period ?? '')
  const [selectedActivityId, setSelectedActivityId] = useState(
    entry?.activityId ?? '',
  )
  const activitiesForSelection = activities.filter(
    (activity) =>
      activity.subject === selectedSubject &&
      activity.className === selectedClass,
  )
  const availablePeriods = [
    ...new Set(
      activitiesForSelection.map(
        (activity) => activity.period || defaultAcademicPeriod,
      ),
    ),
  ]
  const matchingActivities = activitiesForSelection.filter(
    (activity) => (activity.period || defaultAcademicPeriod) === selectedPeriod,
  )

  function changeClass(event) {
    const nextClass = event.target.value
    setSelectedClass(nextClass)
    const compatibleActivities = activities.filter(
      (activity) =>
        activity.subject === selectedSubject &&
        activity.className === nextClass,
    )
    if (
      !compatibleActivities.some(
        (activity) =>
          (activity.period || defaultAcademicPeriod) === selectedPeriod,
      )
    ) {
      setSelectedPeriod('')
      setSelectedActivityId('')
    } else if (
      !compatibleActivities.some(
        (activity) =>
          activity.id === selectedActivityId &&
          (activity.period || defaultAcademicPeriod) === selectedPeriod,
      )
    ) {
      setSelectedActivityId('')
    }
  }

  function changeSubject(event) {
    const nextSubject = event.target.value
    setSelectedSubject(nextSubject)
    const compatibleActivities = activities.filter(
      (activity) =>
        activity.subject === nextSubject &&
        activity.className === selectedClass,
    )
    if (
      !compatibleActivities.some(
        (activity) =>
          (activity.period || defaultAcademicPeriod) === selectedPeriod,
      )
    ) {
      setSelectedPeriod('')
      setSelectedActivityId('')
    } else if (
      !compatibleActivities.some(
        (activity) =>
          activity.id === selectedActivityId &&
          (activity.period || defaultAcademicPeriod) === selectedPeriod,
      )
    ) {
      setSelectedActivityId('')
    }
  }

  function changePeriod(event) {
    const nextPeriod = event.target.value
    setSelectedPeriod(nextPeriod)
    if (
      !activitiesForSelection.some(
        (activity) =>
          activity.id === selectedActivityId &&
          (activity.period || defaultAcademicPeriod) === nextPeriod,
      )
    ) {
      setSelectedActivityId('')
    }
  }

  return (
    <form
      className="modal-form grade-entry-form"
      onSubmit={onSubmit}
      noValidate
    >
      <label>
        Aluno
        <select name="studentId" required defaultValue={entry?.studentId ?? ''}>
          <option value="" disabled>
            Selecione um aluno
          </option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grade-form-grid">
        <label>
          Turma
          <select
            name="className"
            required
            value={selectedClass}
            onChange={changeClass}
          >
            <option value="" disabled>
              Selecione
            </option>
            {classes.map((className) => (
              <option key={className}>{className}</option>
            ))}
          </select>
        </label>
        <label>
          Disciplina
          <select
            name="subject"
            required
            value={selectedSubject}
            onChange={changeSubject}
          >
            <option value="" disabled>
              Selecione
            </option>
            {subjects.map((subject) => (
              <option key={subject}>{subject}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Período letivo
        <select
          name="period"
          required
          value={selectedPeriod}
          onChange={changePeriod}
          disabled={!activitiesForSelection.length}
        >
          <option value="" disabled>
            {activitiesForSelection.length
              ? 'Selecione o período'
              : 'Selecione turma e disciplina'}
          </option>
          {availablePeriods.map((period) => (
            <option key={period}>{period}</option>
          ))}
        </select>
      </label>
      <label>
        Atividade
        <select
          name="activityId"
          required
          value={selectedActivityId}
          onChange={(event) => setSelectedActivityId(event.target.value)}
          disabled={!selectedPeriod}
        >
          <option value="" disabled>
            {selectedPeriod
              ? matchingActivities.length
                ? 'Selecione uma atividade'
                : 'Nenhuma atividade para este período'
              : 'Selecione primeiro um período'}
          </option>
          {matchingActivities.map((activity) => (
            <option key={activity.id} value={activity.id}>
              {activity.title}
              {activity.requiredAssessment ? ' · Obrigatória' : ''}
            </option>
          ))}
        </select>
      </label>
      <div className="grade-form-grid">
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
        <label>
          Quantidade de faltas
          <input
            name="absences"
            type="number"
            min="0"
            max="3650"
            step="1"
            defaultValue={entry?.absences ?? ''}
            required
          />
        </label>
      </div>
      {entry?.justification && (
        <p className="grade-return-context">
          <strong>Motivo da devolução:</strong> {entry.justification}
        </p>
      )}
      {entry?.reopenJustification && (
        <p className="grade-return-context">
          <strong>Motivo da reabertura:</strong> {entry.reopenJustification}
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
          Enviar para aprovação
        </button>
      </div>
    </form>
  )
}
