import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { PerspectiveCamera } from 'three'

/** Mengembalikan data URL PNG dari frame yang baru dirender. */
export type SceneCapture = () => string

interface CaptureBridgeProps {
  onReady: (capture: SceneCapture | null) => void
}

// Render ulang lalu toDataURL dalam task yang sama: buffer WebGL masih utuh sebelum dikomposit,
// jadi tidak perlu preserveDrawingBuffer yang membuat setiap frame lebih berat.
export function CaptureBridge({ onReady }: CaptureBridgeProps) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)

  useEffect(() => {
    onReady(() => {
      // Gambar memakai seluruh kanvas, jadi geseran proyeksi untuk panel dilepas sementara.
      const perspective = camera instanceof PerspectiveCamera ? camera : null
      const view = perspective?.view?.enabled ? { ...perspective.view } : null
      if (view) perspective?.clearViewOffset()
      gl.render(scene, camera)
      const dataUrl = gl.domElement.toDataURL('image/png')
      if (view) {
        perspective?.setViewOffset(
          view.fullWidth,
          view.fullHeight,
          view.offsetX,
          view.offsetY,
          view.width,
          view.height,
        )
      }
      return dataUrl
    })
    return () => onReady(null)
  }, [camera, gl, onReady, scene])

  return null
}
