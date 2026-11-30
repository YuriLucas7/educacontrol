import ActivityList from '../components/activities/ActivityList.jsx'
import Icon from '../components/Icon.jsx'
import MetricCard from '../components/MetricCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import StudentTable from '../components/students/StudentTable.jsx'

export default function DashboardPage({
  accountName,
  students,
  activities,
  todayValue,
  pendingCount,
  pendingGradeCount,
  approvedCount,
  canManageStudents,
  onEditStudent,
  onDeleteStudent,
  onChangePage,
}) {
  return (
    <>
      <SectionTitle
        eyebrow="VISÃO GERAL"
        title="Painel"
        description="Aqui está o resumo da sua escola."
      />
      <div className="welcome-banner">
        <div>
          <span className="welcome-kicker">
            TERÇA-FEIRA, 27 DE OUTUBRO DE 2026
          </span>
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
          <span className="period-label">2º semestre · 2026</span>
        </div>
        <div className="overview-content">
          <div className="overview-copy">
            <strong>
              87<span>%</span>
            </strong>
            <p>
              de presença média
              <br />
              nas turmas
            </p>
            <span className="positive-note">
              ↑ 2,4% em relação ao mês passado
            </span>
          </div>
          <div className="bar-chart" aria-label="Frequência média semanal">
            <div className="chart-labels">
              <span>Frequência média por semana</span>
              <span>Meta: 90%</span>
            </div>
            <div className="chart-bars">
              {[
                { d: 'Seg', h: 72 },
                { d: 'Ter', h: 88 },
                { d: 'Qua', h: 63 },
                { d: 'Qui', h: 94 },
                { d: 'Sex', h: 79 },
              ].map((bar) => (
                <div className="chart-column" key={bar.d}>
                  <div className="chart-track">
                    <span style={{ height: `${bar.h}%` }} />
                  </div>
                  <small>{bar.d}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
