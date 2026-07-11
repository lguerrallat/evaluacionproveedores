import { prisma } from '@/lib/prisma'
import type {
  DashboardKpis,
  SupplierScore,
  ProjectScore,
  SeniorityScore,
  QuestionScore,
} from '@/types'

function avg(scores: number[]): number {
  return Math.round((scores.reduce((s, n) => s + n, 0) / scores.length) * 100) / 100
}

export async function getDashboardKpis(): Promise<DashboardKpis> {
  const [totalProjects, totalSuppliers, totalConsultants, submittedAgg] = await Promise.all([
    prisma.project.count({ where: { isActive: true } }),
    prisma.supplier.count({ where: { isActive: true } }),
    prisma.person.count({ where: { supplierId: { not: null }, isActive: true } }),
    prisma.evaluation.aggregate({
      where: { status: 'SUBMITTED' },
      _count: { id: true },
      _avg: { score: true },
    }),
  ])

  return {
    totalProjects,
    totalSuppliers,
    totalConsultants,
    completedEvaluations: submittedAgg._count.id,
    averageScore:
      submittedAgg._avg.score !== null
        ? Math.round(submittedAgg._avg.score * 100) / 100
        : 0,
  }
}

export async function getAvgScoreBySupplier(): Promise<SupplierScore[]> {
  const evals = await prisma.evaluation.findMany({
    where: { status: 'SUBMITTED', score: { not: null } },
    select: {
      score: true,
      person: { select: { supplier: { select: { id: true, name: true } } } },
    },
  })

  const map = new Map<string, { name: string; scores: number[] }>()
  for (const ev of evals) {
    const sup = ev.person.supplier
    if (!sup) continue
    if (!map.has(sup.id)) map.set(sup.id, { name: sup.name, scores: [] })
    map.get(sup.id)!.scores.push(ev.score!)
  }

  return [...map.values()]
    .map(({ name, scores }) => ({ supplier: name, average: avg(scores), evaluations: scores.length }))
    .sort((a, b) => b.average - a.average)
}

export async function getAvgScoreByProject(): Promise<ProjectScore[]> {
  const evals = await prisma.evaluation.findMany({
    where: { status: 'SUBMITTED', score: { not: null } },
    select: {
      score: true,
      project: { select: { id: true, name: true } },
    },
  })

  const map = new Map<string, { name: string; scores: number[] }>()
  for (const ev of evals) {
    if (!map.has(ev.project.id)) map.set(ev.project.id, { name: ev.project.name, scores: [] })
    map.get(ev.project.id)!.scores.push(ev.score!)
  }

  return [...map.values()]
    .map(({ name, scores }) => ({ project: name, average: avg(scores), evaluations: scores.length }))
    .sort((a, b) => b.average - a.average)
}

export async function getAvgScoreBySeniority(): Promise<SeniorityScore[]> {
  const evals = await prisma.evaluation.findMany({
    where: { status: 'SUBMITTED', score: { not: null } },
    select: {
      score: true,
      person: { select: { seniority: true } },
    },
  })

  const map = new Map<string, number[]>()
  for (const ev of evals) {
    const seniority = ev.person.seniority
    if (!seniority) continue
    if (!map.has(seniority)) map.set(seniority, [])
    map.get(seniority)!.push(ev.score!)
  }

  return [...map.entries()]
    .map(([seniority, scores]) => ({ seniority, average: avg(scores) }))
    .sort((a, b) => b.average - a.average)
}

export async function getAvgScoreByQuestion(): Promise<QuestionScore[]> {
  // Only responses from SUBMITTED evaluations contribute to the dashboard.
  const responses = await prisma.evaluationResponse.findMany({
    where: {
      numericValue: { not: null },
      evaluation: { status: 'SUBMITTED' },
    },
    select: {
      numericValue: true,
      question: { select: { id: true, text: true, order: true } },
    },
  })

  const map = new Map<string, { text: string; order: number; values: number[] }>()
  for (const r of responses) {
    const q = r.question
    if (!map.has(q.id)) map.set(q.id, { text: q.text, order: q.order, values: [] })
    map.get(q.id)!.values.push(r.numericValue!)
  }

  return [...map.values()]
    .sort((a, b) => a.order - b.order)
    .map(({ text, values }) => ({ question: text, average: avg(values) }))
}
