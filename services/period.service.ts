import { findActivePeriod } from '@/repositories/period.repo'

export async function getActivePeriod() {
  return findActivePeriod()
}
