'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useState } from 'react'

export type AppMode = 'personal' | 'work'

const STORAGE_KEY = 'pmd-app-mode'

const personalPaths = ['/daily-plan', '/habits', '/goals', '/journal', '/religious', '/entertainment', '/review', '/onboarding']
const workPaths = ['/workspace', '/projects', '/money/billing']

function getRouteMode(pathname: string): AppMode | undefined {
  const isWithin = (path: string) => pathname === path || pathname.startsWith(`${path}/`)
  if (workPaths.some(isWithin)) return 'work'
  if (pathname === '/' || personalPaths.some(isWithin)) return 'personal'
}

const AppModeContext = createContext<AppMode | null>(null)

export function AppModeProvider({ children }: { children: React.ReactNode }) {
  const routeMode = getRouteMode(usePathname())
  const [savedMode, setSavedMode] = useState<AppMode>('personal')
  const mode = routeMode ?? savedMode

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored === 'personal' || stored === 'work') setSavedMode(stored)
    } catch {
      // Navigation also works when browser storage is unavailable.
    }
  }, [])

  useEffect(() => {
    if (!routeMode) return
    setSavedMode(routeMode)
    try {
      window.localStorage.setItem(STORAGE_KEY, routeMode)
    } catch {
      // Keep the current mode in memory.
    }
  }, [routeMode])

  return <AppModeContext.Provider value={mode}>{children}</AppModeContext.Provider>
}

export function useAppMode() {
  const context = useContext(AppModeContext)
  if (!context) throw new Error('useAppMode must be used within AppModeProvider')
  return context
}
