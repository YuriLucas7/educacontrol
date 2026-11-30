import { useEffect, useState } from 'react'
import AppModals from './components/AppModals.jsx'
import AppPages from './components/AppPages.jsx'
import AppHeader from './components/layout/AppHeader.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import NotificationPanel from './components/notifications/NotificationPanel.jsx'
import useAuthSession from './hooks/useAuthSession.js'
import useAppRouter from './hooks/useAppRouter.js'
import useGradebook from './hooks/useGradebook.js'
import useModalState from './hooks/useModalState.js'
import useNotifications from './hooks/useNotifications.js'
import useSchoolData from './hooks/useSchoolData.js'
import useTheme from './hooks/useTheme.js'
import useSupport from './hooks/useSupport.js'
import LoginPage from './pages/LoginPage.jsx'
import {
  defaultRoute,
  routeByLabel,
  routeByPath,
} from './routes/navigation.js'

function getTodayValue() {
  const today = new Date()
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
  return today.toISOString().slice(0, 10)
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const { pathname, navigate } = useAppRouter()
  const currentRoute = routeByPath(pathname)
  const activePage = currentRoute?.label ?? defaultRoute.label
  const [search, setSearch] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [approvalTab, setApprovalTab] = useState('grades')
  const [todayValue] = useState(getTodayValue)
  const authSession = useAuthSession()
  const notifications = useNotifications(Boolean(authSession.auth))
  const modalState = useModalState()
  const support = useSupport({
    enabled: Boolean(authSession.auth),
    modalState,
    onCreated: () => navigate('/atendimento'),
    refreshNotifications: notifications.addNotification,
  })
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

  useEffect(() => {
    if (authSession.authLoading) return

    if (!authSession.auth) {
      if (pathname !== '/login') navigate('/login', { replace: true })
      document.title = 'Entrar | EduControl'
      return
    }

    if (
      pathname === '/login' ||
      !currentRoute ||
      (currentRoute.directorOnly && !authSession.isDirector)
    ) {
      navigate(defaultRoute.path, { replace: true })
      return
    }

    if (!window.location.hash) {
      navigate(currentRoute.path, { replace: true })
      return
    }

    document.title = `${currentRoute.label} | EduControl`
  }, [
    authSession.auth,
    authSession.authLoading,
    authSession.isDirector,
    currentRoute,
    navigate,
    pathname,
  ])

  function changePage(page) {
    const route = routeByLabel(page)
    if (route) navigate(route.path)
    setSidebarOpen(false)
    notifications.setNotificationsOpen(false)
    authSession.setProfileFeedback(null)
    setSearch('')
  }

  function handleGlobalSearch(value) {
    setSearch(value)
    if (value.trim()) {
      navigate('/estudantes')
      setSidebarOpen(false)
    }
  }

  async function handleSignOut() {
    if (await authSession.handleSignOut()) {
      navigate('/login', { replace: true })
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
        onOpenSupport={modalState.openSupportForm}
        openSupportCount={
          support.requests.filter((request) => request.status !== 'Fechada')
            .length
        }
      />
      <main className="main-area">
        <AppHeader
          activePage={activePage}
          search={search}
          onSearch={handleGlobalSearch}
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
        <AppPages
          activePage={activePage}
          authSession={authSession}
          school={school}
          gradebook={gradebook}
          support={support}
          modalState={modalState}
          todayValue={todayValue}
          search={search}
          setSearch={setSearch}
          pendingCount={pendingCount}
          approvedCount={approvedCount}
          approvalTab={approvalTab}
          setApprovalTab={setApprovalTab}
          permissions={permissions}
          filters={filters}
          actions={actions}
          changePage={changePage}
        />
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
          createSupportRequest: support.createRequest,
          answerSupportRequest: support.answerRequest,
        }}
      />
    </div>
  )
}
