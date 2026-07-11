import { prisma } from '@/lib/prisma'

export async function getDebugSnapshot() {
  const [projects, suppliers, persons, periods, evaluations, responses] = await Promise.all([
    prisma.project.findMany({ orderBy: { name: 'asc' } }),
    prisma.supplier.findMany({
      include: { persons: { orderBy: { name: 'asc' } } },
      orderBy: { name: 'asc' },
    }),
    prisma.person.findMany({
      include: { supplier: { select: { name: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.evaluationPeriod.findMany({ orderBy: { startDate: 'desc' } }),
    prisma.evaluation.findMany({
      include: {
        project: { select: { name: true } },
        person: { select: { name: true, role: true } },
        evaluator: { select: { name: true, role: true } },
        period: { select: { name: true } },
        _count: { select: { responses: true } },
      },
      orderBy: [{ project: { name: 'asc' } }, { evaluator: { name: 'asc' } }],
    }),
    prisma.evaluationResponse.count(),
  ])

  return { projects, suppliers, persons, periods, evaluations, responseCount: responses }
}
