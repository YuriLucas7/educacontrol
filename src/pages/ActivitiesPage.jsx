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
      Cadastrar avaliação
    </button>
  ) : null
  return (
    <>
      <SectionTitle
        eyebrow="ORGANIZAÇÃO PEDAGÓGICA"
        title="Planejamento Avaliativo"
        description="Cadastre avaliações e acompanhe o andamento dos lançamentos por turma."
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
            <h3>Avaliações do período letivo</h3>
            <p className="panel-subtitle">
              Consulte valores, disciplinas, turmas e situação de cada
              avaliação.
            </p>
          </div>
          <span className="period-label">{activities.length} avaliações</span>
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
