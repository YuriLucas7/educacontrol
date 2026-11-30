import { defaultAcademicPeriod } from '../../config/appData.js'

export default function ActivityForm({
  activity,
  availableClasses,
  error,
  onSubmit,
  onCancel,
}) {
  return (
    <form className="modal-form" onSubmit={onSubmit} noValidate>
      <label>
        Nome da atividade
        <input
          name="title"
          defaultValue={activity?.title ?? ''}
          placeholder="Ex.: Exercícios de revisão"
          minLength="3"
          maxLength="120"
          required
        />
      </label>
      <label>
        Disciplina
        <input
          name="subject"
          defaultValue={activity?.subject ?? ''}
          placeholder="Ex.: Matemática"
          minLength="2"
          maxLength="80"
          required
        />
      </label>
      <label>
        Turma
        <select
          name="className"
          required
          defaultValue={activity?.className ?? ''}
        >
          <option value="" disabled>
            Selecione uma turma
          </option>
          {activity?.className &&
            !availableClasses.includes(activity.className) && (
              <option>{activity.className}</option>
            )}
          {availableClasses.map((className) => (
            <option key={className}>{className}</option>
          ))}
        </select>
      </label>
      <label>
        Período letivo
        <select
          name="period"
          required
          defaultValue={activity?.period ?? defaultAcademicPeriod}
        >
          <option>2026 · 1º semestre</option>
          <option>2026 · 2º semestre</option>
          <option>2027 · 1º semestre</option>
          <option>2027 · 2º semestre</option>
        </select>
      </label>
      <label className="checkbox-field">
        <input
          name="requiredAssessment"
          type="checkbox"
          defaultChecked={activity?.requiredAssessment ?? false}
        />{' '}
        Avaliação obrigatória
      </label>
      <label>
        Prazo
        <input
          name="due"
          type="datetime-local"
          defaultValue={activity?.due?.slice(0, 16) ?? ''}
          required
        />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="modal-actions">
        <button
          type="button"
          className="button button-quiet"
          onClick={onCancel}
        >
          Cancelar
        </button>
        <button className="button button-primary" type="submit">
          {activity ? 'Salvar alterações' : 'Criar atividade'}
        </button>
      </div>
    </form>
  )
}
