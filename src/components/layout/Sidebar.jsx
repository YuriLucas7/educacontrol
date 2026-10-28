import { navigation } from '../../routes/navigation.js'
import Avatar from '../Avatar.jsx'
import Icon from '../Icon.jsx'

export default function Sidebar({
  accountInitials,
  accountName,
  activePage,
  auth,
  isOpen,
  onChangePage,
  onSignOut,
  pendingCount,
}) {
  return (
    <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark">
          <span />
          <span />
          <span />
        </div>
        <span>
          Edu<span className="brand-light">Control</span>
        </span>
      </div>
      <div className="school-switcher">
        <div className="school-avatar">IP</div>
        <div>
          <strong>Instituto Primavera</strong>
          <span>Unidade Centro</span>
        </div>
        <span className="switch-chevron">⌄</span>
      </div>
      <p className="nav-caption">MENU PRINCIPAL</p>
      <nav className="sidebar-nav" aria-label="Navegação principal">
        {navigation.map((item) => (
          <button
            key={item.label}
            className={`nav-link${activePage === item.label ? ' nav-link-active' : ''}`}
            onClick={() => onChangePage(item.label)}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
            {item.label === 'Aprovações' && pendingCount > 0 && (
              <span className="nav-count">{pendingCount}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="help-box">
          <div className="help-icon">?</div>
          <strong>Precisa de ajuda?</strong>
          <span>Acesse nossa central de suporte.</span>
          <button>
            Falar com suporte <Icon name="arrow" size={14} />
          </button>
        </div>
        <div className="profile-row">
          <button
            type="button"
            className="profile-link"
            onClick={() => onChangePage('Meu Perfil')}
          >
            <Avatar initials={accountInitials} color="profile" />
            <span className="profile-details">
              <strong>{accountName}</strong>
              <small>
                {auth.demo
                  ? `Demonstração · ${auth.user?.role || 'Acesso geral'}`
                  : 'Conta institucional'}
              </small>
            </span>
          </button>
          <button
            type="button"
            aria-label="Sair da conta"
            title="Sair da conta"
            className="profile-menu"
            onClick={onSignOut}
          >
            <Icon name="logout" size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
