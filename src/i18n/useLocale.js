import { computed, ref } from 'vue'
import { defaultLocale, messages, supportedLocales } from './messages.js'

const STORAGE_KEY = 'stille-post-locale'

function readStoredLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && supportedLocales.includes(stored)) return stored
  } catch {
    // ignore storage errors
  }
  return defaultLocale
}

const locale = ref(readStoredLocale())

function applyDocumentLang(code) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = code
  }
}

applyDocumentLang(locale.value)

/** Shared locale state for the whole app. */
export function useLocale() {
  const t = computed(() => {
    const table = messages[locale.value] || messages[defaultLocale]
    return (key, vars = {}) => {
      let text = table[key] ?? messages[defaultLocale][key] ?? key
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value))
      }
      return text
    }
  })

  function setLocale(code) {
    if (!supportedLocales.includes(code)) return
    locale.value = code
    applyDocumentLang(code)
    try {
      localStorage.setItem(STORAGE_KEY, code)
    } catch {
      // ignore storage errors
    }
  }

  return {
    locale,
    supportedLocales,
    t,
    setLocale,
  }
}
