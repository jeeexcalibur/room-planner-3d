import * as THREE from 'three'
import type { CameraView, RoomDimensions } from '../types/room'
import { cmToMeters } from './units'

export const CAMERA_FOV = 45

/** Jarak (px CSS) dari tiap tepi kanvas yang tertutup panel mengambang. */
export interface SceneInsets {
  top: number
  right: number
  bottom: number
  left: number
}

export const NO_INSETS: SceneInsets = { top: 0, right: 0, bottom: 0, left: 0 }

interface ViewportSize {
  width: number
  height: number
}

interface CameraPose {
  position: THREE.Vector3
  target: THREE.Vector3
}

/** Area kanvas yang tidak tertutup panel, dalam px CSS. */
export function getVisibleFrame(viewport: ViewportSize, insets: SceneInsets) {
  const width = Math.max(viewport.width - insets.left - insets.right, 1)
  const height = Math.max(viewport.height - insets.top - insets.bottom, 1)
  return {
    width,
    height,
    centerX: insets.left + width / 2,
    centerY: insets.top + height / 2,
  }
}

export function getCameraPose(
  view: CameraView,
  dimensions: RoomDimensions,
  viewport: ViewportSize,
  insets: SceneInsets = NO_INSETS,
): CameraPose {
  const width = cmToMeters(dimensions.roomWidth)
  const length = cmToMeters(dimensions.roomLength)
  const height = cmToMeters(dimensions.roomHeight)
  const frame = getVisibleFrame(viewport, insets)
  const fullHeight = Math.max(viewport.height, 1)

  // FOV vertikal berlaku untuk tinggi kanvas penuh; area terlihat hanya mendapat bagiannya.
  const tanHalfFov = Math.tan((CAMERA_FOV * Math.PI) / 360)
  const tanHalfVertical = (tanHalfFov * frame.height) / fullHeight
  const tanHalfHorizontal = (tanHalfFov * frame.width) / fullHeight

  if (view === 'top') {
    const fitWidth = width / 2 / tanHalfHorizontal
    const fitLength = length / 2 / tanHalfVertical
    // Ujung atas dinding lebih dekat ke kamera daripada lantai, jadi bingkai diukur dari sana.
    const altitude = height + Math.max(fitWidth, fitLength) * 1.08

    return {
      position: new THREE.Vector3(0, altitude, Math.max(0.02, altitude * 0.004)),
      target: new THREE.Vector3(0, 0, 0),
    }
  }

  // Jarak dihitung dari bola yang melingkupi kamar agar muat di sisi area terlihat yang paling
  // sempit, termasuk layar HP potret yang separuhnya tertutup panel.
  const narrowestHalfAngle = Math.atan(Math.min(tanHalfVertical, tanHalfHorizontal))
  const radius = Math.hypot(width, length, height) / 2
  const distance = Math.max((radius / Math.sin(narrowestHalfAngle)) * 1.1, 3)
  const direction = new THREE.Vector3(0.78, 0.72, 1).normalize()
  const target = new THREE.Vector3(0, Math.min(height * 0.3, 1), 0)

  return {
    position: target.clone().addScaledVector(direction, distance),
    target,
  }
}
