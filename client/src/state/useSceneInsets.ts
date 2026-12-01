import { useLayoutEffect, useState } from 'react'
import type { SceneInsets } from '../utils/camera'

const OCCLUDER_SELECTOR = '[data-scene-occluder]'
/** Panel selebar ini dianggap pita atas/bawah (bottom sheet HP), bukan panel samping. */
const BAND_WIDTH_RATIO = 0.6
/** Area terlihat tidak boleh lebih kecil dari ini, agar kamera tidak terdorong ke celah sempit. */
const MIN_VISIBLE_RATIO = 0.2

function sameInsets(a: SceneInsets | null, b: SceneInsets) {
  return (
    a !== null && a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left
  )
}

function measureInsets(container: HTMLElement): SceneInsets {
  const bounds = container.getBoundingClientRect()
  const insets: SceneInsets = { top: 0, right: 0, bottom: 0, left: 0 }

  for (const element of document.querySelectorAll<HTMLElement>(OCCLUDER_SELECTOR)) {
    const rect = element.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) continue

    // Tombol kecil di baris atas (mis. "Katalog" di HP) ditandai 'top' agar tidak dibaca
    // sebagai panel samping yang memakan lebar kanvas.
    if (element.dataset.sceneOccluder === 'top') {
      insets.top = Math.max(insets.top, rect.bottom - bounds.top)
    } else if (rect.width >= bounds.width * BAND_WIDTH_RATIO) {
      const isLowerHalf = rect.top + rect.height / 2 > bounds.top + bounds.height / 2
      if (isLowerHalf) insets.bottom = Math.max(insets.bottom, bounds.bottom - rect.top)
      else insets.top = Math.max(insets.top, rect.bottom - bounds.top)
    } else if (rect.left + rect.width / 2 < bounds.left + bounds.width / 2) {
      insets.left = Math.max(insets.left, rect.right - bounds.left)
    } else {
      insets.right = Math.max(insets.right, bounds.right - rect.left)
    }
  }

  if (bounds.width - insets.left - insets.right < bounds.width * MIN_VISIBLE_RATIO) {
    insets.left = 0
    insets.right = 0
  }
  if (bounds.height - insets.top - insets.bottom < bounds.height * MIN_VISIBLE_RATIO) {
    insets.top = 0
    insets.bottom = 0
  }

  return {
    top: Math.round(insets.top),
    right: Math.round(insets.right),
    bottom: Math.round(insets.bottom),
    left: Math.round(insets.left),
  }
}

/**
 * Mengukur bagian kanvas yang tertutup panel bertanda `data-scene-occluder`, supaya kamera
 * membingkai kamar di area yang benar-benar terlihat. Bernilai null sampai pengukuran pertama.
 */
export function useSceneInsets(container: HTMLElement | null) {
  const [insets, setInsets] = useState<SceneInsets | null>(null)

  useLayoutEffect(() => {
    if (!container) return

    const update = () => {
      const next = measureInsets(container)
      setInsets((current) => (sameInsets(current, next) ? current : next))
    }

    const observer = new ResizeObserver(update)
    observer.observe(container)
    for (const element of document.querySelectorAll(OCCLUDER_SELECTOR)) observer.observe(element)
    update()

    return () => observer.disconnect()
  }, [container])

  return insets
}
