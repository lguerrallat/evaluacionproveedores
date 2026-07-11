// Domain-level types derived from or extending Prisma-generated models.
// Never re-declare what Prisma already generates — use Pick/Omit/Partial instead.

export type EvaluationStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED'

export type QuestionType = 'SCALE' | 'TEXT' | 'BOOLEAN' | 'SELECT'

export type SelectOption = {
  label: string
  value: string
}

export type Role = 'Developer' | 'QA' | 'Team Lead'

export type Seniority = 'Junior' | 'Semi Senior' | 'Senior'

// ── Matrix page serializable types (no Date objects — safe to cross the server/client boundary) ─

export type QuestionDef = {
  id: string
  text: string
  type: string
  weight: number
  order: number
  isRequired: boolean
  options: string | null
}

export type ResponseValue = {
  value: string
  numericValue: number | null
}

export type EvaluationRow = {
  id: string
  personName: string
  personRole: string
  personSeniority: string
  supplierName: string
  status: string
  comments: string | null
  submittedAt: string | null
  responses: Record<string, ResponseValue>
}

export type EvaluatorInfo = {
  id: string
  name: string
  role: string
  seniority: string
}

export type MatrixPageData = {
  project: { id: string; name: string; code: string | null }
  period: { id: string; name: string }
  evaluator: EvaluatorInfo
  questions: QuestionDef[]
  evaluations: EvaluationRow[]
}
