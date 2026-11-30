import Icon from '../Icon.jsx'

export default function ClassTable({
  classes,
  students,
  activities,
  onEdit,
  onToggle,
  onDelete,
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Turma</th>
            <th>Ano</th>
            <th>Identificador</th>
            <th>Alunos</th>
            <th>Atividades</th>
            <th>Situação</th>
            <th className="actions-heading">Ações</th>
          </tr>
        </thead>
        <tbody>
          {classes.map((schoolClass) => (
            <tr key={schoolClass.id}>
              <td className="person-name">{schoolClass.name}</td>
              <td>{schoolClass.year}º ano</td>
              <td>{schoolClass.identifier}</td>
              <td>
                {
                  students.filter((item) => item.classId === schoolClass.id)
                    .length
                }
              </td>
              <td>
                {
                  activities.filter((item) => item.classId === schoolClass.id)
                    .length
                }
              </td>
              <td>
                <span
                  className={`status ${schoolClass.active ? 'status-active' : 'status-rejected'}`}
                >
                  <i />
                  {schoolClass.active ? 'Ativa' : 'Inativa'}
                </span>
              </td>
              <td>
                <div className="row-actions">
                  <button
                    type="button"
                    className="row-action"
                    title="Editar turma"
                    aria-label={`Editar turma ${schoolClass.name}`}
                    onClick={() => onEdit(schoolClass)}
                  >
                    <Icon name="edit" size={15} />
                  </button>
                  <button
                    type="button"
                    className="row-action"
                    title={
                      schoolClass.active ? 'Desativar turma' : 'Ativar turma'
                    }
                    aria-label={`${schoolClass.active ? 'Desativar' : 'Ativar'} turma ${schoolClass.name}`}
                    onClick={() => onToggle(schoolClass)}
                  >
                    <Icon
                      name={schoolClass.active ? 'close' : 'check'}
                      size={15}
                    />
                  </button>
                  <button
                    type="button"
                    className="row-action row-action-delete"
                    title="Excluir turma"
                    aria-label={`Excluir turma ${schoolClass.name}`}
                    onClick={() => onDelete(schoolClass)}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {!classes.length && (
            <tr>
              <td className="empty-cell" colSpan="7">
                Nenhuma turma cadastrada.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
