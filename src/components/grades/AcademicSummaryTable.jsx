export default function AcademicSummaryTable({
  summaries,
  students,
  onRecovery,
  canRecover,
}) {
  return (
    <div className="table-wrap">
      <table className="academic-summary-table">
        <thead>
          <tr>
            <th>Aluno</th>
            <th>Turma</th>
            <th>Disciplina</th>
            <th>Período</th>
            <th>Média atual</th>
            <th>Faltas aprovadas</th>
            <th>Avaliações obrigatórias</th>
            <th>Situação acadêmica</th>
            <th>Recuperação</th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((summary) => {
            const student = students.find(
              (item) => item.id === summary.studentId,
            )
            const situationClass = summary.situation
              .toLowerCase()
              .replaceAll(' ', '-')
            return (
              <tr key={summary.key}>
                <td>{student?.name ?? 'Aluno removido'}</td>
                <td>{summary.className}</td>
                <td>{summary.subject}</td>
                <td>{summary.period}</td>
                <td>
                  {summary.average === null
                    ? '—'
                    : summary.average.toLocaleString('pt-BR', {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 2,
                      })}
                </td>
                <td>{summary.totalAbsences}</td>
                <td>
                  {summary.completedRequiredCount} / {summary.requiredCount}
                  {summary.pendingRequired && (
                    <small className="grade-review-note">
                      Pendentes ou sem nota válida
                    </small>
                  )}
                </td>
                <td>
                  <span className={`status academic-status-${situationClass}`}>
                    <i />
                    {summary.situation}
                  </span>
                </td>
                <td>
                  {summary.situation === 'Recuperação' ||
                  summary.recoveryGrade !== null ? (
                    <div className="recovery-cell">
                      {summary.recoveryGrade === null ? (
                        <span>Não lançada</span>
                      ) : (
                        <strong>
                          {summary.recoveryGrade.toLocaleString('pt-BR', {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 2,
                          })}
                        </strong>
                      )}
                      {canRecover && (
                        <button
                          type="button"
                          className="text-action approve-action"
                          onClick={() => onRecovery(summary)}
                        >
                          {summary.recoveryGrade === null
                            ? 'Lançar nota'
                            : 'Atualizar'}
                        </button>
                      )}
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            )
          })}
          {!summaries.length && (
            <tr>
              <td className="empty-cell" colSpan="9">
                Nenhum resultado corresponde aos filtros.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
