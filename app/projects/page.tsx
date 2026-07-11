import Link from 'next/link'
import type { Metadata } from 'next'
import { getProjects } from '@/services/project.service'
import { StepHeader } from '@/components/step-header'

export const metadata: Metadata = {
  title: 'Seleccioná un proyecto — Evaluación de Proveedores',
}

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-xl mx-auto">
        <StepHeader step={1} total={4} title="Seleccioná un proyecto" />

        {projects.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg font-medium">No hay proyectos activos</p>
            <p className="text-sm mt-1">
              Contactá a tu administrador para que configure los proyectos disponibles.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {projects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.id}/roles`}
                  className="block p-5 bg-white rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900">{project.name}</p>
                      {project.code && (
                        <p className="text-xs text-gray-400 mt-0.5 font-mono">{project.code}</p>
                      )}
                      {project.description && (
                        <p className="text-sm text-gray-500 mt-2">{project.description}</p>
                      )}
                    </div>
                    <span className="text-gray-300 shrink-0 mt-0.5">→</span>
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
