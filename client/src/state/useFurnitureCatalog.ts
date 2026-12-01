import { useEffect, useState } from 'react'
import { fetchFurniture } from '../api/endpoints'
import { FURNITURE_CATALOG } from '../data/furnitureCatalog'
import type { FurniturePreset } from '../types/furniture'

/**
 * loading: menunggu server, katalog bawaan sudah bisa dipakai.
 * waking: lebih dari SLOW_AFTER_MS, kemungkinan server atau database sedang dinyalakan dari kondisi idle.
 * fallback: server gagal atau kosong, tetap memakai katalog bawaan.
 */
export type CatalogStatus = 'loading' | 'waking' | 'ready' | 'fallback'

const SLOW_AFTER_MS = 4000
// Batas longgar untuk cold start fungsi server plus database Neon yang sedang idle.
const GIVE_UP_AFTER_MS = 90_000

export function useFurnitureCatalog() {
  const [presets, setPresets] = useState<FurniturePreset[]>(FURNITURE_CATALOG)
  const [status, setStatus] = useState<CatalogStatus>('loading')

  useEffect(() => {
    const controller = new AbortController()
    const slowTimer = window.setTimeout(() => setStatus('waking'), SLOW_AFTER_MS)
    const giveUpTimer = window.setTimeout(() => controller.abort('timeout'), GIVE_UP_AFTER_MS)

    fetchFurniture(controller.signal)
      .then((list) => {
        if (list.length === 0) {
          setStatus('fallback')
          return
        }
        setPresets(list)
        setStatus('ready')
      })
      .catch(() => {
        // Abort dari unmount (StrictMode) tidak boleh menimpa status milik efek berikutnya.
        if (!controller.signal.aborted || controller.signal.reason === 'timeout') setStatus('fallback')
      })
      .finally(() => {
        window.clearTimeout(slowTimer)
        window.clearTimeout(giveUpTimer)
      })

    return () => {
      window.clearTimeout(slowTimer)
      window.clearTimeout(giveUpTimer)
      controller.abort()
    }
  }, [])

  return { presets, status }
}
