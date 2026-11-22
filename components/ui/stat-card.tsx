import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'

const toneClasses = {
  blue: 'bg-accent text-accent-foreground',
  green: 'bg-positive text-positive-foreground',
  purple: 'bg-secondary text-secondary-foreground',
  orange: 'bg-warning text-warning-foreground',
} as const

type StatCardTone = keyof typeof toneClasses

export function StatCard({
  label,
  value,
  detail,
  tone = 'blue',
  href,
  icon: Icon,
}: {
  label: string
  value: string
  detail: string
  tone?: StatCardTone
  href: string
  icon?: LucideIcon
}) {
  const colors = toneClasses[tone]
  return (
    <Link
      href={href}
      className="block min-w-0 rounded-2xl border border-border bg-card p-3.5 transition-colors hover:border-primary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
    >
      <div className="flex items-center gap-2">
        {Icon && <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-lg ${colors}`}><Icon className="size-4" /></span>}
        <p className="min-w-0 text-xs font-bold sm:text-sm">{label}</p>
      </div>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <bdi className="text-2xl font-bold tabular-nums sm:text-3xl">{value}</bdi>
        <span className="text-[10px] font-medium text-muted-foreground sm:text-xs">
          {detail}
        </span>
      </div>
    </Link>
  )
}
