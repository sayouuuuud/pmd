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
    <section className={cn('min-w-0 overflow-hidden rounded-lg border border-border bg-card p-4 sm:p-5', className)}>
      {(title || description || action) && (
        <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            {Icon && <span aria-hidden="true" className={cn('grid size-5 shrink-0 place-items-center text-muted-foreground', iconClassName, 'bg-transparent')}><Icon className="size-4" /></span>}
            <div className="min-w-0">
              {title && <h2 className="text-sm font-semibold">{title}</h2>}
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
