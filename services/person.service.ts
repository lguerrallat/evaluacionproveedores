import {
  findDistinctRoles,
  findPersonsByRole,
  findPersonById,
} from '@/repositories/person.repo'
import type { Person } from '@/lib/generated/prisma/client'

export async function getRoles(): Promise<string[]> {
  return findDistinctRoles()
}

export async function getEvaluatorsByRole(role: string): Promise<Person[]> {
  return findPersonsByRole(role)
}

export async function getEvaluatorById(id: string): Promise<Person | null> {
  return findPersonById(id)
}
