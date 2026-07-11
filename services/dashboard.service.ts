import {
  getDashboardKpis,
  getAvgScoreBySupplier,
  getAvgScoreByProject,
  getAvgScoreBySeniority,
  getAvgScoreByQuestion,
} from '@/repositories/dashboard.repo'
import type { DashboardData } from '@/types'

export async function getDashboardData(): Promise<DashboardData> {
  const [kpis, bySupplier, byProject, bySeniority, byQuestion] = await Promise.all([
    getDashboardKpis(),
    getAvgScoreBySupplier(),
    getAvgScoreByProject(),
    getAvgScoreBySeniority(),
    getAvgScoreByQuestion(),
  ])

  return { kpis, bySupplier, byProject, bySeniority, byQuestion }
}
