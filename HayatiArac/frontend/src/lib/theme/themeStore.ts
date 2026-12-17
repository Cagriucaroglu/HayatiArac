// Tema tercihi. Kullanıcının seçimi localStorage'da tutulur (hassas veri değildir).
// 'system' seçiliyken işletim sisteminin açık/koyu ayarı izlenir ve anında uygulanır.
// İlk boyamadan önceki uygulama public/theme-init.js içindedir; iki dosyadaki
// THEME_STORAGE_KEY ve sınıf adı aynı kalmalıdır.

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export type ThemeState = {
  preference: ThemePreference
  resolved: ResolvedTheme
}

export const THEME_STORAGE_KEY = 'hayatiarac-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

function readStoredPreference(): ThemePreference {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY)
    return isThemePreference(value) ? value : 'system'
  } catch {
    // Gizli sekme veya kapalı depolama: varsayılan olarak sisteme uyulur.
    return 'system'
  }
}

function systemPrefersDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches
}

function resolve(preference: ThemePreference): ResolvedTheme {
  if (preference === 'system') return systemPrefersDark() ? 'dark' : 'light'
  return preference
}

function applyToDocument(resolved: ResolvedTheme) {
  const root = document.documentElement
  root.classList.toggle('dark', resolved === 'dark')
  root.style.colorScheme = resolved
}

let state: ThemeState | null = null
const listeners = new Set<() => void>()
let mediaQuery: MediaQueryList | null = null

function getState(): ThemeState {
  if (state === null) {
    const preference = readStoredPreference()
    state = { preference, resolved: resolve(preference) }
  }
  return state
}

function setState(next: ThemeState) {
  state = next
  applyToDocument(next.resolved)
  listeners.forEach((listener) => listener())
}

function handleSystemChange() {
  const current = getState()
  if (current.preference !== 'system') return
  const resolved = resolve('system')
  if (resolved !== current.resolved) setState({ preference: 'system', resolved })
}

export const themeStore = {
  getSnapshot: (): ThemeState => getState(),

  subscribe(listener: () => void) {
    listeners.add(listener)
    if (listeners.size === 1 && typeof window.matchMedia === 'function') {
      mediaQuery = window.matchMedia(DARK_QUERY)
      mediaQuery.addEventListener('change', handleSystemChange)
    }
    return () => {
      listeners.delete(listener)
      if (listeners.size === 0 && mediaQuery) {
        mediaQuery.removeEventListener('change', handleSystemChange)
        mediaQuery = null
      }
    }
  },

  setPreference(preference: ThemePreference) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference)
    } catch {
      // Depolama yazılamasa da seçim bu oturum boyunca geçerli kalır.
    }
    setState({ preference, resolved: resolve(preference) })
  },

  /** Sayfa açılışında DOM'u kayıtlı tercihle eşitler (theme-init.js çalışmamışsa da doğru tema gelir). */
  init() {
    applyToDocument(getState().resolved)
  },

  /** Yalnızca testler için: modül durumunu sıfırlar. */
  reset() {
    state = null
  },
}
