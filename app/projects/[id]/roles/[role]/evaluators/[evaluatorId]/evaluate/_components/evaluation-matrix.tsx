'use client'

import { useState, useRef, useCallback } from 'react'
import type { EvaluationRow, QuestionDef, ResponseValue } from '@/types'
import { QuestionCell } from './question-cell'
import { SaveIndicator, type SaveStatus } from './save-indicator'

type Props = {
  questions: QuestionDef[]
  initialEvaluations: EvaluationRow[]
}

type ResponsesState = Record<string, Record<string, ResponseValue>>

function buildInitialResponses(evaluations: EvaluationRow[]): ResponsesState {
  return Object.fromEntries(
    evaluations.map((ev) => [ev.id, { ...ev.responses }]),
  )
}

function buildInitialComments(evaluations: EvaluationRow[]): Record<string, string> {
  return Object.fromEntries(evaluations.map((ev) => [ev.id, ev.comments ?? '']))
}

function buildInitialStatuses(evaluations: EvaluationRow[]): Record<string, string> {
  return Object.fromEntries(evaluations.map((ev) => [ev.id, ev.status]))
}

function isRowComplete(
  evaluationId: string,
  responses: ResponsesState,
  requiredQuestions: QuestionDef[],
): boolean {
  return requiredQuestions.every((q) => {
    const r = responses[evaluationId]?.[q.id]
    return r && r.value.trim() !== ''
  })
}

