import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'

function LoginPage({
  mode,
  initialError = '',
  onSignIn,
  theme,
  onToggleTheme,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(initialError)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    setIsSubmitting(true)
    try {
      await onSignIn({ email: email.trim(), password })
    } catch (signInError) {
      setError(
        signInError.message || 'Não foi possível entrar. Tente novamente.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <ThemeToggle
        theme={theme}
        onToggle={onToggleTheme}
        className="login-theme-toggle"
      />
      <section className="login-side" aria-label="EduNexa">
        <div className="login-brand">
          <div className="brand-mark">
            <Icon name="graduation" size={20} />
          </div>
          <span>EduNexa</span>
        </div>
        <div className="login-side-content">
          <span className="login-overline">GESTÃO ESCOLAR, COM CLAREZA</span>
          <h1>Um novo dia começa com tudo em ordem.</h1>
          <p>
            Alunos, atividades e resultados reunidos em um só lugar para a sua
            comunidade escolar.
          </p>
          <div className="login-side-rule">
            <span />
            <span />
            <span />
          </div>
          <div className="login-school-note">
            <div className="institution-logo-frame">
              <img
                src="/una-bom-despacho.jpg"
                alt="Una Bom Despacho"
                className="institution-logo"
              />
            </div>
            <span>
              <strong>Una</strong>
              <small>Unidade Bom Despacho</small>
            </span>
          </div>
        </div>
        <span className="login-side-footer">
          EDUNEXA <i /> GESTÃO ESCOLAR
        </span>
      </section>

      <section className="login-main">
        <div className="login-panel">
          <div className="login-heading">
            <p className="eyebrow">ÁREA DA INSTITUIÇÃO</p>
            <h2>Acesse sua conta</h2>
            <p>Entre com seu e-mail e senha para continuar.</p>
          </div>
          {mode === 'demo' && (
            <div className="login-demo-warning" role="note">
              <strong>Modo de demonstração</strong>
              <span>
                As contas demonstrativas são verificadas localmente, mas isso
                não protege os dados. Não use como autenticação em produção.
              </span>
            </div>
          )}
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="login-email">E-mail institucional</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              placeholder="voce@escola.com.br"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(error)}
              required
            />
            <div className="password-label-row">
              <label htmlFor="login-password">Senha</label>
            </div>
            <div className="password-field">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(error)}
                required
                minLength="8"
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {showPassword && <path d="m4 4 16 16" />}
                </svg>
              </button>
            </div>
            <button
              type="submit"
              className="login-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Entrando...' : 'Entrar'}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="login-security-note">
            <span aria-hidden="true">◈</span> Acesso destinado à equipe da
            instituição.
          </p>
        </div>
        <footer className="login-footer">
          <span>© 2026 EduNexa</span>
          <span>Gestão escolar</span>
        </footer>
      </section>
    </main>
  )
}

export default LoginPage
