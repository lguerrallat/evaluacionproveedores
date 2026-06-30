import { prisma } from '@/lib/prisma'
import type { Evaluation } from '@/lib/generated/prisma/client'

export async function findEvaluationById(id: string): Promise<Evaluation | null> {
  return prisma.evaluation.findUnique({ where: { id } })
}

export async function findEvaluationsByPeriod(periodId: string): Promise<Evaluation[]> {
  return prisma.evaluation.findMany({
    where: { periodId },
    include: { project: true, supplier: true, evaluator: true },
  })
}
