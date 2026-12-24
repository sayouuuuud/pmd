import type { Language } from './language'

const englishNumbers = new Intl.NumberFormat('en-GB')
const numbers = new Intl.NumberFormat('ar-EG-u-nu-arab')
const percentages = new Intl.NumberFormat('ar-EG-u-nu-arab', { style: 'percent', maximumFractionDigits: 0 })

export function formatNumber(value: number, language: Language = 'ar') {
  return (language === 'en' ? englishNumbers : numbers).format(value)
}

export function formatPercent(value: number) {
  return percentages.format(value / 100)
}

export function formatClock(value: string) {
  return value.replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)])
}
