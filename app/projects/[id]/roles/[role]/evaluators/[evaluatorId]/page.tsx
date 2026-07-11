import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getProjectById } from '@/services/project.service'
import { getEvaluatorById } from '@/services/person.service'
import { StepHeader } from '@/components/step-header'
import { BackLink } from '@/components/back-link'

export const metadata: Metadata = {
  title: 'Listo para comenzar — Evaluación de Proveedores',
}

export default async function ReadyPage({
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

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-xl mx-auto">
        <BackLink
          href={`/projects/${id}/roles/${encodeURIComponent(decodedRole)}/evaluators`}
          label="Volver a evaluadores"
        />

        <StepHeader step={4} total={4} title="¡Listo para comenzar!" />

        <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Proyecto</p>
            <p className="mt-1 font-medium text-gray-900">{project.name}</p>
            {project.code && (
              <p className="text-xs text-gray-400 font-mono">{project.code}</p>
            )}
          </div>

          <div className="px-6 py-4">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Tu rol</p>
            <p className="mt-1 font-medium text-gray-900">{decodedRole}</p>
          </div>

          <div className="px-6 py-4">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">Evaluador</p>
            <p className="mt-1 font-medium text-gray-900">{evaluator.name}</p>
            <p className="text-sm text-gray-400">{evaluator.email}</p>
          </div>
        </div>

        <div className="mt-6">
          <Link
            href={`/projects/${id}/roles/${encodeURIComponent(decodedRole)}/evaluators/${evaluatorId}/evaluate`}
            className="block w-full text-center bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
          >
            Comenzar evaluación →
          </Link>
        </div>
      </div>
    </main>
  )
}
