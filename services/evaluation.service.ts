// Business logic for the evaluation lifecycle: DRAFT → SUBMITTED → APPROVED.
// All Prisma access must go through repositories — never import prisma here directly.

import {
  findEvaluationById,
  findEvaluationsForMatrix,
  findEvaluationWithDetails,
  updateEvaluationStatus,
} from '@/repositories/evaluation.repo'
import { upsertResponse, updateEvaluationComments } from '@/repositories/response.repo'
import { findActivePeriod } from '@/repositories/period.repo'
import type { EvaluationRow, MatrixPageData, QuestionDef } from '@/types'

export async function getEvaluation(id: string) {
  return findEvaluationById(id)
}

export async function getActivePeriodForMatrix() {
  return findActivePeriod()
}

export async function getMatrixData(
  evaluatorId: string,
  projectId: string,
): Promise<MatrixPageData['evaluations'] | null> {
  const period = await findActivePeriod()
  if (!period) return null

  const evaluations = await findEvaluationsForMatrix(evaluatorId, projectId, period.id)
  if (evaluations.length === 0) return null

  return evaluations.map((ev) => ({
    id: ev.id,
    personName: ev.person.name,
    personRole: ev.person.role ?? '',
    personSeniority: ev.person.seniority ?? '',
    supplierName: ev.person.supplier?.name ?? '',
    status: ev.status,
    comments: ev.comments,
    submittedAt: ev.submittedAt?.toISOString() ?? null,
    responses: Object.fromEntries(
      ev.responses.map((r) => [r.questionId, { value: r.value, numericValue: r.numericValue }]),
    ),
  })) satisfies EvaluationRow[]
}

export async function getQuestionsForEvaluator(
  evaluatorId: string,
  projectId: string,
): Promise<{ period: { id: string; name: string } | null; questions: QuestionDef[] }> {
  const period = await findActivePeriod()
  if (!period) return { period: null, questions: [] }

  const evaluations = await findEvaluationsForMatrix(evaluatorId, projectId, period.id)
  if (evaluations.length === 0) return { period: { id: period.id, name: period.name }, questions: [] }

  const questions: QuestionDef[] = evaluations[0].template.questions
  return { period: { id: period.id, name: period.name }, questions }
}

export async function saveResponse(
  evaluationId: string,
  questionId: string,
  value: string,
  numericValue: number | null,
): Promise<void> {
  const evaluation = await findEvaluationById(evaluationId)
  if (!evaluation) throw new Error('EVALUATION_NOT_FOUND')
  if (evaluation.status !== 'DRAFT') throw new Error('EVALUATION_LOCKED')

  await upsertResponse(evaluationId, questionId, value, numericValue)
}

export async function saveComment(evaluationId: string, comments: string): Promise<void> {
  const evaluation = await findEvaluationById(evaluationId)
  if (!evaluation) throw new Error('EVALUATION_NOT_FOUND')
  if (evaluation.status !== 'DRAFT') throw new Error('EVALUATION_LOCKED')

  await updateEvaluationComments(evaluationId, comments)
}

export type SubmitResult =
  | { ok: true; submittedAt: string }
  | { ok: false; error: 'NOT_FOUND' | 'ALREADY_SUBMITTED' | 'INCOMPLETE'; missingQuestions?: string[] }

export async function submitEvaluation(evaluationId: string): Promise<SubmitResult> {
  const evaluation = await findEvaluationWithDetails(evaluationId)

  if (!evaluation) return { ok: false, error: 'NOT_FOUND' }
  if (evaluation.status !== 'DRAFT') return { ok: false, error: 'ALREADY_SUBMITTED' }

  const responseMap = Object.fromEntries(evaluation.responses.map((r) => [r.questionId, r]))

  const missing = evaluation.template.questions
    .filter((q) => q.isRequired)
    .filter((q) => {
      const r = responseMap[q.id]
      return !r || r.value.trim() === ''
    })

  if (missing.length > 0) {
    return { ok: false, error: 'INCOMPLETE', missingQuestions: missing.map((q) => q.id) }
  }

  const scorableQuestions = evaluation.template.questions.filter((q) => q.weight > 0)
  const totalWeight = scorableQuestions.reduce((sum, q) => sum + q.weight, 0)

  const weightedSum = scorableQuestions.reduce((sum, q) => {
    const numericValue = responseMap[q.id]?.numericValue
    return sum + (numericValue ?? 0) * q.weight
  }, 0)

  const score = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) / 100 : 0
  const submittedAt = new Date()

  await updateEvaluationStatus(evaluationId, 'SUBMITTED', score, submittedAt)

  return { ok: true, submittedAt: submittedAt.toISOString() }
}
