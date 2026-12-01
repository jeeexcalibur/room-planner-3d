export const ROTATION_STEPS = [0, 90, 180, 270] as const

export type RotationY = (typeof ROTATION_STEPS)[number]

export type FurnitureCategory = 'Tidur' | 'Penyimpanan' | 'Kerja & Santai' | 'Lantai'

export interface FurniturePreset {
  id: string
  name: string
  // Katalog server boleh membawa kategori baru; urutan tampil memakai FURNITURE_CATEGORY_ORDER dulu.
  category: FurnitureCategory | (string & {})
  width: number
  depth: number
  height: number
  color: string
  isFloorRug: boolean
}

export interface FurnitureItem {
  instanceId: string
  furnitureId: string
  name: string
  width: number
  depth: number
  height: number
  color: string
  isFloorRug: boolean
  x: number
  z: number
  rotationY: RotationY
}
