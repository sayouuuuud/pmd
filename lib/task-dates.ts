import type { Language } from './language'

export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'monthly'

export type TaskDateLike = {
  dueAt?: string
  dueLabel?: string
  timezone?: string
  recurrence?: TaskRecurrence
  status?: string
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function legacyLabelToDueAt(label: string, now = new Date()) {
  const [day, time] = label.split('·').map((part) => part.trim())
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) return combineLocalDateTime(day, time || '09:00')

  const date = new Date(now)
  if (day === 'بكرة') date.setDate(date.getDate() + 1)
  else if (day === 'هذا الأسبوع' || day === 'الأسبوع ده') date.setDate(date.getDate() + 7)
  else if (day !== 'النهاردة' && day !== 'النهارده' && day !== 'اليوم') return undefined
  return combineLocalDateTime(localDateKey(date), time || '09:00')
}

export function taskDueAt(task: TaskDateLike, now = new Date()) {
  if (task.dueAt && Number.isFinite(Date.parse(task.dueAt))) return task.dueAt
  return legacyLabelToDueAt(task.dueLabel ?? '', now)
}

export function isTaskOverdue(task: TaskDateLike, now = new Date()) {
  const dueAt = taskDueAt(task, now)
  return Boolean(dueAt && task.status !== 'done' && new Date(dueAt).getTime() < now.getTime())
}

export function isTaskDueToday(task: TaskDateLike, now = new Date()) {
  const dueAt = taskDueAt(task, now)
  return Boolean(dueAt && localDateKey(new Date(dueAt)) === localDateKey(now))
}

export function formatTaskDue(task: TaskDateLike, language: Language = 'ar') {
  const dueAt = taskDueAt(task)
  if (!dueAt) {
    const emptyLabel = language === 'en' ? 'No due date' : 'بدون موعد'
    return task.dueLabel && task.dueLabel !== 'بدون موعد' ? task.dueLabel : emptyLabel
  }
  return new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'ar-EG', {
    weekday: 'short', day: 'numeric', month: 'short',
    hour: 'numeric', minute: '2-digit',
  }).format(new Date(dueAt))
}

export function combineLocalDateTime(date: string, time = '09:00') {
  const clockTime = time || '09:00'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clockTime)) return undefined
  const value = new Date(`${date}T${clockTime}:00`)
  return Number.isNaN(value.getTime()) || localDateKey(value) !== date ? undefined : value.toISOString()
}

export function nextRecurringDueAt(dueAt: string, recurrence: TaskRecurrence) {
  if (recurrence === 'none') return undefined
  const next = new Date(dueAt)
  if (recurrence === 'daily') next.setDate(next.getDate() + 1)
  if (recurrence === 'weekly') next.setDate(next.getDate() + 7)
  if (recurrence === 'monthly') next.setMonth(next.getMonth() + 1)
  return next.toISOString()
}

const englishRecurrenceLabels = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', none: 'No recurrence' }

export function recurrenceLabel(recurrence: TaskRecurrence | undefined, language: Language = 'ar') {
  if (language === 'en') return englishRecurrenceLabels[recurrence ?? 'none']
  return recurrence === 'daily' ? 'يومية' : recurrence === 'weekly' ? 'أسبوعية' : recurrence === 'monthly' ? 'شهرية' : 'بدون تكرار'
}
