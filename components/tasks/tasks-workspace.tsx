'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Archive, ChevronDown, Clock3, CornerUpLeft, ListChecks, LockKeyhole, Pencil, Plus, Repeat2, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CompletionMark } from '@/components/ui/completion-mark'
import { Badge } from '@/components/ui/badge'
import { formatNumber } from '@/lib/display-format'
import { Checkbox } from '@/components/ui/checkbox'
import { ContentCard } from '@/components/ui/content-card'
import { Dialog } from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { LoadingState } from '@/components/ui/loading-state'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCommandCenter, type Task } from '@/lib/command-center-store'
import { combineLocalDateTime, formatTaskDue, isTaskDueToday, isTaskOverdue, localDateKey, recurrenceLabel, taskDueAt, type TaskRecurrence } from '@/lib/task-dates'
import { getBlockingTasks, hasDependencyCycle, isTaskBlocked } from '@/lib/task-operations'
import { cn } from '@/lib/utils'

const filters = { all: 'الكل', today: 'اليوم', overdue: 'المتأخرة', open: 'المفتوحة', done: 'المكتملة' }
const sorts = { due: 'حسب الموعد', priority: 'حسب الأولوية', created: 'الأحدث إنشاءً', updated: 'آخر تعديل' }
type ViewFilter = keyof typeof filters
type SortBy = keyof typeof sorts
const priorityOrder = { high: 0, medium: 1, low: 2 }
const taskStatuses = { todo: 'لم تبدأ', 'in-progress': 'جارية', done: 'مكتملة' }
const recurrences: TaskRecurrence[] = ['none', 'daily', 'weekly', 'monthly']
const preferencesKey = 'pmd-task-view-preferences'

type TaskActions = Pick<ReturnType<typeof useCommandCenter>, 'addSubtask' | 'removeSubtask' | 'toggleSubtask' | 'toggleTask' | 'updateTask'>
type TaskFormData = Pick<Task, 'title' | 'description' | 'dueAt' | 'dueLabel' | 'timezone' | 'priority' | 'recurrence' | 'recurring' | 'reminderMinutes'>

