import { useState } from 'react'

export default function useModalState() {
  const [modal, setModal] = useState('')
  const [studentToEdit, setStudentToEdit] = useState(null)
  const [activityToEdit, setActivityToEdit] = useState(null)
  const [classToEdit, setClassToEdit] = useState(null)
  const [gradeToEdit, setGradeToEdit] = useState(null)
  const [gradeToReview, setGradeToReview] = useState(null)
  const [summaryToRecover, setSummaryToRecover] = useState(null)
  const [supportToReply, setSupportToReply] = useState(null)
  const [formError, setFormError] = useState('')

  function closeModal() {
    setModal('')
    setStudentToEdit(null)
    setActivityToEdit(null)
    setClassToEdit(null)
    setGradeToEdit(null)
    setGradeToReview(null)
    setSummaryToRecover(null)
    setSupportToReply(null)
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

  function openClassForm(schoolClass = null) {
    setClassToEdit(schoolClass)
    setFormError('')
    setModal('class')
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

  function openSupportForm() {
    setFormError('')
    setModal('support')
  }

  function openSupportReply(request) {
    setSupportToReply(request)
    setFormError('')
    setModal('supportReply')
  }

  return {
    modal,
    studentToEdit,
    activityToEdit,
    classToEdit,
    gradeToEdit,
    gradeToReview,
    summaryToRecover,
    supportToReply,
    formError,
    setFormError,
    closeModal,
    openStudentForm,
    openActivityForm,
    openClassForm,
    openGradeForm,
    openGradeReview,
    openRecoveryForm,
    openSupportForm,
    openSupportReply,
  }
}
