import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CompletionMark({ done }: { done: boolean }) {
  return <span aria-hidden="true" data-completion={done ? 'done' : 'open'} className={cn(
    'inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2',
    done ? 'border-positive-foreground bg-positive-foreground text-card' : 'border-input bg-card',
  )}>{done && <Check className="size-3.5" />}</span>
}
