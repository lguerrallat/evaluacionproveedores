import { prisma } from '@/lib/prisma'
import type { Evaluation } from '@/lib/generated/prisma/client'

export async function findEvaluationById(id: string): Promise<Evaluation | null> {
  return prisma.evaluation.findUnique({ where: { id } })
}

export async function findEvaluationsByPeriod(periodId: string): Promise<Evaluation[]> {
  return prisma.evaluation.findMany({
    where: { periodId },
    include: { project: true, person: true, evaluator: true },
  })
}

export async function findEvaluationsForMatrix(
  evaluatorId: string,
  projectId: string,
  periodId: string,
) {
  return prisma.evaluation.findMany({
    where: { evaluatorId, projectId, periodId },
    include: {
      person: {
        select: {
          id: true,
          name: true,
          role: true,
          seniority: true,
          supplier: { select: { id: true, name: true } },
        },
      },
      responses: { select: { questionId: true, value: true, numericValue: true } },
      template: {
        select: {
          id: true,
          questions: {
            orderBy: { order: 'asc' },
            select: {
              id: true,
              text: true,
              type: true,
              weight: true,
              order: true,
              isRequired: true,
              options: true,
            },
          },
        },
      },
    },
    orderBy: { person: { name: 'asc' } },
  })
}

export async function findEvaluationWithDetails(id: string) {
  return prisma.evaluation.findUnique({
    where: { id },
    include: {
      responses: { select: { questionId: true, value: true, numericValue: true } },
      template: {
        select: {
          questions: {
            select: { id: true, weight: true, isRequired: true },
          },
        },
      },
    },
  })
}

export async function updateEvaluationStatus(
  id: string,
  status: string,
  score: number,
  submittedAt: Date,
): Promise<void> {
  await prisma.evaluation.update({ where: { id }, data: { status, score, submittedAt } })
}
