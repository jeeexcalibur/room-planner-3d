import type { Design, FurnitureCatalog, User } from '../generated/prisma/client.js'

// API responses use the PRD's snake_case column names. password_hash is never included.
export const toPublicUser = (user: User) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  created_at: user.createdAt,
})

export const toFurnitureDto = (item: FurnitureCatalog) => ({
  id: item.id,
  name: item.name,
  category: item.category,
  width: item.width,
  depth: item.depth,
  height: item.height,
  color: item.color,
  is_floor_rug: item.isFloorRug,
})

export const toDesignSummary = (design: Omit<Design, 'layout' | 'userId'>) => ({
  id: design.id,
  title: design.title,
  room_width: design.roomWidth,
  room_length: design.roomLength,
  room_height: design.roomHeight,
  share_slug: design.shareSlug,
  is_public: design.isPublic,
  thumbnail_url: design.thumbnailUrl,
  created_at: design.createdAt,
  updated_at: design.updatedAt,
})

export const toDesignDetail = (design: Design) => ({
  ...toDesignSummary(design),
  layout: design.layout,
})

/** Share view: no owner id, email or internal design id. */
export const toSharedDesign = (design: Design) => ({
  title: design.title,
  room_width: design.roomWidth,
  room_length: design.roomLength,
  room_height: design.roomHeight,
  layout: design.layout,
  share_slug: design.shareSlug,
  updated_at: design.updatedAt,
})
