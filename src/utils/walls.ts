import type { Door, RoomWindow, WallSide } from '../types/layout'
import { DOOR_LIMITS, WINDOW_LIMITS } from '../types/layout'
import type { RoomDimensions } from '../types/room'

export interface Vec2 {
  x: number
  z: number
}

export interface WallFrame {
  /** Ujung kiri dinding (cm), dilihat dari dalam ruangan. */
  start: Vec2
  /** Arah satuan dari ujung kiri ke ujung kanan. */
  along: Vec2
  /** Arah satuan dari dinding ke tengah ruangan. */
  inward: Vec2
  length: number
}

export function getWallLength(wall: WallSide, roomWidth: number, roomLength: number) {
  return wall === 'north' || wall === 'south' ? roomWidth : roomLength
}

export function getWallFrame(wall: WallSide, roomWidth: number, roomLength: number): WallFrame {
  const halfW = roomWidth / 2
  const halfL = roomLength / 2

  switch (wall) {
    case 'north':
      return { start: { x: -halfW, z: -halfL }, along: { x: 1, z: 0 }, inward: { x: 0, z: 1 }, length: roomWidth }
    case 'south':
      return { start: { x: halfW, z: halfL }, along: { x: -1, z: 0 }, inward: { x: 0, z: -1 }, length: roomWidth }
    case 'east':
      return { start: { x: halfW, z: -halfL }, along: { x: 0, z: 1 }, inward: { x: -1, z: 0 }, length: roomLength }
    case 'west':
      return { start: { x: -halfW, z: halfL }, along: { x: 0, z: -1 }, inward: { x: 1, z: 0 }, length: roomLength }
  }
}

export function pointOnWall(frame: WallFrame, alongCm: number, inwardCm = 0): Vec2 {
  return {
    x: frame.start.x + frame.along.x * alongCm + frame.inward.x * inwardCm,
    z: frame.start.z + frame.along.z * alongCm + frame.inward.z * inwardCm,
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function clampDoorToRoom(door: Door, room: RoomDimensions): Door {
  const wallLength = getWallLength(door.wall, room.roomWidth, room.roomLength)
  const width = clamp(
    Math.round(door.width),
    DOOR_LIMITS.width.min,
    Math.min(DOOR_LIMITS.width.max, wallLength),
  )
  const offset = clamp(Math.round(door.offset), 0, wallLength - width)
  if (width === door.width && offset === door.offset) return door
  return { ...door, width, offset }
}

export function clampWindowToRoom(opening: RoomWindow, room: RoomDimensions): RoomWindow {
  const wallLength = getWallLength(opening.wall, room.roomWidth, room.roomLength)
  const width = clamp(
    Math.round(opening.width),
    WINDOW_LIMITS.width.min,
    Math.min(WINDOW_LIMITS.width.max, wallLength),
  )
  const offset = clamp(Math.round(opening.offset), 0, wallLength - width)
  const height = clamp(
    Math.round(opening.height),
    WINDOW_LIMITS.height.min,
    Math.min(WINDOW_LIMITS.height.max, room.roomHeight),
  )
  const sillHeight = clamp(Math.round(opening.sillHeight), 0, room.roomHeight - height)
  if (
    width === opening.width &&
    offset === opening.offset &&
    height === opening.height &&
    sillHeight === opening.sillHeight
  ) {
    return opening
  }
  return { ...opening, width, offset, height, sillHeight }
}

export interface DoorSwing {
  hinge: Vec2
  /** Arah daun pintu saat tertutup (sepanjang dinding, dari engsel). */
  closedDir: Vec2
  /** Arah daun pintu saat terbuka 90°. */
  openDir: Vec2
  radius: number
}

export function getDoorSwing(door: Door, roomWidth: number, roomLength: number): DoorSwing {
  const frame = getWallFrame(door.wall, roomWidth, roomLength)
  const isLeftHinge = door.hingeSide === 'left'
  const hinge = pointOnWall(frame, isLeftHinge ? door.offset : door.offset + door.width)
  const closedDir = isLeftHinge ? frame.along : { x: -frame.along.x, z: -frame.along.z }
  const openDir =
    door.swingDirection === 'inward' ? frame.inward : { x: -frame.inward.x, z: -frame.inward.z }

  return { hinge, closedDir, openDir, radius: door.width }
}

export function getSwingArcPoints(swing: DoorSwing, segments = 24): Vec2[] {
  const points: Vec2[] = []
  for (let index = 0; index <= segments; index += 1) {
    const angle = (index / segments) * (Math.PI / 2)
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    points.push({
      x: swing.hinge.x + swing.radius * (swing.closedDir.x * cos + swing.openDir.x * sin),
      z: swing.hinge.z + swing.radius * (swing.closedDir.z * cos + swing.openDir.z * sin),
    })
  }
  return points
}
