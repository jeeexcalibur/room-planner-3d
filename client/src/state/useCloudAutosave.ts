import { useCallback, useEffect, useRef, useState } from 'react'
import { updateDesign } from '../api/endpoints'
import type { ErrorView } from '../api/errorMessages'
import { describeError } from '../api/errorMessages'
import type { GuestDraft } from '../utils/guestStorage'

export const CLOUD_AUTOSAVE_DELAY_MS = 1700

export type CloudSaveState =
  | { kind: 'saved'; savedAt: string }
  | { kind: 'pending' }
  | { kind: 'saving' }
  | ({ kind: 'error' } & ErrorView)

function serialize(draft: GuestDraft) {
  return JSON.stringify(draft)
}

/**
 * Autosave debounced ke PUT /designs/:id untuk desain yang sudah punya id.
 * Hanya dimensi dan layout yang dikirim; judul dan is_public diubah lewat aksi terpisah.
 */
export function useCloudAutosave(designId: string | null, draft: GuestDraft) {
  const [state, setState] = useState<CloudSaveState>({ kind: 'saved', savedAt: '' })
  const designIdRef = useRef(designId)
  const draftRef = useRef(draft)
  const savedJsonRef = useRef<string | null>(null)
  const inFlightRef = useRef<Promise<boolean> | null>(null)

  const saveNow = useCallback(async (): Promise<boolean> => {
    const run = async (): Promise<boolean> => {
      const id = designIdRef.current
      if (!id) return true
      if (inFlightRef.current) {
        await inFlightRef.current
        return run()
      }
      const snapshot = draftRef.current
      const json = serialize(snapshot)
      if (json === savedJsonRef.current) return true

      setState({ kind: 'saving' })
      const request = updateDesign(id, { dimensions: snapshot.dimensions, layout: snapshot.layout })
        .then((saved) => {
          if (designIdRef.current !== id) return true
          savedJsonRef.current = json
          const hasNewerChanges = serialize(draftRef.current) !== json
          setState(hasNewerChanges ? { kind: 'pending' } : { kind: 'saved', savedAt: saved.updatedAt })
          return true
        })
        .catch((error: unknown) => {
          if (designIdRef.current === id) setState({ kind: 'error', ...describeError(error, 'design') })
          return false
        })
        .finally(() => {
          inFlightRef.current = null
        })
      inFlightRef.current = request
      return request
    }
    return run()
  }, [])

  /** Dipanggil setelah membuka atau membuat desain: isi editor saat ini dianggap sudah tersimpan. */
  const reset = useCallback((id: string | null, baseline: GuestDraft | null, savedAt = '') => {
    designIdRef.current = id
    savedJsonRef.current = baseline ? serialize(baseline) : null
    setState({ kind: 'saved', savedAt })
  }, [])

  useEffect(() => {
    draftRef.current = draft
    if (!designId || designIdRef.current !== designId) return
    if (serialize(draft) === savedJsonRef.current) return
    setState((current) => (current.kind === 'saving' ? current : { kind: 'pending' }))
    const timer = window.setTimeout(() => {
      void saveNow()
    }, CLOUD_AUTOSAVE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [designId, draft, saveNow])

  // Perubahan yang belum terkirim saat tab ditutup dikirim dengan keepalive.
  useEffect(() => {
    const flush = () => {
      const id = designIdRef.current
      const snapshot = draftRef.current
      if (!id || serialize(snapshot) === savedJsonRef.current) return
      void updateDesign(
        id,
        { dimensions: snapshot.dimensions, layout: snapshot.layout },
        { keepalive: true },
      ).catch(() => undefined)
    }
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [])

  return { state, saveNow, reset }
}
