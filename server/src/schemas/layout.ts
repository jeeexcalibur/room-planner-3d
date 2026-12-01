import { z } from 'zod'

// Limits mirror client/src/types/room.ts and client/src/types/layout.ts.
export const ROOM_LIMITS = {
  width: { min: 150, max: 1500 },
  length: { min: 150, max: 1500 },
  height: { min: 200, max: 500 },
} as const

export const DOOR_LIMITS = { width: { min: 60, max: 150 } } as const

export const WINDOW_LIMITS = {
  width: { min: 30, max: 400 },
  height: { min: 30, max: 300 },
  sillHeight: { min: 0, max: 300 },
} as const

export const LAYOUT_LIMITS = {
  doors: 8,
  windows: 16,
  items: 200,
  idLength: 120,
  nameLength: 120,
  itemSize: { min: 1, max: 1500 },
  itemHeight: { min: 1, max: 500 },
} as const

const wallSchema = z.enum(['north', 'south', 'east', 'west'])
const idSchema = z.string().trim().min(1).max(LAYOUT_LIMITS.idLength)
const cm = (min: number, max: number) => z.int().min(min).max(max)

export const doorSchema = z.strictObject({
  id: idSchema,
  wall: wallSchema,
  offset: z.int().min(0).max(ROOM_LIMITS.width.max),
  width: cm(DOOR_LIMITS.width.min, DOOR_LIMITS.width.max),
  swingDirection: z.enum(['inward', 'outward']),
  hingeSide: z.enum(['left', 'right']),
})

export const windowSchema = z.strictObject({
  id: idSchema,
  wall: wallSchema,
  offset: z.int().min(0).max(ROOM_LIMITS.width.max),
  width: cm(WINDOW_LIMITS.width.min, WINDOW_LIMITS.width.max),
  sillHeight: cm(WINDOW_LIMITS.sillHeight.min, WINDOW_LIMITS.sillHeight.max),
  height: cm(WINDOW_LIMITS.height.min, WINDOW_LIMITS.height.max),
})

export const furnitureItemSchema = z.strictObject({
  instanceId: idSchema,
  furnitureId: idSchema,
  name: z.string().trim().min(1).max(LAYOUT_LIMITS.nameLength),
  width: cm(LAYOUT_LIMITS.itemSize.min, LAYOUT_LIMITS.itemSize.max),
  depth: cm(LAYOUT_LIMITS.itemSize.min, LAYOUT_LIMITS.itemSize.max),
  height: cm(LAYOUT_LIMITS.itemHeight.min, LAYOUT_LIMITS.itemHeight.max),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Expected a hex color like #a24627'),
  isFloorRug: z.boolean(),
  // Position may be fractional when grid snap is off.
  x: z.number().min(-ROOM_LIMITS.width.max / 2).max(ROOM_LIMITS.width.max / 2),
  z: z.number().min(-ROOM_LIMITS.length.max / 2).max(ROOM_LIMITS.length.max / 2),
  rotationY: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
})

function uniqueBy<T>(key: (entry: T) => string, label: string) {
  return (entries: T[], ctx: z.RefinementCtx) => {
    const seen = new Set<string>()
    entries.forEach((entry, index) => {
      const id = key(entry)
      if (seen.has(id)) {
        ctx.addIssue({ code: 'custom', message: `Duplicate ${label} "${id}"`, path: [index] })
      }
      seen.add(id)
    })
  }
}

export const layoutSchema = z.strictObject({
  doors: z
    .array(doorSchema)
    .max(LAYOUT_LIMITS.doors)
    .superRefine(uniqueBy((door) => door.id, 'door id')),
  windows: z
    .array(windowSchema)
    .max(LAYOUT_LIMITS.windows)
    .superRefine(uniqueBy((opening) => opening.id, 'window id')),
  items: z
    .array(furnitureItemSchema)
    .max(LAYOUT_LIMITS.items)
    .superRefine(uniqueBy((item) => item.instanceId, 'item instanceId')),
})

export type Layout = z.infer<typeof layoutSchema>

export interface RoomSize {
  room_width: number
  room_length: number
  room_height: number
}

const wallLength = (wall: z.infer<typeof wallSchema>, room: RoomSize) =>
  wall === 'north' || wall === 'south' ? room.room_width : room.room_length

/** Checks that openings fit their wall and item centers stay inside the room, same as the editor's clamps. */
export function checkLayoutFitsRoom(layout: Layout, room: RoomSize, ctx: z.RefinementCtx) {
  layout.doors.forEach((door, index) => {
    if (door.offset + door.width > wallLength(door.wall, room)) {
      ctx.addIssue({
        code: 'custom',
        message: `Door does not fit on the ${door.wall} wall (offset + width exceeds wall length)`,
        path: ['layout', 'doors', index],
      })
    }
  })

  layout.windows.forEach((opening, index) => {
    if (opening.offset + opening.width > wallLength(opening.wall, room)) {
      ctx.addIssue({
        code: 'custom',
        message: `Window does not fit on the ${opening.wall} wall (offset + width exceeds wall length)`,
        path: ['layout', 'windows', index],
      })
    }
    if (opening.sillHeight + opening.height > room.room_height) {
      ctx.addIssue({
        code: 'custom',
        message: 'Window top (sillHeight + height) is above the ceiling',
        path: ['layout', 'windows', index],
      })
    }
  })

  // Items may overlap walls (soft warning in the editor), but their center must stay inside.
  layout.items.forEach((item, index) => {
    if (Math.abs(item.x) > room.room_width / 2 || Math.abs(item.z) > room.room_length / 2) {
      ctx.addIssue({
        code: 'custom',
        message: 'Item center is outside the room',
        path: ['layout', 'items', index],
      })
    }
  })
}
