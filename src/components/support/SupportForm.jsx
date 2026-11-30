const categories = [
  'Acesso e login',
  'Dados acadêmicos',
  'Erro no sistema',
  'Sugestão',
  'Outro',
]

export default function SupportForm({ error, onSubmit, onCancel }) {
  return (
    <form className="modal-form" onSubmit={onSubmit} noValidate>
      <p className="grade-approval-message">
        Descreva sua solicitação. A Direção receberá uma notificação e
        responderá em breve.
      </p>
      <label>
        Categoria
        <select name="category" defaultValue="">
          <option value="" disabled>
            Selecione uma categoria
          </option>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        Motivo
        <input name="reason" placeholder="Resuma o que você precisa" />
      </label>
      <label>
        Descrição
        <textarea
          name="description"
          rows="5"
          placeholder="Explique a situação com os detalhes necessários"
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
        <button type="submit" className="button button-primary">
          Enviar solicitação
        </button>
      </div>
    </form>
  )
}
