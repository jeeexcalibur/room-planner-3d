import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type * as THREE from 'three'
import type { CameraView, RoomDimensions } from '../../types/room'
import { getCameraPose } from '../../utils/camera'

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

export function CameraRig({ view, dimensions, requestKey, cancelSignalRef }: CameraRigProps) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const controls = useThree((state) => state.controls) as unknown as OrbitControlsLike | null
  const prefersReducedMotion = usePrefersReducedMotion()
  const animation = useRef<CameraAnimation | null>(null)
  const lastPoseKey = useRef<string | null>(null)
  const hasMounted = useRef(false)

  useEffect(() => {
    if (!controls) return

    const dimensionKey = `${dimensions.roomWidth}:${dimensions.roomLength}:${dimensions.roomHeight}`
    const viewportKey = `${size.width}:${size.height}`
    const poseKey = prefersReducedMotion
      ? `${view}:${dimensionKey}:${viewportKey}:${requestKey}`
      : view === 'top'
        ? `top:${dimensionKey}:${viewportKey}:${requestKey}`
        : `perspective:${requestKey}`

    if (lastPoseKey.current === poseKey) return
    lastPoseKey.current = poseKey

    if (!hasMounted.current) {
      hasMounted.current = true
      if (!prefersReducedMotion) return
    }

    cancelSignalRef.current = false
    const pose = getCameraPose(view, dimensions, size)

    if (prefersReducedMotion) {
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
  }, [
    camera,
    cancelSignalRef,
    controls,
    dimensions,
    prefersReducedMotion,
    requestKey,
    size,
    view,
  ])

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
    }
  })

  return null
}
