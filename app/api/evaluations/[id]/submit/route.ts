import type { NextRequest } from 'next/server'
import { submitEvaluation } from '@/services/evaluation.service'

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  const result = await submitEvaluation(id)

  if (!result.ok) {
    const status = result.error === 'NOT_FOUND' ? 404 : result.error === 'ALREADY_SUBMITTED' ? 409 : 422
    return Response.json(result, { status })
  }

  return Response.json(result)
}
