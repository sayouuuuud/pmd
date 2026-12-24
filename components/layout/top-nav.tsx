'use client'

import { LanguageSelect } from '@/components/language/language-select'
import { useLanguage } from '@/components/language/language-provider'

import { NavigationLink as Link } from './navigation-link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  Activity, Archive, Bell, BookHeart, BriefcaseBusiness, CalendarCheck2, CalendarDays,
  Clapperboard, FolderKanban, LayoutGrid, Library, ListChecks, Menu, Moon, PanelsTopLeft,
  Download, RefreshCw, Plus, Repeat, Search, Settings, StickyNote, Sun, Target, Wallet, type LucideIcon,
} from 'lucide-react'
import { useAppMode } from '@/components/layout/app-mode-provider'
import { QuickAddDialog } from '@/components/layout/quick-add-dialog'
import { GlobalSearchDialog } from '@/components/search/global-search-dialog'
import { SyncStatus } from '@/components/layout/sync-status'
import { usePwa } from '@/components/pwa/pwa-register'
import { useTheme } from '@/components/theme/theme-provider'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { authClient } from '@/lib/auth-client'
import { useCommandCenter } from '@/lib/command-center-store'
import { cn } from '@/lib/utils'

type NavItem = { href: string; label: string; english: string; icon: LucideIcon }

const personalNavItems: NavItem[] = [
  { href: '/', label: 'يومي', english: 'My Day', icon: LayoutGrid },
  { href: '/daily-plan', label: 'خطة اليوم', english: 'Daily Plan', icon: CalendarCheck2 },
  { href: '/habits', label: 'العادات', english: 'Habits', icon: Repeat },
  { href: '/goals', label: 'الأهداف', english: 'Goals', icon: Target },
  { href: '/review', label: 'مراجعة الأسبوع', english: 'Weekly Review', icon: CalendarCheck2 },
  { href: '/journal', label: 'اليوميات', english: 'Journal', icon: BookHeart },
  { href: '/religious', label: 'الديني', english: 'Faith', icon: Moon },
  { href: '/entertainment', label: 'الترفيه', english: 'Entertainment', icon: Clapperboard },
]

const workNavItems: NavItem[] = [
  { href: '/workspace/dashboard', label: 'لوحة الشغل', english: 'Work Dashboard', icon: LayoutGrid },
  { href: '/projects', label: 'المشاريع', english: 'Projects', icon: FolderKanban },
  { href: '/workspace', label: 'العملاء والفريق', english: 'Clients and Team', icon: BriefcaseBusiness },
  { href: '/money#billing-heading', label: 'الفواتير', english: 'Invoices', icon: Wallet },
]

const sharedNavItems: NavItem[] = [
  { href: '/tasks', label: 'المهام', english: 'Tasks', icon: ListChecks },
  { href: '/calendar', label: 'التقويم', english: 'Calendar', icon: CalendarDays },
  { href: '/notes', label: 'الملاحظات', english: 'Notes', icon: StickyNote },
  { href: '/board', label: 'اللوحة', english: 'Board', icon: PanelsTopLeft },
  { href: '/reminders', label: 'التذكيرات', english: 'Reminders', icon: Bell },
  { href: '/library', label: 'المكتبة', english: 'Library', icon: Library },
]

const utilityNavItems: NavItem[] = [
  { href: '/money', label: 'الفلوس', english: 'Finances', icon: Wallet },
  { href: '/activity', label: 'النشاط', english: 'Activity', icon: Activity },
  { href: '/archive', label: 'الأرشيف', english: 'Archive', icon: Archive },
  { href: '/account', label: 'حسابي', english: 'Account', icon: Settings },
]

