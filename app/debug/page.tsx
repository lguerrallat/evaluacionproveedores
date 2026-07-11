import type { Metadata } from 'next'
import { getDebugSnapshot } from '@/repositories/debug.repo'

export const metadata: Metadata = { title: 'Debug — EvaluacionProv' }

export default async function DebugPage() {
  const { projects, suppliers, persons, periods, evaluations, responseCount } =
    await getDebugSnapshot()

  const internalEvaluators = persons.filter((p) => p.supplierId === null)
  const consultants = persons.filter((p) => p.supplierId !== null)

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Debug / Admin</h1>
          <p className="text-sm text-gray-500 mt-1">Página temporal para validar el seed.</p>
        </div>

        {/* Counts summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Proyectos', value: projects.length },
            { label: 'Proveedores', value: suppliers.length },
            { label: 'Evaluadores', value: internalEvaluators.length },
            { label: 'Consultores', value: consultants.length },
            { label: 'Evaluaciones', value: evaluations.length },
            { label: 'Respuestas', value: responseCount },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white rounded-lg border border-gray-200 p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{value}</p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Periods */}
        <Section title="Períodos">
          <table className="w-full text-sm">
            <thead>
              <Th cols={['Nombre', 'Inicio', 'Fin', 'Activo']} />
            </thead>
            <tbody>
              {periods.map((p) => (
                <tr key={p.id} className="border-t border-gray-100">
                  <Td>{p.name}</Td>
                  <Td>{p.startDate.toISOString().slice(0, 10)}</Td>
                  <Td>{p.endDate.toISOString().slice(0, 10)}</Td>
                  <Td>
                    <Badge active={p.isActive}>{p.isActive ? 'Activo' : 'Inactivo'}</Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        {/* Projects */}
        <Section title="Proyectos">
          <table className="w-full text-sm">
            <thead>
              <Th cols={['Nombre', 'Código', 'Activo']} />
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-t border-gray-100">
                  <Td>{p.name}</Td>
                  <Td>{p.code ?? '—'}</Td>
                  <Td>
                    <Badge active={p.isActive}>{p.isActive ? 'Activo' : 'Inactivo'}</Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        {/* Suppliers and their consultants */}
        <Section title="Proveedores y Consultores">
          {suppliers.map((s) => (
            <div key={s.id} className="mb-4">
              <p className="font-semibold text-gray-800 mb-1">
                {s.name}{' '}
                <span className="text-xs font-normal text-gray-400">({s.persons.length} personas)</span>
              </p>
              <table className="w-full text-sm ml-4">
                <thead>
                  <Th cols={['Nombre', 'Email', 'Rol', 'Nivel']} />
                </thead>
                <tbody>
                  {s.persons.map((p) => (
                    <tr key={p.id} className="border-t border-gray-100">
                      <Td>{p.name}</Td>
                      <Td className="text-gray-400">{p.email}</Td>
                      <Td>{p.role ?? '—'}</Td>
                      <Td>{p.seniority ?? '—'}</Td>
                    </tr>
                  ))}
                  {s.persons.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-2 px-4 text-gray-400 italic">Sin personas</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ))}
        </Section>

        {/* Internal evaluators */}
        <Section title={`Evaluadores Internos (${internalEvaluators.length})`}>
          <table className="w-full text-sm">
            <thead>
              <Th cols={['Nombre', 'Email', 'Rol', 'Nivel']} />
            </thead>
            <tbody>
              {internalEvaluators.map((p) => (
                <tr key={p.id} className="border-t border-gray-100">
                  <Td>{p.name}</Td>
                  <Td className="text-gray-400">{p.email}</Td>
                  <Td>{p.role ?? '—'}</Td>
                  <Td>{p.seniority ?? '—'}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        {/* Evaluations */}
        <Section title={`Evaluaciones Q2 (${evaluations.length} DRAFT)`}>
          <table className="w-full text-sm">
            <thead>
              <Th cols={['Proyecto', 'Evaluador', 'Rol Evaluador', 'Persona Evaluada', 'Rol Evaluado', 'Estado', 'Resp.']} />
            </thead>
            <tbody>
              {evaluations.map((ev) => (
                <tr key={ev.id} className="border-t border-gray-100">
                  <Td>{ev.project.name}</Td>
                  <Td>{ev.evaluator.name}</Td>
                  <Td>{ev.evaluator.role ?? '—'}</Td>
                  <Td>{ev.person.name}</Td>
                  <Td>{ev.person.role ?? '—'}</Td>
                  <Td>
                    <Badge active={ev.status === 'SUBMITTED'}>{ev.status}</Badge>
                  </Td>
                  <Td>{ev._count.responses}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      </div>
    </main>
  )
}

// ── Small layout helpers ───────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h2 className="text-base font-semibold text-gray-800 mb-3">{title}</h2>
      {children}
    </div>
  )
}

function Th({ cols }: { cols: string[] }) {
  return (
    <tr>
      {cols.map((c) => (
        <th
          key={c}
          className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide"
        >
          {c}
        </th>
      ))}
    </tr>
  )
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-2 ${className ?? ''}`}>{children}</td>
}

function Badge({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex px-1.5 py-0.5 rounded text-xs font-medium ${
        active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
      }`}
    >
      {children}
    </span>
  )
}
