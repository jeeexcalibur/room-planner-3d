import { Html, Line } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { FurnitureItem } from '../../types/furniture'
import { cmToMeters } from '../../utils/units'
import { FurnitureModel } from './furniture/FurnitureModel'

interface FurnitureItemMeshProps {
  item: FurnitureItem
  isSelected: boolean
  isHovered: boolean
  onSelect: (instanceId: string) => void
  onHoverStart: (instanceId: string) => void
  onHoverEnd: (instanceId: string) => void
  onDragStart: (item: FurnitureItem, event: ThreeEvent<PointerEvent>) => void
}

const SHADOW_VERTEX_SHADER = `
varying vec2 vShadowUv;

void main() {
  vShadowUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const SHADOW_FRAGMENT_SHADER = `
varying vec2 vShadowUv;

void main() {
  float distanceFromCenter = distance(vShadowUv, vec2(0.5));
  float alpha = smoothstep(0.5, 0.16, distanceFromCenter) * 0.2;
  gl_FragColor = vec4(0.16, 0.12, 0.09, alpha);
}
`

const FURNITURE_SHADOW_MATERIAL = new THREE.ShaderMaterial({
  vertexShader: SHADOW_VERTEX_SHADER,
  fragmentShader: SHADOW_FRAGMENT_SHADER,
  transparent: true,
  depthWrite: false,
})

interface FloorShadowProps {
  width: number
  depth: number
}

function FloorShadow({ width, depth }: FloorShadowProps) {
  return (
    <mesh
      position={[0, 0.0025, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      raycast={() => undefined}
      renderOrder={1}
    >
      <planeGeometry args={[width * 1.12, depth * 1.12]} />
      <primitive object={FURNITURE_SHADOW_MATERIAL} attach='material' />
    </mesh>
  )
}

export function FurnitureItemMesh({
  item,
  isSelected,
  isHovered,
  onSelect,
  onHoverStart,
  onHoverEnd,
  onDragStart,
}: FurnitureItemMeshProps) {
  const width = cmToMeters(item.width)
  const height = cmToMeters(item.height)
  const depth = cmToMeters(item.depth)
  const rotation = (item.rotationY * Math.PI) / 180
  const showOutline = isSelected || isHovered
  const outlineColor = isSelected ? '#a24627' : '#6f6659'

  const outlinePoints = useMemo(() => {
    const padding = Math.min(0.025, Math.min(width, depth) * 0.035)
    const halfWidth = width / 2 + padding
    const halfDepth = depth / 2 + padding
    const y = 0.008

    return [
      new THREE.Vector3(-halfWidth, y, -halfDepth),
      new THREE.Vector3(halfWidth, y, -halfDepth),
      new THREE.Vector3(halfWidth, y, halfDepth),
      new THREE.Vector3(-halfWidth, y, halfDepth),
      new THREE.Vector3(-halfWidth, y, -halfDepth),
    ]
  }, [depth, width])

  return (
    <group position={[cmToMeters(item.x), 0, cmToMeters(item.z)]} rotation={[0, rotation, 0]}>
      <FloorShadow width={width} depth={depth} />

      <FurnitureModel
        furnitureId={item.furnitureId}
        width={width}
        height={height}
        depth={depth}
        color={item.color}
      />

      {showOutline && (
        <Line
          points={outlinePoints}
          color={outlineColor}
          lineWidth={isSelected ? 2 : 1.25}
          transparent
          opacity={isSelected ? 0.95 : 0.55}
          depthWrite={false}
          renderOrder={3}
          raycast={() => undefined}
        />
      )}

      <mesh
        position={[0, height / 2, 0]}
        onPointerDown={(event) => {
          event.stopPropagation()
          if (event.button !== 0) return
          onSelect(item.instanceId)
          onDragStart(item, event)
        }}
        onPointerOver={(event) => {
          event.stopPropagation()
          onHoverStart(item.instanceId)
        }}
        onPointerOut={(event) => {
          event.stopPropagation()
          onHoverEnd(item.instanceId)
        }}
      >
        <boxGeometry args={[width, height, depth]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {showOutline && (
        <Html
          position={[0, height + 0.18, 0]}
          center
          zIndexRange={[40, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`whitespace-nowrap rounded-md border bg-surface/95 px-2.5 py-1.5 text-center shadow-[0_8px_20px_-14px_rgba(38,34,29,0.7)] ${
              isSelected ? 'border-accent/60' : 'border-line-strong'
            }`}
          >
            <p className='text-[11px] font-semibold leading-tight text-ink'>{item.name}</p>
            <p className='mt-0.5 text-[10px] leading-tight tabular-nums text-muted'>
              {item.width} {'\u00D7'} {item.depth} {'\u00D7'} {item.height} cm
            </p>
          </div>
        </Html>
      )}
    </group>
  )
}
