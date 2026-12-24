'use client'

import { Menu } from '@base-ui/react/menu'
import { Check, Languages } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from './language-provider'

export function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage()
  const label = t('تغيير اللغة', 'Change language')

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={label}
        title={label}
        render={<Button variant="ghost" className="size-11 rounded-xl" />}
      >
        <Languages aria-hidden="true" className="size-[18px]" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50">
          <Menu.Popup aria-label={label} className="min-w-36 rounded-xl border border-border bg-card p-1 text-card-foreground shadow-lg outline-none">
            <Menu.RadioGroup value={language} onValueChange={(value) => setLanguage(value === 'en' ? 'en' : 'ar')}>
              {(['ar', 'en'] as const).map((value) => (
                <Menu.RadioItem
                  key={value}
                  value={value}
                  className="flex min-h-10 cursor-default items-center justify-between gap-3 rounded-lg px-3 text-sm font-medium outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  <span lang={value}>{value === 'ar' ? 'العربية' : 'English'}</span>
                  <Menu.RadioItemIndicator>
                    <Check aria-hidden="true" className="size-4" />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
