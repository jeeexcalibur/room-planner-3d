import type { RoomLayout } from './layout'
import type { RoomDimensions } from './room'

export interface User {
  id: string
  email: string
  name: string | null
  createdAt: string
}

export interface DesignSummary {
  id: string
  title: string
  dimensions: RoomDimensions
  shareSlug: string
  isPublic: boolean
  thumbnailUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface Design extends DesignSummary {
  layout: RoomLayout
}

export interface DesignInput {
  title?: string
  dimensions?: RoomDimensions
  layout?: RoomLayout
  isPublic?: boolean
}

export const DESIGN_TITLE_MAX = 100
