import { findAllProjects, findProjectById } from '@/repositories/project.repo'
import type { Project } from '@/lib/generated/prisma/client'

export async function getProjects(): Promise<Project[]> {
  return findAllProjects()
}

export async function getProjectById(id: string): Promise<Project | null> {
  return findProjectById(id)
}
