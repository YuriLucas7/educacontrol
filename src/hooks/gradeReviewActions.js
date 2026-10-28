export default function createGradeReviewActions({
  school,
  accountName,
  canApproveGrades,
  canReopenGrades,
  modalState,
  setGradeEntries,
  addNotification,
}) {
  const updateGradeEntry = (id, updates) =>
    setGradeEntries((current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, ...updates } : entry,
      ),
    )

  function sendGradeForApproval(entry) {
    if (
      !school.canEnterGrades ||
      !school.isClassAllowed(entry.className) ||
      !['Rascunho', 'Devolvido'].includes(entry.status)
    )
      return
    updateGradeEntry(entry.id, { status: 'Pendente', justification: '' })
  }

  function approveGrade(event) {
    event.preventDefault()
    const entry = modalState.gradeToReview
    if (!canApproveGrades || !entry || entry.status !== 'Pendente') return
    updateGradeEntry(entry.id, {
      status: 'Aprovado',
      justification: '',
      reviewedBy: accountName,
      reviewedAt: new Date().toISOString(),
    })
    addNotification(
      `grade.approved:${entry.id}:${entry.submittedAt ?? 'legacy'}`,
      'Lançamento aprovado',
      `${entry.className} · ${entry.subject}.`,
    )
    modalState.closeModal()
  }

  function reviewGrade(event, status, notificationType) {
    event.preventDefault()
    const entry = modalState.gradeToReview
    const allowed =
      status === 'Devolvido'
        ? canApproveGrades && entry?.status === 'Pendente'
        : canReopenGrades && entry?.status === 'Aprovado'
    if (!entry || !allowed) return

    const reason = String(
      new FormData(event.currentTarget).get('justification') ?? '',
    ).trim()
    if (reason.length < 8) {
      modalState.setFormError(
        'A justificativa deve ter pelo menos 8 caracteres.',
      )
      return
    }

    const reopening = status === 'Rascunho'
    updateGradeEntry(entry.id, {
      status,
      justification: reopening ? '' : reason,
      ...(reopening
        ? {
            reopenJustification: reason,
            reopenedBy: accountName,
            reopenedAt: new Date().toISOString(),
          }
        : {
            reviewedBy: accountName,
            reviewedAt: new Date().toISOString(),
          }),
    })
    addNotification(
      `grade.${notificationType}:${entry.id}:${
        reopening
          ? (entry.reviewedAt ?? 'legacy')
          : (entry.submittedAt ?? 'legacy')
      }`,
      reopening ? 'Lançamento reaberto' : 'Lançamento devolvido',
      `${entry.className} · ${entry.subject}${reopening ? '.' : `: ${reason}`}`,
    )
    modalState.closeModal()
  }

  return {
    sendGradeForApproval,
    approveGrade,
    returnGrade: (event) => reviewGrade(event, 'Devolvido', 'returned'),
    reopenGrade: (event) => reviewGrade(event, 'Rascunho', 'reopened'),
  }
}
