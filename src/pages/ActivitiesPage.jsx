import ActivityList from '../components/activities/ActivityList.jsx'
import Icon from '../components/Icon.jsx'
import SectionTitle from '../components/SectionTitle.jsx'

export default function ActivitiesPage({
  activities,
  canManage,
  isProfessor,
  availableClasses,
  onCreate,
  onEdit,
  onDelete,
}) {
  const action = canManage ? (
    <button className="button button-primary" type="button" onClick={onCreate}>
      <Icon name="plus" size={17} />
      Nova atividade
    </button>
  ) : null
  return (
    <>
      <SectionTitle
        eyebrow="ROTINA PEDAGÓGICA"
        title="Atividades"
        description="Crie atividades e acompanhe os lançamentos das turmas."
        action={action}
      />
      {isProfessor && !availableClasses.length && (
        <p className="recovery-policy-notice" role="note">
          Nenhuma turma está associada a esta conta. Solicite à administração a
          vinculação das suas turmas para criar atividades.
        </p>
      )}
      <section className="panel full-panel directory-panel">
        <div className="panel-heading">
          <div>
            <h3>Atividades recentes</h3>
            <p className="panel-subtitle">
              Acompanhe entregas e lançamentos da escola.
            </p>
          </div>
          <span className="period-label">{activities.length} atividades</span>
        </div>
        <ActivityList
          activities={activities}
          allowManagement
          canManage={canManage}
          isProfessor={isProfessor}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </section>
    </>
  )
}
