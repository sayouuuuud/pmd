export type QuickAddKind = 'task' | 'note' | 'finance' | 'entertainment'

export type ParsedQuickAdd = {
  kind: QuickAddKind
  title: string
  body?: string
  dueDay?: 'today' | 'tomorrow'
  dueTime?: string
  amount?: number
  financeKind?: 'expense' | 'income'
  category?: string
  recurrence?: 'none' | 'monthly' | 'weekly'
  entertainmentType?: 'movie' | 'series'
  genre?: string
}

const arabicDigits = '٠١٢٣٤٥٦٧٨٩'
const persianDigits = '۰۱۲۳۴۵۶۷۸۹'

function normalizeDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, (digit) => {
    const arabicIndex = arabicDigits.indexOf(digit)
    if (arabicIndex >= 0) return String(arabicIndex)
    return String(persianDigits.indexOf(digit))
  })
}

function clean(value: string) {
  return value.replace(/،|(?<![0-9٠-٩۰-۹]),|,(?![0-9٠-٩۰-۹])/gu, ' ').replace(/\s+/g, ' ').replace(/^[\s:：-]+|[\s:：-]+$/g, '').trim()
}

function extractTaskSchedule(value: string) {
  const tomorrow = /(?:^|\s)(?:بكرة|بكره|غدا|غدًا|غداً)(?=$|\s)/u
  const today = /(?:^|\s)(?:النهارده|النهاردة|اليوم)(?=$|\s)/u
  const dueDay = tomorrow.test(value) ? 'tomorrow' as const : today.test(value) ? 'today' as const : undefined
  const timeMatch = normalizeDigits(value).match(/(?:الساعة|ساعه)\s*(\d{1,2})(?:\s*[:٫.]\s*(\d{1,2}))?(?:\s*(صباحًا|صباحا|الصبح|ص|مساءً|مساء|المساء|بالليل|م))?(?=$|\s)/u)
  let dueTime: string | undefined
  let title = value
  if (timeMatch?.index !== undefined) {
    const hour = Number(timeMatch[1])
    const minute = timeMatch[2] ?? '00'
    const meridiem = timeMatch[3]
    const isEvening = meridiem && /^(?:م|بالليل)/u.test(meridiem)
    const hour24 = meridiem ? (hour >= 1 && hour <= 12 ? (hour % 12) + (isEvening ? 12 : 0) : 24) : hour
    dueTime = `${String(hour24).padStart(2, '0')}:${minute.padStart(2, '0')}`
    title = `${value.slice(0, timeMatch.index)} ${value.slice(timeMatch.index + timeMatch[0].length)}`
  }
  return { dueDay, dueTime, withoutDue: clean(title.replace(tomorrow, ' ').replace(today, ' ')) }
}

function categoryFor(title: string) {
  const value = title.toLowerCase()
  if (/مواصل|تاكسي|بنزين|مترو|أوبر|اوبر/u.test(value)) return 'تنقل'
  if (/أكل|اكل|مطعم|غدا|غداء|عشا|عشاء|قهوة|كافيه|كافى/u.test(value)) return 'أكل وشرب'
  if (/بيت|منزل|مشتريات|سوبر|بقالة/u.test(value)) return 'بيت'
  if (/شغل|عمل|اشتراك|أداة|اداة/u.test(value)) return 'شغل'
  return 'عام'
}

function parseAmount(value: string) {
  const normalized = normalizeDigits(value)
  const match = normalized.match(/(?:^|\s)(\d+(?:[.,]\d{1,2})?)(?=\s|$)/u)
  if (!match) return null
  const amount = Number(match[1].replace(',', '.'))
  const sourceIndex = match.index ?? 0
  const sourceEnd = sourceIndex + match[0].length
  const originalSource = value.slice(sourceIndex, sourceEnd)
  return Number.isFinite(amount) && amount > 0 ? { amount, source: originalSource } : null
}

export function parseQuickAdd(kind: QuickAddKind, input: string): ParsedQuickAdd | null {
  const text = clean(input)
  if (!text) return null

  if (kind === 'note') {
    const [firstLine, ...rest] = input.trim().split(/\n/)
    const title = clean(firstLine)
    return title ? { kind, title, body: rest.join('\n').trim() || title } : null
  }

  if (kind === 'finance') {
    const amountData = parseAmount(text)
    if (!amountData) return null
    const financeKind = /(?:دخل|راتب|قبض|استلمت)/u.test(text) ? 'income' : 'expense'
    const recurrence = /(?:كل\s*شهر|شهري|شهريًا|شهريا)/u.test(text) ? 'monthly' : /(?:كل\s*أسبوع|أسبوعي|أسبوعيًا|اسبوعي|اسبوعيًا)/u.test(text) ? 'weekly' : 'none'
    const title = clean(text
      .replace(/(?:سجل|ضيف|أضف|اضف|مصروف|دخل|راتب|قبض|استلمت)/gu, '')
      .replace(/(?:كل\s*شهر|شهري|شهريًا|شهريا|كل\s*أسبوع|أسبوعي|أسبوعيًا|اسبوعي|اسبوعيًا)/gu, '')
      .replace(amountData.source, '')) || (financeKind === 'income' ? 'دخل' : 'مصروف')
    return { kind, title, amount: amountData.amount, financeKind, category: categoryFor(title), recurrence }
  }

  if (kind === 'entertainment') {
    const entertainmentType = /مسلسل|سلسلة|series/u.test(text) ? 'series' : 'movie'
    const title = clean(text.replace(/(?:فيلم|مسلسل|سلسلة|movie|series)/giu, ''))
    return title ? { kind, title, entertainmentType, genre: 'عام' } : null
  }

  const { dueDay, dueTime, withoutDue } = extractTaskSchedule(text)
  const title = clean(withoutDue.replace(/^(?:(?:ضيف|أضف|اضف|مهمة|اعمل|اعملّي)\s*)+/u, ''))
  return title ? { kind, title, dueDay, dueTime } : null
}
