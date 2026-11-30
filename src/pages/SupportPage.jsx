import Icon from '../components/Icon.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { formatNotificationDate } from '../utils/formatters.js'

export default function SupportPage({
  requests,
  isDirector,
  feedback,
  error,
  onCreate,
  onReply,
  onClose,
}) {
  const openCount = requests.filter((item) => item.status !== 'Fechada').length
  const action = !isDirector ? (
    <button type="button" className="button button-primary" onClick={onCreate}>
      <Icon name="plus" size={17} />
      Abrir chamado
    </button>
  ) : null

  return (
    <>
      <SectionTitle
        eyebrow="ATENDIMENTO INSTITUCIONAL"
        title={isDirector ? 'Central de Atendimento' : 'Meus Chamados'}
        description={
          isDirector
            ? 'Acompanhe e responda às solicitações enviadas pela equipe.'
            : 'Acompanhe as solicitações enviadas para a Direção.'
        }
        action={action}
      />
      {feedback && (
        <p className="profile-success" role="status">
          {feedback}
        </p>
      )}
      {error && (
        <p className="auth-session-error" role="alert">
          {error}
        </p>
      )}
      <section className="panel full-panel directory-panel">
        <div className="panel-heading">
          <div>
            <h3>Chamados registrados</h3>
            <p className="panel-subtitle">
              {requests.length} registradas · {openCount} em acompanhamento
            </p>
          </div>
        </div>
        <div className="support-list">
          {requests.map((request) => (
            <article className="support-card" key={request.id}>
              <div className="support-card-heading">
                <div>
                  <span className="support-category">{request.category}</span>
                  <h4>{request.reason}</h4>
                </div>
                <span
                  className={`status support-status-${request.status.toLowerCase()}`}
                >
                  <i />
                  {request.status}
                </span>
              </div>
              {isDirector && (
                <strong className="support-user">{request.user}</strong>
              )}
              <p>{request.description}</p>
              {request.response && (
                <div className="support-response">
                  <strong>Resposta de {request.answeredBy || 'Direção'}</strong>
                  <p>{request.response}</p>
                </div>
              )}
              <footer>
                <time>{formatNotificationDate(request.createdAt)}</time>
                {isDirector && request.status !== 'Fechada' && (
                  <div className="support-actions">
                    <button
                      type="button"
                      className="button button-quiet"
                      onClick={() => onReply(request)}
                    >
                      Responder
                    </button>
                    <button
                      type="button"
                      className="text-action reject-action"
                      onClick={() => onClose(request)}
                    >
                      Encerrar
                    </button>
                  </div>
                )}
              </footer>
            </article>
          ))}
          {!requests.length && (
            <p className="support-empty">Nenhuma solicitação registrada.</p>
          )}
        </div>
      </section>
    </>
  )
}
