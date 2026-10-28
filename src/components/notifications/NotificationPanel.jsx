import { formatNotificationDate } from '../../utils/formatters.js'

export default function NotificationPanel({
  notifications,
  unreadCount,
  onRead,
  onReadAll,
  onClear,
}) {
  return (
    <section className="notification-panel" aria-label="Lista de notificações">
      <div className="notification-heading">
        <div>
          <strong>Notificações</strong>
          <span>
            {unreadCount ? `${unreadCount} não lidas` : 'Tudo em dia'}
          </span>
        </div>
        <div className="notification-actions">
          <button type="button" onClick={onReadAll} disabled={!unreadCount}>
            Marcar lidas
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={!notifications.length}
          >
            Limpar
          </button>
        </div>
      </div>
      {notifications.length ? (
        <ul className="notification-list">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <button
                type="button"
                className={`notification-item${notification.read ? ' notification-read' : ''}`}
                onClick={() => onRead(notification.id)}
              >
                <span className="notification-copy">
                  <strong>{notification.title}</strong>
                  <span>{notification.message}</span>
                  <time>{formatNotificationDate(notification.createdAt)}</time>
                </span>
                {!notification.read && <i aria-label="Não lida" />}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="notification-empty">Nenhuma notificação por enquanto.</p>
      )}
    </section>
  )
}
