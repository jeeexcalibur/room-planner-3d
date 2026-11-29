import { useCallback, useEffect, useState } from 'react'
import { RoomScene } from './components/scene/RoomScene'
import { FurnitureCatalogPanel } from './components/ui/FurnitureCatalogPanel'
import { MobileSelectionBar } from './components/ui/MobileSelectionBar'
import { RoomControlsPanel } from './components/ui/RoomControlsPanel'
import type { FurnitureItem, FurniturePreset } from './types/furniture'
import type { CameraView, RoomDimensionKey, RoomDimensions } from './types/room'
import { DEFAULT_ROOM_DIMENSIONS } from './types/room'
import { applyPlacement, getSpawnOffset, rotateClockwise } from './utils/placement'

function createInstanceId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function App() {
  const [dimensions, setDimensions] = useState<RoomDimensions>(DEFAULT_ROOM_DIMENSIONS)
  const [view, setView] = useState<CameraView>('perspective')
  const [cameraRequest, setCameraRequest] = useState(0)
  const [items, setItems] = useState<FurnitureItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [gridSnap, setGridSnap] = useState(true)
  const [wallSnap, setWallSnap] = useState(true)
  const [isDragging, setIsDragging] = useState(false)

  const selectedItem = items.find((item) => item.instanceId === selectedId) ?? null

  const updateDimension = useCallback(
    (key: RoomDimensionKey, value: number) => {
      const nextDimensions = { ...dimensions, [key]: value }
      setDimensions(nextDimensions)
      setItems((current) =>
        current.map((item) => {
          const placed = applyPlacement({
            x: item.x,
            z: item.z,
            width: item.width,
            depth: item.depth,
            rotationY: item.rotationY,
            roomWidth: nextDimensions.roomWidth,
            roomLength: nextDimensions.roomLength,
            gridSnap: false,
            wallSnap: false,
          })
          if (placed.x === item.x && placed.z === item.z) return item
          return { ...item, x: placed.x, z: placed.z }
        }),
      )
    },
    [dimensions],
  )

  const changeView = useCallback((nextView: CameraView) => {
    setView(nextView)
    setCameraRequest((current) => current + 1)
  }, [])

  const addFurniture = useCallback(
    (preset: FurniturePreset) => {
      const instanceId = createInstanceId()
      setItems((current) => {
        const spawn = getSpawnOffset(current.length)
        const placed = applyPlacement({
          x: spawn.x,
          z: spawn.z,
          width: preset.width,
          depth: preset.depth,
          rotationY: 0,
          roomWidth: dimensions.roomWidth,
          roomLength: dimensions.roomLength,
          gridSnap,
          wallSnap,
        })
        const nextItem: FurnitureItem = {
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
        }
        return [...current, nextItem]
      })
      setSelectedId(instanceId)
    },
    [dimensions, gridSnap, wallSnap],
  )

  const moveItem = useCallback(
    (instanceId: string, x: number, z: number) => {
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
            gridSnap,
            wallSnap,
          })
          if (placed.x === item.x && placed.z === item.z) return item
          changed = true
          return { ...item, x: placed.x, z: placed.z }
        })
        return changed ? next : current
      })
    },
    [dimensions, gridSnap, wallSnap],
  )

  const rotateSelected = useCallback(() => {
    if (!selectedId) return
    setItems((current) =>
      current.map((item) => {
        if (item.instanceId !== selectedId) return item
        const rotationY = rotateClockwise(item.rotationY)
        const placed = applyPlacement({
          x: item.x,
          z: item.z,
          width: item.width,
          depth: item.depth,
          rotationY,
          roomWidth: dimensions.roomWidth,
          roomLength: dimensions.roomLength,
          gridSnap,
          wallSnap,
        })
        return { ...item, rotationY, x: placed.x, z: placed.z }
      }),
    )
  }, [dimensions, gridSnap, selectedId, wallSnap])

  const deleteSelected = useCallback(() => {
    if (!selectedId) return
    setItems((current) => current.filter((item) => item.instanceId !== selectedId))
    setSelectedId(null)
    setHoveredId((current) => (current === selectedId ? null : current))
  }, [selectedId])

  const selectItem = useCallback((instanceId: string | null) => {
    setSelectedId(instanceId)
  }, [])

  const hoverItem = useCallback((instanceId: string) => {
    setHoveredId(instanceId)
  }, [])

  const endHover = useCallback((instanceId: string) => {
    setHoveredId((current) => (current === instanceId ? null : current))
  }, [])

  const changeDragging = useCallback((dragging: boolean) => {
    setIsDragging(dragging)
  }, [])

  const toggleGridSnap = useCallback(() => {
    setGridSnap((current) => !current)
  }, [])

  const toggleWallSnap = useCallback(() => {
    setWallSnap((current) => !current)
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing) return
      if (event.ctrlKey || event.metaKey || event.altKey) return

      const target = event.target
      if (target instanceof HTMLElement) {
        const tagName = target.tagName
        if (
          tagName === 'INPUT' ||
          tagName === 'TEXTAREA' ||
          tagName === 'SELECT' ||
          target.isContentEditable
        ) {
          return
        }
      }

      const key = event.key.toLowerCase()
      if (key === 'r') {
        if (!selectedId) return
        event.preventDefault()
        rotateSelected()
      } else if (key === 'delete' || key === 'backspace') {
        event.preventDefault()
        if (selectedId) deleteSelected()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [deleteSelected, rotateSelected, selectedId])

  return (
    <main className='relative h-dvh w-full overflow-hidden bg-paper'>
      <RoomScene
        dimensions={dimensions}
        view={view}
        requestKey={cameraRequest}
        items={items}
        selectedId={selectedId}
        hoveredId={hoveredId}
        isDragging={isDragging}
        onSelectItem={selectItem}
        onHoverStart={hoverItem}
        onHoverEnd={endHover}
        onMoveItem={moveItem}
        onDraggingChange={changeDragging}
      />
      <RoomControlsPanel
        dimensions={dimensions}
        view={view}
        onDimensionChange={updateDimension}
        onViewChange={changeView}
      />
      <FurnitureCatalogPanel
        items={items}
        selectedItem={selectedItem}
        gridSnap={gridSnap}
        wallSnap={wallSnap}
        onAdd={addFurniture}
        onToggleGridSnap={toggleGridSnap}
        onToggleWallSnap={toggleWallSnap}
        onRotate={rotateSelected}
        onDelete={deleteSelected}
      />
      <MobileSelectionBar
        item={selectedItem}
        onRotate={rotateSelected}
        onDelete={deleteSelected}
      />
      <p className='sr-only' aria-live='polite'>
        Ruangan {dimensions.roomWidth} {'\u00D7'} {dimensions.roomLength} {'\u00D7'}{' '}
        {dimensions.roomHeight} sentimeter. {items.length} furnitur di ruangan.
        {selectedItem
          ? ` Item terpilih: ${selectedItem.name}, ${selectedItem.width} \u00D7 ${selectedItem.depth} \u00D7 ${selectedItem.height} sentimeter, rotasi ${selectedItem.rotationY} derajat.`
          : ''}
      </p>
    </main>
  )
}

export default App
