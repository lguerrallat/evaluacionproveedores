import 'dotenv/config'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../lib/generated/prisma/client'

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? 'file:./prisma/dev.db',
})
const prisma = new PrismaClient({ adapter })

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function mkPerson(
  name: string,
  email: string,
  role: string,
  seniority: string,
  supplierId: string | null = null,
) {
  return prisma.person.create({
    data: { name, email, role, seniority, supplierId: supplierId ?? undefined },
  })
}

async function createDraftEvaluations(
  evaluatorId: string,
  projectId: string,
  periodId: string,
  templateId: string,
  personIds: string[],
) {
  for (const personId of personIds) {
    await prisma.evaluation.create({
      data: {
        projectId,
        personId,
        periodId,
        templateId,
        evaluatorId,
        status: 'DRAFT',
      },
    })
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  // Reset in dependency order
  await prisma.evaluationResponse.deleteMany()
  await prisma.evaluation.deleteMany()
  await prisma.evaluationQuestion.deleteMany()
  await prisma.evaluationTemplate.deleteMany()
  await prisma.person.deleteMany()
  await prisma.supplier.deleteMany()
  await prisma.project.deleteMany()
  await prisma.evaluationPeriod.deleteMany()

  // ── Periods ────────────────────────────────────────────────────────────────

  const q1 = await prisma.evaluationPeriod.create({
    data: {
      name: 'Q1 2025',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-03-31'),
      isActive: false,
    },
  })
  void q1 // created for historical context; evaluations not seeded for Q1

  const q2 = await prisma.evaluationPeriod.create({
    data: {
      name: 'Q2 2025',
      startDate: new Date('2025-04-01'),
      endDate: new Date('2025-06-30'),
      isActive: true,
    },
  })

  // ── Projects ───────────────────────────────────────────────────────────────

  const portal = await prisma.project.create({
    data: {
      name: 'Portal Corporativo',
      code: 'PWC',
      description: 'Rediseño y modernización del portal web interno.',
      isActive: true,
    },
  })

  const fintech = await prisma.project.create({
    data: {
      name: 'App Fintech',
      code: 'AFT',
      description: 'Aplicación móvil para gestión de pagos y billetera digital.',
      isActive: true,
    },
  })

  const erp = await prisma.project.create({
    data: {
      name: 'ERP Interno',
      code: 'ERP',
      description: 'Sistema de planificación de recursos empresariales.',
      isActive: true,
    },
  })

  // ── Suppliers ──────────────────────────────────────────────────────────────

  const techSolutions = await prisma.supplier.create({
    data: { name: 'TechSolutions S.A.', code: 'TECH', isActive: true },
  })
  const devStream = await prisma.supplier.create({
    data: { name: 'DevStream Corp', code: 'DSTR', isActive: true },
  })
  const innovatech = await prisma.supplier.create({
    data: { name: 'Innovatech Partners', code: 'INNO', isActive: true },
  })
  const cloudBridge = await prisma.supplier.create({
    data: { name: 'CloudBridge Consulting', code: 'CLBD', isActive: true },
  })
  const agileFactory = await prisma.supplier.create({
    data: { name: 'Agile Factory SRL', code: 'AGLF', isActive: true },
  })

  const ts = techSolutions.id
  const ds = devStream.id
  const iv = innovatech.id
  const cb = cloudBridge.id
  const af = agileFactory.id

  // ── Internal evaluators — no supplierId ────────────────────────────────────
  // Role values must match what the navigation shows (Team Lead, Developer, QA)

  // Portal Corporativo evaluators
  const portalTL = await mkPerson('Fernando Acosta', 'fernando.acosta@empresa.com', 'Team Lead', 'Senior')
  const portalDevLead = await mkPerson('Martín Gómez', 'martin.gomez@empresa.com', 'Developer', 'Senior')
  const portalQALead = await mkPerson('Ignacio Blanco', 'ignacio.blanco@empresa.com', 'QA', 'Senior')

  // App Fintech evaluators
  const fintechTL = await mkPerson('Patricia Mendez', 'patricia.mendez@empresa.com', 'Team Lead', 'Senior')
  const fintechDevLead = await mkPerson('Laura Torres', 'laura.torres@empresa.com', 'Developer', 'Senior')
  const fintechQALead = await mkPerson('Claudia Ramos', 'claudia.ramos@empresa.com', 'QA', 'Senior')

  // ERP Interno evaluators
  const erpTL = await mkPerson('Jorge Ríos', 'jorge.rios@empresa.com', 'Team Lead', 'Senior')
  const erpDevLead = await mkPerson('Diego Sánchez', 'diego.sanchez@empresa.com', 'Developer', 'Senior')
  const erpQALead = await mkPerson('Sebastián Medina', 'sebastian.medina@empresa.com', 'QA', 'Senior')

  // ── Supplier consultants — assigned to Portal Corporativo ──────────────────
  // 9 Developers + 6 QA = 15 people
  // TL evaluates all 15 | Dev Lead evaluates 9 devs | QA Lead evaluates 6 QA

  const portal_dev_tech1 = await mkPerson('Ana García', 'ana.garcia@techsolutions.com', 'Developer', 'Junior', ts)
  const portal_dev_tech2 = await mkPerson('Valentina Rodríguez', 'valentina.rodriguez@techsolutions.com', 'Developer', 'Semi Senior', ts)
  const portal_qa_tech1  = await mkPerson('Florencia Ramírez', 'florencia.ramirez@techsolutions.com', 'QA', 'Junior', ts)

  const portal_dev_ds1   = await mkPerson('Lucía Fernández', 'lucia.fernandez@devstream.com', 'Developer', 'Semi Senior', ds)
  const portal_dev_ds2   = await mkPerson('Nicolás Pérez', 'nicolas.perez@devstream.com', 'Developer', 'Semi Senior', ds)
  const portal_qa_ds1    = await mkPerson('Sofía Castro', 'sofia.castro@devstream.com', 'QA', 'Junior', ds)

  const portal_dev_iv1   = await mkPerson('Alexis Romero', 'alexis.romero@innovatech.com', 'Developer', 'Junior', iv)
  const portal_dev_iv2   = await mkPerson('Carolina Ruiz', 'carolina.ruiz@innovatech.com', 'Developer', 'Semi Senior', iv)
  const portal_qa_iv1    = await mkPerson('Andrea Silva', 'andrea.silva@innovatech.com', 'QA', 'Semi Senior', iv)

  const portal_dev_cb1   = await mkPerson('Roberto Suárez', 'roberto.suarez@cloudbridge.com', 'Developer', 'Junior', cb)
  const portal_qa_cb1    = await mkPerson('Rebeca Torres', 'rebeca.torres@cloudbridge.com', 'QA', 'Semi Senior', cb)

  const portal_dev_af1   = await mkPerson('Horacio Pinto', 'horacio.pinto@agilefactory.com', 'Developer', 'Junior', af)
  const portal_dev_af2   = await mkPerson('Lorena Salas', 'lorena.salas@agilefactory.com', 'Developer', 'Semi Senior', af)
  const portal_qa_af1    = await mkPerson('Norma Espinoza', 'norma.espinoza@agilefactory.com', 'QA', 'Semi Senior', af)
  const portal_qa_af2    = await mkPerson('Paula Mendoza', 'paula.mendoza@agilefactory.com', 'QA', 'Junior', af)

  const portalDevs = [
    portal_dev_tech1, portal_dev_tech2,
    portal_dev_ds1, portal_dev_ds2,
    portal_dev_iv1, portal_dev_iv2,
    portal_dev_cb1,
    portal_dev_af1, portal_dev_af2,
  ].map((p) => p.id)

  const portalQAs = [
    portal_qa_tech1,
    portal_qa_ds1,
    portal_qa_iv1,
    portal_qa_cb1,
    portal_qa_af1, portal_qa_af2,
  ].map((p) => p.id)

  const portalAll = [...portalDevs, ...portalQAs]

  // ── Supplier consultants — assigned to App Fintech ─────────────────────────
  // 8 Developers + 5 QA = 13 people

  const fintech_dev_tech1 = await mkPerson('Mateo López', 'mateo.lopez@techsolutions.com', 'Developer', 'Junior', ts)
  const fintech_dev_tech2 = await mkPerson('Santiago Martínez', 'santiago.martinez@techsolutions.com', 'Developer', 'Semi Senior', ts)
  const fintech_qa_tech1  = await mkPerson('Tomás Álvarez', 'tomas.alvarez@techsolutions.com', 'QA', 'Semi Senior', ts)

  const fintech_dev_ds1   = await mkPerson('Camila Díaz', 'camila.diaz@devstream.com', 'Developer', 'Senior', ds)
  const fintech_qa_ds1    = await mkPerson('Emilio Herrera', 'emilio.herrera@devstream.com', 'QA', 'Semi Senior', ds)
  const fintech_qa_ds2    = await mkPerson('María González', 'maria.gonzalez@devstream.com', 'QA', 'Senior', ds)

  const fintech_dev_iv1   = await mkPerson('Pablo Morales', 'pablo.morales@innovatech.com', 'Developer', 'Senior', iv)
  const fintech_dev_iv2   = await mkPerson('Ramiro Vega', 'ramiro.vega@innovatech.com', 'Developer', 'Senior', iv)
  const fintech_qa_iv1    = await mkPerson('Verónica Flores', 'veronica.flores@innovatech.com', 'QA', 'Senior', iv)

  const fintech_dev_cb1   = await mkPerson('Adriana Luna', 'adriana.luna@cloudbridge.com', 'Developer', 'Semi Senior', cb)
  const fintech_dev_cb2   = await mkPerson('Cristian Moya', 'cristian.moya@cloudbridge.com', 'Developer', 'Senior', cb)

  const fintech_dev_af1   = await mkPerson('Gustavo Ríos', 'gustavo.rios@agilefactory.com', 'Developer', 'Senior', af)
  const fintech_qa_af1    = await mkPerson('Ricardo Tapia', 'ricardo.tapia@agilefactory.com', 'QA', 'Senior', af)

  const fintechDevs = [
    fintech_dev_tech1, fintech_dev_tech2,
    fintech_dev_ds1,
    fintech_dev_iv1, fintech_dev_iv2,
    fintech_dev_cb1, fintech_dev_cb2,
    fintech_dev_af1,
  ].map((p) => p.id)

  const fintechQAs = [
    fintech_qa_tech1,
    fintech_qa_ds1, fintech_qa_ds2,
    fintech_qa_iv1,
    fintech_qa_af1,
  ].map((p) => p.id)

  const fintechAll = [...fintechDevs, ...fintechQAs]

  // ── Supplier consultants — assigned to ERP Interno ─────────────────────────
  // 6 Developers + 5 QA = 11 people

  const erp_dev_tech1  = await mkPerson('Carmen López', 'carmen.lopez@techsolutions.com', 'Developer', 'Senior', ts)
  const erp_qa_tech1   = await mkPerson('Elena Mora', 'elena.mora@techsolutions.com', 'QA', 'Senior', ts)

  const erp_dev_ds1    = await mkPerson('Ricardo Blanco', 'ricardo.blanco@devstream.com', 'Developer', 'Junior', ds)
  const erp_qa_ds1     = await mkPerson('Patricio Rivas', 'patricio.rivas@devstream.com', 'QA', 'Semi Senior', ds)

  const erp_dev_iv1    = await mkPerson('Héctor Soto', 'hector.soto@innovatech.com', 'Developer', 'Semi Senior', iv)
  const erp_qa_iv1     = await mkPerson('Graciela Méndez', 'graciela.mendez@innovatech.com', 'QA', 'Junior', iv)

  const erp_dev_cb1    = await mkPerson('Ignacia Bravo', 'ignacia.bravo@cloudbridge.com', 'Developer', 'Junior', cb)
  const erp_dev_cb2    = await mkPerson('Fabián Quiroga', 'fabian.quiroga@cloudbridge.com', 'Developer', 'Semi Senior', cb)
  const erp_qa_cb1     = await mkPerson('Nelson Vásquez', 'nelson.vasquez@cloudbridge.com', 'QA', 'Senior', cb)

  const erp_dev_af1    = await mkPerson('Lorena Heredia', 'lorena.heredia@agilefactory.com', 'Developer', 'Semi Senior', af)
  const erp_qa_af1     = await mkPerson('Daniela Herrera', 'daniela.herrera@agilefactory.com', 'QA', 'Semi Senior', af)

  const erpDevs = [
    erp_dev_tech1,
    erp_dev_ds1,
    erp_dev_iv1,
    erp_dev_cb1, erp_dev_cb2,
    erp_dev_af1,
  ].map((p) => p.id)

  const erpQAs = [
    erp_qa_tech1,
    erp_qa_ds1,
    erp_qa_iv1,
    erp_qa_cb1,
    erp_qa_af1,
  ].map((p) => p.id)

  const erpAll = [...erpDevs, ...erpQAs]

  // ── Evaluation Template ───────────────────────────────────────────────────

  const template = await prisma.evaluationTemplate.create({
    data: {
      name: 'Evaluación de Proveedores de Software',
      description: 'Plantilla estándar para evaluar el desempeño individual de consultores de proveedores.',
      version: 1,
      isActive: true,
    },
  })

  await prisma.evaluationQuestion.createMany({
    data: [
      {
        templateId: template.id,
        text: 'Cumplimiento de plazos de entrega',
        type: 'SCALE',
        weight: 2.0,
        order: 1,
        isRequired: true,
      },
      {
        templateId: template.id,
        text: 'Calidad técnica del trabajo entregado',
        type: 'SCALE',
        weight: 2.0,
        order: 2,
        isRequired: true,
      },
      {
        templateId: template.id,
        text: 'Comunicación y colaboración en el equipo',
        type: 'SCALE',
        weight: 1.5,
        order: 3,
        isRequired: true,
      },
      {
        templateId: template.id,
        text: '¿Recomendarías continuar trabajando con esta persona?',
        type: 'BOOLEAN',
        weight: 1.0,
        order: 4,
        isRequired: true,
      },
      {
        templateId: template.id,
        text: 'Observaciones generales',
        type: 'TEXT',
        weight: 0,
        order: 5,
        isRequired: false,
      },
    ],
  })

  // ── Q2 2025 DRAFT Evaluations ─────────────────────────────────────────────
  //
  // Assignment rules:
  //   Team Lead  → evaluates ALL people in the project (dev + QA)
  //   Dev Lead   → evaluates only Developer people
  //   QA Lead    → evaluates only QA people
  //
  // Each evaluator will see between 5 and 15 rows in the matrix.

  // Portal Corporativo
  // TL: 15 people ✓ | Dev Lead: 9 devs ✓ | QA Lead: 6 QA ✓
  await createDraftEvaluations(portalTL.id,      portal.id, q2.id, template.id, portalAll)
  await createDraftEvaluations(portalDevLead.id, portal.id, q2.id, template.id, portalDevs)
  await createDraftEvaluations(portalQALead.id,  portal.id, q2.id, template.id, portalQAs)

  // App Fintech
  // TL: 13 people ✓ | Dev Lead: 8 devs ✓ | QA Lead: 5 QA ✓
  await createDraftEvaluations(fintechTL.id,      fintech.id, q2.id, template.id, fintechAll)
  await createDraftEvaluations(fintechDevLead.id, fintech.id, q2.id, template.id, fintechDevs)
  await createDraftEvaluations(fintechQALead.id,  fintech.id, q2.id, template.id, fintechQAs)

  // ERP Interno
  // TL: 11 people ✓ | Dev Lead: 6 devs ✓ | QA Lead: 5 QA ✓
  await createDraftEvaluations(erpTL.id,      erp.id, q2.id, template.id, erpAll)
  await createDraftEvaluations(erpDevLead.id, erp.id, q2.id, template.id, erpDevs)
  await createDraftEvaluations(erpQALead.id,  erp.id, q2.id, template.id, erpQAs)

  // ── Summary ────────────────────────────────────────────────────────────────

  const totalEvaluations = await prisma.evaluation.count()
  const totalPeople = await prisma.person.count()
  const consultantCount = await prisma.person.count({ where: { supplierId: { not: null } } })
  const evaluatorCount = await prisma.person.count({ where: { supplierId: null } })

  console.log('✓ Períodos: 2 (Q1 2025 inactivo, Q2 2025 activo)')
  console.log('✓ Proyectos: 3')
  console.log('✓ Proveedores: 5')
  console.log(`✓ Personas: ${totalPeople} (${evaluatorCount} evaluadores internos, ${consultantCount} consultores de proveedores)`)
  console.log('✓ Plantilla con 5 preguntas')
  console.log(`✓ Evaluaciones Q2 DRAFT: ${totalEvaluations}`)
  console.log('')
  console.log('Evaluadores y sus asignaciones:')
  console.log(`  Portal — TL: ${portalAll.length} | Dev Lead: ${portalDevs.length} | QA Lead: ${portalQAs.length}`)
  console.log(`  Fintech — TL: ${fintechAll.length} | Dev Lead: ${fintechDevs.length} | QA Lead: ${fintechQAs.length}`)
  console.log(`  ERP — TL: ${erpAll.length} | Dev Lead: ${erpDevs.length} | QA Lead: ${erpQAs.length}`)
  console.log('')
  console.log('Seed completado.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
