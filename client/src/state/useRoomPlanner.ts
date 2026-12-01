import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FurnitureItem, FurniturePreset } from '../types/furniture'
import type { Door, RoomLayout, RoomWindow } from '../types/layout'
import { DOOR_LIMITS } from '../types/layout'
import type { RoomDimensionKey, RoomDimensions } from '../types/room'
import type { DraftLoadStatus, GuestDraft } from '../utils/guestStorage'
import { loadGuestDraft, saveGuestDraft } from '../utils/guestStorage'
import { applyPlacement, getSpawnOffset, rotateClockwise } from '../utils/placement'
import { clampDoorToRoom, clampWindowToRoom, getWallLength } from '../utils/walls'

const AUTOSAVE_DELAY_MS = 400

export interface SnapOptions {
  gridSnap: boolean
  wallSnap: boolean
}

export type DraftSaveStatus = 'idle' | 'saved' | 'error'

function createId(prefix: string) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

function useGuestAutosave(draft: GuestDraft, enabled: boolean) {
  const [status, setStatus] = useState<DraftSaveStatus>('idle')
  const latest = useRef(draft)
  const enabledRef = useRef(enabled)
  const isFirstRun = useRef(true)

  useEffect(() => {
    latest.current = draft
    enabledRef.current = enabled
    // Draft awal baru saja dibaca dari storage; tidak perlu ditulis ulang.
    if (isFirstRun.current) {
      isFirstRun.current = false
      return
    }
    // Desain akun disimpan ke server, bukan ke draft tamu di browser.
    if (!enabled) return
    const timer = window.setTimeout(() => {
      setStatus(saveGuestDraft(draft) ? 'saved' : 'error')
    }, AUTOSAVE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [draft, enabled])

  useEffect(() => {
    const flush = () => {
      if (enabledRef.current) saveGuestDraft(latest.current)
    }
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [])

  return status
}

export function useRoomPlanner() {
  const [initial] = useState(loadGuestDraft)
  const [loadStatus] = useState<DraftLoadStatus>(initial.status)
  const [dimensions, setDimensions] = useState<RoomDimensions>(initial.draft.dimensions)
  const [doors, setDoors] = useState<Door[]>(initial.draft.layout.doors)
  const [windows, setWindows] = useState<RoomWindow[]>(initial.draft.layout.windows)
  const [items, setItems] = useState<FurnitureItem[]>(initial.draft.layout.items)

  const layout = useMemo<RoomLayout>(() => ({ doors, windows, items }), [doors, windows, items])
  const draft = useMemo<GuestDraft>(() => ({ dimensions, layout }), [dimensions, layout])
  const [persistLocally, setPersistLocally] = useState(true)
  const saveStatus = useGuestAutosave(draft, persistLocally)

  /** Mengganti seluruh isi editor, misalnya saat membuka desain dari akun. */
  const replaceDraft = useCallback((next: GuestDraft) => {
    setDimensions(next.dimensions)
    setDoors(next.layout.doors)
    setWindows(next.layout.windows)
    setItems(next.layout.items)
  }, [])

  // Saat ruangan mengecil, hanya titik tengah item yang ditarik ke dalam lantai;
  // badan item yang menembus dinding ditandai oleh deteksi tabrakan, bukan digeser.
  const updateDimension = useCallback(
    (key: RoomDimensionKey, value: number) => {
      const next = { ...dimensions, [key]: value }
      setDimensions(next)
      setItems((list) => {
        let changed = false
        const result = list.map((item) => {
          const placed = applyPlacement({
            ...item,
            roomWidth: next.roomWidth,
            roomLength: next.roomLength,
            gridSnap: false,
            wallSnap: false,
          })
          if (placed.x === item.x && placed.z === item.z) return item
          changed = true
          return { ...item, ...placed }
        })
        return changed ? result : list
      })
      setDoors((list) => list.map((door) => clampDoorToRoom(door, next)))
      setWindows((list) => list.map((opening) => clampWindowToRoom(opening, next)))
    },
    [dimensions],
  )

  const addItem = useCallback(
    (preset: FurniturePreset, snap: SnapOptions) => {
      const instanceId = createId('item')
      setItems((current) => {
        const spawn = getSpawnOffset(current.length)
        const placed = applyPlacement({
          ...spawn,
          width: preset.width,
          depth: preset.depth,
          rotationY: 0,
          roomWidth: dimensions.roomWidth,
          roomLength: dimensions.roomLength,
          ...snap,
        })
        return [
          ...current,
          {
            instanceId,
            furnitureId: preset.id,
            name: preset.name,
            width: preset.width,
            depth: preset.depth,
            height: preset.height,
            color: preset.color,
            isFloorRug: preset.isFloorRug,
            x: placed.x,
            z: placed.z,
            rotationY: 0,
          },
        ]
      })
      return instanceId
    },
    [dimensions.roomLength, dimensions.roomWidth],
  )

  const moveItem = useCallback(
    (instanceId: string, x: number, z: number, snap: SnapOptions) => {
      setItems((current) => {
        let changed = false
        const next = current.map((item) => {
          if (item.instanceId !== instanceId) return item
          const placed = applyPlacement({
            x,
            z,
            width: item.width,
            depth: item.depth,
            rotationY: item.rotationY,
            roomWidth: dimensions.roomWidth,
            roomLength: dimensions.roomLength,
            ...snap,
          })
          if (placed.x === item.x && placed.z === item.z) return item
          changed = true
          return { ...item, ...placed }
        })
        return changed ? next : current
      })
    },
    [dimensions.roomLength, dimensions.roomWidth],
  )

  const rotateItem = useCallback(
    (instanceId: string, snap: SnapOptions) => {
      setItems((current) =>
        current.map((item) => {
          if (item.instanceId !== instanceId) return item
          const rotationY = rotateClockwise(item.rotationY)
          const placed = applyPlacement({
            ...item,
            rotationY,
            roomWidth: dimensions.roomWidth,
            roomLength: dimensions.roomLength,
            ...snap,
          })
          return { ...item, rotationY, ...placed }
        }),
      )
    },
    [dimensions.roomLength, dimensions.roomWidth],
  )

  const deleteItem = useCallback((instanceId: string) => {
    setItems((current) => current.filter((item) => item.instanceId !== instanceId))
  }, [])

  const addDoor = useCallback(() => {
    const id = createId('door')
    setDoors((current) => {
      const wall = current.length % 2 === 0 ? 'south' : 'north'
      const wallLength = getWallLength(wall, dimensions.roomWidth, dimensions.roomLength)
      const width = DOOR_LIMITS.width.default
      const door: Door = {
        id,
        wall,
        offset: Math.round((wallLength - width) / 2),
        width,
        swingDirection: 'inward',
        hingeSide: 'left',
      }
      return [...current, clampDoorToRoom(door, dimensions)]
    })
    return id
  }, [dimensions])

  const updateDoor = useCallback(
    (id: string, patch: Partial<Omit<Door, 'id'>>) => {
      setDoors((current) =>
        current.map((door) => (door.id === id ? clampDoorToRoom({ ...door, ...patch }, dimensions) : door)),
      )
    },
    [dimensions],
  )

  const deleteDoor = useCallback((id: string) => {
    setDoors((current) => current.filter((door) => door.id !== id))
  }, [])

  const addWindow = useCallback(() => {
    const id = createId('win')
    setWindows((current) => {
      const wall = current.length % 2 === 0 ? 'east' : 'west'
      const wallLength = getWallLength(wall, dimensions.roomWidth, dimensions.roomLength)
      const width = Math.min(120, wallLength)
      const opening: RoomWindow = {
        id,
        wall,
        offset: Math.round((wallLength - width) / 2),
        width,
        sillHeight: 90,
        height: 110,
      }
      return [...current, clampWindowToRoom(opening, dimensions)]
    })
    return id
  }, [dimensions])

  const updateWindow = useCallback(
    (id: string, patch: Partial<Omit<RoomWindow, 'id'>>) => {
      setWindows((current) =>
        current.map((opening) =>
          opening.id === id ? clampWindowToRoom({ ...opening, ...patch }, dimensions) : opening,
        ),
      )
    },
    [dimensions],
  )

  const deleteWindow = useCallback((id: string) => {
    setWindows((current) => current.filter((opening) => opening.id !== id))
  }, [])

  return {
    dimensions,
    layout,
    draft,
    loadStatus,
    saveStatus,
    replaceDraft,
    setPersistLocally,
    updateDimension,
    addItem,
    moveItem,
    rotateItem,
    deleteItem,
    addDoor,
    updateDoor,
    deleteDoor,
    addWindow,
    updateWindow,
    deleteWindow,
  }
}
