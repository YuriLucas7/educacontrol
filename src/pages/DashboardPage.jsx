import ActivityList from '../components/activities/ActivityList.jsx'
import Icon from '../components/Icon.jsx'
import MetricCard from '../components/MetricCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import StudentTable from '../components/students/StudentTable.jsx'
import { formatTodayLabels } from '../utils/formatters.js'

export default function DashboardPage({
  accountName,
  students,
  activities,
  gradeEntries,
  todayValue,
  pendingCount,
  pendingGradeCount,
  approvedCount,
  canManageStudents,
  onEditStudent,
  onDeleteStudent,
  onChangePage,
}) {
  const dateLabels = formatTodayLabels(todayValue)
  const approvedEntries = gradeEntries.filter(
    (entry) => entry.status === 'Aprovado',
  )
  const gradeAverage = approvedEntries.length
    ? approvedEntries.reduce((total, entry) => total + Number(entry.grade), 0) /
      approvedEntries.length
    : null
  const absenceTotal = approvedEntries.reduce(
    (total, entry) => total + Number(entry.absences || 0),
    0,
  )

  return (
    <>
      <SectionTitle
        eyebrow="VISÃO GERAL"
        title="Painel"
        description="Aqui está o resumo da sua escola."
      />
      <div className="welcome-banner">
        <div>
          <span className="welcome-kicker">{dateLabels.complete}</span>
          <h2>
            Bom dia, {accountName} <span>✦</span>
          </h2>
          <p>Acompanhe o que está acontecendo na sua escola hoje.</p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-book">
            <span />
            <span />
            <span />
          </div>
          <div className="art-pencil" />
        </div>
      </div>
      <div className="metrics-grid">
        <MetricCard
          label="Alunos matriculados"
          value={students.length}
          note="Alunos cadastrados"
          icon="users"
          tone="metric-blue"
          trend="Dados atuais"
        />
        <MetricCard
          label="Atividades criadas"
          value={activities.length}
          note="Atividades cadastradas"
          icon="book"
          tone="metric-lilac"
          trend="Dados atuais"
        />
        <MetricCard
          label="Lançamentos pendentes"
          value={pendingCount + pendingGradeCount}
          note="Precisam de atenção"
          icon="chart"
          tone="metric-orange"
          trend="Aguardando revisão"
        />
        <MetricCard
          label="Aprovados no mês"
          value={approvedCount}
          note="Atividades aprovadas"
          icon="check"
          tone="metric-green"
          trend="Dados atuais"
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel students-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">COMUNIDADE ESCOLAR</p>
              <h3>Alunos recentes</h3>
            </div>
            <button
              className="link-button"
              onClick={() => onChangePage('Alunos')}
            >
              Ver todos <Icon name="arrow" size={15} />
            </button>
          </div>
          <StudentTable
            students={students}
            todayValue={todayValue}
            showAll={false}
            canManage={canManageStudents}
            onEdit={onEditStudent}
            onDelete={onDeleteStudent}
          />
        </section>
        <section className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">ACOMPANHAMENTO</p>
              <h3>Atividades recentes</h3>
            </div>
            <button
              className="link-button"
              onClick={() => onChangePage('Atividades')}
            >
              Ver todas <Icon name="arrow" size={15} />
            </button>
          </div>
          <ActivityList activities={activities.slice(0, 3)} />
        </section>
      </div>
      <section className="panel overview-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">VISÃO GERAL</p>
            <h3>Resumo do período letivo</h3>
          </div>
          <span className="period-label">{dateLabels.period}</span>
        </div>
        <div className="overview-content">
          <div className="overview-copy">
            <strong>
              {gradeAverage === null ? '—' : gradeAverage.toFixed(1)}
            </strong>
            <p>
              média das notas
              <br />
              aprovadas
            </p>
            <span className="positive-note">
              {approvedEntries.length} lançamentos aprovados
            </span>
          </div>
          <div className="overview-copy">
            <strong>{absenceTotal}</strong>
            <p>
              faltas registradas
              <br />
              em lançamentos aprovados
            </p>
            <span className="positive-note">Dados calculados pela API</span>
          </div>
        </div>
      </section>
    </>
  )
}
