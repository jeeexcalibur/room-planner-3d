import type { FurnitureItem } from '../types/furniture'
import type { Door } from '../types/layout'
import { WALL_LABELS } from '../types/layout'
import { getEffectiveFootprint } from './placement'
import type { DoorSwing } from './walls'
import { getDoorSwing } from './walls'

// Toleransi agar sisi yang hanya bersentuhan (misal hasil wall-snap) tidak dianggap tabrakan.
const EPSILON_CM = 0.5

export interface Rect {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export type CollisionKind = 'wall' | 'overlap' | 'door'

export interface CollisionWarning {
  key: string
  kind: CollisionKind
  itemId: string
  otherItemId?: string
  doorId?: string
  message: string
}

export interface CollisionReport {
  warnings: CollisionWarning[]
  /** Pesan pendek per item untuk label 3D dan panel item terpilih. */
  byItem: Map<string, string[]>
}

export interface CollisionInput {
  roomWidth: number
  roomLength: number
  doors: Door[]
  items: FurnitureItem[]
}

export function getItemRect(item: FurnitureItem): Rect {
  const footprint = getEffectiveFootprint(item.width, item.depth, item.rotationY)
  const halfX = footprint.width / 2
  const halfZ = footprint.depth / 2
  return {
    minX: item.x - halfX,
    maxX: item.x + halfX,
    minZ: item.z - halfZ,
    maxZ: item.z + halfZ,
  }
}

export function rectsOverlap(a: Rect, b: Rect) {
  return (
    Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX) > EPSILON_CM &&
    Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ) > EPSILON_CM
  )
}

export function isOutsideRoom(rect: Rect, roomWidth: number, roomLength: number) {
  const halfW = roomWidth / 2 + EPSILON_CM
  const halfL = roomLength / 2 + EPSILON_CM
  return rect.minX < -halfW || rect.maxX > halfW || rect.minZ < -halfL || rect.maxZ > halfL
}

/** Uji AABB terhadap seperempat lingkaran ayunan pintu (pusat engsel, jari-jari = lebar pintu). */
export function intersectsDoorSwing(rect: Rect, swing: DoorSwing) {
  const farX = swing.hinge.x + (swing.closedDir.x + swing.openDir.x) * swing.radius
  const farZ = swing.hinge.z + (swing.closedDir.z + swing.openDir.z) * swing.radius

  const minX = Math.max(rect.minX, Math.min(swing.hinge.x, farX))
  const maxX = Math.min(rect.maxX, Math.max(swing.hinge.x, farX))
  const minZ = Math.max(rect.minZ, Math.min(swing.hinge.z, farZ))
  const maxZ = Math.min(rect.maxZ, Math.max(swing.hinge.z, farZ))
  if (maxX - minX <= EPSILON_CM || maxZ - minZ <= EPSILON_CM) return false

  // Titik terdekat ke engsel di dalam irisan; seperempat lingkaran = kuadran dengan jarak < radius.
  const closestX = Math.min(maxX, Math.max(minX, swing.hinge.x))
  const closestZ = Math.min(maxZ, Math.max(minZ, swing.hinge.z))
  return Math.hypot(closestX - swing.hinge.x, closestZ - swing.hinge.z) < swing.radius - EPSILON_CM
}

export function detectCollisions({
  roomWidth,
  roomLength,
  doors,
  items,
}: CollisionInput): CollisionReport {
  const warnings: CollisionWarning[] = []
  const byItem = new Map<string, string[]>()
  const note = (itemId: string, text: string) => {
    const list = byItem.get(itemId)
    if (list) list.push(text)
    else byItem.set(itemId, [text])
  }

  const rects = items.map(getItemRect)
  const swings = doors
    .filter((door) => door.swingDirection === 'inward')
    .map((door) => ({ door, swing: getDoorSwing(door, roomWidth, roomLength) }))

  items.forEach((item, index) => {
    const rect = rects[index]

    if (isOutsideRoom(rect, roomWidth, roomLength)) {
      warnings.push({
        key: `wall:${item.instanceId}`,
        kind: 'wall',
        itemId: item.instanceId,
        message: `${item.name} keluar batas dinding`,
      })
      note(item.instanceId, 'Keluar batas dinding')
    }

    for (const { door, swing } of swings) {
      if (!intersectsDoorSwing(rect, swing)) continue
      const wallLabel = WALL_LABELS[door.wall].toLowerCase()
      warnings.push({
        key: `door:${item.instanceId}:${door.id}`,
        kind: 'door',
        itemId: item.instanceId,
        doorId: door.id,
        message: `${item.name} menabrak area buka pintu (dinding ${wallLabel})`,
      })
      note(item.instanceId, `Menghalangi pintu ${wallLabel}`)
    }
  })

  for (let a = 0; a < items.length; a += 1) {
    if (items[a].isFloorRug) continue
    for (let b = a + 1; b < items.length; b += 1) {
      if (items[b].isFloorRug) continue
      if (!rectsOverlap(rects[a], rects[b])) continue
      const first = items[a]
      const second = items[b]
      warnings.push({
        key: `overlap:${first.instanceId}:${second.instanceId}`,
        kind: 'overlap',
        itemId: first.instanceId,
        otherItemId: second.instanceId,
        message: `${first.name} bertumpuk dengan ${second.name}`,
      })
      note(first.instanceId, `Bertumpuk dengan ${second.name}`)
      note(second.instanceId, `Bertumpuk dengan ${first.name}`)
    }
  }

  return { warnings, byItem }
}
