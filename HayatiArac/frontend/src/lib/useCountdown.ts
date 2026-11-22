import { useEffect, useState } from 'react'

// seconds: restart() ile başlayan süre; initial: ilk render'daki süre (0 = hemen hazır).
export function useCountdown(seconds: number, initial = seconds) {
  const [remaining, setRemaining] = useState(initial)

  useEffect(() => {
    if (remaining <= 0) return
    const id = setTimeout(() => setRemaining((value) => value - 1), 1000)
    return () => clearTimeout(id)
  }, [remaining])

  return { remaining, restart: () => setRemaining(seconds) }
}
