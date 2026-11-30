import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { toastEvent } from '../services/toast.js'

export default function ToastRegion() {
  const [toast, setToast] = useState(null)

  useEffect(() => {
    function handleToast(event) {
      setToast({
        id: Date.now(),
        message: event.detail?.message || 'Operação concluída.',
        type: event.detail?.type === 'error' ? 'error' : 'success',
      })
    }

    window.addEventListener(toastEvent, handleToast)
    return () => window.removeEventListener(toastEvent, handleToast)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 8000)
    return () => window.clearTimeout(timer)
  }, [toast])

  if (!toast) return null

  const isError = toast.type === 'error'

  return (
    <aside
      className={`toast-message toast-${toast.type}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <span className="toast-icon">
        <Icon name={isError ? 'alert' : 'check'} size={19} />
      </span>
      <div className="toast-copy">
        <strong>
          {isError ? 'Operação não concluída' : 'Operação concluída'}
        </strong>
        <p>{toast.message}</p>
      </div>
      <button
        type="button"
        className="toast-close"
        aria-label="Fechar mensagem"
        onClick={() => setToast(null)}
      >
        <Icon name="close" size={16} />
      </button>
    </aside>
  )
}
