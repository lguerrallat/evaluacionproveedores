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
