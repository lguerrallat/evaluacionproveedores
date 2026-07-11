import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Evaluación de Proveedores',
  description: 'Sistema de evaluación estructurada de proveedores por proyecto y período.',
}

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-6">
      <div className="max-w-md w-full text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Evaluación de Proveedores
        </h1>
        <p className="text-gray-500 mb-10 leading-relaxed">
          Sistema de evaluación estructurada de proveedores. Seleccioná tu proyecto,
          rol y nombre para comenzar.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/projects"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700"
          >
            Iniciar evaluación →
          </Link>
          <Link
            href="/dashboard"
            className="inline-block bg-white text-gray-700 px-8 py-3 rounded-lg font-medium border border-gray-300 hover:border-gray-400 hover:bg-gray-50"
          >
            Ver dashboard →
          </Link>
        </div>
      </div>
    </main>
  )
}
