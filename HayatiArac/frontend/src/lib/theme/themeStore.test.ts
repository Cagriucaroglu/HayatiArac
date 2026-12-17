import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { THEME_STORAGE_KEY, themeStore } from './themeStore'

type Listener = (event: MediaQueryListEvent) => void

function mockSystemTheme(initialDark: boolean) {
  let matches = initialDark
  const listeners = new Set<Listener>()
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      get matches() {
        return matches
      },
      addEventListener: (_: string, listener: Listener) => listeners.add(listener),
      removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
    })),
  )
  return {
    setDark(next: boolean) {
      matches = next
      listeners.forEach((listener) => listener({ matches: next } as MediaQueryListEvent))
    },
  }
}

describe('themeStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
    themeStore.reset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('kayıtlı tercih yoksa sistem temasına uyar', () => {
    mockSystemTheme(true)
    themeStore.init()
    expect(themeStore.getSnapshot()).toEqual({ preference: 'system', resolved: 'dark' })
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('seçilen tema saklanır ve html sınıfına uygulanır', () => {
    mockSystemTheme(false)
    themeStore.setPreference('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    themeStore.setPreference('light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('kayıtlı tercih sayfa açılışında geri gelir', () => {
    mockSystemTheme(false)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    themeStore.init()
    expect(themeStore.getSnapshot().preference).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('geçersiz kayıtlı değer yok sayılır', () => {
    mockSystemTheme(false)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'mavi')
    expect(themeStore.getSnapshot().preference).toBe('system')
  })

  it('sistem seçiliyken işletim sistemi teması değişince güncellenir', () => {
    const system = mockSystemTheme(false)
    const unsubscribe = themeStore.subscribe(() => {})
    themeStore.init()
    expect(themeStore.getSnapshot().resolved).toBe('light')

    system.setDark(true)
    expect(themeStore.getSnapshot().resolved).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    unsubscribe()
  })

  it('açık/koyu elle seçilmişse sistem değişikliği yok sayılır', () => {
    const system = mockSystemTheme(false)
    const unsubscribe = themeStore.subscribe(() => {})
    themeStore.setPreference('light')

    system.setDark(true)
    expect(themeStore.getSnapshot().resolved).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    unsubscribe()
  })
})
