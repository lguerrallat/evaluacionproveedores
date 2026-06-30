import { prisma } from '@/lib/prisma'
import type { Supplier } from '@/lib/generated/prisma/client'

export async function findAllSuppliers(): Promise<Supplier[]> {
  return prisma.supplier.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } })
}

export async function findSupplierById(id: string): Promise<Supplier | null> {
  return prisma.supplier.findUnique({ where: { id } })
}
