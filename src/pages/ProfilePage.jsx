import SectionTitle from '../components/SectionTitle.jsx'
import { profileSexOptions } from '../config/appData.js'

export default function ProfilePage({
  user,
  todayValue,
  feedback,
  onSubmit,
  onPasswordSubmit,
}) {
  return (
    <>
      <SectionTitle
        eyebrow="ACESSO INSTITUCIONAL"
        title="Minha Conta"
        description="Atualize seus dados de identificação e a senha de acesso ao EduControl."
      />
      <section className="panel full-panel profile-panel">
        <form
          className="modal-form profile-form"
          onSubmit={onSubmit}
          noValidate
        >
          <label>
            Nome exibido no sistema
            <input
              name="name"
              type="text"
              defaultValue={user.name ?? ''}
              minLength="3"
              maxLength="100"
              autoComplete="name"
              required
            />
          </label>
          <label>
            Sexo
            <select name="sex" defaultValue={user.sex ?? ''}>
              <option value="">Não informar</option>
              {profileSexOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Data de nascimento
            <input
              name="birthDate"
              type="date"
              defaultValue={user.birthDate ?? ''}
              max={todayValue}
            />
          </label>
          {feedback && (
            <p
              className={
                feedback.type === 'success' ? 'profile-success' : 'form-error'
              }
              role={feedback.type === 'success' ? 'status' : 'alert'}
            >
              {feedback.message}
            </p>
          )}
          <div className="modal-actions">
            <button className="button button-primary" type="submit">
              Salvar alterações
            </button>
          </div>
        </form>
        <form
          className="modal-form profile-form"
          onSubmit={onPasswordSubmit}
          noValidate
        >
          <h3>Alterar senha</h3>
          <label>
            Senha atual
            <input
              name="currentPassword"
              type="password"
              autoComplete="current-password"
            />
          </label>
          <label>
            Nova senha
            <input
              name="newPassword"
              type="password"
              autoComplete="new-password"
            />
          </label>
          <div className="modal-actions">
            <button className="button button-primary" type="submit">
              Alterar senha
            </button>
          </div>
        </form>
      </section>
    </>
  )
}
