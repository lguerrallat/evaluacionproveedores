import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getProjectById } from '@/services/project.service'
import { getRoles } from '@/services/person.service'
import { StepHeader } from '@/components/step-header'
import { BackLink } from '@/components/back-link'

export const metadata: Metadata = {
  title: 'Seleccioná tu rol — Evaluación de Proveedores',
}

export default async function RolesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [project, roles] = await Promise.all([getProjectById(id), getRoles()])

  if (!project) notFound()

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-xl mx-auto">
        <BackLink href="/projects" label="Volver a proyectos" />

        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
          {project.name}
        </p>
        <StepHeader step={2} total={4} title="Seleccioná tu rol" />

        {roles.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-10">
            No hay roles disponibles.
          </p>
        ) : (
          <ul className="space-y-3">
            {roles.map((role) => (
              <li key={role}>
                <Link
                  href={`/projects/${id}/roles/${encodeURIComponent(role)}/evaluators`}
                  className="block p-5 bg-white rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900">{role}</p>
                    <span className="text-gray-300">→</span>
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
