import { z } from 'zod'
import { checkLayoutFitsRoom, layoutSchema, ROOM_LIMITS } from './layout.js'

const titleSchema = z.string().trim().min(1, 'Title is required').max(100)

const designFields = {
  title: titleSchema,
  room_width: z.int().min(ROOM_LIMITS.width.min).max(ROOM_LIMITS.width.max),
  room_length: z.int().min(ROOM_LIMITS.length.min).max(ROOM_LIMITS.length.max),
  room_height: z.int().min(ROOM_LIMITS.height.min).max(ROOM_LIMITS.height.max),
  layout: layoutSchema,
  is_public: z.boolean(),
}

/** A complete design. Used for POST and to re-check the merged result of a PUT. */
export const designSchema = z
  .strictObject({ ...designFields, is_public: designFields.is_public.default(false) })
  .superRefine((design, ctx) => {
    checkLayoutFitsRoom(design.layout, design, ctx)
  })

/** PUT accepts any subset, so autosave can send the whole design and the share toggle only is_public. */
export const designUpdateSchema = z
  .strictObject(designFields)
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, 'Provide at least one field to update')

export const designIdParamsSchema = z.object({ id: z.uuid('Design not found') })
export const shareSlugParamsSchema = z.object({
  slug: z.string().regex(/^[A-Za-z0-9_-]{10,12}$/, 'Design not found'),
})

export type DesignInput = z.infer<typeof designSchema>
export type DesignUpdateInput = z.infer<typeof designUpdateSchema>
