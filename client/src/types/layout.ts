import type { FurnitureItem } from './furniture'

export const WALL_SIDES = ['north', 'south', 'east', 'west'] as const

// north = -Z, south = +Z, east = +X, west = -X (origin di tengah lantai).
export type WallSide = (typeof WALL_SIDES)[number]

export const WALL_LABELS: Record<WallSide, string> = {
  north: 'Utara',
  south: 'Selatan',
  east: 'Timur',
  west: 'Barat',
}

export type SwingDirection = 'inward' | 'outward'
export type HingeSide = 'left' | 'right'

// offset = jarak (cm) dari ujung kiri dinding, dilihat dari dalam ruangan menghadap dinding.
// hingeSide memakai sudut pandang yang sama.
export interface Door {
  id: string
  wall: WallSide
  offset: number
  width: number
  swingDirection: SwingDirection
  hingeSide: HingeSide
}

// Dinamai RoomWindow agar tidak bentrok dengan tipe global DOM `Window`.
export interface RoomWindow {
  id: string
  wall: WallSide
  offset: number
  width: number
  sillHeight: number
  height: number
}

export interface RoomLayout {
  doors: Door[]
  windows: RoomWindow[]
  items: FurnitureItem[]
}

export const DOOR_LIMITS = {
  width: { min: 60, max: 150, default: 80 },
} as const

// Tinggi daun pintu hanya untuk visual; tidak disimpan di kontrak layout.
export const DOOR_VISUAL_HEIGHT_CM = 205

export const WINDOW_LIMITS = {
  width: { min: 30, max: 400 },
  height: { min: 30, max: 300 },
  sillHeight: { min: 0, max: 300 },
} as const
