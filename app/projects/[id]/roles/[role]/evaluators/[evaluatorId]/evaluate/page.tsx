import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getProjectById } from '@/services/project.service'
import { getEvaluatorById } from '@/services/person.service'
import { getMatrixData, getQuestionsForEvaluator } from '@/services/evaluation.service'
import { BackLink } from '@/components/back-link'
import { EvaluationMatrix } from './_components/evaluation-matrix'

export const metadata: Metadata = {
  title: 'Matriz de Evaluación — Evaluación de Proveedores',
}

export default async function EvaluatePage({
  params,
}: {
  params: Promise<{ id: string; role: string; evaluatorId: string }>
}) {
  const { id, role, evaluatorId } = await params
  const decodedRole = decodeURIComponent(role)

  const [project, evaluator] = await Promise.all([
    getProjectById(id),
    getEvaluatorById(evaluatorId),
  ])

  if (!project || !evaluator) notFound()

  const { period, questions } = await getQuestionsForEvaluator(evaluatorId, id)

  if (!period) {
    return (
      <main className="min-h-screen bg-gray-50 py-12 px-6">
        <div className="max-w-xl mx-auto">
          <BackLink
            href={`/projects/${id}/roles/${encodeURIComponent(decodedRole)}/evaluators/${evaluatorId}`}
            label="Volver"
          />
          <div className="mt-8 text-center py-16 bg-white rounded-lg border border-gray-200">
            <p className="text-lg font-medium text-gray-600">No hay período activo</p>
            <p className="text-sm text-gray-400 mt-1">
              Contactá a tu administrador para activar un período de evaluación.
            </p>
          </div>
        </div>
      </main>
    )
  }

  const evaluations = await getMatrixData(evaluatorId, id)

  if (!evaluations || evaluations.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 py-12 px-6">
        <div className="max-w-xl mx-auto">
          <BackLink
            href={`/projects/${id}/roles/${encodeURIComponent(decodedRole)}/evaluators/${evaluatorId}`}
            label="Volver"
          />
          <div className="mt-8 text-center py-16 bg-white rounded-lg border border-gray-200">
            <p className="text-lg font-medium text-gray-600">Sin evaluaciones asignadas</p>
            <p className="text-sm text-gray-400 mt-1">
              No tenés evaluaciones asignadas para {project.name} en {period.name}.
            </p>
          </div>
        </div>
      </main>
    )
  }

  const evaluatorRole = evaluator.role ?? decodedRole
  const evaluatorSeniority = evaluator.seniority ?? ''

  return (
    <main className="h-screen flex flex-col bg-gray-50">
      <div className="flex-none px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackLink
            href={`/projects/${id}/roles/${encodeURIComponent(decodedRole)}/evaluators/${evaluatorId}`}
            label="Volver"
          />
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">
              {project.name} · {period.name}
            </p>
            <p className="text-sm font-medium text-gray-700">
              {evaluator.name} · {evaluatorRole} · {evaluatorSeniority}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <EvaluationMatrix
          questions={questions}
          initialEvaluations={evaluations}
        />
      </div>
    </main>
  )
}
