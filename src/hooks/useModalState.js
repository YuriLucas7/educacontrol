import { useState } from 'react'

export default function useModalState() {
  const [modal, setModal] = useState('')
  const [studentToEdit, setStudentToEdit] = useState(null)
  const [activityToEdit, setActivityToEdit] = useState(null)
  const [gradeToEdit, setGradeToEdit] = useState(null)
  const [gradeToReview, setGradeToReview] = useState(null)
  const [summaryToRecover, setSummaryToRecover] = useState(null)
  const [formError, setFormError] = useState('')

  function closeModal() {
    setModal('')
    setStudentToEdit(null)
    setActivityToEdit(null)
    setGradeToEdit(null)
    setGradeToReview(null)
    setSummaryToRecover(null)
    setFormError('')
  }

  function openStudentForm(student = null) {
    setStudentToEdit(student)
    setFormError('')
    setModal('student')
  }

  function openActivityForm(activity = null) {
    setActivityToEdit(activity)
    setFormError('')
    setModal('activity')
  }

  function openGradeForm(entry = null) {
    setGradeToEdit(entry)
    setFormError('')
    setModal('gradeEntry')
  }

  function openGradeReview(entry, type) {
    setGradeToReview(entry)
    setFormError('')
    setModal(type)
  }

  function openRecoveryForm(summary) {
    setSummaryToRecover(summary)
    setFormError('')
    setModal('recoveryGrade')
  }

  return {
    modal,
    studentToEdit,
    activityToEdit,
    gradeToEdit,
    gradeToReview,
    summaryToRecover,
    formError,
    setFormError,
    closeModal,
    openStudentForm,
    openActivityForm,
    openGradeForm,
    openGradeReview,
    openRecoveryForm,
  }
}
