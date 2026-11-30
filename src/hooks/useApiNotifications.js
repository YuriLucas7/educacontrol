import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { notificationApi } from '../services/dataService.js'

export default function useApiNotifications(enabled) {
  const [notifications, setNotifications] = useState([])
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const loadingRef = useRef(false)

  const refresh = useCallback(async () => {
    if (!enabled) {
      setNotifications([])
      return
    }
    if (loadingRef.current || document.visibilityState === 'hidden') return
    loadingRef.current = true
    try {
      setNotifications(await notificationApi.list())
    } catch (error) {
      console.error('Não foi possível carregar as notificações.', error)
    } finally {
      loadingRef.current = false
    }
  }, [enabled])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sincroniza dados remotos após autenticação.
    refresh()
    if (!enabled) return undefined
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    const timer = window.setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [enabled, refresh])

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  )

  async function markAsRead(id) {
    await notificationApi.read(id)
    await refresh()
  }

  async function markAllAsRead() {
    await notificationApi.readAll()
    await refresh()
  }

  async function clear() {
    await notificationApi.clear()
    await refresh()
  }

  return {
    notifications,
    notificationsOpen,
    setNotificationsOpen,
    unreadCount,
    addNotification: refresh,
    markAsRead,
    markAllAsRead,
    clear,
  }
}
