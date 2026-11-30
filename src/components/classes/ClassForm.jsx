export default function ClassForm({ schoolClass, error, onSubmit, onCancel }) {
  return (
    <form className="modal-form" onSubmit={onSubmit} noValidate>
      <label>
        Nome da turma
        <input
          name="name"
          defaultValue={schoolClass?.name ?? ''}
          placeholder="Ex.: 8º A"
        />
      </label>
      <label>
        Ano escolar
        <input
          name="year"
          type="number"
          defaultValue={schoolClass?.year ?? ''}
          placeholder="Ex.: 8"
        />
      </label>
      <label>
        Identificador
        <input
          name="identifier"
          defaultValue={schoolClass?.identifier ?? ''}
          placeholder="Ex.: A"
        />
      </label>
      <label className="checkbox-field">
        <input
          name="active"
          type="checkbox"
          defaultChecked={schoolClass?.active ?? true}
        />
        Turma ativa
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
        <button type="submit" className="button button-primary">
          {schoolClass ? 'Salvar alterações' : 'Criar turma'}
        </button>
      </div>
    </form>
  )
}
