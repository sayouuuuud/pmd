import type { LucideIcon } from 'lucide-react'
import { LocalizedText } from '@/components/language/localized-text'
import { TopNav } from '@/components/layout/top-nav'

export function PageShell({
  title,
  description,
  englishTitle = title,
  englishDescription = description,
  icon: Icon,
  children,
}: {
  title: string
  description: string
  englishTitle?: string
  englishDescription?: string
  icon: LucideIcon
  children?: React.ReactNode
}) {
  return (
    <main aria-labelledby="page-title" className="mx-auto max-w-7xl p-3 sm:p-4 md:p-6 2xl:max-w-[88rem]">
      <TopNav />

      <div id="main-content" tabIndex={-1} className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="page-title" className="text-2xl font-bold tracking-tight text-balance sm:text-3xl"><LocalizedText arabic={title} english={englishTitle} /></h1>
          <p className="mt-1.5 text-sm text-muted-foreground"><LocalizedText arabic={description} english={englishDescription} /></p>
        </div>
      </div>

      <div className="mt-4">
        {children ?? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl bg-card px-6 py-24 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent">
              <Icon className="h-6 w-6 text-accent-foreground" />
            </div>
            <p className="text-base font-medium">هذا القسم جاي في المرحلة الجاية</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              هنبني الواجهة الخاصة بالقسم ده بالتفصيل حسب خطة التنفيذ، وهيبقى بنفس نظام التصميم المستخدم في باقي اللوحة.
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
