import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getProjectById } from '@/services/project.service'
import { getEvaluatorsByRole } from '@/services/person.service'
import { StepHeader } from '@/components/step-header'
import { BackLink } from '@/components/back-link'

export const metadata: Metadata = {
  title: 'Seleccioná tu nombre — Evaluación de Proveedores',
}

export default async function EvaluatorsPage({
  params,
}: {
  params: Promise<{ id: string; role: string }>
}) {
  const { id, role } = await params
  const decodedRole = decodeURIComponent(role)

  const [project, evaluators] = await Promise.all([
    getProjectById(id),
    getEvaluatorsByRole(decodedRole),
  ])

  if (!project) notFound()

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-xl mx-auto">
        <BackLink
          href={`/projects/${id}/roles`}
          label="Volver a roles"
        />

        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
          {project.name} / {decodedRole}
        </p>
        <StepHeader step={3} total={4} title="Seleccioná tu nombre" />

        {evaluators.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg font-medium">Sin evaluadores</p>
            <p className="text-sm mt-1">
              No hay personas con el rol de {decodedRole} en el sistema.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {evaluators.map((evaluator) => (
              <li key={evaluator.id}>
                <Link
                  href={`/projects/${id}/roles/${encodeURIComponent(decodedRole)}/evaluators/${evaluator.id}`}
                  className="block p-5 bg-white rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900">{evaluator.name}</p>
                      <p className="text-sm text-gray-400 mt-0.5">
                        {evaluator.email}
                        {evaluator.seniority ? ` · ${evaluator.seniority}` : ''}
                      </p>
                    </div>
                    <span className="text-gray-300 shrink-0">→</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
