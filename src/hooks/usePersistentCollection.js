import { useEffect, useState } from 'react'
import { readCollection } from '../utils/storage.js'

export default function usePersistentCollection(
  key,
  initialValue,
  onError = null,
) {
  const [value, setValue] = useState(() => readCollection(key, initialValue))

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      onError?.(error)
    }
  }, [key, onError, value])

  return [value, setValue]
}
