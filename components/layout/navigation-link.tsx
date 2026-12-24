'use client'

import { useLanguage } from '@/components/language/language-provider'

import Link, { useLinkStatus } from 'next/link'
import type { ComponentProps } from 'react'

function NavigationProgress() {
  const { t } = useLanguage()
  const { pending } = useLinkStatus()
  if (!pending) return null
  return <span role="status" className="navigation-progress"><span className="sr-only">{t("جاري فتح الصفحة", "Opening page")}</span><span aria-hidden="true" /></span>
}

export function NavigationLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<NavigationProgress /></Link>
}
