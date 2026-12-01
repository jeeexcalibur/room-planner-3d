import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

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
      gl.render(scene, camera)
      return gl.domElement.toDataURL('image/png')
    })
    return () => onReady(null)
  }, [camera, gl, onReady, scene])

  return null
}
