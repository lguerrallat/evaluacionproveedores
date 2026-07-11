export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

type Props = {
  status: SaveStatus
}

export function SaveIndicator({ status }: Props) {
  if (status === 'idle') return null

  const styles = {
    saving: 'text-gray-400',
    saved: 'text-green-600',
    error: 'text-red-500',
  } as const

  const labels = {
    saving: 'Guardando...',
    saved: 'Guardado ✓',
    error: 'Error al guardar',
  } as const

  return (
    <span className={`text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  )
}
