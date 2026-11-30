import ActivityList from '../components/activities/ActivityList.jsx'
import GradeFilters from '../components/grades/GradeFilters.jsx'
import GradeTable from '../components/grades/GradeTable.jsx'
import SectionTitle from '../components/SectionTitle.jsx'

export default function ApprovalsPage({
  approvalTab,
  onTabChange,
  data,
  filters,
  permissions,
  actions,
}) {
  const {
    students,
    activities,
    filteredGradeEntries,
    gradeEntries,
    pendingCount,
    pendingGradeCount,
    isProfessor,
  } = data
  const {
    canEnterGrades,
    canApproveGrades,
    canReopenGrades,
    canManageActivities,
  } = permissions
  return (
    <>
      <SectionTitle
        eyebrow="CONFERÊNCIA PEDAGÓGICA"
        title="Revisão Acadêmica"
        description="Analise notas, faltas e avaliações antes da validação definitiva."
      />
      <section className="panel full-panel directory-panel">
        <div className="panel-heading">
          <div>
            <h3>Registros aguardando conferência</h3>
            <p className="panel-subtitle">
              {pendingGradeCount} notas e faltas · {pendingCount} atividades
              pendentes.
            </p>
          </div>
          <span className="status status-pending">
            <i />
            {pendingGradeCount + pendingCount} pendentes
          </span>
        </div>
        <div
          className="approval-tabs"
          role="tablist"
          aria-label="Tipo de aprovação"
        >
          <button
            type="button"
            role="tab"
            aria-selected={approvalTab === 'grades'}
            className={approvalTab === 'grades' ? 'approval-tab-active' : ''}
            onClick={() => onTabChange('grades')}
          >
            Notas e faltas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={approvalTab === 'activities'}
            className={
              approvalTab === 'activities' ? 'approval-tab-active' : ''
            }
            onClick={() => onTabChange('activities')}
          >
            Atividades
          </button>
        </div>
        {approvalTab === 'grades' ? (
          <>
            <GradeFilters
              filters={filters.gradeFilters}
              onChange={filters.setGradeFilters}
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
          </>
        ) : (
          <ActivityList
            activities={activities}
            allowActions
            allowManagement
            isProfessor={isProfessor}
            canManage={canManageActivities}
            onReview={actions.updateActivityStatus}
            onEdit={actions.openActivityForm}
            onDelete={actions.deleteActivity}
          />
        )}
      </section>
    </>
  )
}
