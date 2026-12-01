import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { CameraView, RoomDimensions } from '../../types/room'
import type { SceneInsets } from '../../utils/camera'
import { getCameraPose, getVisibleFrame } from '../../utils/camera'

interface OrbitControlsLike {
  target: THREE.Vector3
  update: () => void
}

interface CameraAnimation {
  fromPosition: THREE.Vector3
  toPosition: THREE.Vector3
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
  progress: number
}

interface CameraRigProps {
  view: CameraView
  dimensions: RoomDimensions
  requestKey: number
  cancelSignalRef: { current: boolean }
  /** Null selama panel belum diukur; pose pertama menunggu supaya tidak meleset. */
  insets: SceneInsets | null
}

const TRANSITION_SECONDS = 0.55

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches)

    updatePreference()
    mediaQuery.addEventListener('change', updatePreference)
    return () => mediaQuery.removeEventListener('change', updatePreference)
  }, [])

  return prefersReducedMotion
}

function easeInOutCubic(value: number) {
  return value < 0.5
    ? 4 * value * value * value
    : 1 - Math.pow(-2 * value + 2, 3) / 2
}

export function CameraRig({
  view,
  dimensions,
  requestKey,
  cancelSignalRef,
  insets,
}: CameraRigProps) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const controls = useThree((state) => state.controls) as unknown as OrbitControlsLike | null
  const invalidate = useThree((state) => state.invalidate)
  const prefersReducedMotion = usePrefersReducedMotion()
  const animation = useRef<CameraAnimation | null>(null)
  const lastPoseKey = useRef<string | null>(null)
  const hasMounted = useRef(false)

  useEffect(() => {
    // Ukuran kanvas masih 0 sebelum diukur pertama kali; pose dari ukuran itu tidak valid.
    if (!controls || !insets || size.width === 0 || size.height === 0) return

    const dimensionKey = `${dimensions.roomWidth}:${dimensions.roomLength}:${dimensions.roomHeight}`
    const viewportKey = `${size.width}:${size.height}:${insets.top}:${insets.right}:${insets.bottom}:${insets.left}`
    const poseKey = prefersReducedMotion
      ? `${view}:${dimensionKey}:${viewportKey}:${requestKey}`
      : view === 'top'
        ? `top:${dimensionKey}:${viewportKey}:${requestKey}`
        : `perspective:${requestKey}`

    if (lastPoseKey.current === poseKey) return
    lastPoseKey.current = poseKey

    const isFirstPose = !hasMounted.current
    hasMounted.current = true
    cancelSignalRef.current = false
    const pose = getCameraPose(view, dimensions, size, insets)

    // Pose pertama langsung dipasang: posisi bawaan Canvas tidak tahu ukuran kamar.
    if (prefersReducedMotion || isFirstPose) {
      animation.current = null
      camera.position.copy(pose.position)
      controls.target.copy(pose.target)
      controls.update()
      return
    }

    animation.current = {
      fromPosition: camera.position.clone(),
      toPosition: pose.position,
      fromTarget: controls.target.clone(),
      toTarget: pose.target,
      progress: 0,
    }
    invalidate()
  }, [
    camera,
    cancelSignalRef,
    controls,
    dimensions,
    insets,
    invalidate,
    prefersReducedMotion,
    requestKey,
    size,
    view,
  ])

  // Pusat proyeksi digeser ke tengah area yang tidak tertutup panel. Tidak memindahkan kamera,
  // jadi aman dijalankan setiap kali panel dilipat atau layar berubah ukuran.
  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera) || !insets) return
    const frame = getVisibleFrame(size, insets)
    const offsetX = frame.centerX - size.width / 2
    const offsetY = frame.centerY - size.height / 2

    if (Math.abs(offsetX) < 1 && Math.abs(offsetY) < 1) {
      camera.clearViewOffset()
    } else {
      camera.setViewOffset(size.width, size.height, -offsetX, -offsetY, size.width, size.height)
    }
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, insets, invalidate, size])

  useFrame((_, delta) => {
    if (cancelSignalRef.current) {
      animation.current = null
      return
    }

    const current = animation.current
    if (!current || !controls) return

    current.progress = Math.min(1, current.progress + delta / TRANSITION_SECONDS)
    const eased = easeInOutCubic(current.progress)
    camera.position.lerpVectors(current.fromPosition, current.toPosition, eased)
    controls.target.lerpVectors(current.fromTarget, current.toTarget, eased)
    controls.update()

    if (current.progress >= 1) {
      animation.current = null
    } else {
      // Kanvas memakai frameloop demand, jadi frame berikutnya harus diminta selama animasi.
      invalidate()
    }
  })

  return null
}
