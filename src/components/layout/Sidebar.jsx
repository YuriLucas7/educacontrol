import { navigation } from '../../routes/navigation.js'
import Avatar from '../Avatar.jsx'
import Icon from '../Icon.jsx'

export default function Sidebar({
  accountInitials,
  accountName,
  activePage,
  auth,
  isOpen,
  isCollapsed,
  onChangePage,
  onClose,
  onToggleCollapsed,
  onSignOut,
  pendingCount,
  isDirector,
  onOpenSupport,
  openSupportCount,
}) {
  const visibleNavigation = navigation.filter(
    (item) => !item.directorOnly || isDirector,
  )

  return (
    <aside
      className={`sidebar${isOpen ? ' sidebar-open' : ''}`}
      aria-label="Menu lateral"
    >
      <button
        type="button"
        className="sidebar-toggle"
        aria-label={
          isCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'
        }
        title={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
        aria-pressed={isCollapsed}
        onClick={onToggleCollapsed}
      >
        <Icon name={isCollapsed ? 'chevron-right' : 'chevron-left'} size={15} />
      </button>
      <button
        type="button"
        className="sidebar-mobile-close"
        aria-label="Fechar menu lateral"
        onClick={onClose}
      >
        <Icon name="close" size={18} />
      </button>
      <div className="brand">
        <div className="brand-mark">
          <Icon name="graduation" size={20} />
        </div>
        <span>EduNexa</span>
      </div>
      <div className="school-switcher">
        <div className="institution-logo-frame">
          <img
            src="/una-bom-despacho.jpg"
            alt="Una Bom Despacho"
            className="institution-logo"
          />
        </div>
        <div>
          <strong>Una</strong>
          <span>Unidade Bom Despacho</span>
        </div>
      </div>
      <p className="nav-caption">GESTÃO ACADÊMICA</p>
      <nav className="sidebar-nav" aria-label="Navegação principal">
        {visibleNavigation.map((item) => (
          <button
            key={item.label}
            className={`nav-link${activePage === item.label ? ' nav-link-active' : ''}`}
            title={isCollapsed ? item.label : undefined}
            aria-current={activePage === item.label ? 'page' : undefined}
            onClick={() => onChangePage(item.label)}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
            {item.label === 'Revisão Acadêmica' && pendingCount > 0 && (
              <span className="nav-count">{pendingCount}</span>
            )}
            {item.label === 'Central de Atendimento' &&
              openSupportCount > 0 && (
                <span className="nav-count">{openSupportCount}</span>
              )}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        {!isDirector && (
          <div className="help-box">
            <div className="help-icon">
              <Icon name="support" size={17} />
            </div>
            <strong>Precisa de ajuda?</strong>
            <span>Acesse nossa central de atendimento.</span>
            <button type="button" onClick={onOpenSupport}>
              Abrir chamado <Icon name="arrow" size={14} />
            </button>
          </div>
        )}
        <div className="profile-row">
          <button
            type="button"
            className="profile-link"
            onClick={() => onChangePage('Minha Conta')}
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
