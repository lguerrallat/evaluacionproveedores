import { prisma } from '@/lib/prisma'
import type { EvaluationResponse } from '@/lib/generated/prisma/client'

export async function upsertResponse(
  evaluationId: string,
  questionId: string,
  value: string,
  numericValue: number | null,
): Promise<EvaluationResponse> {
  return prisma.evaluationResponse.upsert({
    where: { evaluationId_questionId: { evaluationId, questionId } },
    create: { evaluationId, questionId, value, numericValue },
    update: { value, numericValue },
  })
}

export async function updateEvaluationComments(
  id: string,
  comments: string,
): Promise<void> {
  await prisma.evaluation.update({ where: { id }, data: { comments } })
}
