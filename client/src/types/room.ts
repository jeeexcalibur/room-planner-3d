export type CameraView = 'perspective' | 'top'

export interface RoomDimensions {
  roomWidth: number
  roomLength: number
  roomHeight: number
}

export type RoomDimensionKey = keyof RoomDimensions

export const DEFAULT_ROOM_DIMENSIONS: RoomDimensions = {
  roomWidth: 300,
  roomLength: 300,
  roomHeight: 280,
}

export const ROOM_LIMITS = {
  roomWidth: { min: 150, max: 1500 },
  roomLength: { min: 150, max: 1500 },
  roomHeight: { min: 200, max: 500 },
} as const
