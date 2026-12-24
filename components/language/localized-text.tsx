'use client'

import { useLanguage } from './language-provider'

export function LocalizedText({ arabic, english }: { arabic: string; english: string }) {
  return useLanguage().t(arabic, english)
}
