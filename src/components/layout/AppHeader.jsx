import Icon from '../Icon.jsx'
import ThemeToggle from '../ThemeToggle.jsx'
import { formatTodayLabels } from '../../utils/formatters.js'

export default function AppHeader({
  activePage,
  search,
  onSearch,
  onOpenMenu,
  notificationsOpen,
  onToggleNotifications,
  unreadCount,
  notificationPanel,
  todayValue,
  theme,
  onToggleTheme,
}) {
  const todayLabel = formatTodayLabels(todayValue).compact

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu icon-button"
          aria-label="Abrir menu"
          onClick={onOpenMenu}
        >
          <span className="hamburger">
            <i />
            <i />
            <i />
          </span>
        </button>
        <span className="breadcrumb">
          Escola <b>/</b> <strong>{activePage}</strong>
        </span>
      </div>
      <div className="topbar-actions">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <label className="global-search">
          <Icon name="search" size={17} />
          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Localizar estudante..."
            aria-label="Localizar estudante"
          />
        </label>
        <div className="notification-wrapper">
          <button
            type="button"
            className="notification-button"
            aria-label={`Notificações${unreadCount ? `, ${unreadCount} não lidas` : ''}`}
            aria-expanded={notificationsOpen}
            onClick={onToggleNotifications}
          >
            <Icon name="bell" size={19} />
            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          {notificationsOpen && notificationPanel}
        </div>
        <div className="topbar-divider" />
        <div className="topbar-date">
          <span>Hoje</span>
          <strong>{todayLabel}</strong>
        </div>
      </div>
    </header>
  )
}
