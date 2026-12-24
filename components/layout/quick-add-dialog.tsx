'use client'

import { useState, type FormEvent, type RefObject } from 'react'
import { useLanguage } from '@/components/language/language-provider'
import type { AppMode } from '@/components/layout/app-mode-provider'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCommandCenter, type Task } from '@/lib/command-center-store'
import { parseQuickAdd, type ParsedQuickAdd, type QuickAddKind } from '@/lib/quick-add-parser'
import { combineLocalDateTime, formatTaskDue, localDateKey } from '@/lib/task-dates'

type EntryCopy = Record<'label' | 'inputLabel' | 'placeholder' | 'saved' | 'save', [arabic: string, english: string]>

const kinds: Record<QuickAddKind, EntryCopy> = {
  task: {
    label: ['مهمة', 'Task'],
    inputLabel: ['اسم المهمة', 'Task name'],
    placeholder: ['مثال: الاتصال بالعميل بكرة الساعة ٨', 'Example: Call the client'],
    saved: ['تمت إضافة المهمة', 'Task added'],
    save: ['حفظ المهمة', 'Save task'],
  },
  note: {
    label: ['ملاحظة', 'Note'],
    inputLabel: ['عنوان الملاحظة', 'Note title'],
    placeholder: ['مثال: فكرة للعرض الجاي', 'Example: An idea for the next presentation'],
    saved: ['تمت إضافة الملاحظة', 'Note added'],
    save: ['حفظ الملاحظة', 'Save note'],
  },
  finance: {
    label: ['فلوس', 'Finance'],
    inputLabel: ['المبلغ والوصف', 'Amount and description'],
    placeholder: ['مثال: سجل مصروف ١٢٠ مواصلات', 'Example: 120 transport'],
    saved: ['تم تسجيل العملية', 'Transaction recorded'],
    save: ['حفظ العملية', 'Save transaction'],
  },
  entertainment: {
    label: ['ترفيه', 'Media'],
    inputLabel: ['اسم الفيلم أو المسلسل', 'Movie or series name'],
    placeholder: ['مثال: مسلسل جديد', 'Example: A new series'],
    saved: ['تمت الإضافة لقائمة الترفيه', 'Added to your watchlist'],
    save: ['حفظ الإضافة', 'Save entry'],
  },
}

const kindOrder: QuickAddKind[] = ['task', 'note', 'finance', 'entertainment']

function taskSchedule(parsed: ParsedQuickAdd | null, date: string, time: string, now: Date) {
  const day = new Date(now)
  if (parsed?.dueDay === 'tomorrow') day.setDate(day.getDate() + 1)
  const hasSchedule = Boolean(date || time || parsed?.dueDay || parsed?.dueTime)
  const dueAt = hasSchedule ? combineLocalDateTime(date || localDateKey(day), time || parsed?.dueTime || '23:59') : undefined
  return { dueAt, invalid: hasSchedule && !dueAt }
}

