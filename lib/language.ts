export type Language = 'ar' | 'en'

export const languageStorageKey = 'personal-command-center-language'

export const languageBootstrapScript = `
  try {
    if (localStorage.getItem('${languageStorageKey}') === 'en') {
      document.documentElement.lang = 'en'
      document.documentElement.dir = 'ltr'
    }
  } catch {}
`
