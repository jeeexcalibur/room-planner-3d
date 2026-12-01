import { Html, Line } from '@react-three/drei'
import { type ThreeEvent, useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { FurnitureItem } from '../../types/furniture'
import { cmToMeters } from '../../utils/units'
import { FurnitureModel } from './furniture/FurnitureModel'
import { SCENE_COLORS } from './sceneConstants'

interface FurnitureItemMeshProps {
  item: FurnitureItem
  isSelected: boolean
  isHovered: boolean
  warnings: string[] | undefined
  onSelect: (instanceId: string) => void
  onHoverStart: (instanceId: string) => void
  onHoverEnd: (instanceId: string) => void
  /** Tidak diisi di viewer read-only: klik hanya memilih item. */
  onDragStart?: (item: FurnitureItem, event: ThreeEvent<PointerEvent>) => void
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

const COLLISION_EMISSIVE = new THREE.Color(SCENE_COLORS.danger)
const NO_EMISSIVE = new THREE.Color(0x000000)

// Model tersusun dari banyak sub-mesh dengan material masing-masing; emissive dan bayangan tidak
// pernah diatur lewat props, jadi aman di-override langsung tanpa bentrok dengan render R3F.
function prepareModel(root: THREE.Object3D, isColliding: boolean, castsShadow: boolean) {
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    object.castShadow = castsShadow
    object.receiveShadow = true
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) {
      if (!(material instanceof THREE.MeshStandardMaterial)) continue
      material.emissive.copy(isColliding ? COLLISION_EMISSIVE : NO_EMISSIVE)
      material.emissiveIntensity = isColliding ? 0.42 : 1
    }
  })
}

export function FurnitureItemMesh({
  item,
  isSelected,
  isHovered,
  warnings,
  onSelect,
  onHoverStart,
  onHoverEnd,
  onDragStart,
}: FurnitureItemMeshProps) {
  const width = cmToMeters(item.width)
  const height = cmToMeters(item.height)
  const depth = cmToMeters(item.depth)
  const rotation = (item.rotationY * Math.PI) / 180
  const isColliding = Boolean(warnings?.length)
  const showOutline = isSelected || isHovered || isColliding
  const outlineColor = isColliding
    ? SCENE_COLORS.danger
    : isSelected
      ? SCENE_COLORS.accent
      : SCENE_COLORS.muted
  const modelRef = useRef<THREE.Group>(null)
  const invalidate = useThree((state) => state.invalidate)

  // Tanpa deps: sub-mesh bisa berganti saat model/ukuran berubah, jadi diulang tiap render.
  // Karpet tidak memberi bayangan karena tingginya hanya beberapa milimeter.
  useLayoutEffect(() => {
    if (!modelRef.current) return
    prepareModel(modelRef.current, isColliding, item.furnitureId !== 'rug')
    invalidate()
  })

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

      {isColliding && (
        <mesh
          position={[0, 0.005, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => undefined}
          renderOrder={2}
        >
          <planeGeometry args={[width, depth]} />
          <meshBasicMaterial
            color={SCENE_COLORS.danger}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
      )}

      <group ref={modelRef}>
        <FurnitureModel
          furnitureId={item.furnitureId}
          width={width}
          height={height}
          depth={depth}
          color={item.color}
        />
      </group>

      {showOutline && (
        <Line
          points={outlinePoints}
          color={outlineColor}
          lineWidth={isSelected || isColliding ? 2 : 1.25}
          transparent
          opacity={isSelected || isColliding ? 0.95 : 0.55}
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
          onDragStart?.(item, event)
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

      {(isSelected || isHovered) && (
        <Html
          position={[0, height + 0.18, 0]}
          center
          zIndexRange={[40, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`whitespace-nowrap rounded-md border bg-surface/95 px-2.5 py-1.5 text-center shadow-[0_8px_20px_-14px_rgba(38,34,29,0.7)] ${
              isColliding ? 'border-danger' : isSelected ? 'border-accent/60' : 'border-line-strong'
            }`}
          >
            <p className='text-[11px] font-semibold leading-tight text-ink'>{item.name}</p>
            <p className='mt-0.5 text-[10px] leading-tight tabular-nums text-muted'>
              {item.width} {'\u00D7'} {item.depth} {'\u00D7'} {item.height} cm
            </p>
            {warnings?.map((warning) => (
              <p key={warning} className='mt-1 text-[10px] font-semibold leading-tight text-danger'>
                {warning}
              </p>
            ))}
          </div>
        </Html>
      )}
    </group>
  )
}
