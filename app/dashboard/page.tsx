import Link from 'next/link'
import type { Metadata } from 'next'
import { getDashboardData } from '@/services/dashboard.service'
import { KpiCard } from './_components/kpi-card'
import { ScoreTable } from './_components/score-table'

export const metadata: Metadata = {
  title: 'Dashboard Ejecutivo — Evaluación de Proveedores',
}

export default async function DashboardPage() {
  const data = await getDashboardData()
  const { kpis } = data

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-0.5">
              Evaluación de Proveedores
            </p>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Ejecutivo</h1>
          </div>
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
          >
            ← Inicio
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* KPI cards */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
            Resumen general
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
            <KpiCard label="Proyectos" value={kpis.totalProjects} />
            <KpiCard label="Proveedores" value={kpis.totalSuppliers} />
            <KpiCard label="Consultores" value={kpis.totalConsultants} />
            <KpiCard label="Evaluaciones completas" value={kpis.completedEvaluations} />
            <KpiCard
              label="Puntaje promedio"
              value={kpis.completedEvaluations === 0 ? '—' : kpis.averageScore.toFixed(2)}
              highlight
            />
          </div>
        </section>

        {/* Score breakdown tables */}
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
            Puntajes por dimensión
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ScoreTable
              title="Por proveedor"
              columns={['Proveedor', 'Promedio', 'Evaluaciones']}
              rows={data.bySupplier.map((r) => [
                r.supplier,
                r.average.toFixed(2),
                r.evaluations.toString(),
              ])}
              emptyMessage="No hay evaluaciones completas aún"
            />

            <ScoreTable
              title="Por proyecto"
              columns={['Proyecto', 'Promedio', 'Evaluaciones']}
              rows={data.byProject.map((r) => [
                r.project,
                r.average.toFixed(2),
                r.evaluations.toString(),
              ])}
              emptyMessage="No hay evaluaciones completas aún"
            />

            <ScoreTable
              title="Por seniority"
              columns={['Seniority', 'Promedio']}
              rows={data.bySeniority.map((r) => [r.seniority, r.average.toFixed(2)])}
              emptyMessage="No hay evaluaciones completas aún"
            />

            <ScoreTable
              title="Por pregunta"
              columns={['Pregunta', 'Promedio']}
              rows={data.byQuestion.map((r) => [r.question, r.average.toFixed(2)])}
              emptyMessage="No hay respuestas registradas"
            />
          </div>
        </section>

        {/* Extension point footer — future: charts, trends, AI insights, SharePoint sync */}
        <section className="border border-dashed border-gray-200 rounded-lg px-6 py-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Próximas funcionalidades
          </p>
          <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
            <li>Tendencias históricas por trimestre (Q1–Q4)</li>
            <li>Filtros por período de evaluación</li>
            <li>Sincronización con SharePoint</li>
            <li>Insights automáticos con IA</li>
            <li>Gráficos de barras y radar por proveedor</li>
          </ul>
        </section>
      </div>
    </main>
  )
}
