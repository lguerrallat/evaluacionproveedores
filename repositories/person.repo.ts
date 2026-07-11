import { prisma } from '@/lib/prisma'
import type { Person } from '@/lib/generated/prisma/client'

export async function findAllPersons(): Promise<Person[]> {
  return prisma.person.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } })
}

export async function findPersonById(id: string): Promise<Person | null> {
  return prisma.person.findUnique({ where: { id } })
}

export async function findPersonByEmail(email: string): Promise<Person | null> {
  return prisma.person.findUnique({ where: { email } })
}

// Internal evaluators only (supplierId IS NULL — not supplier consultants)
export async function findDistinctRoles(): Promise<string[]> {
  const rows = await prisma.person.findMany({
    where: { isActive: true, role: { not: null }, supplierId: null },
    select: { role: true },
    distinct: ['role'],
    orderBy: { role: 'asc' },
  })
  return rows.map((r) => r.role).filter((r): r is string => r !== null)
}

// Internal evaluators only (supplierId IS NULL)
export async function findPersonsByRole(role: string): Promise<Person[]> {
  return prisma.person.findMany({
    where: { isActive: true, role, supplierId: null },
    orderBy: [{ seniority: 'asc' }, { name: 'asc' }],
  })
}
