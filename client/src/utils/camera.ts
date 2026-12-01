import * as THREE from 'three'
import type { CameraView, RoomDimensions } from '../types/room'
import { cmToMeters } from './units'

export const CAMERA_FOV = 45

interface ViewportSize {
  width: number
  height: number
}

interface CameraPose {
  position: THREE.Vector3
  target: THREE.Vector3
}

export function getCameraPose(
  view: CameraView,
  dimensions: RoomDimensions,
  viewport: ViewportSize,
): CameraPose {
  const width = cmToMeters(dimensions.roomWidth)
  const length = cmToMeters(dimensions.roomLength)
  const height = cmToMeters(dimensions.roomHeight)
  const span = Math.max(width, length)

  if (view === 'top') {
    const aspect = viewport.width / Math.max(viewport.height, 1)
    const halfFov = (CAMERA_FOV * Math.PI) / 360
    const fitWidth = width / 2 / (Math.tan(halfFov) * Math.max(aspect, 0.1))
    const fitLength = length / 2 / Math.tan(halfFov)
    const altitude = Math.max(fitWidth, fitLength) * 1.18 + 0.6

    return {
      position: new THREE.Vector3(0, altitude, Math.max(0.02, altitude * 0.004)),
      target: new THREE.Vector3(0, 0, 0),
    }
  }

  const distance = Math.max(span * 1.25, 3.2)

  return {
    position: new THREE.Vector3(
      distance * 0.85,
      Math.max(height + span * 0.5, 2.6),
      distance,
    ),
    target: new THREE.Vector3(0, Math.min(height * 0.35, 1.2), 0),
  }
}
