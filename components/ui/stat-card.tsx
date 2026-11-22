import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'

const toneClasses = {
  blue: { card: 'border-accent-foreground/12 bg-accent/75', label: 'text-accent-foreground', badge: 'bg-accent text-accent-foreground' },
  green: { card: 'border-positive-foreground/12 bg-positive/75', label: 'text-positive-foreground', badge: 'bg-positive text-positive-foreground' },
  purple: { card: 'border-insight-violet-foreground/12 bg-insight-violet/75', label: 'text-insight-violet-foreground', badge: 'bg-insight-violet text-insight-violet-foreground' },
  orange: { card: 'border-warning-foreground/12 bg-warning/75', label: 'text-warning-foreground', badge: 'bg-warning text-warning-foreground' },
  rose: { card: 'border-insight-rose-foreground/12 bg-insight-rose/75', label: 'text-insight-rose-foreground', badge: 'bg-insight-rose text-insight-rose-foreground' },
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
      className={`block min-w-0 rounded-2xl border p-3.5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4 ${colors.card}`}
    >
      <div className={`flex items-center gap-2 ${colors.label}`}>
        {Icon && <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-xl bg-card/80"><Icon className="size-4" /></span>}
        <p className="min-w-0 text-xs font-bold sm:text-sm">{label}</p>
      </div>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <bdi className="text-2xl font-bold tabular-nums sm:text-3xl">{value}</bdi>
        <span className={`rounded-lg px-2 py-1 text-[10px] font-semibold sm:text-xs ${colors.badge}`}>
          {detail}
        </span>
      </div>
    </Link>
  )
}
