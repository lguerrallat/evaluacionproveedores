export type DashboardKpis = {
  totalProjects: number
  totalSuppliers: number
  totalConsultants: number
  completedEvaluations: number
  averageScore: number
}

export type SupplierScore = {
  supplier: string
  average: number
  evaluations: number
}

export type ProjectScore = {
  project: string
  average: number
  evaluations: number
}

export type SeniorityScore = {
  seniority: string
  average: number
}

export type QuestionScore = {
  question: string
  average: number
}

// Extension point: add `period` and `trend` fields here when historical charts land.
export type DashboardData = {
  kpis: DashboardKpis
  bySupplier: SupplierScore[]
  byProject: ProjectScore[]
  bySeniority: SeniorityScore[]
  byQuestion: QuestionScore[]
}
