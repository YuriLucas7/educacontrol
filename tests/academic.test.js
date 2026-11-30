import assert from 'node:assert/strict'
import test from 'node:test'
import { buildAcademicSummaries } from '../src/utils/academic.js'

const student = { id: 'student-1', className: '7º A' }
const activity = {
  id: 'activity-1',
  className: '7º A',
  subject: 'Matemática',
  period: '2026 · 2º semestre',
  requiredAssessment: true,
}

test('mantém o período em andamento enquanto falta avaliação obrigatória', () => {
  const [summary] = buildAcademicSummaries([], [activity], [student], [])

  assert.equal(summary.situation, 'Em andamento')
  assert.equal(summary.pendingRequired, true)
})

test('calcula média e faltas somente com lançamentos válidos', () => {
  const entries = [
    {
      studentId: student.id,
      activityId: activity.id,
      className: activity.className,
      subject: activity.subject,
      period: activity.period,
      grade: 8,
      absences: 2,
      status: 'Aprovado',
    },
  ]
  const [summary] = buildAcademicSummaries(entries, [activity], [student], [])

  assert.equal(summary.average, 8)
  assert.equal(summary.totalAbsences, 2)
  assert.equal(summary.situation, 'Aprovado')
})

test('aplica a regra de recuperação à situação final', () => {
  const entries = [
    {
      studentId: student.id,
      activityId: activity.id,
      className: activity.className,
      subject: activity.subject,
      period: activity.period,
      grade: 5,
      absences: 0,
      status: 'Aprovado',
    },
  ]
  const recovery = [
    {
      key: JSON.stringify([
        student.id,
        activity.className,
        activity.subject,
        activity.period,
      ]),
      grade: 7,
    },
  ]
  const [summary] = buildAcademicSummaries(
    entries,
    [activity],
    [student],
    recovery,
  )

  assert.equal(summary.finalAverage, 6)
  assert.equal(summary.situation, 'Aprovado')
})
