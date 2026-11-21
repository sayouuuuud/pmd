'use client'

import { useState, type FormEvent, type RefObject } from 'react'
import type { AppMode } from '@/components/layout/app-mode-provider'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCommandCenter, type Task } from '@/lib/command-center-store'
import { parseQuickAdd, type ParsedQuickAdd, type QuickAddKind } from '@/lib/quick-add-parser'
import { combineLocalDateTime, formatTaskDue, localDateKey } from '@/lib/task-dates'

const kinds: { value: QuickAddKind; label: string; inputLabel: string; placeholder: string; saved: string }[] = [
  { value: 'task', label: 'مهمة', inputLabel: 'اسم المهمة', placeholder: 'مثال: الاتصال بالعميل بكرة الساعة ٨', saved: 'تمت إضافة المهمة' },
  { value: 'note', label: 'ملاحظة', inputLabel: 'عنوان الملاحظة', placeholder: 'مثال: فكرة للعرض الجاي', saved: 'تمت إضافة الملاحظة' },
  { value: 'finance', label: 'فلوس', inputLabel: 'المبلغ والوصف', placeholder: 'مثال: سجل مصروف ١٢٠ مواصلات', saved: 'تم تسجيل العملية' },
  { value: 'entertainment', label: 'ترفيه', inputLabel: 'اسم الفيلم أو المسلسل', placeholder: 'مثال: مسلسل جديد', saved: 'تمت الإضافة لقائمة الترفيه' },
]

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
  const options = mode === 'work' ? kinds.filter(({ value }) => value !== 'entertainment') : kinds
  const selected = kinds.find(({ value }) => value === kind) ?? kinds[0]
  const title = titles[kind] ?? ''
  const now = new Date()
  const parsed = title.trim() ? parseQuickAdd(kind, kind === 'note' ? `${title}\n${body}` : title) : null
  const { dueAt, invalid } = taskSchedule(kind === 'task' ? parsed : null, date, time, now)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!parsed) {
      setError(kind === 'finance' ? 'اكتب مبلغًا أكبر من صفر مع وصف العملية.' : 'اكتب الاسم أولًا.')
      return
    }
    if (kind === 'task' && invalid) {
      setError('راجع الموعد أو اختار تاريخ ووقت من الحقول.')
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
    onSaved(selected.saved)
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }} title="إضافة سريعة" triggerRef={triggerRef} className="max-w-xl">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div role="group" aria-label="نوع الإضافة" className="flex gap-1 rounded-xl bg-muted p-1">
          {options.map((option) => (
            <Button key={option.value} type="button" variant="ghost" aria-pressed={kind === option.value}
              onClick={() => { setKind(option.value); setError('') }}
              className={`min-w-0 flex-1 rounded-lg px-1.5 text-xs sm:text-sm ${kind === option.value ? 'bg-card font-bold shadow-sm hover:bg-card' : 'text-muted-foreground'}`}>
              {option.label}
            </Button>
          ))}
        </div>
        <label className="block space-y-1.5 text-sm font-semibold">
          <span>{selected.inputLabel}</span>
          <Input autoFocus value={title} placeholder={selected.placeholder} aria-invalid={Boolean(error) && !parsed} aria-describedby={error ? 'quick-add-error' : undefined}
            onChange={(event) => { setTitles({ ...titles, [kind]: event.target.value }); setError('') }} />
        </label>
        {kind === 'note' && <label className="block space-y-1.5 text-sm font-semibold">
          <span>التفاصيل</span><Textarea value={body} onChange={(event) => setBody(event.target.value)} />
        </label>}
        {kind === 'task' && <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <label className="min-w-0 space-y-1.5 text-sm font-semibold"><span>التاريخ</span><Input type="date" value={date} aria-invalid={Boolean(error) && invalid} onChange={(event) => { setDate(event.target.value); setError('') }} /></label>
            <label className="min-w-0 space-y-1.5 text-sm font-semibold"><span>الوقت</span><Input type="time" value={time} aria-invalid={Boolean(error) && invalid} onChange={(event) => { setTime(event.target.value); setError('') }} /></label>
          </div>
          <p className="text-sm text-muted-foreground">{invalid ? 'الموعد غير صالح' : `الموعد: ${formatTaskDue({ dueAt })}`}</p>
        </div>}
        {kind === 'finance' && parsed && <p className="text-sm text-muted-foreground">{parsed.financeKind === 'income' ? 'دخل' : 'مصروف'} · {parsed.amount?.toLocaleString('ar-EG')} جنيه · {parsed.title}</p>}
        {kind !== 'entertainment' && <details className="rounded-xl border border-border p-3">
          <summary className="cursor-pointer text-sm font-semibold">{kind === 'task' ? 'الأولوية والتصنيف والمشروع' : kind === 'finance' ? 'ربط بمشروع أو هدف' : 'ربط بمشروع'}</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {kind === 'task' && <>
              <label className="space-y-1.5 text-sm"><span>الأولوية</span><Select value={priority} onChange={(event) => setPriority(event.target.value as Task['priority'])}>
                <option value="low">منخفضة</option><option value="medium">متوسطة</option><option value="high">عالية</option>
              </Select></label>
              <label className="space-y-1.5 text-sm"><span>التصنيف</span><Input value={category} onChange={(event) => setCategory(event.target.value)} /></label>
            </>}
            <label className="space-y-1.5 text-sm"><span>المشروع</span><Select value={projectId} onChange={(event) => setProjectId(event.target.value)}>
              <option value="">بدون مشروع</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}
            </Select></label>
            {kind === 'finance' && <label className="space-y-1.5 text-sm"><span>الهدف</span><Select value={goalId} onChange={(event) => setGoalId(event.target.value)}>
              <option value="">بدون هدف</option>{goals.map((goal) => <option key={goal.id} value={goal.id}>{goal.title}</option>)}
            </Select></label>}
          </div>
        </details>}
        {error && <p id="quick-add-error" role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <div className="flex justify-end gap-2 border-t border-border pt-3">
          <Button type="button" variant="ghost" onClick={onClose}>إلغاء</Button>
          <Button type="submit">حفظ {kind === 'finance' ? 'العملية' : kind === 'entertainment' ? 'الإضافة' : kind === 'note' ? 'الملاحظة' : 'المهمة'}</Button>
        </div>
      </form>
    </Dialog>
  )
}
