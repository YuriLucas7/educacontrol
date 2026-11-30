import ClassTable from '../components/classes/ClassTable.jsx'
import Icon from '../components/Icon.jsx'
import SectionTitle from '../components/SectionTitle.jsx'

export default function ClassesPage({
  classes,
  students,
  activities,
  onCreate,
  onEdit,
  onToggle,
  onDelete,
}) {
  const activeCount = classes.filter((item) => item.active).length
  const action = (
    <button type="button" className="button button-primary" onClick={onCreate}>
      <Icon name="plus" size={17} />
      Cadastrar turma
    </button>
  )

  return (
    <>
      <SectionTitle
        eyebrow="ESTRUTURA ACADÊMICA"
        title="Gestão de Turmas"
        description="Organize as turmas da unidade e defina quais permanecem disponíveis para lançamentos."
        action={action}
      />
      <section className="panel full-panel directory-panel">
        <div className="panel-heading">
          <div>
            <h3>Oferta de turmas da unidade</h3>
            <p className="panel-subtitle">
              {classes.length} cadastradas · {activeCount} ativas
            </p>
          </div>
        </div>
        <ClassTable
          classes={classes}
          students={students}
          activities={activities}
          onEdit={onEdit}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      </section>
    </>
  )
}
