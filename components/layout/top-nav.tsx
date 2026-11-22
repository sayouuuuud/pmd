'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  Activity, Archive, Bell, BookHeart, BriefcaseBusiness, CalendarCheck2, CalendarDays,
  Clapperboard, FolderKanban, LayoutGrid, Library, ListChecks, Menu, Moon, PanelsTopLeft,
  Plus, Repeat, Search, Settings, StickyNote, Sun, Target, Wallet, type LucideIcon,
} from 'lucide-react'
import { useAppMode } from '@/components/layout/app-mode-provider'
import { QuickAddDialog } from '@/components/layout/quick-add-dialog'
import { GlobalSearchDialog } from '@/components/search/global-search-dialog'
import { SyncStatus } from '@/components/layout/sync-status'
import { useTheme } from '@/components/theme/theme-provider'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { authClient } from '@/lib/auth-client'
import { useCommandCenter } from '@/lib/command-center-store'
import { cn } from '@/lib/utils'

type NavItem = { href: string; label: string; icon: LucideIcon }

const personalNavItems: NavItem[] = [
  { href: '/', label: 'يومي', icon: LayoutGrid },
  { href: '/daily-plan', label: 'خطة اليوم', icon: CalendarCheck2 },
  { href: '/habits', label: 'العادات', icon: Repeat },
  { href: '/goals', label: 'الأهداف', icon: Target },
  { href: '/review', label: 'مراجعة الأسبوع', icon: CalendarCheck2 },
  { href: '/journal', label: 'اليوميات', icon: BookHeart },
  { href: '/religious', label: 'الديني', icon: Moon },
  { href: '/entertainment', label: 'الترفيه', icon: Clapperboard },
]

const workNavItems: NavItem[] = [
  { href: '/workspace/dashboard', label: 'لوحة الشغل', icon: LayoutGrid },
  { href: '/projects', label: 'المشاريع', icon: FolderKanban },
  { href: '/workspace', label: 'العملاء والفريق', icon: BriefcaseBusiness },
  { href: '/money#billing-heading', label: 'الفواتير', icon: Wallet },
]

const sharedNavItems: NavItem[] = [
  { href: '/tasks', label: 'المهام', icon: ListChecks },
  { href: '/calendar', label: 'التقويم', icon: CalendarDays },
  { href: '/notes', label: 'الملاحظات', icon: StickyNote },
  { href: '/board', label: 'اللوحة', icon: PanelsTopLeft },
  { href: '/reminders', label: 'التذكيرات', icon: Bell },
  { href: '/library', label: 'المكتبة', icon: Library },
]

const utilityNavItems: NavItem[] = [
  { href: '/money', label: 'الفلوس', icon: Wallet },
  { href: '/activity', label: 'النشاط', icon: Activity },
  { href: '/archive', label: 'الأرشيف', icon: Archive },
  { href: '/account', label: 'حسابي', icon: Settings },
]

const navGroups = [
  { title: 'شخصي', items: personalNavItems },
  { title: 'شغل', items: workNavItems },
  { title: 'في المساحتين', items: sharedNavItems },
  { title: 'الحساب والأدوات', items: utilityNavItems },
]

const [home, dailyPlan, habits] = personalNavItems
const [workHome, projects, clients] = workNavItems
const [tasks, calendar, notes] = sharedNavItems
const primaryNavItems = {
  personal: [home, tasks, dailyPlan, calendar],
  work: [workHome, tasks, projects, clients],
}

function currentNavHref(pathname: string) {
  return navGroups.flatMap(({ items }) => items)
    .filter(({ href }) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)))
    .reduce((best, { href }) => href.length > best.length ? href : best, '')
}

