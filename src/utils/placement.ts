import type { RotationY } from '../types/furniture'

export const GRID_SNAP_CM = 5
export const WALL_SNAP_CM = 10

const NEXT_ROTATION: Record<RotationY, RotationY> = {
  0: 90,
  90: 180,
  180: 270,
  270: 0,
}

export function rotateClockwise(rotationY: RotationY): RotationY {
  return NEXT_ROTATION[rotationY]
}

export function getEffectiveFootprint(width: number, depth: number, rotationY: RotationY) {
  const isQuarterTurn = rotationY === 90 || rotationY === 270
  return isQuarterTurn ? { width: depth, depth: width } : { width, depth }
}

export function snapToGrid(value: number, step = GRID_SNAP_CM) {
  return Math.round(value / step) * step
}

// Hanya titik tengah yang dijaga tetap di dalam lantai agar item tidak hilang dari pandangan.
// Badan item boleh menembus dinding; deteksi tabrakan yang memberi peringatan.
function clampCenter(value: number, halfRoom: number) {
  return Math.min(halfRoom, Math.max(-halfRoom, value))
}

// Magnet dinding bekerja di kedua sisi permukaan dalam dinding (±WALL_SNAP_CM).
// Di luar rentang itu item dilepas apa adanya, termasuk saat sudah melewati dinding.
function getWallAlignedCenter(value: number, halfSize: number, halfRoom: number) {
  if (halfSize >= halfRoom) return null

  const gapToStart = value - halfSize + halfRoom
  const gapToEnd = halfRoom - value - halfSize

  if (Math.abs(gapToStart) <= WALL_SNAP_CM && Math.abs(gapToStart) <= Math.abs(gapToEnd)) {
    return halfSize - halfRoom
  }
  if (Math.abs(gapToEnd) <= WALL_SNAP_CM) {
    return halfRoom - halfSize
  }
  return null
}

export interface PlacementInput {
  x: number
  z: number
  width: number
  depth: number
  rotationY: RotationY
  roomWidth: number
  roomLength: number
  gridSnap: boolean
  wallSnap: boolean
}

export interface PlacementResult {
  x: number
  z: number
}

export function applyPlacement({
  x,
  z,
  width,
  depth,
  rotationY,
  roomWidth,
  roomLength,
  gridSnap,
  wallSnap,
}: PlacementInput): PlacementResult {
  const footprint = getEffectiveFootprint(width, depth, rotationY)
  const halfX = footprint.width / 2
  const halfZ = footprint.depth / 2
  const halfRoomWidth = roomWidth / 2
  const halfRoomLength = roomLength / 2

  const clampX = (value: number) => clampCenter(value, halfRoomWidth)
  const clampZ = (value: number) => clampCenter(value, halfRoomLength)

  let nextX = clampX(x)
  let nextZ = clampZ(z)

  const wallX = wallSnap ? getWallAlignedCenter(nextX, halfX, halfRoomWidth) : null
  if (wallX !== null) {
    nextX = wallX
  } else if (gridSnap) {
    nextX = clampX(snapToGrid(nextX))
  }

  const wallZ = wallSnap ? getWallAlignedCenter(nextZ, halfZ, halfRoomLength) : null
  if (wallZ !== null) {
    nextZ = wallZ
  } else if (gridSnap) {
    nextZ = clampZ(snapToGrid(nextZ))
  }

  return { x: nextX, z: nextZ }
}

export function getSpawnOffset(index: number): { x: number; z: number } {
  if (index <= 0) return { x: 0, z: 0 }

  const slots = 6
  const ring = Math.ceil(index / slots)
  const slot = index % slots
  const angle = (slot / slots) * Math.PI * 2
  const radius = 35 * ring

  return {
    x: Math.round(Math.cos(angle) * radius),
    z: Math.round(Math.sin(angle) * radius),
  }
}
