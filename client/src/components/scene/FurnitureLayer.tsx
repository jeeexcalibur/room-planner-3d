import { useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { FurnitureItem } from '../../types/furniture'
import { CM_PER_METER } from '../../utils/units'
import { FurnitureItemMesh } from './FurnitureItemMesh'

interface DragState {
  instanceId: string
  offsetX: number
  offsetZ: number
}

interface FurnitureLayerProps {
  items: FurnitureItem[]
  selectedId: string | null
  hoveredId: string | null
  warningsByItem: Map<string, string[]>
  onSelectItem: (instanceId: string | null) => void
  onHoverStart: (instanceId: string) => void
  onHoverEnd: (instanceId: string) => void
  /** Tanpa onMoveItem furnitur tidak bisa diseret (viewer read-only). */
  onMoveItem?: (instanceId: string, x: number, z: number) => void
  onDraggingChange?: (isDragging: boolean) => void
}

const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

export function FurnitureLayer({
  items,
  selectedId,
  hoveredId,
  warningsByItem,
  onSelectItem,
  onHoverStart,
  onHoverEnd,
  onMoveItem,
  onDraggingChange,
}: FurnitureLayerProps) {
  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)
  const raycaster = useRef(new THREE.Raycaster())
  const dragRef = useRef<DragState | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)
  const onMoveRef = useRef(onMoveItem)
  const onDraggingChangeRef = useRef(onDraggingChange)

  useEffect(() => {
    onMoveRef.current = onMoveItem
  }, [onMoveItem])

  useEffect(() => {
    onDraggingChangeRef.current = onDraggingChange
  }, [onDraggingChange])

  useEffect(() => {
    return () => {
      cleanupRef.current?.()
      cleanupRef.current = null
      dragRef.current = null
    }
  }, [])

  const getFloorPoint = (clientX: number, clientY: number) => {
    const rect = gl.domElement.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null

    const pointer = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    )
    raycaster.current.setFromCamera(pointer, camera)
    const point = new THREE.Vector3()
    return raycaster.current.ray.intersectPlane(FLOOR_PLANE, point) ? point : null
  }

  const endDrag = () => {
    if (!dragRef.current) return

    dragRef.current = null
    cleanupRef.current?.()
    cleanupRef.current = null
    onDraggingChangeRef.current?.(false)
  }

  const beginDrag = (item: FurnitureItem, event: ThreeEvent<PointerEvent>) => {
    endDrag()

    const point = getFloorPoint(event.nativeEvent.clientX, event.nativeEvent.clientY)
    if (!point) return

    dragRef.current = {
      instanceId: item.instanceId,
      offsetX: item.x - point.x * CM_PER_METER,
      offsetZ: item.z - point.z * CM_PER_METER,
    }
    onDraggingChangeRef.current?.(true)

    const handleMove = (moveEvent: PointerEvent) => {
      const drag = dragRef.current
      if (!drag) return

      const nextPoint = getFloorPoint(moveEvent.clientX, moveEvent.clientY)
      if (!nextPoint) return

      onMoveRef.current?.(
        drag.instanceId,
        nextPoint.x * CM_PER_METER + drag.offsetX,
        nextPoint.z * CM_PER_METER + drag.offsetZ,
      )
      if (moveEvent.cancelable) moveEvent.preventDefault()
    }

    const handleEnd = () => {
      endDrag()
    }

    window.addEventListener('pointermove', handleMove, { passive: false })
    window.addEventListener('pointerup', handleEnd)
    window.addEventListener('pointercancel', handleEnd)
    window.addEventListener('blur', handleEnd)

    cleanupRef.current = () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleEnd)
      window.removeEventListener('pointercancel', handleEnd)
      window.removeEventListener('blur', handleEnd)
    }
  }

  const orderedItems = [...items].sort(
    (a, b) => Number(b.isFloorRug) - Number(a.isFloorRug),
  )

  return (
    <group>
      {orderedItems.map((item) => (
        <FurnitureItemMesh
          key={item.instanceId}
          item={item}
          isSelected={item.instanceId === selectedId}
          isHovered={item.instanceId === hoveredId}
          warnings={warningsByItem.get(item.instanceId)}
          onSelect={onSelectItem}
          onHoverStart={onHoverStart}
          onHoverEnd={onHoverEnd}
          onDragStart={onMoveItem ? beginDrag : undefined}
        />
      ))}
    </group>
  )
}
