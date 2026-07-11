import type { NextRequest } from 'next/server'
import { saveResponse } from '@/services/evaluation.service'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const b = body as Record<string, unknown>

  if (typeof b?.questionId !== 'string' || typeof b?.value !== 'string') {
    return Response.json({ error: 'Missing questionId or value' }, { status: 400 })
  }

  const numericValue =
    typeof b.numericValue === 'number' ? b.numericValue : b.numericValue === null ? null : null

  try {
    await saveResponse(id, b.questionId, b.value, numericValue)
    return Response.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UNKNOWN'
    if (message === 'EVALUATION_NOT_FOUND') return Response.json({ error: 'Not found' }, { status: 404 })
    if (message === 'EVALUATION_LOCKED') return Response.json({ error: 'Evaluation is locked' }, { status: 409 })
    console.error(err)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
