// Satu-satunya tempat penerjemahan snake_case API <-> camelCase frontend.
// JSON `layout` sudah camelCase di kedua sisi dan hanya dibersihkan, tidak diganti namanya.
import type { Design, DesignInput, DesignSummary, SharedDesign, User } from '../types/account'
import type { FurniturePreset } from '../types/furniture'
import { parseLayout } from '../utils/guestStorage'
import type {
  DesignDto,
  DesignPayloadDto,
  DesignSummaryDto,
  FurnitureDto,
  SharedDesignDto,
  UserDto,
} from './types'

export function toUser(dto: UserDto): User {
  return { id: dto.id, email: dto.email, name: dto.name, createdAt: dto.created_at }
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i

function isPositive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

/** Mengembalikan null untuk baris katalog yang tidak lengkap supaya satu baris rusak tidak menjatuhkan katalog. */
export function toFurniturePreset(dto: FurnitureDto): FurniturePreset | null {
  if (
    typeof dto.id !== 'string' ||
    typeof dto.name !== 'string' ||
    typeof dto.category !== 'string' ||
    !isPositive(dto.width) ||
    !isPositive(dto.depth) ||
    !isPositive(dto.height) ||
    typeof dto.color !== 'string' ||
    !HEX_COLOR.test(dto.color)
  ) {
    return null
  }
  return {
    id: dto.id,
    name: dto.name,
    category: dto.category,
    width: dto.width,
    depth: dto.depth,
    height: dto.height,
    color: dto.color,
    isFloorRug: dto.is_floor_rug === true,
  }
}

export function toDesignSummary(dto: DesignSummaryDto): DesignSummary {
  return {
    id: dto.id,
    title: dto.title,
    dimensions: {
      roomWidth: dto.room_width,
      roomLength: dto.room_length,
      roomHeight: dto.room_height,
    },
    shareSlug: dto.share_slug,
    isPublic: dto.is_public,
    thumbnailUrl: dto.thumbnail_url,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  }
}

export function toDesign(dto: DesignDto): Design {
  const summary = toDesignSummary(dto)
  return { ...summary, layout: parseLayout(dto.layout, summary.dimensions) }
}

export function toSharedDesign(dto: SharedDesignDto): SharedDesign {
  const dimensions = {
    roomWidth: dto.room_width,
    roomLength: dto.room_length,
    roomHeight: dto.room_height,
  }
  return {
    title: dto.title,
    dimensions,
    layout: parseLayout(dto.layout, dimensions),
    shareSlug: dto.share_slug,
    updatedAt: dto.updated_at,
  }
}

export function toDesignPayload(input: DesignInput): DesignPayloadDto {
  const payload: DesignPayloadDto = {}
  if (input.title !== undefined) payload.title = input.title.trim()
  if (input.dimensions) {
    payload.room_width = input.dimensions.roomWidth
    payload.room_length = input.dimensions.roomLength
    payload.room_height = input.dimensions.roomHeight
  }
  if (input.layout) payload.layout = input.layout
  if (input.isPublic !== undefined) payload.is_public = input.isPublic
  return payload
}
