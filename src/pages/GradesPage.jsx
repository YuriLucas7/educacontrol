import AcademicSummaryTable from '../components/grades/AcademicSummaryTable.jsx'
import GradeFilters from '../components/grades/GradeFilters.jsx'
import GradeTable from '../components/grades/GradeTable.jsx'
import Icon from '../components/Icon.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { academicStatuses } from '../config/appData.js'

export default function GradesPage({ data, filters, permissions, actions }) {
  const {
    students,
    activities,
    gradeEntries,
    filteredGradeEntries,
    academicSummaries,
    pendingGradeCount,
    availableClasses,
    isProfessor,
  } = data
  const { gradeFilters, setGradeFilters, academicFilters, setAcademicFilters } =
    filters
  const { canEnterGrades, canApproveGrades, canReopenGrades } = permissions
  const addAction = canEnterGrades ? (
    <button
      className="button button-primary"
      type="button"
      onClick={() => actions.openGradeForm()}
    >
      <Icon name="plus" size={17} />
      Registrar nota ou frequência
    </button>
  ) : null

  return (
    <>
      <SectionTitle
        eyebrow="ACOMPANHAMENTO PEDAGÓGICO"
        title="Diário de Classe"
        description="Registre notas de avaliações ou a frequência das aulas em fluxos separados."
        action={addAction}
      />
      {isProfessor && !availableClasses.length && (
        <p className="recovery-policy-notice" role="note">
          Nenhuma turma está associada a esta conta. Solicite à administração a
          vinculação das suas turmas para lançar notas e faltas.
        </p>
      )}
      <section className="panel full-panel directory-panel academic-panel">
        <div className="panel-heading">
          <div>
            <h3>Desempenho por estudante</h3>
            <p className="panel-subtitle">
              A média atualiza com notas numéricas registradas; avaliações
              devolvidas ficam fora do cálculo.
            </p>
          </div>
          <button
            className="button button-quiet"
            type="button"
            onClick={() =>
              setAcademicFilters({
                studentId: '',
                className: '',
                subject: '',
                status: '',
              })
            }
          >
            Limpar filtros
          </button>
        </div>
        <GradeFilters
          filters={academicFilters}
          onChange={setAcademicFilters}
          students={students}
          records={gradeEntries}
          activities={activities}
          statusOptions={academicStatuses}
        />
        <p className="recovery-policy-notice" role="note">
          <strong>Regra de recuperação pendente:</strong> o projeto não define
          uma fórmula. A nota de recuperação é armazenada, mas a situação
          permanece “Recuperação” até a instituição definir o cálculo; não é
          possível determinar “Reprovado” automaticamente.
        </p>
        <AcademicSummaryTable
          summaries={academicSummaries}
          students={students}
          onRecovery={actions.openRecoveryForm}
          canRecover={canEnterGrades}
        />
      </section>
      <section className="panel full-panel directory-panel launch-panel">
        <div className="panel-heading">
          <div>
            <h3>Registros enviados para revisão</h3>
            <p className="panel-subtitle">
              {gradeEntries.length} avaliações · {pendingGradeCount} aguardando
              coordenação. Esse status é independente da situação acadêmica.
            </p>
          </div>
          <button
            className="button button-quiet"
            type="button"
            onClick={() =>
              setGradeFilters({
                studentId: '',
                className: '',
                subject: '',
                status: '',
              })
            }
          >
            Limpar filtros
          </button>
        </div>
        <GradeFilters
          filters={gradeFilters}
          onChange={setGradeFilters}
          students={students}
          records={gradeEntries}
          activities={activities}
        />
        <GradeTable
          records={filteredGradeEntries}
          students={students}
          activities={activities}
          canEdit={canEnterGrades}
          canApprove={canApproveGrades}
          canReopen={canReopenGrades}
          onEdit={actions.openGradeForm}
          onSubmit={actions.sendGradeForApproval}
          onApprove={actions.openApprovalForm}
          onReturn={actions.openReturnForm}
          onReopen={actions.openReopenForm}
        />
      </section>
    </>
  )
}
