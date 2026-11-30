export default function GradeTable({
  records,
  students,
  activities,
  canEdit,
  canApprove,
  canReopen,
  onEdit,
  onSubmit,
  onApprove,
  onReturn,
  onReopen,
}) {
  return (
    <div className="table-wrap">
      <table className="grade-table">
        <thead>
          <tr>
            <th>Aluno</th>
            <th>Turma</th>
            <th>Disciplina</th>
            <th>Tipo</th>
            <th>Referência</th>
            <th>Período letivo</th>
            <th>Nota</th>
            <th>Faltas</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => {
            const student = students.find(
              (item) => item.id === record.studentId,
            )
            const activity = activities.find(
              (item) => item.id === record.activityId,
            )
            const editable =
              record.status === 'Rascunho' || record.status === 'Devolvido'
            return (
              <tr key={record.id}>
                <td>{student?.name ?? 'Aluno removido'}</td>
                <td>{record.className}</td>
                <td>{record.subject}</td>
                <td>
                  {record.type === 'Frequencia' ? 'Frequência' : 'Avaliação'}
                </td>
                <td>
                  {record.type === 'Frequencia'
                    ? record.classDate
                      ? new Date(
                          `${record.classDate}T00:00:00`,
                        ).toLocaleDateString('pt-BR')
                      : 'Aula sem data'
                    : (activity?.title ?? 'Avaliação removida')}
                </td>
                <td>{record.period}</td>
                <td>
                  <strong className="grade-value">
                    {record.grade === null
                      ? '—'
                      : Number(record.grade).toLocaleString('pt-BR', {
                          maximumFractionDigits: 2,
                        })}
                  </strong>
                </td>
                <td>{record.type === 'Frequencia' ? record.absences : '—'}</td>
                <td>
                  <span
                    className={`status grade-status-${record.status.toLowerCase()}`}
                  >
                    <i />
                    {record.status}
                  </span>
                  {record.justification && (
                    <small className="grade-review-note">
                      Devolvido: {record.justification}
                    </small>
                  )}
                  {record.reopenJustification && (
                    <small className="grade-review-note">
                      Reaberto: {record.reopenJustification}
                    </small>
                  )}
                </td>
                <td>
                  <div className="grade-row-actions">
                    {editable && canEdit && (
                      <button
                        className="text-action approve-action"
                        type="button"
                        onClick={() => onEdit(record)}
                      >
                        {record.status === 'Devolvido' ? 'Corrigir' : 'Editar'}
                      </button>
                    )}
                    {editable && canEdit && (
                      <button
                        className="text-action approve-action"
                        type="button"
                        onClick={() => onSubmit(record)}
                      >
                        Enviar
                      </button>
                    )}
                    {record.status === 'Pendente' && canApprove && (
                      <>
                        <button
                          className="text-action approve-action"
                          type="button"
                          onClick={() => onApprove(record)}
                        >
                          Aprovar
                        </button>
                        <button
                          className="text-action reject-action"
                          type="button"
                          onClick={() => onReturn(record)}
                        >
                          Devolver
                        </button>
                      </>
                    )}
                    {record.status === 'Pendente' && !canApprove && (
                      <span className="locked-note">Aguardando revisor</span>
                    )}
                    {record.status === 'Aprovado' && canReopen && (
                      <button
                        className="text-action reject-action"
                        type="button"
                        onClick={() => onReopen(record)}
                      >
                        Reabrir
                      </button>
                    )}
                    {record.status === 'Aprovado' && !canReopen && (
                      <span className="locked-note">Bloqueado</span>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
          {!records.length && (
            <tr>
              <td className="empty-cell" colSpan="10">
                Nenhum lançamento corresponde aos filtros.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