export function QuickAddDialog({ mode, pathname, triggerRef, onClose, onSaved }: {
  mode: AppMode
  pathname: string
  triggerRef: RefObject<HTMLElement | null>
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const { language, t } = useLanguage()
  const { addTask, addNote, addFinanceEntry, addEntertainment, projects, goals } = useCommandCenter()
  const [kind, setKind] = useState<QuickAddKind>(() => {
    if (pathname === '/notes') return 'note'
    if (pathname === '/money') return 'finance'
    if (pathname === '/entertainment') return 'entertainment'
    return 'task'
  })
  const [titles, setTitles] = useState<Partial<Record<QuickAddKind, string>>>({})
  const [body, setBody] = useState('')
  const [projectId, setProjectId] = useState('')
  const [goalId, setGoalId] = useState('')
  const [priority, setPriority] = useState<Task['priority']>('medium')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState('')
  const options = mode === 'work' ? kindOrder.filter((value) => value !== 'entertainment') : kindOrder
  const selected = kinds[kind]
  const title = titles[kind] ?? ''
  const now = new Date()
  const parsed = title.trim() ? parseQuickAdd(kind, kind === 'note' ? `${title}\n${body}` : title) : null
  const { dueAt, invalid } = taskSchedule(kind === 'task' ? parsed : null, date, time, now)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!parsed) {
      setError(kind === 'finance' ? t('اكتب مبلغًا أكبر من صفر مع وصف العملية.', 'Enter an amount greater than zero and a description.') : t('اكتب الاسم أولًا.', 'Enter a name first.'))
      return
    }
    if (kind === 'task' && invalid) {
      setError(t('راجع الموعد أو اختار تاريخ ووقت من الحقول.', 'Check the due date or choose a date and time using the fields.'))
      return
    }
    const project = projectId || undefined
    if (kind === 'task') {
      addTask({ title: parsed.title, priority, dueAt, dueLabel: formatTaskDue({ dueAt }), category: category.trim() || (mode === 'work' ? 'شغل' : 'شخصي'), projectId: project })
    } else if (kind === 'note') {
      addNote({ title: parsed.title, body: body.trim(), tag: 'سريع', projectId: project })
    } else if (kind === 'finance') {
      addFinanceEntry({ title: parsed.title, amount: parsed.amount!, kind: parsed.financeKind ?? 'expense', category: parsed.category ?? 'عام', localDate: localDateKey(now), projectId: project, goalId: goalId || undefined, recurrence: parsed.recurrence ?? 'none' })
    } else {
      addEntertainment({ title: parsed.title, type: parsed.entertainmentType ?? 'movie', genre: parsed.genre ?? 'عام' })
    }
    onSaved(t(...selected.saved))
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }} title={t('إضافة سريعة', 'Quick add')} triggerRef={triggerRef} className="max-w-xl">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div role="group" aria-label={t('نوع الإضافة', 'Entry type')} className="flex gap-1 rounded-xl bg-muted p-1">
          {options.map((option) => (
            <Button key={option} type="button" variant="ghost" aria-pressed={kind === option}
              onClick={() => { setKind(option); setError('') }}
              className={`min-w-0 flex-1 rounded-lg px-1.5 text-xs sm:text-sm ${kind === option ? 'bg-card font-bold shadow-sm hover:bg-card' : 'text-muted-foreground'}`}>
              {t(...kinds[option].label)}
            </Button>
          ))}
        </div>
        <label className="block space-y-1.5 text-sm font-semibold">
          <span>{t(...selected.inputLabel)}</span>
          <Input autoFocus value={title} placeholder={t(...selected.placeholder)} aria-invalid={Boolean(error) && !parsed} aria-describedby={error ? 'quick-add-error' : undefined}
            onChange={(event) => { setTitles({ ...titles, [kind]: event.target.value }); setError('') }} />
        </label>
        {kind === 'note' && <label className="block space-y-1.5 text-sm font-semibold">
          <span>{t('التفاصيل', 'Details')}</span><Textarea value={body} onChange={(event) => setBody(event.target.value)} />
        </label>}
        {kind === 'task' && <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <label className="min-w-0 space-y-1.5 text-sm font-semibold"><span>{t('التاريخ', 'Date')}</span><Input type="date" value={date} aria-invalid={Boolean(error) && invalid} onChange={(event) => { setDate(event.target.value); setError('') }} /></label>
            <label className="min-w-0 space-y-1.5 text-sm font-semibold"><span>{t('الوقت', 'Time')}</span><Input type="time" value={time} aria-invalid={Boolean(error) && invalid} onChange={(event) => { setTime(event.target.value); setError('') }} /></label>
          </div>
          <p className="text-sm text-muted-foreground">{invalid ? t('الموعد غير صالح', 'Invalid due date') : `${t('الموعد', 'Due')}: ${formatTaskDue({ dueAt }, language)}`}</p>
        </div>}
        {kind === 'finance' && parsed && <p className="text-sm text-muted-foreground">{parsed.financeKind === 'income' ? t('دخل', 'Income') : t('مصروف', 'Expense')} · {parsed.amount?.toLocaleString(t('ar-EG', 'en-GB'))} {t('جنيه', 'EGP')} · {parsed.title}</p>}
        {kind !== 'entertainment' && <details className="rounded-xl border border-border p-3">
          <summary className="cursor-pointer text-sm font-semibold">{kind === 'task' ? t('الأولوية والتصنيف والمشروع', 'Priority, category and project') : kind === 'finance' ? t('ربط بمشروع أو هدف', 'Link a project or goal') : t('ربط بمشروع', 'Link a project')}</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {kind === 'task' && <>
              <label className="space-y-1.5 text-sm"><span>{t('الأولوية', 'Priority')}</span><Select value={priority} onChange={(event) => setPriority(event.target.value as Task['priority'])}>
                <option value="low">{t('منخفضة', 'Low')}</option><option value="medium">{t('متوسطة', 'Medium')}</option><option value="high">{t('عالية', 'High')}</option>
              </Select></label>
              <label className="space-y-1.5 text-sm"><span>{t('التصنيف', 'Category')}</span><Input value={category} onChange={(event) => setCategory(event.target.value)} /></label>
            </>}
            <label className="space-y-1.5 text-sm"><span>{t('المشروع', 'Project')}</span><Select value={projectId} onChange={(event) => setProjectId(event.target.value)}>
              <option value="">{t('بدون مشروع', 'No project')}</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
            </Select></label>
            {kind === 'finance' && <label className="space-y-1.5 text-sm"><span>{t('الهدف', 'Goal')}</span><Select value={goalId} onChange={(event) => setGoalId(event.target.value)}>
              <option value="">{t('بدون هدف', 'No goal')}</option>{goals.map((goal) => <option key={goal.id} value={goal.id}>{goal.title}</option>)}
            </Select></label>}
          </div>
        </details>}
        {error && <p id="quick-add-error" role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-border pt-3">
          <Button type="button" variant="ghost" onClick={onClose}>{t('إلغاء', 'Cancel')}</Button>
          <Button type="submit">{t(...selected.save)}</Button>
        </div>
      </form>
    </Dialog>
  )
}
