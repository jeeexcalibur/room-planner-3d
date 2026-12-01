import { useCallback, useRef, useState } from 'react'
import type { SceneCapture } from '../components/scene/CaptureBridge'
import { downloadDataUrl, screenshotFileName } from '../utils/screenshot'

/** Menghubungkan tombol unduh PNG dengan kanvas 3D lewat RoomScene.onCaptureReady. */
export function useSceneScreenshot(title: string | null) {
  const captureRef = useRef<SceneCapture | null>(null)
  const [error, setError] = useState<string | null>(null)

  const registerCapture = useCallback((capture: SceneCapture | null) => {
    captureRef.current = capture
  }, [])

  const download = useCallback(() => {
    const capture = captureRef.current
    if (!capture) {
      setError('Tampilan 3D belum siap. Tunggu sebentar, lalu coba lagi.')
      return
    }
    try {
      const dataUrl = capture()
      // Kanvas berukuran 0 atau konteks WebGL yang hilang menghasilkan "data:," tanpa gambar.
      if (!dataUrl.startsWith('data:image/png')) throw new Error('Empty capture')
      downloadDataUrl(dataUrl, screenshotFileName(title))
      setError(null)
    } catch {
      setError('Gambar gagal dibuat dari tampilan 3D. Coba lagi.')
    }
  }, [title])

  return { registerCapture, download, error }
}
