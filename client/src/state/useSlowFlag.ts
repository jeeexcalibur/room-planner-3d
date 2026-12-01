import { useEffect, useState } from 'react'

const SLOW_AFTER_MS = 5000

/** True jika `active` sudah berlangsung lebih dari beberapa detik (tanda server sedang cold start). */
export function useSlowFlag(active: boolean) {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS)
    return () => {
      window.clearTimeout(timer)
      setSlow(false)
    }
  }, [active])

  return active && slow
}
