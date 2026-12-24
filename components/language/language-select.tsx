'use client'

import { useLanguage } from './language-provider'

export function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage()

  return (
    <label className="inline-flex min-h-10 items-center gap-2 text-sm font-medium">
      {t('اللغة', 'Language')}
      <select
        className="min-h-10 rounded-lg border border-border bg-background px-2 text-foreground"
        value={language}
        onChange={(event) => setLanguage(event.target.value === 'en' ? 'en' : 'ar')}
      >
        <option value="ar" lang="ar">العربية</option>
        <option value="en" lang="en">English</option>
      </select>
    </label>
  )
}