function compareTasks(a: Task, b: Task, order: SortBy, now: Date) {
  if (order === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority]
  if (order === 'created') return (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
  if (order === 'updated') return (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '')
  const dueTime = (task: Task) => {
    const dueAt = taskDueAt(task, now)
    return dueAt ? Date.parse(dueAt) : Number.MAX_SAFE_INTEGER
  }
  return dueTime(a) - dueTime(b)
}

export function TasksWorkspace() {
  const store = useCommandCenter()
  const { tasks, addTask, archiveTask, bulkUpdateTasks, bulkArchiveTasks, undoTaskAction, canUndoTaskAction } = store
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ViewFilter>('all')
  const [sortBy, setSortBy] = useState<SortBy>('due')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selecting, setSelecting] = useState(false)
  const [ready, setReady] = useState(false)
  const [taskDialog, setTaskDialog] = useState<{ task?: Task } | null>(null)
  const [archiveDialog, setArchiveDialog] = useState<string[] | null>(null)
  const [notice, setNotice] = useState('')
  const taskTrigger = useRef<HTMLElement | null>(null)
  const archiveTrigger = useRef<HTMLElement | null>(null)
  const actions: TaskActions = store

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(preferencesKey) ?? '{}')
      if (Object.hasOwn(filters, saved?.filter)) setFilter(saved.filter)
      if (Object.hasOwn(sorts, saved?.sortBy)) setSortBy(saved.sortBy)
      if (window.location.hash.startsWith('#task-')) setFilter('all')
    } catch {
      // Keep defaults when preferences are unavailable.
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(preferencesKey, JSON.stringify({ filter, sortBy }))
    } catch {
      // The current view also works without persisted preferences.
    }
  }, [filter, ready, sortBy])

  const now = new Date()
  const normalizedQuery = query.trim().toLocaleLowerCase('ar')
  const visibleTasks = tasks.filter((task) => {
    const matchesQuery = `${task.title} ${task.description ?? ''} ${task.category}`.toLocaleLowerCase('ar').includes(normalizedQuery)
    return matchesQuery && (filter === 'all'
      || (filter === 'today' && isTaskDueToday(task, now))
      || (filter === 'overdue' && isTaskOverdue(task, now))
      || (filter === 'open' && task.status !== 'done')
      || (filter === 'done' && task.status === 'done'))
  }).sort((a, b) => compareTasks(a, b, sortBy, now))
  const selectedSet = new Set(selectedIds)
  const selected = visibleTasks.filter((task) => selectedSet.has(task.id))
  const completable = selected.filter((task) => task.status !== 'done' && !isTaskBlocked(task, tasks))
  const overdue = visibleTasks.filter((task) => isTaskOverdue(task, now))
  const today = visibleTasks.filter((task) => task.status !== 'done' && !isTaskOverdue(task, now) && isTaskDueToday(task, now))
  const later = visibleTasks.filter((task) => task.status !== 'done' && !isTaskOverdue(task, now) && !isTaskDueToday(task, now) && taskDueAt(task, now))
  const undated = visibleTasks.filter((task) => task.status !== 'done' && !taskDueAt(task, now))
  const done = visibleTasks.filter((task) => task.status === 'done')
  const sections = [
    { title: 'متأخرة', items: overdue }, { title: 'اليوم', items: today }, { title: 'قادمة', items: later },
    { title: 'بدون موعد', items: undated }, { title: 'مكتملة', items: done },
  ]

  function openTaskDialog(trigger: HTMLElement, task?: Task) {
    taskTrigger.current = trigger
    setTaskDialog({ task })
  }

  function requestArchive(trigger: HTMLElement, ids: string[]) {
    archiveTrigger.current = trigger
    setArchiveDialog(ids)
  }

  function changeFilter(next: ViewFilter) {
    setFilter(next)
    setSelectedIds([])
  }

  function completeSelected() {
    bulkUpdateTasks(completable.map(({ id }) => id), { status: 'done' })
    setNotice('تم تحديث المهام المحددة')
    setSelectedIds([])
  }

  return (
    <>
      <ContentCard className="mx-auto max-w-6xl" title="قائمة المهام" action={<Button type="button" onClick={(event) => openTaskDialog(event.currentTarget)}><Plus aria-hidden="true" />مهمة جديدة</Button>}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
            <div className="relative col-span-2 min-w-0 sm:col-span-1">
              <Search className="absolute start-3 top-3 size-4 text-muted-foreground" aria-hidden="true" />
              <Input value={query} onChange={(event) => { setQuery(event.target.value); setSelectedIds([]) }} className="ps-9" placeholder="ابحث في مهامك" aria-label="البحث في المهام" />
            </div>
            <Select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortBy)} aria-label="ترتيب المهام">
              {Object.entries(sorts).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </Select>
            <Button type="button" variant={selecting ? 'secondary' : 'outline'} aria-pressed={selecting} className="h-10"
              onClick={() => { setSelecting(!selecting); setSelectedIds([]) }}><ListChecks aria-hidden="true" />{selecting ? 'إنهاء التحديد' : 'تحديد مهام'}</Button>
          </div>
          <div role="group" aria-label="فلترة المهام" className="flex flex-wrap gap-1.5">
            {(Object.keys(filters) as ViewFilter[]).map((value) => <Button key={value} type="button" variant={filter === value ? 'secondary' : 'ghost'} aria-pressed={filter === value}
              onClick={() => changeFilter(value)} className="min-h-10 rounded-xl px-2 text-xs sm:px-3">{filters[value]}</Button>)}
          </div>
          {selecting && <div role="group" aria-label="إجراءات المهام الجماعية" className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-2">
            <label className="flex min-h-9 items-center gap-2 text-sm">
              <Checkbox checked={visibleTasks.length > 0 && selected.length === visibleTasks.length} disabled={!visibleTasks.length}
                onChange={(event) => setSelectedIds(event.currentTarget.checked ? visibleTasks.map(({ id }) => id) : [])} aria-label="تحديد كل المهام الظاهرة" />
              {selected.length ? `${formatNumber(selected.length)} محددة` : 'تحديد الكل'}
            </label>
            <Button type="button" size="sm" variant="outline" disabled={!completable.length} onClick={completeSelected}>إكمال</Button>
            <Button type="button" size="sm" variant="outline" disabled={!selected.some(({ status }) => status !== 'in-progress')} onClick={() => { bulkUpdateTasks(selected.map(({ id }) => id), { status: 'in-progress' }); setSelectedIds([]); setNotice('تم نقل المهام للجارية') }}>نقل للجارية</Button>
            <Button type="button" size="sm" variant="outline" disabled={!selected.length} onClick={(event) => requestArchive(event.currentTarget, selected.map(({ id }) => id))}><Archive aria-hidden="true" />أرشفة</Button>
            {selected.some((task) => isTaskBlocked(task, tasks)) && <p className="basis-full text-xs text-muted-foreground">المهام اللي بتعتمد على مهام مفتوحة تفضل مفتوحة.</p>}
          </div>}
          <div className={notice || canUndoTaskAction ? 'flex flex-wrap items-center gap-2' : 'sr-only'}>
            <p role="status" className="text-sm text-muted-foreground">{notice}</p>
            {canUndoTaskAction && <Button type="button" variant="ghost" size="sm" onClick={() => { undoTaskAction(); setNotice('تم التراجع') }}><CornerUpLeft aria-hidden="true" />تراجع</Button>}
          </div>
        </div>
        {!ready ? <LoadingState label="جاري تحميل المهام" count={1} className="mt-2" /> : visibleTasks.length === 0 ? <EmptyState icon={ListChecks} title={query || filter !== 'all' ? 'مفيش مهام مطابقة' : 'مفيش مهام لسه'}
          description={query || filter !== 'all' ? 'جرّب كلمة تانية أو غيّر الفلتر.' : 'أضف أول مهمة من الزر فوق.'}
          action={query || filter !== 'all' ? <Button variant="outline" onClick={() => { setQuery(''); changeFilter('all') }}>عرض كل المهام</Button> : undefined} /> :
          <div className="mt-1 space-y-5">
            {sections.filter(({ items }) => items.length > 0).map(({ title, items }) => <section key={title} aria-label={title}>
              <h3 className="mb-2 text-sm font-bold">{title} <span className="ms-1 font-medium text-muted-foreground">{formatNumber(items.length)}</span></h3>
              <div className="space-y-2">
                {items.map((task) => <TaskRow key={task.id} task={task} allTasks={tasks} actions={actions} overdue={title === 'متأخرة'} selecting={selecting} selected={selectedSet.has(task.id)}
                  onSelect={(checked) => setSelectedIds((ids) => checked ? [...ids, task.id] : ids.filter((id) => id !== task.id))}
                  onEdit={(trigger) => openTaskDialog(trigger, task)} onArchive={(trigger) => requestArchive(trigger, [task.id])} />)}
              </div>
            </section>)}
          </div>}
      </ContentCard>
      {taskDialog && <Dialog open onOpenChange={(open) => { if (!open) setTaskDialog(null) }} title={taskDialog.task ? 'تعديل المهمة' : 'مهمة جديدة'} triggerRef={taskTrigger}>
        <TaskForm task={taskDialog.task} onCancel={() => setTaskDialog(null)} onSave={(data) => {
          if (taskDialog.task) {
            actions.updateTask(taskDialog.task.id, data)
            setNotice('تم تعديل المهمة')
          } else {
            addTask({ ...data, category: 'عام' })
            setQuery('')
            changeFilter('all')
            setNotice('تمت إضافة المهمة')
          }
          setTaskDialog(null)
        }} />
      </Dialog>}
      {archiveDialog && <Dialog open onOpenChange={(open) => { if (!open) setArchiveDialog(null) }} title={archiveDialog.length === 1 ? 'أرشفة المهمة؟' : `أرشفة ${archiveDialog.length} مهام؟`}
        description="تقدر ترجع المهام من الأرشيف في أي وقت." triggerRef={archiveTrigger} footer={<>
          <Button type="button" variant="ghost" onClick={() => setArchiveDialog(null)}>إلغاء</Button>
          <Button type="button" onClick={() => {
            if (archiveDialog.length === 1) archiveTask(archiveDialog[0])
            else bulkArchiveTasks(archiveDialog)
            setSelectedIds([])
            setNotice('تم نقل المهام للأرشيف')
            setArchiveDialog(null)
          }}>تأكيد الأرشفة</Button>
        </>}>
        {archiveDialog.length === 1 && <p className="text-sm font-medium">{tasks.find(({ id }) => id === archiveDialog[0])?.title}</p>}
      </Dialog>}
    </>
  )
}

