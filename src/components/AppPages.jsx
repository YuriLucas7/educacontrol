import ActivitiesPage from '../pages/ActivitiesPage.jsx'
import ApprovalsPage from '../pages/ApprovalsPage.jsx'
import ClassesPage from '../pages/ClassesPage.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import GradesPage from '../pages/GradesPage.jsx'
import ProfilePage from '../pages/ProfilePage.jsx'
import StudentsPage from '../pages/StudentsPage.jsx'
import SupportPage from '../pages/SupportPage.jsx'

export default function AppPages({
  activePage,
  authSession,
  school,
  gradebook,
  support,
  modalState,
  todayValue,
  search,
  setSearch,
  pendingCount,
  approvedCount,
  approvalTab,
  setApprovalTab,
  permissions,
  filters,
  actions,
  changePage,
}) {
  return (
    <div className="page-content">
      {authSession.authError && (
        <p className="auth-session-error" role="alert">
          {authSession.authError}
        </p>
      )}
      {school.error && (
        <p className="auth-session-error" role="alert">
          {school.error}
        </p>
      )}
      {activePage === 'Painel' && (
        <DashboardPage
          accountName={authSession.accountName}
          students={school.visibleStudents}
          activities={school.visibleActivities}
          gradeEntries={gradebook.visibleGradeEntries}
          todayValue={todayValue}
          pendingCount={pendingCount}
          pendingGradeCount={gradebook.pendingGradeCount}
          approvedCount={approvedCount}
          canManageStudents={school.canManageStudents}
          onEditStudent={school.openStudentForm}
          onDeleteStudent={school.deleteStudent}
          onChangePage={changePage}
        />
      )}
      {activePage === 'Alunos' && (
        <StudentsPage
          students={school.filteredStudents}
          totalCount={school.visibleStudents.length}
          todayValue={todayValue}
          search={search}
          onSearch={setSearch}
          canManage={school.canManageStudents}
          onCreate={() => school.openStudentForm()}
          onEdit={school.openStudentForm}
          onDelete={school.deleteStudent}
          hasActiveClasses={school.availableClasses.length > 0}
        />
      )}
      {activePage === 'Atividades' && (
        <ActivitiesPage
          activities={school.visibleActivities}
          canManage={school.canManageActivities}
          isProfessor={authSession.isProfessor}
          availableClasses={school.availableClasses}
          onCreate={() => school.openActivityForm()}
          onEdit={school.openActivityForm}
          onDelete={school.deleteActivity}
        />
      )}
      {activePage === 'Turmas' && authSession.isDirector && (
        <ClassesPage
          classes={school.classes}
          students={school.students}
          activities={school.activities}
          onCreate={() => school.openClassForm()}
          onEdit={school.openClassForm}
          onToggle={school.toggleClass}
          onDelete={school.deleteClass}
        />
      )}
      {activePage === 'Notas e Faltas' && (
        <GradesPage
          data={{
            students: school.visibleStudents,
            activities: school.visibleActivities,
            gradeEntries: gradebook.visibleGradeEntries,
            filteredGradeEntries: gradebook.filteredGradeEntries,
            academicSummaries: gradebook.filteredAcademicSummaries,
            pendingGradeCount: gradebook.pendingGradeCount,
            availableClasses: school.availableClasses,
            isProfessor: authSession.isProfessor,
          }}
          filters={filters}
          permissions={permissions}
          actions={actions}
        />
      )}
      {activePage === 'Aprovações' && (
        <ApprovalsPage
          approvalTab={approvalTab}
          onTabChange={setApprovalTab}
          data={{
            students: school.visibleStudents,
            activities: school.visibleActivities,
            gradeEntries: gradebook.visibleGradeEntries,
            filteredGradeEntries: gradebook.filteredGradeEntries,
            pendingCount,
            pendingGradeCount: gradebook.pendingGradeCount,
            isProfessor: authSession.isProfessor,
          }}
          filters={filters}
          permissions={permissions}
          actions={actions}
        />
      )}
      {activePage === 'Meu Perfil' && (
        <ProfilePage
          user={authSession.auth.user}
          todayValue={todayValue}
          feedback={authSession.profileFeedback}
          onSubmit={authSession.saveProfile}
          onPasswordSubmit={authSession.savePassword}
        />
      )}
      {activePage === 'Suporte' && (
        <SupportPage
          requests={support.requests}
          isDirector={authSession.isDirector}
          feedback={support.feedback}
          error={support.error}
          onCreate={modalState.openSupportForm}
          onReply={modalState.openSupportReply}
          onClose={support.closeRequest}
        />
      )}
    </div>
  )
}
