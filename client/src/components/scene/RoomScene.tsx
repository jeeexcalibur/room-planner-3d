import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useRef } from 'react'
import type { FurnitureItem } from '../../types/furniture'
import type { Door, RoomWindow } from '../../types/layout'
import type { CameraView, RoomDimensions } from '../../types/room'
import { CAMERA_FOV } from '../../utils/camera'
import { CameraRig } from './CameraRig'
import type { SceneCapture } from './CaptureBridge'
import { CaptureBridge } from './CaptureBridge'
import { DoorMesh } from './DoorMesh'
import { FurnitureLayer } from './FurnitureLayer'
import { Room } from './Room'
import { WallLabels } from './WallLabels'
import { WindowMesh } from './WindowMesh'

interface RoomSceneProps {
  dimensions: RoomDimensions
  view: CameraView
  requestKey: number
  items: FurnitureItem[]
  doors: Door[]
  windows: RoomWindow[]
  warningsByItem: Map<string, string[]>
  blockedDoorIds: Set<string>
  activeOpeningId: string | null
  selectedId: string | null
  hoveredId: string | null
  isDragging: boolean
  onSelectItem: (instanceId: string | null) => void
  onHoverStart: (instanceId: string) => void
  onHoverEnd: (instanceId: string) => void
  /** Tidak diisi di viewer read-only, sehingga furnitur hanya bisa dipilih, tidak diseret. */
  onMoveItem?: (instanceId: string, x: number, z: number) => void
  onDraggingChange?: (isDragging: boolean) => void
  onCaptureReady?: (capture: SceneCapture | null) => void
}

export function RoomScene({
  dimensions,
  view,
  requestKey,
  items,
  doors,
  windows,
  warningsByItem,
  blockedDoorIds,
  activeOpeningId,
  selectedId,
  hoveredId,
  isDragging,
  onSelectItem,
  onHoverStart,
  onHoverEnd,
  onMoveItem,
  onDraggingChange,
  onCaptureReady,
}: RoomSceneProps) {
  const hoverCursor = onMoveItem ? 'cursor-grab' : 'cursor-pointer'
  const cancelCameraMove = useRef(false)

  return (
    <div
      className={`absolute inset-0 z-0 touch-none select-none ${
        isDragging ? 'cursor-grabbing' : hoveredId ? hoverCursor : ''
      }`}
    >
      <Canvas
        flat
        dpr={[1, 1.75]}
        camera={{ position: [3.4, 3.6, 4.2], fov: CAMERA_FOV, near: 0.1, far: 200 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach='background' args={['#e8e2d6']} />
        <ambientLight color='#fff7ea' intensity={0.48} />
        <hemisphereLight args={['#fffaf2', '#837768', 0.95]} />
        <directionalLight color='#fff3dd' position={[5.5, 9, 5]} intensity={1.18} />
        <directionalLight color='#e4ebeb' position={[-5, 6, -5]} intensity={0.34} />
        <directionalLight color='#fff8ec' position={[0, 4, 8]} intensity={0.22} />

        <Room dimensions={dimensions} onFloorPointerDown={() => onSelectItem(null)} />
        <WallLabels dimensions={dimensions} />
        {doors.map((door) => (
          <DoorMesh
            key={door.id}
            door={door}
            dimensions={dimensions}
            isBlocked={blockedDoorIds.has(door.id)}
            isActive={door.id === activeOpeningId}
          />
        ))}
        {windows.map((opening) => (
          <WindowMesh
            key={opening.id}
            opening={opening}
            dimensions={dimensions}
            isActive={opening.id === activeOpeningId}
          />
        ))}
        <FurnitureLayer
          items={items}
          selectedId={selectedId}
          hoveredId={hoveredId}
          warningsByItem={warningsByItem}
          onSelectItem={onSelectItem}
          onHoverStart={onHoverStart}
          onHoverEnd={onHoverEnd}
          onMoveItem={onMoveItem}
          onDraggingChange={onDraggingChange}
        />
        <CameraRig
          dimensions={dimensions}
          requestKey={requestKey}
          view={view}
          cancelSignalRef={cancelCameraMove}
        />

        {onCaptureReady && <CaptureBridge onReady={onCaptureReady} />}

        <OrbitControls
          makeDefault
          enabled={!isDragging}
          enableDamping
          dampingFactor={0.08}
          minDistance={1.2}
          maxDistance={80}
          minPolarAngle={0.000001}
          maxPolarAngle={Math.PI / 2 - 0.02}
          rotateSpeed={0.65}
          zoomSpeed={0.85}
          panSpeed={0.7}
          screenSpacePanning={false}
          onStart={() => {
            cancelCameraMove.current = true
          }}
        />
      </Canvas>
    </div>
  )
}
