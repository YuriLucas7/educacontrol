import Modal from '../Modal.jsx'
import SupportForm from './SupportForm.jsx'

export default function SupportModals({ state, actions }) {
  const { modal, supportToReply, formError } = state
  const { closeModal, createSupportRequest, answerSupportRequest } = actions

  return (
    <>
      {modal === 'support' && (
        <Modal title="Abrir chamado de atendimento" onClose={closeModal}>
          <SupportForm
            error={formError}
            onSubmit={createSupportRequest}
            onCancel={closeModal}
          />
        </Modal>
      )}
      {modal === 'supportReply' && supportToReply && (
        <Modal title="Responder chamado" onClose={closeModal}>
          <form
            className="modal-form"
            onSubmit={answerSupportRequest}
            noValidate
          >
            <div className="support-request-context">
              <strong>{supportToReply.reason}</strong>
              <span>
                {supportToReply.user} · {supportToReply.category}
              </span>
              <p>{supportToReply.description}</p>
            </div>
            <label>
              Resposta
              <textarea
                name="response"
                rows="5"
                defaultValue={supportToReply.response ?? ''}
                placeholder="Digite a orientação para o solicitante"
              />
            </label>
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-quiet"
                onClick={closeModal}
              >
                Cancelar
              </button>
              <button type="submit" className="button button-primary">
                Enviar resposta
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
