import { prisma } from '@/lib/prisma'
import type { EvaluationPeriod } from '@/lib/generated/prisma/client'

export async function findActivePeriod(): Promise<EvaluationPeriod | null> {
  return prisma.evaluationPeriod.findFirst({ where: { isActive: true } })
}

export async function findAllPeriods(): Promise<EvaluationPeriod[]> {
  return prisma.evaluationPeriod.findMany({ orderBy: { startDate: 'desc' } })
}
