import { useCallback, useEffect, useState } from 'react'
import { fetchSharedDesign } from '../api/endpoints'
import type { ErrorView } from '../api/errorMessages'
import { describeError } from '../api/errorMessages'
import { ApiError } from '../api/http'
import type { SharedDesign } from '../types/account'

export type SharedDesignState =
  | { kind: 'loading' }
  | { kind: 'ready'; design: SharedDesign }
  | { kind: 'not-found' }
  | { kind: 'error'; error: ErrorView }

/** Memuat desain publik tanpa sesi. Tidak menyentuh localStorage, token, maupun autosave. */
export function useSharedDesign(slug: string) {
  const [state, setState] = useState<SharedDesignState>({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchSharedDesign(slug, controller.signal)
      .then((design) => setState({ kind: 'ready', design }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        // Server menjawab 404 untuk slug salah, desain privat, dan desain yang sudah dihapus.
        if (error instanceof ApiError && error.status === 404) setState({ kind: 'not-found' })
        else setState({ kind: 'error', error: describeError(error, 'list') })
      })
    return () => controller.abort()
  }, [attempt, slug])

  const retry = useCallback(() => {
    setState({ kind: 'loading' })
    setAttempt((current) => current + 1)
  }, [])

  return { state, retry }
}