const navGroups = [
  { title: 'شخصي', english: 'Personal', items: personalNavItems },
  { title: 'شغل', english: 'Work', items: workNavItems },
  { title: 'في المساحتين', english: 'Shared', items: sharedNavItems },
  { title: 'الحساب والأدوات', english: 'Account and Tools', items: utilityNavItems },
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
  const { t } = useLanguage()
  const pathname = usePathname()
  const router = useRouter()
  const { reminders } = useCommandCenter()
  const { data: session } = authClient.useSession()
  const { theme, toggleTheme } = useTheme()
  const pwa = usePwa()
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
      <a href="#main-content" className="sr-only z-50 rounded-full bg-foreground px-4 py-2 text-sm text-card focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
        {t("الانتقال إلى المحتوى الرئيسي", "Skip to main content")}
      </a>
      <header className="space-y-2 rounded-2xl border border-border bg-card p-2 sm:p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link href={mode === 'work' ? workHome.href : home.href} className="hidden text-sm font-bold sm:block">{t("مساحتي", "My Workspace")}</Link>
            <div role="group" aria-label={t("اختيار مساحة الاستخدام", "Choose workspace")} className="flex rounded-xl bg-muted p-0.5">
              {(['personal', 'work'] as const).map((item) => (
                <Link key={item} href={item === 'personal' ? home.href : workHome.href} aria-current={mode === item ? 'true' : undefined}
                  className={cn('inline-flex h-10 items-center rounded-[0.65rem] px-2 text-xs font-semibold sm:px-4', mode === item ? 'bg-accent font-bold text-accent-foreground ring-1 ring-primary/30' : 'text-muted-foreground hover:text-foreground')}>
                  {item === 'personal' ? t("شخصي", "Personal") : t("شغل", "Work")}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button type="button" ref={quickAddTrigger} aria-haspopup="dialog" aria-expanded={dialog === 'add'} aria-label={t("إضافة سريعة", "Quick add")}
              onClick={() => { setNotice(''); setDialog('add') }} className="h-11 gap-1 rounded-xl px-2 text-xs sm:gap-1.5 sm:px-4 sm:text-sm">
              <Plus aria-hidden="true" /><span className="sm:hidden">{t("إضافة", "Add")}</span>
              <span className="hidden sm:inline">{t("إضافة سريعة", "Quick add")}</span>
            </Button>
            <Button type="button" variant="ghost" ref={searchTrigger} aria-haspopup="dialog" aria-expanded={dialog === 'search'}
              aria-label={t("البحث الشامل", "Global search")} onClick={() => setDialog('search')} className="size-11 rounded-xl">
              <Search aria-hidden="true" />
            </Button>
            <Button type="button" variant="ghost" ref={menuTrigger} aria-haspopup="dialog" aria-expanded={dialog === 'menu'}
              aria-label={t("كل الأقسام", "All sections")} onClick={() => setDialog('menu')} className="relative size-11 rounded-xl sm:w-auto sm:px-3">
              <Menu aria-hidden="true" /><span className="hidden sm:inline">{t("كل الأقسام", "All sections")}</span>
              {reminderCount > 0 && <span className="absolute end-1.5 top-1.5 size-2 rounded-full bg-primary" aria-hidden="true" />}
            </Button>
          </div>
        </div>
        <nav aria-label={t("التنقل الرئيسي", "Main navigation")} className="grid grid-cols-4 gap-0.5 border-t border-border pt-2 sm:flex sm:flex-wrap sm:gap-1">
          {[...primaryNavItems[mode], mode === 'personal' ? habits : calendar, notes].map(({ href, label, english, icon: Icon }, index) => (
            <Link key={href} href={href} aria-current={href === activeHref ? 'page' : undefined}
              className={cn('min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-center text-[11px] font-semibold leading-tight sm:flex-row sm:gap-2 sm:px-4 sm:text-sm',
                index >= 4 ? 'hidden sm:flex' : 'flex', href === activeHref ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
              <Icon className="size-4 shrink-0" aria-hidden="true" />{t(label, english)}
            </Link>
          ))}
        </nav>
      </header>
      <p role="status" className={notice ? 'fixed bottom-4 start-4 z-40 max-w-[calc(100%-2rem)] rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium shadow-lg' : 'sr-only'}>{notice}</p>

      {dialog === 'search' && <GlobalSearchDialog open onClose={closeDialog} triggerRef={searchTrigger} />}
      {dialog === 'add' && <QuickAddDialog mode={mode} pathname={pathname} triggerRef={quickAddTrigger} onClose={closeDialog} onSaved={setNotice} />}
      <Dialog open={dialog === 'menu'} onOpenChange={(open) => { if (!open) closeDialog() }} title={t("كل الأقسام", "All sections")} triggerRef={menuTrigger} className="max-w-2xl">
        <nav aria-label={t("كل روابط المساحة", "All workspace links")} className="grid gap-5 sm:grid-cols-2">
          {navGroups.map(({ title, english, items }) => (
            <section key={title}>
              <h3 className="mb-1 text-sm font-bold">{t(title, english)}</h3>
              <ul className="space-y-0.5">
                {items.map(({ href, label, english, icon: Icon }) => (
                  <li key={href}>
                    <Link href={href} onClick={closeDialog} aria-current={href === activeHref ? 'page' : undefined}
                      className={cn('flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm', href === activeHref ? 'bg-accent font-semibold text-accent-foreground' : 'hover:bg-muted')}>
                      <Icon className="size-4 shrink-0" aria-hidden="true" />{t(label, english)}
                      {href === '/reminders' && reminderCount > 0 && <span className="ms-auto rounded-lg bg-muted px-2 text-xs">{reminderCount}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSelect />
            <SyncStatus hasSession={Boolean(session?.user)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {pwa.notice && <p role="status" className="basis-full text-xs text-muted-foreground">{pwa.notice}</p>}
            {pwa.canInstall && <Button type="button" variant="outline" onClick={() => void pwa.install()}><Download aria-hidden="true" />{t("تثبيت مساحتي", "Install My Workspace")}</Button>}
            {pwa.updateReady && <Button type="button" variant="outline" onClick={pwa.applyUpdate}><RefreshCw aria-hidden="true" />{t("تحديث التطبيق", "Update app")}</Button>}
            <Button type="button" variant="outline" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              {theme === 'dark' ? t("الوضع الفاتح", "Light mode") : t("الوضع الداكن", "Dark mode")}
            </Button>
            {session && <Button type="button" variant="ghost" onClick={() => void authClient.signOut({ fetchOptions: { onSuccess: () => { closeDialog(); router.push('/login') } } })}>{t("تسجيل الخروج", "Sign out")}</Button>}
          </div>
        </div>
      </Dialog>
    </>
  )
}