function TaskForm({ task, onCancel, onSave }: { task?: Task; onCancel: () => void; onSave: (data: TaskFormData) => void }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [fields] = useState(() => {
    const dueAt = task && taskDueAt(task)
    return dueAt ? {
      date: localDateKey(new Date(dueAt)),
      time: new Date(dueAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    } : { date: '', time: '' }
  })
  const [date, setDate] = useState(fields.date)
  const [time, setTime] = useState(fields.time)
  const [priority, setPriority] = useState<Task['priority']>(task?.priority ?? 'medium')
  const [recurrence, setRecurrence] = useState<TaskRecurrence>(task?.recurrence ?? (task?.recurring ? 'daily' : 'none'))
  const [reminderMinutes, setReminderMinutes] = useState(task?.reminderMinutes ?? 0)
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) { setError('اكتب اسم المهمة.'); return }
    if (!date && (time || recurrence !== 'none' || reminderMinutes)) { setError('اختار تاريخ للمهمة عشان تحدد الوقت أو التكرار أو التذكير.'); return }
    const candidate = date ? combineLocalDateTime(date, time || '23:59') : undefined
    if (date && !candidate) { setError('راجع تاريخ ووقت المهمة.'); return }
    const unchanged = task && date === fields.date && time === fields.time && reminderMinutes === (task.reminderMinutes ?? 0)
    onSave({
      title: title.trim(), description: description.trim(), priority, recurrence, recurring: recurrence !== 'none', reminderMinutes,
      dueAt: unchanged ? task.dueAt : candidate,
      dueLabel: unchanged ? task.dueLabel : formatTaskDue({ dueAt: candidate }),
      timezone: unchanged ? task.timezone : Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
  }

  return <form onSubmit={submit} className="space-y-3" noValidate>
    <label className="block space-y-1 text-sm font-semibold"><span>اسم المهمة</span><Input autoFocus value={title} aria-invalid={Boolean(error) && !title.trim()} onChange={(event) => { setTitle(event.target.value); setError('') }} /></label>
    <label className="block space-y-1 text-sm"><span>وصف المهمة</span><Textarea value={description} onChange={(event) => setDescription(event.target.value)} /></label>
    <div className="grid grid-cols-2 gap-2">
      <label className="min-w-0 space-y-1 text-sm"><span>التاريخ</span><Input type="date" value={date} onChange={(event) => { setDate(event.target.value); if (!event.target.value) setTime(''); setError('') }} /></label>
      <label className="min-w-0 space-y-1 text-sm"><span>الوقت</span><Input type="time" value={time} onChange={(event) => { setTime(event.target.value); setError('') }} /></label>
    </div>
    <details className="rounded-xl border border-border p-3">
      <summary className="cursor-pointer text-sm font-semibold">الأولوية والتكرار والتذكير</summary>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <label className="space-y-1 text-sm"><span>الأولوية</span><Select value={priority} onChange={(event) => setPriority(event.target.value as Task['priority'])}><option value="high">عالية</option><option value="medium">متوسطة</option><option value="low">منخفضة</option></Select></label>
        <label className="space-y-1 text-sm"><span>التكرار</span><Select value={recurrence} onChange={(event) => { setRecurrence(event.target.value as TaskRecurrence); setError('') }}>{recurrences.map((value) => <option key={value} value={value}>{recurrenceLabel(value)}</option>)}</Select></label>
        <label className="space-y-1 text-sm"><span>التذكير</span><Select value={reminderMinutes} onChange={(event) => { setReminderMinutes(Number(event.target.value)); setError('') }}>
          <option value={0}>بدون تذكير</option><option value={10}>قبل ١٠ دقائق</option><option value={30}>قبل ٣٠ دقيقة</option><option value={60}>قبل ساعة</option><option value={1440}>قبل يوم</option>
        </Select></label>
      </div>
    </details>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="flex justify-end gap-2 border-t border-border pt-3">
      <Button type="button" variant="ghost" onClick={onCancel}>إلغاء</Button>
      <Button type="submit">{task ? 'حفظ التعديلات' : 'إضافة المهمة'}</Button>
    </div>
  </form>
}

function TaskRow({ task, allTasks, actions, overdue, selecting, selected, onSelect, onEdit, onArchive }: {
  task: Task; allTasks: Task[]; actions: TaskActions; overdue: boolean; selecting: boolean; selected: boolean
  onSelect: (checked: boolean) => void; onEdit: (trigger: HTMLElement) => void; onArchive: (trigger: HTMLElement) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [subtask, setSubtask] = useState('')
  const [dependencyError, setDependencyError] = useState('')
  const blockers = getBlockingTasks(task, allTasks)
  const blocked = task.status !== 'done' && blockers.length > 0
  const done = task.status === 'done'
  const totalSteps = task.subtasks?.length ?? 0
  const doneSteps = task.subtasks?.filter((step) => step.done).length ?? 0

  function changeDependency(id: string, checked: boolean) {
    const current = task.dependencyIds ?? []
    const dependencyIds = checked ? [...current, id] : current.filter((item) => item !== id)
    if (hasDependencyCycle(task.id, dependencyIds, allTasks)) { setDependencyError('مينفعش المهمتين يعتمدوا على بعض.'); return }
    setDependencyError('')
    actions.updateTask(task.id, { dependencyIds })
  }

  return <article id={`task-${task.id}`} className="scroll-mt-4 min-w-0 rounded-xl border border-border p-3 target:border-primary">
    <div className="flex min-w-0 items-center gap-2">
      {selecting && <Checkbox checked={selected} onChange={(event) => onSelect(event.currentTarget.checked)} aria-label={`تحديد ${task.title}`} />}
      <Button type="button" size="icon" variant="ghost" className="size-10 shrink-0 rounded-full" disabled={blocked} aria-pressed={done}
        onClick={() => actions.toggleTask(task.id)} aria-label={blocked ? `مهمة مقفولة: ${task.title}` : done ? `إعادة فتح ${task.title}` : `إكمال ${task.title}`}>
        {blocked ? <LockKeyhole aria-hidden="true" /> : <CompletionMark done={done} />}
      </Button>
      <div className="min-w-0 max-w-4xl flex-1">
        <p className={cn('break-words text-sm font-semibold', done && 'text-muted-foreground line-through')}>{task.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className={cn('inline-flex items-center gap-1', overdue && 'text-destructive')}><Clock3 className="size-3" aria-hidden="true" />{formatTaskDue(task)}</span>
          {task.status === 'in-progress' && <Badge variant="default">جارية</Badge>}
          {task.priority === 'high' && <Badge variant="destructive">أولوية عالية</Badge>}
          {task.priority === 'medium' && <Badge variant="warning">أولوية متوسطة</Badge>}
          {done && <Badge variant="positive">مكتملة</Badge>}
          {task.recurrence && task.recurrence !== 'none' && <span className="inline-flex items-center gap-1"><Repeat2 className="size-3" aria-hidden="true" />{recurrenceLabel(task.recurrence)}</span>}
          {totalSteps > 0 && <span>{formatNumber(doneSteps)}/{formatNumber(totalSteps)} خطوات</span>}
          {blocked && <span className="basis-full text-warning-foreground">في انتظار {blockers.map((item) => item.title).join('، ')}</span>}
        </div>
      </div>
      <Button type="button" variant="ghost" size="icon" aria-expanded={expanded} aria-label={`تفاصيل ${task.title}`} onClick={() => setExpanded(!expanded)} className="size-10 shrink-0 rounded-xl" title="تفاصيل المهمة">
        <ChevronDown className={expanded ? 'rotate-180' : ''} aria-hidden="true" />
      </Button>
    </div>
    {expanded && <div className="mt-3 space-y-4 border-t border-border pt-3">
      {task.description && <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{task.description}</p>}
      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-1 text-sm"><span>الحالة</span><Select value={task.status} onChange={(event) => {
          const status = event.target.value as Task['status']
          if (status === 'done') actions.toggleTask(task.id)
          else actions.updateTask(task.id, { status })
        }}>{Object.entries(taskStatuses).map(([value, label]) => <option key={value} value={value} disabled={blocked && value === 'done'}>{label}</option>)}</Select></label>
        <Button type="button" variant="outline" onClick={(event) => onEdit(event.currentTarget)}><Pencil aria-hidden="true" />تعديل</Button>
        <Button type="button" variant="outline" onClick={(event) => onArchive(event.currentTarget)}><Archive aria-hidden="true" />أرشفة</Button>
      </div>
      {allTasks.length > 1 && <details open={task.dependencyIds?.length ? true : undefined} className="rounded-xl bg-muted p-3">
        <summary className="cursor-pointer text-sm font-semibold">المهام المطلوبة قبل الإكمال</summary>
        <div className="mt-2 max-h-40 space-y-1 overflow-y-auto" role="group" aria-label="تبعيات المهمة">
          {allTasks.filter(({ id }) => id !== task.id).map(({ id, title }) => <label key={id} className="flex min-h-9 items-center gap-2 text-sm">
            <Checkbox checked={task.dependencyIds?.includes(id) ?? false} onChange={(event) => changeDependency(id, event.currentTarget.checked)} />{title}
          </label>)}
        </div>
        {dependencyError && <p role="alert" className="mt-2 text-sm text-destructive">{dependencyError}</p>}
      </details>}
      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); if (subtask.trim()) { actions.addSubtask(task.id, subtask.trim()); setSubtask('') } }}>
        <Input value={subtask} onChange={(event) => setSubtask(event.target.value)} placeholder="خطوة فرعية" aria-label="خطوة فرعية" />
        <Button type="submit" variant="outline" disabled={!subtask.trim()}>أضف خطوة</Button>
      </form>
      {task.subtasks?.map((step) => <div key={step.id} className="flex items-center gap-2 rounded-xl bg-muted px-2 py-1">
        <label className="flex min-h-10 min-w-0 flex-1 items-center gap-2 break-words text-sm"><Checkbox checked={step.done} onChange={() => actions.toggleSubtask(task.id, step.id)} />{step.title}</label>
        <Button type="button" variant="ghost" size="icon" aria-label={`حذف خطوة ${step.title}`} onClick={() => actions.removeSubtask(task.id, step.id)}><Trash2 aria-hidden="true" /></Button>
      </div>)}
    </div>}
  </article>
}