export function TopNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { reminders } = useCommandCenter()
  const { data: session } = authClient.useSession()
  const { theme, toggleTheme } = useTheme()
  const mode = useAppMode()
  const [dialog, setDialog] = useState<'add' | 'search' | 'menu' | null>(null)
  const [notice, setNotice] = useState('')
  const quickAddTrigger = useRef<HTMLButtonElement>(null)
  const searchTrigger = useRef<HTMLButtonElement>(null)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const activeHref = currentNavHref(pathname)
  const reminderCount = reminders.filter((item) => item.status === 'pending').length

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 4500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  function closeDialog() {
    setDialog(null)
  }

  return (
    <>
      <a href="#main-content" className="sr-only z-50 rounded-md bg-foreground px-4 py-2 text-sm text-card focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
        الانتقال إلى المحتوى الرئيسي
      </a>
      <header className="workspace-topbar space-y-2 border border-border bg-card p-2 sm:p-3 lg:space-y-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link href={mode === 'work' ? workHome.href : home.href} className="hidden items-center gap-2 text-sm font-bold sm:flex"><span className="grid size-7 place-items-center rounded-md bg-primary text-xs tracking-wide text-primary-foreground" aria-hidden="true">P</span>مساحتي</Link>
            <div role="group" aria-label="اختيار مساحة الاستخدام" className="flex rounded-md bg-muted p-0.5">
              {(['personal', 'work'] as const).map((item) => (
                <Link key={item} href={item === 'personal' ? home.href : workHome.href} aria-current={mode === item ? 'true' : undefined}
                  className={cn('inline-flex h-10 items-center rounded-md px-2 text-xs font-semibold sm:px-4', mode === item ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
                  {item === 'personal' ? 'شخصي' : 'شغل'}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button type="button" ref={quickAddTrigger} aria-haspopup="dialog" aria-expanded={dialog === 'add'} aria-label="إضافة سريعة"
              onClick={() => { setNotice(''); setDialog('add') }} className="h-11 gap-1 rounded-md px-2 text-xs sm:gap-1.5 sm:px-4 sm:text-sm">
              <Plus aria-hidden="true" /><span>إضافة<span className="hidden sm:inline"> سريعة</span></span>
            </Button>
            <Button type="button" variant="ghost" ref={searchTrigger} aria-haspopup="dialog" aria-expanded={dialog === 'search'}
              aria-label="البحث الشامل" onClick={() => setDialog('search')} className="size-11 rounded-md">
              <Search aria-hidden="true" />
            </Button>
            <Button type="button" variant="ghost" ref={menuTrigger} aria-haspopup="dialog" aria-expanded={dialog === 'menu'}
              aria-label="كل الأقسام" onClick={() => setDialog('menu')} className="relative size-11 rounded-md sm:w-auto sm:px-3">
              <Menu aria-hidden="true" /><span className="hidden sm:inline">كل الأقسام</span>
              {reminderCount > 0 && <span className="absolute end-1.5 top-1.5 size-2 rounded-md bg-primary" aria-hidden="true" />}
            </Button>
          </div>
        </div>
        <nav aria-label="التنقل الرئيسي" className="grid grid-cols-4 gap-0.5 border-t border-border pt-2 sm:flex sm:flex-wrap sm:gap-1 lg:hidden">
          {[...primaryNavItems[mode], mode === 'personal' ? habits : calendar, notes].map(({ href, label, icon: Icon }, index) => (
            <Link key={href} href={href} aria-current={href === activeHref ? 'page' : undefined}
              className={cn('min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-md px-0.5 text-center text-[11px] font-semibold leading-tight sm:flex-row sm:gap-2 sm:px-4 sm:text-sm',
                index >= 4 ? 'hidden sm:flex' : 'flex', href === activeHref ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
              <Icon className="size-4 shrink-0" aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
      </header>
      <aside className="workspace-sidebar" aria-label="القائمة الجانبية">
        <div className="flex min-h-16 items-center gap-3 border-b border-border px-4">
          <span className="grid size-8 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground" aria-hidden="true">P</span>
          <div><p className="text-sm font-bold">مساحتي</p><p className="mt-0.5 text-xs text-muted-foreground">{mode === 'work' ? 'مساحة الشغل' : 'المساحة الشخصية'}</p></div>
        </div>
        <nav aria-label="التنقل الجانبي" className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {[
            { title: mode === 'work' ? 'الشغل' : 'يومي', items: mode === 'work' ? workNavItems : personalNavItems },
            { title: 'تنظيم ومتابعة', items: sharedNavItems },
            { title: 'الأدوات', items: utilityNavItems },
          ].map(({ title, items }) => <section key={title}>
            <h2 className="mb-1 px-2 text-[11px] font-semibold text-muted-foreground">{title}</h2>
            <ul className="space-y-0.5">{items.map(({ href, label, icon: Icon }) => <li key={href}>
              <Link href={href} aria-current={href === activeHref ? 'page' : undefined}
                className={cn('flex min-h-9 items-center gap-2.5 rounded-md px-2 text-[13px]', href === activeHref ? 'bg-accent font-semibold text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                <Icon className="size-4 shrink-0" aria-hidden="true" />{label}
              </Link>
            </li>)}</ul>
          </section>)}
        </nav>
        <div className="border-t border-border p-3">
          <Button type="button" variant="ghost" className="w-full justify-start gap-2 text-xs" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          </Button>
        </div>
      </aside>
      <p role="status" className={notice ? 'fixed bottom-4 start-4 z-40 max-w-[calc(100%-2rem)] rounded-md border border-border bg-card px-4 py-3 text-sm font-medium shadow-lg' : 'sr-only'}>{notice}</p>

      {dialog === 'search' && <GlobalSearchDialog open onClose={closeDialog} triggerRef={searchTrigger} />}
      {dialog === 'add' && <QuickAddDialog mode={mode} pathname={pathname} triggerRef={quickAddTrigger} onClose={closeDialog} onSaved={setNotice} />}
      <Dialog open={dialog === 'menu'} onOpenChange={(open) => { if (!open) closeDialog() }} title="كل الأقسام" triggerRef={menuTrigger} className="max-w-2xl">
        <nav aria-label="كل روابط المساحة" className="grid gap-5 sm:grid-cols-2">
          {navGroups.map(({ title, items }) => (
            <section key={title}>
              <h3 className="mb-1 text-sm font-bold">{title}</h3>
              <ul className="space-y-0.5">
                {items.map(({ href, label, icon: Icon }) => (
                  <li key={href}>
                    <Link href={href} onClick={closeDialog} aria-current={href === activeHref ? 'page' : undefined}
                      className={cn('flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm', href === activeHref ? 'bg-accent font-semibold text-accent-foreground' : 'hover:bg-muted')}>
                      <Icon className="size-4 shrink-0" aria-hidden="true" />{label}
                      {href === '/reminders' && reminderCount > 0 && <span className="ms-auto rounded-lg bg-muted px-2 text-xs">{reminderCount}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <SyncStatus hasSession={Boolean(session?.user)} />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              {theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            </Button>
            {session && <Button type="button" variant="ghost" onClick={() => void authClient.signOut({ fetchOptions: { onSuccess: () => { closeDialog(); router.push('/login') } } })}>تسجيل الخروج</Button>}
          </div>
        </div>
      </Dialog>
    </>
  )
}
