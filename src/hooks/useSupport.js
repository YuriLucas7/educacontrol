import { useCallback, useEffect, useState } from 'react'
import { supportApi } from '../services/dataService.js'

export default function useSupport({
  enabled,
  modalState,
  onCreated,
  refreshNotifications,
}) {
  const [requests, setRequests] = useState([])
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const refresh = useCallback(async () => {
    if (!enabled) {
      setRequests([])
      return
    }
    try {
      setRequests(await supportApi.list())
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [enabled])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- carrega solicitações após autenticação.
    refresh()
  }, [refresh])

  async function createRequest(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await supportApi.create({
        categoria: String(form.get('category') ?? ''),
        motivo: String(form.get('reason') ?? '').trim(),
        descricao: String(form.get('description') ?? '').trim(),
      })
      await refresh()
      await refreshNotifications()
      modalState.closeModal()
      setFeedback(
        'Solicitação enviada. A equipe responsável responderá em breve.',
      )
      onCreated()
    } catch (requestError) {
      modalState.setFormError(requestError.message)
    }
  }

  async function answerRequest(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      await supportApi.answer(
        modalState.supportToReply.id,
        String(form.get('response') ?? '').trim(),
      )
      await refresh()
      await refreshNotifications()
      modalState.closeModal()
      setFeedback('Resposta enviada ao solicitante.')
    } catch (requestError) {
      modalState.setFormError(requestError.message)
    }
  }

  async function closeRequest(request) {
    if (!window.confirm(`Encerrar a solicitação “${request.reason}”?`)) return
    try {
      await supportApi.close(request.id)
      await refresh()
      await refreshNotifications()
      setFeedback('Solicitação encerrada.')
    } catch (requestError) {
      window.alert(requestError.message)
    }
  }

  return {
    requests,
    error,
    feedback,
    refresh,
    createRequest,
    answerRequest,
    closeRequest,
  }
}
