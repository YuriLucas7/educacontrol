import Icon from '../components/Icon.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import StudentTable from '../components/students/StudentTable.jsx'

export default function StudentsPage({
  students,
  totalCount,
  todayValue,
  search,
  onSearch,
  canManage,
  onCreate,
  onEdit,
  onDelete,
  hasActiveClasses,
}) {
  const action = canManage ? (
    <button
      className="button button-primary"
      type="button"
      onClick={onCreate}
      disabled={!hasActiveClasses}
      title={
        !hasActiveClasses ? 'Cadastre uma turma ativa primeiro' : undefined
      }
    >
      <Icon name="plus" size={17} />
      Novo aluno
    </button>
  ) : null
  return (
    <>
      <SectionTitle
        eyebrow="COMUNIDADE ESCOLAR"
        title="Alunos"
        description="Gerencie os alunos matriculados na sua escola."
        action={action}
      />
      {canManage && !hasActiveClasses && (
        <p className="recovery-policy-notice" role="note">
          Cadastre ou ative uma turma antes de adicionar alunos.
        </p>
      )}
      <section className="panel full-panel directory-panel">
        <div className="panel-heading">
          <div>
            <h3>Todos os alunos</h3>
            <p className="panel-subtitle">{totalCount} alunos cadastrados</p>
          </div>
          <label className="table-search">
            <Icon name="search" size={16} />
            <input
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Filtrar alunos"
            />
          </label>
        </div>
        <StudentTable
          students={students}
          todayValue={todayValue}
          canManage={canManage}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </section>
    </>
  )
}
