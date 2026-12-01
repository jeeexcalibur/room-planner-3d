import { Edges, Grid, Line } from '@react-three/drei'
import * as THREE from 'three'
import type { RoomDimensions } from '../../types/room'
import { cmToMeters } from '../../utils/units'
import { WALL_THICKNESS_CM } from './sceneConstants'

const WALL_THICKNESS = cmToMeters(WALL_THICKNESS_CM)
const WALL_COLOR = '#e2d8c8'
const WALL_OPACITY = 0.15
const WALL_EDGE_COLOR = '#8b7f6f'
const FLOOR_COLOR = '#e4d9c7'
const FLOOR_EDGE_COLOR = '#8b7f6f'
const GRID_CELL_COLOR = '#cdbfa9'
const GRID_SECTION_COLOR = '#ab9c86'

interface WallProps {
  position: [number, number, number]
  size: [number, number, number]
}

interface RoomProps {
  dimensions: RoomDimensions
  onFloorPointerDown?: () => void
}

function Wall({ position, size }: WallProps) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={WALL_COLOR}
        transparent
        opacity={WALL_OPACITY}
        roughness={0.82}
        metalness={0}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
      <Edges
        color={WALL_EDGE_COLOR}
        threshold={20}
        lineWidth={1}
        transparent
        opacity={0.68}
      />
    </mesh>
  )
}

export function Room({ dimensions, onFloorPointerDown }: RoomProps) {
  const width = cmToMeters(dimensions.roomWidth)
  const length = cmToMeters(dimensions.roomLength)
  const height = cmToMeters(dimensions.roomHeight)
  const halfWidth = width / 2
  const halfLength = length / 2
  const halfWall = WALL_THICKNESS / 2
  const floorOutline: [number, number, number][] = [
    [-halfWidth, 0.008, -halfLength],
    [halfWidth, 0.008, -halfLength],
    [halfWidth, 0.008, halfLength],
    [-halfWidth, 0.008, halfLength],
    [-halfWidth, 0.008, -halfLength],
  ]

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerDown={
          onFloorPointerDown
            ? (event) => {
                if (event.button !== 0) return
                event.stopPropagation()
                onFloorPointerDown()
              }
            : undefined
        }
      >
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color={FLOOR_COLOR} roughness={0.96} metalness={0} />
      </mesh>

      <Grid
        position={[0, 0.004, 0]}
        args={[width, length]}
        cellSize={0.5}
        cellThickness={0.45}
        cellColor={GRID_CELL_COLOR}
        sectionSize={1}
        sectionThickness={0.8}
        sectionColor={GRID_SECTION_COLOR}
        fadeDistance={Math.max(width, length) * 3 + 8}
        fadeStrength={0.5}
        side={THREE.DoubleSide}
      />

      <Line
        points={floorOutline}
        color={FLOOR_EDGE_COLOR}
        lineWidth={1.3}
        transparent
        opacity={0.62}
      />

      {/* Offset walls outward by half thickness so inner faces sit at exact +/- halfWidth and +/- halfLength. */}
      <Wall
        position={[0, height / 2, -halfLength - halfWall]}
        size={[width + WALL_THICKNESS * 2, height, WALL_THICKNESS]}
      />
      <Wall
        position={[0, height / 2, halfLength + halfWall]}
        size={[width + WALL_THICKNESS * 2, height, WALL_THICKNESS]}
      />
      <Wall
        position={[-halfWidth - halfWall, height / 2, 0]}
        size={[WALL_THICKNESS, height, length]}
      />
      <Wall
        position={[halfWidth + halfWall, height / 2, 0]}
        size={[WALL_THICKNESS, height, length]}
      />
    </group>
  )
}
