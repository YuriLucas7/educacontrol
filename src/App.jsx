import { useState } from 'react'
import AppModals from './components/AppModals.jsx'
import AppHeader from './components/layout/AppHeader.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import NotificationPanel from './components/notifications/NotificationPanel.jsx'
import useAuthSession from './hooks/useAuthSession.js'
import useGradebook from './hooks/useGradebook.js'
import useModalState from './hooks/useModalState.js'
import useNotifications from './hooks/useNotifications.js'
import useSchoolData from './hooks/useSchoolData.js'
import useTheme from './hooks/useTheme.js'
import ActivitiesPage from './pages/ActivitiesPage.jsx'
import ApprovalsPage from './pages/ApprovalsPage.jsx'
import ClassesPage from './pages/ClassesPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import GradesPage from './pages/GradesPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import StudentsPage from './pages/StudentsPage.jsx'

function getTodayValue() {
  const today = new Date()
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
  return today.toISOString().slice(0, 10)
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [activePage, setActivePage] = useState('Painel')
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [approvalTab, setApprovalTab] = useState('grades')
  const [todayValue] = useState(getTodayValue)
  const authSession = useAuthSession()
  const notifications = useNotifications(Boolean(authSession.auth))
  const modalState = useModalState()
  const school = useSchoolData({
    currentUser: authSession.auth?.user,
    isProfessor: authSession.isProfessor,
    isDirector: authSession.isDirector,
    search,
    todayValue,
    modalState,
    addNotification: notifications.addNotification,
  })
  const gradebook = useGradebook({
    school,
    enabled: Boolean(authSession.auth),
    isProfessor: authSession.isProfessor,
    accountName: authSession.accountName,
    canApproveGrades: authSession.canApproveGrades,
    canReopenGrades: authSession.canReopenGrades,
    modalState,
    addNotification: notifications.addNotification,
  })

  const pendingCount = school.visibleActivities.filter(
    (activity) => activity.status === 'Pendente',
  ).length
  const approvedCount = school.visibleActivities.filter(
    (activity) => activity.status === 'Aprovada',
  ).length
  const permissions = {
    canManageActivities: school.canManageActivities,
    canEnterGrades: school.canEnterGrades,
    canApproveGrades: authSession.canApproveGrades,
    canReopenGrades: authSession.canReopenGrades,
  }
  const filters = {
    gradeFilters: gradebook.gradeFilters,
    setGradeFilters: gradebook.setGradeFilters,
    academicFilters: gradebook.academicFilters,
    setAcademicFilters: gradebook.setAcademicFilters,
  }
  const actions = {
    openActivityForm: school.openActivityForm,
    deleteActivity: school.deleteActivity,
    updateActivityStatus: school.updateActivityStatus,
    openGradeForm: gradebook.openGradeForm,
    sendGradeForApproval: gradebook.sendGradeForApproval,
    openApprovalForm: gradebook.openApprovalForm,
    openReturnForm: gradebook.openReturnForm,
    openReopenForm: gradebook.openReopenForm,
    openRecoveryForm: gradebook.openRecoveryForm,
  }

  function changePage(page) {
    setActivePage(page)
    setSidebarOpen(false)
    notifications.setNotificationsOpen(false)
    authSession.setProfileFeedback(null)
    setSearch('')
  }

  async function handleSignOut() {
    if (await authSession.handleSignOut()) {
      setActivePage('Painel')
      setSidebarOpen(false)
    }
  }

  if (authSession.authLoading)
    return (
      <main className="auth-loading" role="status">
        Verificando sua sessão...
      </main>
    )
  if (!authSession.auth)
    return (
      <LoginPage
        mode={authSession.authMode}
        initialError={authSession.authError}
        onSignIn={authSession.handleSignIn}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    )

  return (
    <div className={`app-shell${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      {sidebarOpen && (
        <button
          className="mobile-scrim"
          aria-label="Fechar menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar
        accountInitials={authSession.accountInitials}
        accountName={authSession.accountName}
        activePage={activePage}
        auth={authSession.auth}
        isOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onChangePage={changePage}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapsed={() => setSidebarCollapsed((collapsed) => !collapsed)}
        onSignOut={handleSignOut}
        pendingCount={pendingCount + gradebook.pendingGradeCount}
        isDirector={authSession.isDirector}
      />
      <main className="main-area">
        <AppHeader
          activePage={activePage}
          search={search}
          onSearch={setSearch}
          onOpenMenu={() => setSidebarOpen(true)}
          notificationsOpen={notifications.notificationsOpen}
          onToggleNotifications={() =>
            notifications.setNotificationsOpen((open) => !open)
          }
          unreadCount={notifications.unreadCount}
          notificationPanel={
            <NotificationPanel
              notifications={notifications.notifications}
              unreadCount={notifications.unreadCount}
              onRead={notifications.markAsRead}
              onReadAll={notifications.markAllAsRead}
              onClear={notifications.clear}
            />
          }
          todayValue={todayValue}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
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
        </div>
      </main>
      <AppModals
        state={modalState}
        data={{
          todayValue,
          availableClasses: school.availableClasses,
          classes: school.classes,
          students: school.visibleStudents,
          activities: school.visibleActivities,
        }}
        actions={{
          closeModal: modalState.closeModal,
          addStudent: school.addStudent,
          addActivity: school.addActivity,
          saveClass: school.saveClass,
          submitGradeEntry: gradebook.submitGradeEntry,
          approveGrade: gradebook.approveGrade,
          returnGrade: gradebook.returnGrade,
          reopenGrade: gradebook.reopenGrade,
          saveRecoveryGrade: gradebook.saveRecoveryGrade,
        }}
      />
    </div>
  )
}
