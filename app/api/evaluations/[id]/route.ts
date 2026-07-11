import type { NextRequest } from 'next/server'
import { saveComment } from '@/services/evaluation.service'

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

  if (
    typeof body !== 'object' ||
    body === null ||
    typeof (body as Record<string, unknown>).comments !== 'string'
  ) {
    return Response.json({ error: 'Missing comments field' }, { status: 400 })
  }

  const { comments } = body as { comments: string }

  try {
    await saveComment(id, comments)
    return Response.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UNKNOWN'
    if (message === 'EVALUATION_NOT_FOUND') return Response.json({ error: 'Not found' }, { status: 404 })
    if (message === 'EVALUATION_LOCKED') return Response.json({ error: 'Evaluation is locked' }, { status: 409 })
    console.error(err)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
