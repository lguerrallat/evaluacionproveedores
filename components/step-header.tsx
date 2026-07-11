type Props = {
  step: number
  total: number
  title: string
}

export function StepHeader({ step, total, title }: Props) {
  return (
    <div className="mb-8">
      <p className="text-sm font-medium text-gray-400 mb-1">
        Paso {step} de {total}
      </p>
      <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
    </div>
  )
}
