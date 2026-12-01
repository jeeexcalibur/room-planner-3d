import { useCallback, useEffect, useMemo, useState } from 'react'
import { AccountDialogs } from './components/account/AccountDialogs'
import { WorkspacePanel } from './components/account/WorkspacePanel'
import { RoomScene } from './components/scene/RoomScene'
import { CollisionBanner } from './components/ui/CollisionBanner'
import { DraftNotice } from './components/ui/DraftNotice'
import { FurnitureCatalogPanel } from './components/ui/FurnitureCatalogPanel'
import { MobileSelectionBar } from './components/ui/MobileSelectionBar'
import { OpeningsEditor } from './components/ui/OpeningsEditor'
import { RoomControlsPanel } from './components/ui/RoomControlsPanel'
import { useCloudWorkspace } from './state/useCloudWorkspace'
import { useFurnitureCatalog } from './state/useFurnitureCatalog'
import { useRoomPlanner } from './state/useRoomPlanner'
import { useSceneScreenshot } from './state/useSceneScreenshot'
import type { FurniturePreset } from './types/furniture'
import type { CameraView } from './types/room'
import { detectCollisions } from './utils/collision'

function App() {
  const planner = useRoomPlanner()
  const { dimensions, layout } = planner
  const { doors, windows, items } = layout

  const [view, setView] = useState<CameraView>('perspective')
  const [cameraRequest, setCameraRequest] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [activeOpeningId, setActiveOpeningId] = useState<string | null>(null)
  const [gridSnap, setGridSnap] = useState(true)
  const [wallSnap, setWallSnap] = useState(true)
  const [isDragging, setIsDragging] = useState(false)

  const catalog = useFurnitureCatalog()

  const resetSelection = useCallback(() => {
    setSelectedId(null)
    setHoveredId(null)
    setActiveOpeningId(null)
  }, [])
  const cloud = useCloudWorkspace(planner, resetSelection)
  const { account } = cloud
  const screenshot = useSceneScreenshot(
    cloud.workspace.kind === 'cloud' ? cloud.workspace.design.title : null,
  )

  const selectedItem = items.find((item) => item.instanceId === selectedId) ?? null

  const collisions = useMemo(
    () =>
      detectCollisions({
        roomWidth: dimensions.roomWidth,
        roomLength: dimensions.roomLength,
        doors,
        items,
      }),
    [dimensions.roomLength, dimensions.roomWidth, doors, items],
  )

  const blockedDoorIds = useMemo(
    () =>
      new Set(
        collisions.warnings.flatMap((warning) => (warning.doorId ? [warning.doorId] : [])),
      ),
    [collisions],
  )

  const { addItem, moveItem, rotateItem, deleteItem } = planner

  const changeView = useCallback((nextView: CameraView) => {
    setView(nextView)
    setCameraRequest((current) => current + 1)
  }, [])

  const addFurniture = useCallback(
    (preset: FurniturePreset) => {
      setSelectedId(addItem(preset, { gridSnap, wallSnap }))
    },
    [addItem, gridSnap, wallSnap],
  )

  const moveFurniture = useCallback(
    (instanceId: string, x: number, z: number) => {
      moveItem(instanceId, x, z, { gridSnap, wallSnap })
    },
    [gridSnap, moveItem, wallSnap],
  )

  const rotateSelected = useCallback(() => {
    if (selectedId) rotateItem(selectedId, { gridSnap, wallSnap })
  }, [gridSnap, rotateItem, selectedId, wallSnap])

  const deleteSelected = useCallback(() => {
    if (!selectedId) return
    deleteItem(selectedId)
    setSelectedId(null)
    setHoveredId((current) => (current === selectedId ? null : current))
  }, [deleteItem, selectedId])

  const hoverItem = useCallback((instanceId: string) => {
    setHoveredId(instanceId)
  }, [])

  const endHover = useCallback((instanceId: string) => {
    setHoveredId((current) => (current === instanceId ? null : current))
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing) return
      if (event.ctrlKey || event.metaKey || event.altKey) return

      const target = event.target
      if (target instanceof HTMLElement) {
        if (target.closest('dialog')) return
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
        if (!selectedId) return
        event.preventDefault()
        deleteSelected()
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
        doors={doors}
        windows={windows}
        warningsByItem={collisions.byItem}
        blockedDoorIds={blockedDoorIds}
        activeOpeningId={activeOpeningId}
        selectedId={selectedId}
        hoveredId={hoveredId}
        isDragging={isDragging}
        onSelectItem={setSelectedId}
        onHoverStart={hoverItem}
        onHoverEnd={endHover}
        onMoveItem={moveFurniture}
        onDraggingChange={setIsDragging}
        onCaptureReady={screenshot.registerCapture}
      />
      <RoomControlsPanel
        dimensions={dimensions}
        view={view}
        openingCount={doors.length + windows.length}
        openingsEditor={
          <OpeningsEditor
            dimensions={dimensions}
            doors={doors}
            windows={windows}
            blockedDoorIds={blockedDoorIds}
            activeId={activeOpeningId}
            onActiveChange={setActiveOpeningId}
            onAddDoor={planner.addDoor}
            onUpdateDoor={planner.updateDoor}
            onDeleteDoor={planner.deleteDoor}
            onAddWindow={planner.addWindow}
            onUpdateWindow={planner.updateWindow}
            onDeleteWindow={planner.deleteWindow}
          />
        }
        workspacePanel={
          <WorkspacePanel
            workspace={cloud.workspace}
            accountStatus={account.status}
            userEmail={account.user?.email ?? null}
            saveState={cloud.saveState}
            isOpening={cloud.isOpening}
            notice={cloud.notice}
            sessionExpired={account.sessionExpired}
            localStatus={
              <DraftNotice
                loadStatus={planner.loadStatus}
                saveStatus={planner.saveStatus}
                signedIn={account.status !== 'guest'}
              />
            }
            onSave={cloud.requestSave}
            onOpenDesigns={cloud.requestDesigns}
            onCloseDesign={() => void cloud.closeDesign()}
            onRetrySave={() => void cloud.retrySave()}
            onLogout={() => void cloud.logout()}
            onSetPublic={cloud.setPublic}
            onDismissNotice={cloud.dismissNotice}
            onDismissExpired={account.dismissExpiredNotice}
          />
        }
        onDimensionChange={planner.updateDimension}
        onViewChange={changeView}
        onDownloadImage={screenshot.download}
        imageError={screenshot.error}
      />
      <FurnitureCatalogPanel
        presets={catalog.presets}
        catalogStatus={catalog.status}
        items={items}
        selectedItem={selectedItem}
        selectedWarnings={selectedId ? collisions.byItem.get(selectedId) : undefined}
        gridSnap={gridSnap}
        wallSnap={wallSnap}
        onAdd={addFurniture}
        onToggleGridSnap={() => setGridSnap((current) => !current)}
        onToggleWallSnap={() => setWallSnap((current) => !current)}
        onRotate={rotateSelected}
        onDelete={deleteSelected}
      />
      <MobileSelectionBar item={selectedItem} onRotate={rotateSelected} onDelete={deleteSelected} />
      <AccountDialogs cloud={cloud} draft={planner.draft} />
      <CollisionBanner warnings={collisions.warnings} onSelectItem={setSelectedId} />
      <p className='sr-only' aria-live='polite'>
        Ruangan {dimensions.roomWidth} {'×'} {dimensions.roomLength} {'×'}{' '}
        {dimensions.roomHeight} sentimeter. {items.length} furnitur di ruangan.
        {selectedItem
          ? ` Item terpilih: ${selectedItem.name}, ${selectedItem.width} × ${selectedItem.depth} × ${selectedItem.height} sentimeter, rotasi ${selectedItem.rotationY} derajat.`
          : ''}
      </p>
    </main>
  )
}

export default App
