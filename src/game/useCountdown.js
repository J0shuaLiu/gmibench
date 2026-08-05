import { useEffect, useRef, useState } from 'react'

/**
 * rAF-driven countdown. Restarts whenever `runKey` changes.
 * `readFrac()` gives the exact fraction remaining at the moment of a keypress,
 * which is what the speed bonus is scored on — don't use the rendered value,
 * it's up to a frame stale.
 */
export function useCountdown(durationMs, { runKey = 0, active = true, onExpire } = {}) {
  const [frac, setFrac] = useState(1)
  const startRef = useRef(0)
  const expiredRef = useRef(false)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  useEffect(() => {
    if (!active) return
    startRef.current = performance.now()
    expiredRef.current = false
    setFrac(1)

    let raf = 0
    const tick = () => {
      const elapsed = performance.now() - startRef.current
      const f = Math.max(0, 1 - elapsed / durationMs)
      setFrac(f)
      if (f <= 0) {
        if (!expiredRef.current) {
          expiredRef.current = true
          onExpireRef.current?.()
        }
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [durationMs, runKey, active])

  const readFrac = () => {
    if (!active) return 0
    return Math.max(0, 1 - (performance.now() - startRef.current) / durationMs)
  }

  return { frac, secondsLeft: Math.max(0, frac * durationMs) / 1000, readFrac }
}
