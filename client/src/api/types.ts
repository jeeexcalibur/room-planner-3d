// Bentuk mentah respons API (snake_case, sesuai server/README.md). Hanya dipakai oleh mappers.ts.

export interface UserDto {
  id: string
  email: string
  name: string | null
  created_at: string
}

export interface AuthResponseDto {
  token: string
  user: UserDto
}

export interface FurnitureDto {
  id: string
  name: string
  category: string
  width: number
  depth: number
  height: number
  color: string
  is_floor_rug: boolean
}

export interface DesignSummaryDto {
  id: string
  title: string
  room_width: number
  room_length: number
  room_height: number
  share_slug: string
  is_public: boolean
  thumbnail_url: string | null
  created_at: string
  updated_at: string
}

export interface DesignDto extends DesignSummaryDto {
  layout: unknown
}

export interface DesignPayloadDto {
  title?: string
  room_width?: number
  room_length?: number
  room_height?: number
  is_public?: boolean
  layout?: unknown
}

/** GET /designs/share/:slug: tanpa id desain maupun data pemilik. */
export interface SharedDesignDto {
  title: string
  room_width: number
  room_length: number
  room_height: number
  layout: unknown
  share_slug: string
  updated_at: string
}
