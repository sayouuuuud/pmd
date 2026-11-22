import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ContentCard({
  children,
  className,
  title,
  description,
  action,
  icon: Icon,
  iconClassName,
}: {
  children: ReactNode
  className?: string
  title?: string
  description?: string
  action?: ReactNode
  icon?: LucideIcon
  iconClassName?: string
}) {
  return (
    <section className={cn('min-w-0 overflow-hidden rounded-3xl border border-border/80 bg-card p-4 shadow-[0_5px_22px_rgba(65,37,35,0.045)] sm:p-5', className)}>
      {(title || description || action) && (
        <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            {Icon && <span aria-hidden="true" className={cn('grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground', iconClassName)}><Icon className="size-4" /></span>}
            <div className="min-w-0">
              {title && <h2 className="text-base font-bold">{title}</h2>}
              {description && <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
