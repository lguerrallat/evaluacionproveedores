import Link from 'next/link'

type Props = {
  href: string
  label?: string
}

export function BackLink({ href, label = 'Volver' }: Props) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
    >
      ← {label}
    </Link>
  )
}
