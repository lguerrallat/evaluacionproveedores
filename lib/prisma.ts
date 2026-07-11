import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '@/lib/generated/prisma/client'

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? 'file:./prisma/dev.db',
})

// In production, cache on globalThis to survive Hot Module Replacement.
// In development, always instantiate fresh so that `prisma generate` changes
// take effect without a full process restart (SQLite has no pool limit).
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

export const prisma: PrismaClient =
  process.env.NODE_ENV === 'production'
    ? (globalForPrisma.prisma ??= new PrismaClient({ adapter }))
    : new PrismaClient({ adapter })
