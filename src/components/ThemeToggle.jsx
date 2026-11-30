import Icon from './Icon.jsx'

export default function ThemeToggle({ theme, onToggle, className = '' }) {
  const dark = theme === 'dark'

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'}
      title={dark ? 'Tema claro' : 'Tema escuro'}
      aria-pressed={dark}
      onClick={onToggle}
    >
      <Icon name={dark ? 'sun' : 'moon'} size={18} />
    </button>
  )
}
