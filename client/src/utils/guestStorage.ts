import { FURNITURE_CATALOG } from '../data/furnitureCatalog'
import type { FurnitureItem, RotationY } from '../types/furniture'
import { ROTATION_STEPS } from '../types/furniture'
import type { Door, RoomLayout, RoomWindow, WallSide } from '../types/layout'
import { WALL_SIDES } from '../types/layout'
import type { RoomDimensions } from '../types/room'
import { DEFAULT_ROOM_DIMENSIONS, ROOM_LIMITS } from '../types/room'
import { clampDoorToRoom, clampWindowToRoom } from './walls'

const STORAGE_KEY = 'room-planner-3d:guest-draft'
const DRAFT_VERSION = 1

export interface GuestDraft {
  dimensions: RoomDimensions
  layout: RoomLayout
}

export type DraftLoadStatus = 'restored' | 'fresh' | 'invalid' | 'unavailable'

export interface DraftLoadResult {
  draft: GuestDraft
  status: DraftLoadStatus
}

export const DEFAULT_DOOR: Door = {
  id: 'door-1',
  wall: 'south',
  offset: 30,
  width: 80,
  swingDirection: 'inward',
  hingeSide: 'left',
}

export function createDefaultDraft(): GuestDraft {
  return {
    dimensions: { ...DEFAULT_ROOM_DIMENSIONS },
    layout: { doors: [{ ...DEFAULT_DOOR }], windows: [], items: [] },
  }
}

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function readString(value: unknown, maxLength = 120): string | null {
  return typeof value === 'string' && value.length > 0 && value.length <= maxLength ? value : null
}

function readWall(value: unknown): WallSide | null {
  return WALL_SIDES.find((wall) => wall === value) ?? null
}

function readDimension(value: unknown, limits: { min: number; max: number }) {
  const number = readNumber(value)
  if (number === null || number < limits.min || number > limits.max) return null
  return Math.round(number)
}

export function parseDimensions(value: unknown): RoomDimensions | null {
  if (!isRecord(value)) return null
  const roomWidth = readDimension(value.roomWidth, ROOM_LIMITS.roomWidth)
  const roomLength = readDimension(value.roomLength, ROOM_LIMITS.roomLength)
  const roomHeight = readDimension(value.roomHeight, ROOM_LIMITS.roomHeight)
  if (roomWidth === null || roomLength === null || roomHeight === null) return null
  return { roomWidth, roomLength, roomHeight }
}

function parseDoor(value: unknown, room: RoomDimensions): Door | null {
  if (!isRecord(value)) return null
  const id = readString(value.id)
  const wall = readWall(value.wall)
  const offset = readNumber(value.offset)
  const width = readNumber(value.width)
  const swingDirection =
    value.swingDirection === 'inward' || value.swingDirection === 'outward'
      ? value.swingDirection
      : null
  const hingeSide = value.hingeSide === 'left' || value.hingeSide === 'right' ? value.hingeSide : null
  if (!id || !wall || offset === null || width === null || !swingDirection || !hingeSide) {
    return null
  }
  return clampDoorToRoom({ id, wall, offset, width, swingDirection, hingeSide }, room)
}

function parseWindow(value: unknown, room: RoomDimensions): RoomWindow | null {
  if (!isRecord(value)) return null
  const id = readString(value.id)
  const wall = readWall(value.wall)
  const offset = readNumber(value.offset)
  const width = readNumber(value.width)
  const sillHeight = readNumber(value.sillHeight)
  const height = readNumber(value.height)
  if (!id || !wall || offset === null || width === null || sillHeight === null || height === null) {
    return null
  }
  return clampWindowToRoom({ id, wall, offset, width, sillHeight, height }, room)
}

