import type { QuestionDef, ResponseValue } from '@/types'

type Props = {
  question: QuestionDef
  response: ResponseValue | undefined
  onChange: (value: string, numericValue: number | null) => void
  disabled: boolean
  highlight: boolean
}

export function QuestionCell({ question, response, onChange, disabled, highlight }: Props) {
  const value = response?.value ?? ''
  const border = highlight && question.isRequired && !value ? 'ring-1 ring-red-400' : ''

  switch (question.type) {
    case 'BOOLEAN':
      return <BooleanCell value={value} onChange={onChange} disabled={disabled} border={border} />
    case 'SCALE':
      return <ScaleCell value={value} onChange={onChange} disabled={disabled} border={border} />
    case 'TEXT':
      return <TextCell value={value} onChange={onChange} disabled={disabled} border={border} />
    case 'SELECT':
      return (
        <span className="text-xs text-gray-400 italic px-2">
          SELECT — próximamente
        </span>
      )
    default:
      return (
        <span className="text-xs text-gray-400 italic px-2">
          {question.type}
        </span>
      )
  }
}

// ── BOOLEAN ────────────────────────────────────────────────────────────────────

function BooleanCell({
  value,
  onChange,
  disabled,
  border,
}: {
  value: string
  onChange: (v: string, n: number | null) => void
  disabled: boolean
  border: string
}) {
  const active = 'font-semibold'
  const isYes = value === 'true'
  const isNo = value === 'false'

  return (
    <div className={`flex gap-1 ${border} rounded`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange('true', 1)}
        className={`px-3 py-1 rounded text-sm border transition-colors
          ${isYes
            ? 'bg-green-600 text-white border-green-600 ' + active
            : 'bg-white text-gray-600 border-gray-300 hover:border-green-500 hover:text-green-600'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        Sí
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange('false', 0)}
        className={`px-3 py-1 rounded text-sm border transition-colors
          ${isNo
            ? 'bg-red-500 text-white border-red-500 ' + active
            : 'bg-white text-gray-600 border-gray-300 hover:border-red-400 hover:text-red-500'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        No
      </button>
    </div>
  )
}

// ── SCALE ──────────────────────────────────────────────────────────────────────

const SCALE_VALUES = [1, 2, 3, 4, 5] as const

function ScaleCell({
  value,
  onChange,
  disabled,
  border,
}: {
  value: string
  onChange: (v: string, n: number | null) => void
  disabled: boolean
  border: string
}) {
  const selected = value ? Number(value) : null

  return (
    <div className={`flex gap-0.5 ${border} rounded`}>
      {SCALE_VALUES.map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onClick={() => onChange(String(n), n)}
          className={`w-8 h-8 rounded text-sm font-medium border transition-colors
            ${selected === n
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

// ── TEXT ───────────────────────────────────────────────────────────────────────

function TextCell({
  value,
  onChange,
  disabled,
  border,
}: {
  value: string
  onChange: (v: string, n: number | null) => void
  disabled: boolean
  border: string
}) {
  return (
    <textarea
      rows={2}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value, null)}
      className={`w-full min-w-40 text-sm rounded border border-gray-300 px-2 py-1 resize-none
        focus:outline-none focus:border-blue-400
        disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
        ${border}`}
    />
  )
}
