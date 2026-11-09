import { useCallback, useEffect, useMemo, useState } from 'react'
import { notificationApi } from '../services/dataService.js'

export default function useApiNotifications(enabled) {
  const [notifications, setNotifications] = useState([])
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const refresh = useCallback(async () => {
    if (!enabled) {
      setNotifications([])
      return
    }
    try {
      setNotifications(await notificationApi.list())
    } catch (error) {
      console.error('Não foi possível carregar as notificações.', error)
    }
  }, [enabled])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- sincroniza dados remotos após autenticação.
    refresh()
    if (!enabled) return undefined
    const timer = window.setInterval(refresh, 30000)
    return () => window.clearInterval(timer)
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
