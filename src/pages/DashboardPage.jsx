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
        eyebrow="GESTÃO ESCOLAR"
        title="Central Acadêmica"
        description="Acompanhe indicadores, registros recentes e pendências da unidade."
      />
      <div className="welcome-banner">
        <div>
          <span className="welcome-kicker">{dateLabels.complete}</span>
          <h2>Bom dia, {accountName}</h2>
          <p>Confira a rotina acadêmica e os registros que exigem atenção.</p>
        </div>
      </div>
      <div className="metrics-grid">
        <MetricCard
          label="Estudantes ativos"
          value={students.length}
          note="Matrículas registradas"
          icon="users"
          tone="metric-blue"
          trend="Base acadêmica"
        />
        <MetricCard
          label="Avaliações cadastradas"
          value={activities.length}
          note="Planejamento registrado"
          icon="book"
          tone="metric-lilac"
          trend="Período vigente"
        />
        <MetricCard
          label="Revisões pendentes"
          value={pendingCount + pendingGradeCount}
          note="Aguardam análise"
          icon="chart"
          tone="metric-orange"
          trend="Aguardando revisão"
        />
        <MetricCard
          label="Registros validados"
          value={approvedCount}
          note="Avaliações aprovadas"
          icon="check"
          tone="metric-green"
          trend="Fluxo concluído"
        />
      </div>
      <div className="dashboard-grid">
        <section className="panel students-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">MATRÍCULAS</p>
              <h3>Estudantes cadastrados recentemente</h3>
            </div>
            <button
              className="link-button"
              onClick={() => onChangePage('Cadastro de Estudantes')}
            >
              Abrir cadastro <Icon name="arrow" size={15} />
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
              <p className="eyebrow">PLANEJAMENTO PEDAGÓGICO</p>
              <h3>Avaliações em andamento</h3>
            </div>
            <button
              className="link-button"
              onClick={() => onChangePage('Planejamento Avaliativo')}
            >
              Ver planejamento <Icon name="arrow" size={15} />
            </button>
          </div>
          <ActivityList activities={activities.slice(0, 3)} />
        </section>
      </div>
      <section className="panel overview-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">DESEMPENHO ACADÊMICO</p>
            <h3>Indicadores do período letivo</h3>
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
