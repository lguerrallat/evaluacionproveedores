type Props = {
  label: string
  value: string | number
  highlight?: boolean
}

export function KpiCard({ label, value, highlight }: Props) {
  return (
    <div
      className={`rounded-lg border p-5 ${
        highlight
          ? 'bg-blue-600 border-blue-600 text-white'
          : 'bg-white border-gray-200'
      }`}
    >
      <p
        className={`text-xs font-semibold uppercase tracking-wide ${
          highlight ? 'text-blue-100' : 'text-gray-500'
        }`}
      >
        {label}
      </p>
      <p
        className={`mt-2 text-3xl font-bold tabular-nums ${
          highlight ? 'text-white' : 'text-gray-900'
        }`}
      >
        {value}
      </p>
    </div>
  )
}
