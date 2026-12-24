'use client'

import { useLanguage } from '@/components/language/language-provider'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, BookHeart, CalendarDays, Check, CircleDot, Clock3, Flame, ListChecks, NotebookPen, Repeat, Sun, WalletCards, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ContentCard } from '@/components/ui/content-card'
import { StatCard } from '@/components/ui/stat-card'
import { TopNav } from '@/components/layout/top-nav'
import { CompletionMark } from '@/components/ui/completion-mark'
import { formatClock as formatArabicClock, formatNumber as formatArabicNumber, formatPercent as formatArabicPercent } from '@/lib/display-format'
import { isPrayerCompletedStatus, type PlanItem, type PrayerStatus, useCommandCenter } from '@/lib/command-center-store'
import { formatPrayerCountdown, getNextPrayerCountdown } from '@/lib/prayer-countdown'
import { combineLocalDateTime, formatTaskDue, isTaskDueToday, isTaskOverdue } from '@/lib/task-dates'

const englishNumbers = new Intl.NumberFormat('en-GB')
const englishPercent = new Intl.NumberFormat('en-GB', { style: 'percent' })

const planIconTones: Record<PlanItem['kind'], string> = {
  task: 'bg-accent text-accent-foreground',
  habit: 'bg-positive text-positive-foreground',
  prayer: 'bg-warning text-warning-foreground',
  quran: 'bg-insight-warm text-insight-warm-foreground',
  rest: 'bg-secondary text-secondary-foreground',
}

function formatDate(localDate: string, locale: string) {
  if (!localDate) return ''
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', calendar: 'gregory' }).format(new Date(`${localDate}T12:00:00Z`))
}

