'use client'

import Link, { useLinkStatus } from 'next/link'
import type { ComponentProps } from 'react'

function NavigationProgress() {
  const { pending } = useLinkStatus()
  if (!pending) return null
  return <span role="status" className="navigation-progress"><span className="sr-only">جاري فتح الصفحة</span><span aria-hidden="true" /></span>
}

export function NavigationLink({ children, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<NavigationProgress /></Link>
}
