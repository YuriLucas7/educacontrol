import useApiNotifications from './useApiNotifications.js'

export default function useNotifications(enabled = false) {
  return useApiNotifications(enabled)
}