export function EvaluationMatrix({ questions, initialEvaluations }: Props) {
  const [responses, setResponses] = useState<ResponsesState>(() =>
    buildInitialResponses(initialEvaluations),
  )
  const [comments, setComments] = useState<Record<string, string>>(() =>
    buildInitialComments(initialEvaluations),
  )
  const [statuses, setStatuses] = useState<Record<string, string>>(() =>
    buildInitialStatuses(initialEvaluations),
  )
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [showConfirm, setShowConfirm] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showValidation, setShowValidation] = useState(false)
  const [submittedTimes, setSubmittedTimes] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialEvaluations
        .filter((ev) => ev.submittedAt)
        .map((ev) => [ev.id, ev.submittedAt!]),
    ),
  )

  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})
  const pendingSaves = useRef(0)
  const savedResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({})
  const toolbarRef = useRef<HTMLDivElement>(null)
  const theadRef = useRef<HTMLTableSectionElement>(null)
  // The explicit scroll container — flex-1 div wrapping the table
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const requiredQuestions = questions.filter((q) => q.isRequired)
  const isLocked = initialEvaluations.every((ev) => statuses[ev.id] === 'SUBMITTED')

  const completedCount = initialEvaluations.filter((ev) =>
    isRowComplete(ev.id, responses, requiredQuestions),
  ).length
  const totalCount = initialEvaluations.length

  const incompleteIds = initialEvaluations
    .filter((ev) => statuses[ev.id] === 'DRAFT' && !isRowComplete(ev.id, responses, requiredQuestions))
    .map((ev) => ev.id)

  const canFinish = incompleteIds.length === 0

  // ── save plumbing ──────────────────────────────────────────────────────────────

  function markSaving() {
    pendingSaves.current++
    setSaveStatus('saving')
  }

  function markSaved() {
    pendingSaves.current--
    if (pendingSaves.current <= 0) {
      pendingSaves.current = 0
      setSaveStatus('saved')
      if (savedResetTimer.current) clearTimeout(savedResetTimer.current)
      savedResetTimer.current = setTimeout(() => setSaveStatus('idle'), 2500)
    }
  }

  function markError() {
    pendingSaves.current = Math.max(0, pendingSaves.current - 1)
    setSaveStatus('error')
  }

  const scheduleResponseSave = useCallback(
    (evaluationId: string, questionId: string, value: string, numericValue: number | null) => {
      const key = `${evaluationId}:${questionId}`

      if (saveTimers.current[key]) {
        clearTimeout(saveTimers.current[key])
        pendingSaves.current = Math.max(0, pendingSaves.current - 1)
      }

      markSaving()

      saveTimers.current[key] = setTimeout(async () => {
        delete saveTimers.current[key]
        try {
          const res = await fetch(`/api/evaluations/${evaluationId}/responses`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questionId, value, numericValue }),
          })
          res.ok ? markSaved() : markError()
        } catch {
          markError()
        }
      }, 500)
    },
    [],
  )

  const scheduleCommentSave = useCallback((evaluationId: string, value: string) => {
    const key = `comment:${evaluationId}`

    if (saveTimers.current[key]) {
      clearTimeout(saveTimers.current[key])
      pendingSaves.current = Math.max(0, pendingSaves.current - 1)
    }

    markSaving()

    saveTimers.current[key] = setTimeout(async () => {
      delete saveTimers.current[key]
      try {
        const res = await fetch(`/api/evaluations/${evaluationId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ comments: value }),
        })
        res.ok ? markSaved() : markError()
      } catch {
        markError()
      }
    }, 500)
  }, [])

  // ── event handlers ─────────────────────────────────────────────────────────────

  function handleResponseChange(
    evaluationId: string,
    questionId: string,
    value: string,
    numericValue: number | null,
  ) {
    setResponses((prev) => ({
      ...prev,
      [evaluationId]: { ...prev[evaluationId], [questionId]: { value, numericValue } },
    }))
    scheduleResponseSave(evaluationId, questionId, value, numericValue)
  }

  function handleCommentChange(evaluationId: string, value: string) {
    setComments((prev) => ({ ...prev, [evaluationId]: value }))
    scheduleCommentSave(evaluationId, value)
  }

  function scrollToRow(evaluationId: string) {
    const row = rowRefs.current[evaluationId]
    const wrapper = tableWrapperRef.current
    if (!row || !wrapper) return
    // Scroll the explicit scroll container (the flex-1 overflow-auto div), not the window.
    // The thead is sticky top-0 inside this container, so offset by its height + buffer.
    const theadHeight = theadRef.current?.offsetHeight ?? 40
    const rowTop =
      row.getBoundingClientRect().top - wrapper.getBoundingClientRect().top + wrapper.scrollTop
    wrapper.scrollTo({
      top: Math.max(0, rowTop - theadHeight - 8),
      behavior: 'smooth',
    })
  }

  function handleFinishClick() {
    setShowValidation(true)
    setSubmitError(null)

    if (!canFinish) {
      // Scroll to the first incomplete row so the user can see it highlighted
      setTimeout(() => scrollToRow(incompleteIds[0]), 50)
      return
    }

    setShowConfirm(true)
  }

  async function handleFinishConfirmed() {
    setFinishing(true)
    setSubmitError(null)

    const draftIds = initialEvaluations
      .filter((ev) => statuses[ev.id] === 'DRAFT')
      .map((ev) => ev.id)

    const errors: string[] = []

    for (const evaluationId of draftIds) {
      try {
        const res = await fetch(`/api/evaluations/${evaluationId}/submit`, { method: 'POST' })
        if (res.ok) {
          const data = (await res.json()) as { submittedAt: string }
          setStatuses((prev) => ({ ...prev, [evaluationId]: 'SUBMITTED' }))
          setSubmittedTimes((prev) => ({ ...prev, [evaluationId]: data.submittedAt }))
        } else {
          errors.push(evaluationId)
        }
      } catch {
        errors.push(evaluationId)
      }
    }

    setFinishing(false)
    setShowConfirm(false)

    if (errors.length > 0) {
      setSubmitError(`Error al enviar ${errors.length} evaluación(es). Intentá de nuevo.`)
    }
  }

  const latestSubmittedAt = Object.values(submittedTimes).sort().at(-1)

  // Evaluations in incomplete order, used in the validation banner
  const incompleteEvaluations = initialEvaluations.filter((ev) =>
    incompleteIds.includes(ev.id),
  )

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar — always visible at top of the flex column */}
      <div ref={toolbarRef} className="flex-none z-30 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-700">
            {completedCount} / {totalCount} personas completadas
          </span>
          <div className="w-40 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: totalCount > 0 ? `${(completedCount / totalCount) * 100}%` : '0%' }}
            />
          </div>
          <SaveIndicator status={saveStatus} />
        </div>

        {!isLocked && (
          // Button is visually disabled when rows are pending but remains clickable so
          // the user gets the validation banner + auto-scroll to the first incomplete row.
          <button
            onClick={handleFinishClick}
            disabled={finishing}
            className={[
              'px-5 py-2 rounded-lg text-sm font-medium transition-colors',
              finishing
                ? 'bg-blue-600 text-white opacity-50 cursor-wait'
                : !canFinish
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700',
            ].join(' ')}
          >
            {finishing ? 'Enviando...' : 'Finalizar evaluación'}
          </button>
        )}

        {isLocked && (
          <span className="text-sm font-medium text-green-600">
            ✓ Evaluación completada
          </span>
        )}
      </div>

      {/* Validation banner — only shown after the user clicks Finish with incomplete rows */}
      {showValidation && incompleteEvaluations.length > 0 && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <p className="font-medium">Por favor completá:</p>
          <ul className="mt-1 ml-4 list-disc space-y-0.5">
            {incompleteEvaluations.map((ev) => (
              <li key={ev.id}>
                {/* Clicking a name scrolls to that row in the table */}
                <button
                  type="button"
                  className="underline hover:no-underline text-left"
                  onClick={() => scrollToRow(ev.id)}
                >
                  {ev.personName}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* API-level submit error */}
      {submitError && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {submitError}
        </div>
      )}

      {/* Completed banner */}
      {isLocked && latestSubmittedAt && (
        <div className="mx-6 mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="font-medium text-green-800">Evaluación Completada</p>
          <p className="text-sm text-green-700 mt-1">
            Enviada el{' '}
            {new Date(latestSubmittedAt).toLocaleDateString('es-AR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })}{' '}
            a las{' '}
            {new Date(latestSubmittedAt).toLocaleTimeString('es-AR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      )}

      {/* Matrix table — flex-1 makes this the explicit scroll container */}
      <div ref={tableWrapperRef} className="flex-1 min-h-0 overflow-auto mt-4 pb-8">
        <table className="min-w-full text-sm border-collapse">
          <thead ref={theadRef} className="sticky top-0 z-20 bg-white shadow-sm">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap border-b border-gray-200 bg-gray-50">
                Persona
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap border-b border-gray-200 bg-gray-50">
                Proveedor
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap border-b border-gray-200 bg-gray-50">
                Rol
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap border-b border-gray-200 bg-gray-50">
                Nivel
              </th>
              {questions.map((q) => (
                <th
                  key={q.id}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-200 bg-gray-50 min-w-32 max-w-48"
                  title={q.text}
                >
                  <span className="block truncate">{q.text}</span>
                  {q.isRequired && (
                    <span className="text-red-400 font-normal normal-case tracking-normal"> *</span>
                  )}
                </th>
              ))}
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-200 bg-gray-50 min-w-44">
                Comentarios
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap border-b border-gray-200 bg-gray-50">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {initialEvaluations.map((evaluation, idx) => {
              const isSubmitted = statuses[evaluation.id] === 'SUBMITTED'
              const rowComplete = isRowComplete(evaluation.id, responses, requiredQuestions)
              // Only highlight after the user has clicked Finish at least once
              const isIncomplete = showValidation && incompleteIds.includes(evaluation.id) && !isSubmitted

              return (
                <tr
                  key={evaluation.id}
                  ref={(el) => { rowRefs.current[evaluation.id] = el }}
                  className={[
                    'border-b border-gray-100 transition-colors',
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50',
                    'hover:bg-blue-50',
                  ].join(' ')}
                >
                  {/*
                   * IMPORTANT: border-left on <tr> is ignored in border-collapse:collapse mode.
                   * The validation left-border must be on the first <td> to actually render.
                   */}
                  <td
                    className={[
                      'px-4 py-3 font-medium text-gray-900 whitespace-nowrap',
                      isIncomplete
                        ? 'border-l-4 border-l-red-400'
                        : 'border-l-4 border-l-transparent',
                    ].join(' ')}
                  >
                    {evaluation.personName}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {evaluation.supplierName}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {evaluation.personRole}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {evaluation.personSeniority}
                  </td>

                  {questions.map((q) => (
                    <td key={q.id} className="px-4 py-3">
                      <QuestionCell
                        question={q}
                        response={responses[evaluation.id]?.[q.id]}
                        onChange={(value, numericValue) =>
                          handleResponseChange(evaluation.id, q.id, value, numericValue)
                        }
                        disabled={isLocked || isSubmitted}
                        highlight={showValidation}
                      />
                    </td>
                  ))}

                  <td className="px-4 py-3">
                    <textarea
                      rows={2}
                      value={comments[evaluation.id] ?? ''}
                      disabled={isLocked || isSubmitted}
                      onChange={(e) => handleCommentChange(evaluation.id, e.target.value)}
                      placeholder="Opcional"
                      className="w-full min-w-40 text-sm rounded border border-gray-300 px-2 py-1 resize-none
                        focus:outline-none focus:border-blue-400
                        disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
                    />
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ✓ Enviado
                      </span>
                    ) : rowComplete ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        ✓ Completo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        ⚠ Pendiente
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
            <h2 className="text-lg font-semibold text-gray-900">¿Finalizar evaluación?</h2>
            <p className="text-sm text-gray-500 mt-2">
              Esta acción enviará todas las evaluaciones y no podrás editarlas después.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={finishing}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700
                  hover:bg-gray-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleFinishConfirmed}
                disabled={finishing}
                className="flex-1 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium
                  hover:bg-blue-700 disabled:opacity-50"
              >
                {finishing ? 'Enviando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
