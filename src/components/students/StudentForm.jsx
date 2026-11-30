import { useState } from 'react'
import { calculateStudentAge } from '../../utils/user.js'

export default function StudentForm({
  student,
  todayValue,
  error,
  onSubmit,
  onCancel,
}) {
  const [birthDate, setBirthDate] = useState(student?.birthDate ?? '')
  const age = calculateStudentAge(birthDate, todayValue)
  const sexOptions = [
    { value: 'feminino', label: 'Feminino' },
    { value: 'masculino', label: 'Masculino' },
    { value: 'outro', label: 'Outro' },
    { value: 'prefiro-nao-informar', label: 'Prefiro não informar' },
  ]

  return (
    <form className="modal-form" onSubmit={onSubmit} noValidate>
      <label>
        Nome completo
        <input
          name="name"
          defaultValue={student?.name ?? ''}
          placeholder="Ex.: Maria Silva"
          minLength="3"
          maxLength="100"
          autoComplete="name"
          required
        />
      </label>
      <label>
        E-mail
        <input
          name="email"
          type="email"
          defaultValue={student?.email ?? ''}
          placeholder="aluno@email.com"
          maxLength="254"
          autoComplete="email"
          required
        />
      </label>
      <label>
        Turma
        <select
          name="className"
          required
          defaultValue={student?.className ?? ''}
        >
          <option value="" disabled>
            Selecione uma turma
          </option>
          {student?.className &&
            !['7º C', '8º A', '8º B', '9º A'].includes(student.className) && (
              <option>{student.className}</option>
            )}
          <option>7º C</option>
          <option>8º A</option>
          <option>8º B</option>
          <option>9º A</option>
        </select>
      </label>
      <label>
        Data de nascimento
        <input
          name="birthDate"
          type="date"
          value={birthDate}
          max={todayValue}
          onChange={(event) => setBirthDate(event.target.value)}
        />
      </label>
      <label>
        Idade
        <input
          type="text"
          value={age === null ? '—' : `${age} anos`}
          readOnly
          aria-label="Idade calculada"
        />
      </label>
      <label>
        Sexo
        <select name="sex" defaultValue={student?.sex ?? ''}>
          <option value="">Não informar</option>
          {sexOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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
        <button className="button button-primary" type="submit">
          {student ? 'Salvar alterações' : 'Cadastrar aluno'}
        </button>
      </div>
    </form>
  )
}
