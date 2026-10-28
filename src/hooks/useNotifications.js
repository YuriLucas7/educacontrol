import { useState } from 'react'
import { storageKeys } from '../config/appData.js'
import { createId } from '../utils/storage.js'
import usePersistentCollection from './usePersistentCollection.js'

export default function useNotifications() {
  const [notifications, setNotifications] = usePersistentCollection(
    storageKeys.notifications,
    [],
  )
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length

  function addNotification(eventKey, title, message) {
    setNotifications((current) => {
      if (current.some((notification) => notification.eventKey === eventKey))
        return current
      return [
        {
          id: createId(),
          eventKey,
          title,
          message,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...current,
      ]
    })
  }

  const markAsRead = (id) =>
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item)),
    )
  const markAllAsRead = () =>
    setNotifications((current) =>
      current.map((item) => (item.read ? item : { ...item, read: true })),
    )
  const clear = () => setNotifications([])

  return {
    notifications,
    notificationsOpen,
    setNotificationsOpen,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    clear,
  }
}