function parseItem(value: unknown, room: RoomDimensions): FurnitureItem | null {
  if (!isRecord(value)) return null
  const instanceId = readString(value.instanceId)
  const furnitureId = readString(value.furnitureId)
  const name = readString(value.name)
  const width = readNumber(value.width)
  const depth = readNumber(value.depth)
  const height = readNumber(value.height)
  const color = typeof value.color === 'string' && /^#[0-9a-f]{6}$/i.test(value.color) ? value.color : null
  const x = readNumber(value.x)
  const z = readNumber(value.z)
  const rotationY = ROTATION_STEPS.find((step) => step === value.rotationY) as RotationY | undefined
  if (
    !instanceId ||
    !furnitureId ||
    !name ||
    width === null ||
    depth === null ||
    height === null ||
    width <= 0 ||
    depth <= 0 ||
    height <= 0 ||
    !color ||
    x === null ||
    z === null ||
    rotationY === undefined
  ) {
    return null
  }

  const isFloorRug =
    typeof value.isFloorRug === 'boolean'
      ? value.isFloorRug
      : (FURNITURE_CATALOG.find((preset) => preset.id === furnitureId)?.isFloorRug ?? false)
  const halfW = room.roomWidth / 2
  const halfL = room.roomLength / 2

  return {
    instanceId,
    furnitureId,
    name,
    width,
    depth,
    height,
    color,
    isFloorRug,
    x: Math.min(halfW, Math.max(-halfW, x)),
    z: Math.min(halfL, Math.max(-halfL, z)),
    rotationY,
  }
}

function parseList<T>(
  value: unknown,
  parse: (entry: unknown) => T | null,
  getId: (entry: T) => string,
): T[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const result: T[] = []
  for (const entry of value) {
    const parsed = parse(entry)
    if (!parsed || seen.has(getId(parsed))) continue
    seen.add(getId(parsed))
    result.push(parsed)
  }
  return result
}

/** Membersihkan JSON `layout` (dari storage maupun API) terhadap ukuran ruangan yang diberikan. */
export function parseLayout(raw: unknown, dimensions: RoomDimensions): RoomLayout {
  const layout = isRecord(raw) ? raw : {}
  return {
    doors: parseList(layout.doors, (entry) => parseDoor(entry, dimensions), (door) => door.id),
    windows: parseList(
      layout.windows,
      (entry) => parseWindow(entry, dimensions),
      (opening) => opening.id,
    ),
    items: parseList(
      layout.items,
      (entry) => parseItem(entry, dimensions),
      (item) => item.instanceId,
    ),
  }
}

/** Mengembalikan draft yang sudah dibersihkan, atau null jika struktur utamanya tidak bisa dipakai. */
export function parseGuestDraft(raw: unknown): GuestDraft | null {
  if (!isRecord(raw) || raw.version !== DRAFT_VERSION) return null
  const dimensions = parseDimensions(raw)
  if (!dimensions || !isRecord(raw.layout)) return null
  return { dimensions, layout: parseLayout(raw.layout, dimensions) }
}

/** True jika draft berbeda dari ruangan bawaan, jadi layak ditawarkan untuk disimpan ke akun. */
export function hasDraftContent(draft: GuestDraft): boolean {
  const fresh = createDefaultDraft()
  return JSON.stringify(draft) !== JSON.stringify(fresh)
}

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function loadGuestDraft(): DraftLoadResult {
  const storage = getStorage()
  if (!storage) return { draft: createDefaultDraft(), status: 'unavailable' }

  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return { draft: createDefaultDraft(), status: 'unavailable' }
  }
  if (raw === null) return { draft: createDefaultDraft(), status: 'fresh' }

  try {
    const draft = parseGuestDraft(JSON.parse(raw))
    return draft ? { draft, status: 'restored' } : { draft: createDefaultDraft(), status: 'invalid' }
  } catch {
    return { draft: createDefaultDraft(), status: 'invalid' }
  }
}

/** Format disimpan mengikuti kolom `designs` (room_*) + JSON `layout` di PRD, dalam camelCase. */
export function saveGuestDraft(draft: GuestDraft): boolean {
  const storage = getStorage()
  if (!storage) return false
  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: DRAFT_VERSION,
        roomWidth: draft.dimensions.roomWidth,
        roomLength: draft.dimensions.roomLength,
        roomHeight: draft.dimensions.roomHeight,
        layout: draft.layout,
      }),
    )
    return true
  } catch {
    return false
  }
}

export function clearGuestDraft() {
  try {
    getStorage()?.removeItem(STORAGE_KEY)
  } catch {
    // Storage diblokir: tidak ada draft yang perlu dihapus.
  }
}
