import { Monitor, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { themeStore, type ThemePreference } from '@/lib/theme/themeStore'
import { useTheme } from '@/lib/theme/useTheme'

// Düğme her basışta sıradaki tercihe geçer: Açık → Koyu → Sistem → Açık.
const NEXT: Record<ThemePreference, ThemePreference> = {
  light: 'dark',
  dark: 'system',
  system: 'light',
}

const LABEL: Record<ThemePreference, string> = {
  light: 'Açık tema',
  dark: 'Koyu tema',
  system: 'Sistem teması',
}

const ICON = { light: Sun, dark: Moon, system: Monitor } as const

export function ThemeToggle() {
  const { preference } = useTheme()
  const Icon = ICON[preference]
  const next = NEXT[preference]
  const label = `${LABEL[preference]} (değiştir: ${LABEL[next].toLowerCase()})`

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => themeStore.setPreference(next)}
    >
      <Icon aria-hidden="true" />
    </Button>
  )
}
