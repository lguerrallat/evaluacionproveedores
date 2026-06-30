// Domain-level types derived from or extending Prisma-generated models.
// Never re-declare what Prisma already generates — use Pick/Omit/Partial instead.

export type EvaluationStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED'

export type QuestionType = 'SCALE' | 'TEXT' | 'BOOLEAN' | 'SELECT'

export type SelectOption = {
  label: string
  value: string
}
