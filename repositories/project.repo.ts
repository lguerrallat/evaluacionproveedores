import { prisma } from '@/lib/prisma'
import type { Project } from '@/lib/generated/prisma/client'

export async function findAllProjects(): Promise<Project[]> {
  return prisma.project.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } })
}

export async function findProjectById(id: string): Promise<Project | null> {
  return prisma.project.findUnique({ where: { id } })
}