function formatHijriDate(localDate: string, locale: string) {
  if (!localDate) return ''
  return new Intl.DateTimeFormat(locale, { calendar: 'islamic-umalqura', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${localDate}T12:00:00Z`))
}

function cairoToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date())
}

function previousMonthKey(localDate: string) {
  if (!localDate) return ''
  const date = new Date(`${localDate}T12:00:00Z`)
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() - 1)
  return date.toISOString().slice(0, 7)
}

export function DashboardHome() {
  const { t, language } = useLanguage()
  const locale = language === 'en' ? 'en-GB' : 'ar-EG'
  const formatNumber = language === 'en' ? englishNumbers.format : formatArabicNumber
  const formatPercent = language === 'en' ? (value: number) => englishPercent.format(value / 100) : formatArabicPercent
  const formatClock = language === 'en' ? (value: string) => value : formatArabicClock
  const { profile, tasks, notes, habits, planItems, financeEntries, budget, religious, toggleTask, togglePrayer, updateTask, updatePlanItem } = useCommandCenter()
  const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([])
  const [suggestionDecisions, setSuggestionDecisions] = useState<Record<string, 'accepted' | 'edited'>>({})
  const [editingSuggestion, setEditingSuggestion] = useState<string | null>(null)
  const [suggestionEdits, setSuggestionEdits] = useState<Record<string, string>>({})
  const [clockMs, setClockMs] = useState(0)
  const [hydratedDate, setHydratedDate] = useState('')
  useEffect(() => {
    setHydratedDate(cairoToday())
    setClockMs(Date.now())
    const interval = window.setInterval(() => setClockMs(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])
  const hour = clockMs ? Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Africa/Cairo' }).format(new Date(clockMs))) : undefined
  const greeting = hour === undefined ? t("أهلًا", "Hello") : hour < 12 ? t("صباح الخير", "Good morning") : t("مساء الخير", "Good evening")
  const doneTasks = tasks.filter((task) => task.status === 'done').length
  const doneHabits = habits.filter((habit) => habit.doneToday).length
  const todaysPlan = planItems.filter((item) => !item.localDate || item.localDate === hydratedDate)
  const completedPlan = todaysPlan.filter((item) => item.status === 'done').length
  const upcomingPlan = todaysPlan.filter((item) => item.status === 'pending').sort((a, b) => a.time.localeCompare(b.time)).slice(0, 4)
  const priorityOrder = { high: 0, medium: 1, low: 2 }
  const dashboardNow = new Date(clockMs)
  const todayTasks = tasks
    .filter((task) => isTaskDueToday(task, dashboardNow))
    .sort((left, right) => Number(left.status === 'done') - Number(right.status === 'done') || priorityOrder[left.priority] - priorityOrder[right.priority])
  const dashboardNotes = [...notes.filter((note) => note.pinned), ...notes.filter((note) => !note.pinned)].slice(0, 3)
  const maxStreak = habits.length > 0 ? Math.max(...habits.map((habit) => habit.streak)) : 0
  const completedPrayers = religious.prayerLogs.filter((prayer) => isPrayerCompletedStatus(prayer.status)).length
  const prayerPercent = Math.round((completedPrayers / Math.max(religious.prayerLogs.length, 1)) * 100)
  const nextPendingPrayer = religious.prayerLogs.find((prayer) => prayer.status === 'pending')
  const nextPrayer = getNextPrayerCountdown(religious.prayerLogs, clockMs)
  const prayerStatusLabels: Record<PrayerStatus, string> = { pending: t("لم تُسجّل", "Unlogged"), done: t("في وقتها", "On time"), 'on-time': t("في وقتها", "On time"), congregation: t("جماعة", "Congregation"), qada: t("قضاء", "Made up"), missed: t("فائتة", "Missed") }
  const wirdPercent = Math.min(100, Math.round((religious.quran.completedMinutes / Math.max(religious.quran.targetMinutes, 1)) * 100))
  const overdueTasks = tasks.filter((task) => isTaskOverdue(task, dashboardNow))
  const currentMonth = hydratedDate.slice(0, 7)
  const previousMonth = previousMonthKey(hydratedDate)
  const monthlyExpenses = financeEntries.filter((entry) => entry.kind === 'expense' && entry.localDate.startsWith(currentMonth)).reduce((sum, entry) => sum + entry.amount, 0)
  const previousMonthExpenses = financeEntries.filter((entry) => entry.kind === 'expense' && entry.localDate.startsWith(previousMonth)).reduce((sum, entry) => sum + entry.amount, 0)
  const expenseDelta = monthlyExpenses - previousMonthExpenses
  const financePercent = budget.monthlyLimit > 0 ? Math.min(100, Math.round((monthlyExpenses / budget.monthlyLimit) * 100)) : 0
  const strugglingHabit = habits.find((habit) => !habit.doneToday && habit.streak <= 3)
  const budgetRatio = budget.monthlyLimit > 0 ? monthlyExpenses / budget.monthlyLimit : 0
  const focusTime = profile.dayStart || '09:00'
  const focusPlanItem = planItems.find((item) => item.kind === 'task' && item.status === 'pending' && item.time !== focusTime && (!item.localDate || item.localDate === hydratedDate))
  const suggestions: PersonalSuggestion[] = [
    ...(overdueTasks.length > 0 ? [{ id: 'overdue-tasks', title: t("انقل المهام المتأخرة إلى خطة واقعية", "Reschedule overdue tasks"), body: t(`لديك ${formatNumber(overdueTasks.length)} ${overdueTasks.length === 1 ? 'مهمة متأخرة' : 'مهام متأخرة'}؛ انقلها إلى اليوم بدل تركها معلّقة.`, `Move ${formatNumber(overdueTasks.length)} overdue tasks to today.`), href: '/tasks', reason: t("وجود مهام غير مكتملة تجاوزت موعدها الحالي.", "Some open tasks are past their due date."), source: t("المهام المتأخرة", "Overdue tasks"), actionLabel: t("نقلها إلى اليوم", "Move to today"), onAccept: () => {
      const dueAt = combineLocalDateTime(cairoToday(), '23:59')
      overdueTasks.forEach((task) => updateTask(task.id, { dueAt, dueLabel: formatTaskDue({ dueAt }) }))
    } }] : []),
    ...(focusPlanItem ? [{ id: 'focus-time', title: t(`قدّم «${focusPlanItem.title}» إلى وقت التركيز`, `Move “${focusPlanItem.title}” to your focus time`), body: t(`نافذة عملك تبدأ ${formatClock(focusTime)} ضمن ${formatClock(profile.workWindow || 'نافذة العمل المحددة')}؛ تقديم هذه المهمة يساعدك على حماية وقت التركيز قبل التشتت.`, `Your workday starts at ${formatClock(focusTime)}. Moving this task can protect your focus time.`), href: '/daily-plan', reason: t("المهمة موجودة في خطة اليوم ووقتها لا يطابق بداية نافذة العمل.", "This task is on today's plan and starts after your preferred focus time."), source: t("إيقاعك اليومي", "Daily routine"), actionLabel: t(`تقديمها إلى ${formatClock(focusTime)}`, `Move to ${formatClock(focusTime)}`), onAccept: () => updatePlanItem(focusPlanItem.id, { time: focusTime }) }] : []),
    ...(budgetRatio >= 0.8 ? [{ id: 'budget-pressure', title: monthlyExpenses > budget.monthlyLimit ? t("راجع المصروفات قبل إضافة التزامات جديدة", "Review spending before taking on new expenses") : t("اقتربت من سقف الميزانية الشهرية", "You're close to your monthly budget limit"), body: monthlyExpenses > budget.monthlyLimit ? t(`مصروفات الشهر وصلت إلى ${monthlyExpenses.toLocaleString(locale)} ${budget.currency}، متجاوزة حد الميزانية.`, `This month you spent ${monthlyExpenses.toLocaleString(locale)} ${budget.currency}, exceeding your budget.`) : t(`استخدمت ${formatPercent(Math.round(budgetRatio * 100))} من سقف الشهر؛ راجع المصروفات المتغيرة قبل الالتزام بمصروف جديد.`, `You have used ${formatPercent(Math.round(budgetRatio * 100))} of your monthly budget. Review your expenses before committing to more.`), href: '/money', reason: monthlyExpenses > budget.monthlyLimit ? t("المصروفات الحالية تجاوزت سقف الميزانية الشهرية.", "Spending is above your monthly budget.") : t("المصروفات الحالية تقترب من سقف الميزانية الشهرية.", "Spending is close to your monthly budget limit."), source: t("ملخص الفلوس", "Finance summary") }] : []),
    ...(strugglingHabit ? [{ id: 'struggling-habit', title: t("خفف عادة متعثرة بدل إلغائها", "Make a struggling habit smaller"), body: t(`جرّب تصغير هدف «${strugglingHabit.title}» اليوم إلى خطوة قصيرة تحافظ على الاستمرارية.`, `Try one small step toward “${strugglingHabit.title}” today to keep going.`), href: '/habits', reason: t("العادة لم تُنجز اليوم وسلسلة الاستمرارية قصيرة.", "You haven't completed this habit today, and its streak is short."), source: t("ملخص العادات", "Habit summary") }] : []),
  ].filter((suggestion) => !dismissedSuggestions.includes(suggestion.id))

  return (
    <main aria-labelledby="home-title" className="mx-auto max-w-7xl p-3 sm:p-4 md:p-6 2xl:max-w-[88rem]">
      <TopNav />
      <section id="main-content" tabIndex={-1} className="mt-4 grid min-w-0 items-center gap-x-4 gap-y-2 rounded-3xl sm:flex sm:justify-between border border-border bg-card px-4 py-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-warning text-lg font-bold text-warning-foreground">{profile.name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('') || 'م'}</span>
          <div className="min-w-0">
            <h1 id="home-title" className="break-words text-xl font-semibold sm:text-2xl">{greeting}{t('، ', ', ')}<bdi>{profile.name}</bdi></h1>
            {hydratedDate && <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
              <time dateTime={hydratedDate}>{formatDate(hydratedDate, locale)}</time>
              <span aria-hidden="true">·</span><span>{formatHijriDate(hydratedDate, language === 'en' ? locale : 'ar-SA')}</span>
            </p>}
          </div>
        </div>
        <Link href="/daily-plan" className="ms-[60px] inline-flex min-h-10 shrink-0 items-center justify-self-start gap-2 rounded-xl border border-border bg-background sm:ms-0 px-3 text-xs font-semibold text-foreground transition-colors hover:bg-accent sm:text-sm">
          {t("فتح خطة اليوم", "Open daily plan")}<ArrowLeft className="size-4 ltr:rotate-180" aria-hidden="true" />
        </Link>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={t("إنجاز المهام", "Task progress")} value={`${formatNumber(doneTasks)}/${formatNumber(tasks.length)}`} detail={t(`${formatNumber(tasks.filter((task) => task.status !== 'done').length)} متبقية`, `${formatNumber(tasks.length - doneTasks)} remaining`)} icon={ListChecks} tone="blue" href="/tasks" />
        <StatCard label={t("خطة اليوم", "Daily Plan")} value={`${formatNumber(completedPlan)}/${formatNumber(todaysPlan.length)}`} detail={t("عناصر مكتملة", "Items completed")} icon={CalendarDays} tone="green" href="/daily-plan" />
        <StatCard label={t("العادات", "Habits")} value={`${formatNumber(doneHabits)}/${formatNumber(habits.length)}`} detail={t("اليوم", "Today")} icon={Repeat} tone="purple" href="/habits" />
        <StatCard label={t("أعلى استمرارية", "Longest streak")} value={habits.length > 0 ? formatNumber(maxStreak) : '—'} detail={habits.length > 0 ? t("يوم متواصل", "Days in a row") : t("أضف عادة", "Add a habit")} icon={Flame} tone="orange" href="/habits" />
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <ContentCard className="lg:col-span-7" title={t("خطة اليوم", "Daily Plan")} icon={CalendarDays} iconClassName="bg-positive text-positive-foreground" description={t("العناصر القادمة مرتبة حسب وقتها وأولويتها", "Upcoming items ordered by time and priority")} action={<Link href="/daily-plan" className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-accent">{t("فتح الخطة", "Open plan")}</Link>}>
          <div className="space-y-2">
            {upcomingPlan.map((item) => (
              <div key={item.id} className="grid min-w-0 grid-cols-[2.75rem_2rem_minmax(0,1fr)] items-center gap-2.5 rounded-2xl border border-border/65 bg-surface/50 p-3 sm:px-3.5">
                <bdi className="text-xs font-semibold tabular-nums text-muted-foreground">{formatClock(item.time)}</bdi>
                <span aria-hidden="true" className={`grid size-8 place-items-center rounded-lg ${planIconTones[item.kind]}`}><PlanIcon kind={item.kind} /></span>
                <span className="min-w-0 break-words text-sm font-medium">{item.title}</span>
              </div>
            ))}
            {upcomingPlan.length === 0 && (todaysPlan.length === 0 ? <div className="rounded-2xl bg-muted/70 px-4 py-7 text-center"><p className="text-sm font-semibold">{t("ابدأ بخطوة واحدة اليوم", "Take one step today")}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{t("أضف أول مهمة إلى خطة اليوم، ثم عد هنا لمتابعة إيقاعك.", "Add your first task to the daily plan to follow your progress here.")}</p><Link href="/daily-plan" className="mt-3 inline-flex rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">{t("فتح خطة اليوم", "Open daily plan")}</Link></div> : <p className="py-8 text-center text-sm text-muted-foreground">{t("خلصت خطة اليوم. ممتاز.", "You finished today's plan. Well done.")}</p>)}
          </div>
        </ContentCard>

        <ContentCard className="lg:col-span-5" title={t("مهام اليوم", "Today's Tasks")} icon={ListChecks} description={t("كل مهام اليوم، المفتوحة أولًا ثم حسب الأولوية", "Today's tasks, with open tasks first and then ordered by priority")} action={<Link href="/tasks" className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-accent">{t("كل المهام", "All tasks")}</Link>}>
          <div className="space-y-2">
            {todayTasks.map((task) => (
              <Button key={task.id} type="button" variant="ghost" aria-pressed={task.status === 'done'} onClick={() => toggleTask(task.id)}
                className="flex h-auto w-full items-center gap-3 whitespace-normal rounded-xl px-2 py-2 text-start text-foreground transition-colors hover:bg-muted aria-pressed:bg-positive/45">
                <CompletionMark done={task.status === 'done'} />
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  <span className={`min-w-0 break-words text-sm ${task.status === 'done' ? 'text-muted-foreground line-through' : 'font-medium'}`}>{task.title}</span>
                  <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${task.priority === 'high' ? 'bg-warning-foreground' : task.priority === 'medium' ? 'bg-primary' : 'bg-accent-foreground'}`} />
                  <span className="sr-only">{t('أولوية ', 'Priority: ')}{task.priority === 'high' ? t("عالية", "High") : task.priority === 'medium' ? t("متوسطة", "Medium") : t("منخفضة", "Low")}</span>
                </span>
              </Button>
            ))}
            {todayTasks.length === 0 && <div className="rounded-2xl bg-muted/70 px-4 py-5 text-center"><p className="text-sm font-semibold">{t("لا توجد مهام لليوم بعد", "No tasks for today yet")}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{t("التقط فكرة سريعة أو أضف مهمة واحدة فقط لتبدأ.", "Jot down an idea or add a task to get started.")}</p><Link href="/tasks" className="mt-3 inline-flex rounded-full bg-card px-3 py-2 text-xs font-semibold text-primary">{t("إضافة مهمة", "Add a task")}</Link></div>}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-2xl bg-accent/60 px-3.5 py-3 text-xs text-accent-foreground"><span>{t("التركيز التالي", "Next up")}</span><span aria-hidden="true">·</span><span className="font-bold">{tasks.find((task) => task.status !== 'done')?.title ?? t("استمتع بوقتك", "Enjoy your time")}</span></div>
        </ContentCard>

        <ContentCard className="lg:col-span-4" title={t("العادات", "Habits")} icon={Repeat} iconClassName="bg-positive text-positive-foreground" description={t("استمرارية صغيرة كل يوم", "Small steps every day")}><div className="space-y-3">{habits.length > 0 ? habits.slice(0, 4).map((habit) => <div key={habit.id} className="flex items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-full ${habit.doneToday ? 'bg-positive text-positive-foreground' : 'bg-muted text-muted-foreground'}`}><Check className="h-4 w-4" /></span><span className="flex-1 text-sm">{habit.title}</span><span className="flex items-center gap-1 text-xs text-muted-foreground"><Flame className="h-3.5 w-3.5 text-warning-foreground" />{formatNumber(habit.streak)}</span></div>) : <div className="rounded-2xl bg-muted/70 px-4 py-5 text-center"><p className="text-sm font-semibold">{t("عادة واحدة تكفي للبداية", "One habit is enough to start")}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{t("اختر سلوكًا صغيرًا تريده أن يصبح أسهل مع الوقت.", "Choose a small action you'd like to make easier over time.")}</p><Link href="/habits" className="mt-3 inline-flex rounded-full bg-card px-3 py-2 text-xs font-semibold text-primary">{t("إضافة عادة", "Add a habit")}</Link></div>}</div><Link href="/habits" className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-muted px-3 py-3 text-xs font-semibold">{t("إدارة العادات", "Manage habits")}<ArrowLeft className="h-4 w-4 ltr:rotate-180" /></Link></ContentCard>
        <ContentCard className="lg:col-span-4" title={t("آخر الملاحظات", "Recent Notes")} icon={NotebookPen} iconClassName="bg-insight-warm text-insight-warm-foreground" description={t("أفكارك في مكان واحد", "Your ideas in one place")}><div className="space-y-3">{dashboardNotes.length > 0 ? dashboardNotes.map((note) => <Link href="/notes" key={note.id} className="block rounded-xl bg-surface p-3 transition-colors hover:bg-accent"><div className="flex items-center gap-2"><NotebookPen className="h-4 w-4 text-insight-warm-foreground" aria-hidden="true" /><p className="text-sm font-semibold">{note.title}</p></div><p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{note.body}</p></Link>) : <div className="rounded-2xl bg-muted/70 px-4 py-5 text-center"><p className="text-sm font-semibold">{t("مساحة لأفكارك القادمة", "Room for your next idea")}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{t("اكتب ملاحظة قصيرة الآن، وستظهر هنا لتبقى قريبة من يومك.", "Write a short note and it will appear here.")}</p><Link href="/notes" className="mt-3 inline-flex rounded-full bg-card px-3 py-2 text-xs font-semibold text-primary">{t("التقاط ملاحظة", "Capture a note")}</Link></div>}</div></ContentCard>
        <ContentCard className="lg:col-span-4" title={t("الفلوس", "Finances")} icon={WalletCards} iconClassName="bg-warning text-warning-foreground" description={t("مصروفات الشهر مقارنة بميزانيتك", "This month's spending against your budget")} action={<Link href="/money" className="text-xs font-semibold text-primary">{t("فتح الفلوس", "Open finances")}</Link>}><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-accent-foreground"><WalletCards className="h-5 w-5" /></span><div><p className="text-xl font-semibold">{monthlyExpenses.toLocaleString(locale)} {budget.currency}</p><p className="mt-1 text-xs text-muted-foreground">{formatPercent(financePercent)} {t("من سقف الشهر", "of your monthly limit")}</p></div></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full transition-all ${monthlyExpenses > budget.monthlyLimit ? 'bg-destructive' : 'bg-primary'}`} style={{ width: `${financePercent}%` }} /></div><div className="mt-3 flex items-center justify-between text-xs text-muted-foreground"><span>{expenseDelta > 0 ? t("أعلى من الشهر السابق", "Higher than last month") : t("أقل أو مساوي للشهر السابق", "At or below last month")}</span><span>{Math.abs(expenseDelta).toLocaleString(locale)} {budget.currency}</span></div></ContentCard>

        <ContentCard className="lg:col-span-6" title={t("الصلوات", "Prayers")} icon={Sun} iconClassName="bg-warning text-warning-foreground" description={t(`${formatNumber(completedPrayers)} من ${formatNumber(religious.prayerLogs.length)} صلوات مكتملة`, `${formatNumber(completedPrayers)} of ${formatNumber(religious.prayerLogs.length)} prayers completed`)} action={<Link href="/religious#prayer-tracker" className="text-xs font-semibold text-primary">{formatPercent(prayerPercent)}</Link>}>
          <div className="rounded-2xl bg-accent px-3.5 py-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs text-accent-foreground">{t("الصلاة القادمة", "Next prayer")}</p><p className="mt-1 text-sm font-semibold text-accent-foreground">{nextPrayer ? `${nextPrayer.name}${nextPrayer.tomorrow ? t(' · غدًا', ' · tomorrow') : ''} · ${formatClock(nextPrayer.time)}` : nextPendingPrayer ? `${nextPendingPrayer.name} · ${formatClock(nextPendingPrayer.time)}` : t("أكملت صلوات اليوم", "You completed today's prayers")}</p></div>{nextPrayer && <strong className="rounded-xl bg-primary px-3 py-2 text-xs text-primary-foreground" aria-label={t(`الوقت المتبقي لصلاة ${nextPrayer.name}`, `Time until ${nextPrayer.name}`)}>{formatClock(formatPrayerCountdown(nextPrayer.remainingMs))}</strong>}</div></div>
          <div className="mt-4 grid grid-cols-5 gap-2">{religious.prayerLogs.map((prayer) => { const complete = isPrayerCompletedStatus(prayer.status); return <Button key={prayer.id} type="button" variant="ghost" aria-pressed={complete} title={prayerStatusLabels[prayer.status]} onClick={() => togglePrayer(prayer.id)} className="flex h-auto min-w-0 flex-col items-center gap-2 rounded-2xl px-1 py-2 text-center text-foreground transition-colors hover:bg-muted"><span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${complete ? 'border-primary bg-primary text-primary-foreground' : prayer.status === 'missed' ? 'border-destructive text-destructive' : 'border-border text-muted-foreground'}`}>{complete ? <Check className="h-3.5 w-3.5" /> : <span className="text-[10px]">{formatClock(prayer.time)}</span>}</span><span className="w-full truncate text-xs font-medium text-foreground">{prayer.name}</span><span className="w-full truncate text-[11px] text-muted-foreground">{prayerStatusLabels[prayer.status]}</span></Button> })}</div>
          <Link href="/religious#prayer-tracker" className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-muted px-3 py-3 text-xs font-semibold">{t("فتح متابعة الصلاة", "Open prayer tracker")}<ArrowLeft className="h-4 w-4 ltr:rotate-180" /></Link>
        </ContentCard>

        <ContentCard className="lg:col-span-6" title={t("ورد القرآن", "Quran Reading")} icon={BookHeart} iconClassName="bg-positive text-positive-foreground" description={t("تقدم اليوم محفوظ وقابل للمتابعة", "Track today's reading progress")} action={<Link href="/religious#quran-progress" className="text-xs font-semibold text-primary">{formatPercent(wirdPercent)}</Link>}>
          <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-accent-foreground"><BookHeart className="h-5 w-5" /></span><div><p className="text-sm font-semibold">{religious.quran.reference}</p><p className="mt-1 text-xs text-muted-foreground">{t(`${formatNumber(religious.quran.completedMinutes)} من ${formatNumber(religious.quran.targetMinutes)} دقيقة`, `${formatNumber(religious.quran.completedMinutes)} of ${formatNumber(religious.quran.targetMinutes)} min`)}</p></div></div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${wirdPercent}%` }} /></div>
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground"><span>{formatPercent(wirdPercent)}{t(' مكتمل', ' complete')}</span><span>{t('المتبقي', 'Remaining')}: {formatNumber(Math.max(0, religious.quran.targetMinutes - religious.quran.completedMinutes))} {t('د', 'min')}</span></div>
          <Link href="/religious#quran-progress" className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-muted px-3 py-3 text-xs font-semibold">{t("متابعة الورد", "Continue reading")}<ArrowLeft className="h-4 w-4 ltr:rotate-180" /></Link>
        </ContentCard>

        <ContentCard className="lg:col-span-12" title={t("اقتراحات تناسب وضعك الآن", "Suggestions")} description={t("إشارات صغيرة قابلة للرفض، ولا تغيّر خطتك تلقائيًا", "Review or dismiss suggestions before changing your plan.")}>
          {suggestions.length > 0 ? <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-3">{suggestions.map((suggestion) => { const decision = suggestionDecisions[suggestion.id]; const editedTitle = suggestionEdits[suggestion.id] ?? suggestion.title; return <div key={suggestion.id} className="rounded-2xl border border-border/70 bg-muted/40 p-4"><div className="flex items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold">{editedTitle}</p><span className="rounded-full bg-card px-2 py-1 text-[10px] text-muted-foreground">{t('مصدر: ', 'Source: ')}{suggestion.source}</span></div><p className="mt-2 text-xs leading-6 text-muted-foreground">{suggestion.body}</p><p className="mt-2 border-s-2 border-primary/40 ps-2 text-[11px] leading-5 text-muted-foreground">{t('السبب: ', 'Reason: ')}{suggestion.reason}</p></div><Button type="button" variant="ghost" size="icon-sm" aria-label={t(`رفض الاقتراح: ${suggestion.title}`, `Dismiss suggestion: ${suggestion.title}`)} onClick={() => { setDismissedSuggestions((current) => [...current, suggestion.id]); setEditingSuggestion(null) }} className="rounded-full p-1.5 text-muted-foreground transition hover:bg-card hover:text-foreground"><X className="h-4 w-4" /></Button></div>{decision ? <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-positive/15 px-3 py-2 text-xs text-positive-foreground"><span>{decision === 'accepted' ? t("تم اعتماد الاقتراح", "Suggestion accepted") : t("تم حفظ التعديل", "Changes saved")}</span><Button type="button" variant="link" onClick={() => setSuggestionDecisions((current) => { const next = { ...current }; delete next[suggestion.id]; return next })} className="font-semibold underline underline-offset-2">{t("تراجع", "Undo")}</Button></div> : editingSuggestion === suggestion.id ? <div className="mt-4 space-y-2"><label htmlFor={`suggestion-edit-${suggestion.id}`} className="text-xs font-semibold">{t("عدّل صياغة الخطوة", "Edit the suggested step")}</label><Input id={`suggestion-edit-${suggestion.id}`} value={suggestionEdits[suggestion.id] ?? suggestion.title} onChange={(event) => setSuggestionEdits((current) => ({ ...current, [suggestion.id]: event.target.value }))} className="w-full rounded-2xl border border-border bg-card px-3 py-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring" /><div className="flex gap-2"><Button type="button" onClick={() => { setSuggestionDecisions((current) => ({ ...current, [suggestion.id]: 'edited' })); setEditingSuggestion(null) }} className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">{t("حفظ التعديل", "Save changes")}</Button><Button type="button" onClick={() => setEditingSuggestion(null)} className="rounded-full bg-card px-3 py-2 text-xs font-semibold">{t("إلغاء", "Cancel")}</Button></div></div> : <div className="mt-4 flex flex-wrap items-center gap-2"><Button type="button" onClick={() => { suggestion.onAccept?.(); setSuggestionDecisions((current) => ({ ...current, [suggestion.id]: 'accepted' })) }} className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">{suggestion.actionLabel ?? t("اعتماد", "Accept")}</Button><Button type="button" onClick={() => setEditingSuggestion(suggestion.id)} className="rounded-full bg-card px-3 py-2 text-xs font-semibold text-primary">{t("تعديل", "Edit")}</Button><Link href={suggestion.href} className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-2 text-xs font-semibold text-primary">{t("اتخاذ خطوة", "Take action")}<ArrowLeft className="h-3.5 w-3.5 ltr:rotate-180" /></Link></div>}</div> })}</div> : <div className="rounded-2xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">{t("لا توجد اقتراحات ملحّة الآن. استمر على إيقاعك الحالي.", "No suggestions right now.")}</div>}
        </ContentCard>
      </div>
    </main>
  )
}

type PersonalSuggestion = { id: string; title: string; body: string; href: string; reason: string; source: string; actionLabel?: string; onAccept?: () => void }

function PlanIcon({ kind }: { kind: PlanItem['kind'] }) {
  if (kind === 'prayer') return <span className="text-xs">ص</span>
  if (kind === 'habit') return <Repeat className="h-4 w-4" />
  if (kind === 'quran') return <BookHeart className="h-4 w-4" />
  if (kind === 'rest') return <Clock3 className="h-4 w-4" />
  return <CircleDot className="h-4 w-4" />
}
