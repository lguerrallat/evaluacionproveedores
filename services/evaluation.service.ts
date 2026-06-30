// Business logic for the evaluation lifecycle: DRAFT → SUBMITTED → APPROVED.
// All Prisma access must go through repositories — never import prisma here directly.

import { findEvaluationById } from '@/repositories/evaluation.repo'

export async function getEvaluation(id: string) {
  return findEvaluationById(id)
}
