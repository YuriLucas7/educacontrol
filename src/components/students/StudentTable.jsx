import Avatar from '../Avatar.jsx'
import Icon from '../Icon.jsx'
import {
  calculateStudentAge,
  formatStudentBirthDate,
} from '../../utils/user.js'

export default function StudentTable({
  students,
  todayValue,
  showAll = true,
  canManage,
  onEdit,
  onDelete,
}) {
  const list = showAll ? students : students.slice(0, 4)

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Aluno</th>
            <th>Turma</th>
            <th>E-mail</th>
            <th>Data de nascimento</th>
            <th>Idade</th>
            <th>Sexo</th>
            <th>Situação</th>
            {canManage && <th className="actions-heading">Ações</th>}
          </tr>
        </thead>
        <tbody>
          {list.map((student) => {
            const age = calculateStudentAge(student.birthDate, todayValue)
            const sex =
              {
                feminino: 'Feminino',
                masculino: 'Masculino',
                outro: 'Outro',
                'prefiro-nao-informar': 'Prefiro não informar',
              }[student.sex] ?? '—'
            return (
              <tr key={student.id}>
                <td>
                  <div className="person-cell">
                    <Avatar initials={student.initials} color={student.color} />
                    <span className="person-name">{student.name}</span>
                  </div>
                </td>
                <td>{student.className}</td>
                <td className="muted-cell">{student.email}</td>
                <td>{formatStudentBirthDate(student.birthDate)}</td>
                <td>{age === null ? '—' : `${age} anos`}</td>
                <td>{sex}</td>
                <td>
                  <span className="status status-active">
                    <i />
                    Matriculado
                  </span>
                </td>
                {canManage && (
                  <td>
                    <div className="row-actions">
                      <button
                        className="row-action"
                        type="button"
                        title="Atualizar estudante"
                        aria-label={`Editar aluno ${student.name}`}
                        onClick={() => onEdit(student)}
                      >
                        <Icon name="edit" size={15} />
                      </button>
                      <button
                        className="row-action row-action-delete"
                        type="button"
                        title="Excluir estudante"
                        aria-label={`Excluir aluno ${student.name}`}
                        onClick={() => onDelete(student)}
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            )
          })}
          {!list.length && (
            <tr>
              <td className="empty-cell" colSpan={canManage ? '8' : '7'}>
                Nenhum aluno encontrado.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
