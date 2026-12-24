'use client'

import { DirectionProvider } from '@base-ui/react/direction-provider'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import { languageStorageKey, type Language } from '@/lib/language'

type LanguageContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: (arabic: string, english: string) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function applyLanguage(language: Language) {
  document.documentElement.lang = language
  document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>('ar')

  useEffect(() => {
    const savedLanguage = document.documentElement.lang
    if (savedLanguage === 'en') updateLanguage(savedLanguage)
  }, [])

  function setLanguage(nextLanguage: Language) {
    updateLanguage(nextLanguage)
    applyLanguage(nextLanguage)
    try { localStorage.setItem(languageStorageKey, nextLanguage) } catch {}
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: (arabic, english) => language === 'en' ? english : arabic }}>
      <DirectionProvider direction={language === 'en' ? 'ltr' : 'rtl'}>
        {children}
      </DirectionProvider>
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within LanguageProvider')
  return context
}
