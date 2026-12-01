import type { RoomWindow } from '../../types/layout'
import type { RoomDimensions } from '../../types/room'
import { cmToMeters } from '../../utils/units'
import { getWallFrame, pointOnWall } from '../../utils/walls'
import { SCENE_COLORS, WALL_THICKNESS_CM } from './sceneConstants'

interface WindowMeshProps {
  opening: RoomWindow
  dimensions: RoomDimensions
  isActive: boolean
}

const FRAME_CM = 4

export function WindowMesh({ opening, dimensions, isActive }: WindowMeshProps) {
  const frame = getWallFrame(opening.wall, dimensions.roomWidth, dimensions.roomLength)
  const rotationY = frame.along.x !== 0 ? 0 : Math.PI / 2
  const center = pointOnWall(frame, opening.offset + opening.width / 2, -WALL_THICKNESS_CM / 2)
  const x = cmToMeters(center.x)
  const z = cmToMeters(center.z)
  const width = cmToMeters(opening.width)
  const height = cmToMeters(opening.height)
  const sill = cmToMeters(opening.sillHeight)
  const bar = cmToMeters(FRAME_CM)
  const depth = cmToMeters(WALL_THICKNESS_CM + 2)
  const frameColor = isActive ? SCENE_COLORS.accent : SCENE_COLORS.windowFrame

  const bars: { key: string; position: [number, number]; size: [number, number] }[] = [
    { key: 'bottom', position: [0, sill + bar / 2], size: [width, bar] },
    { key: 'top', position: [0, sill + height - bar / 2], size: [width, bar] },
    { key: 'left', position: [-width / 2 + bar / 2, sill + height / 2], size: [bar, height] },
    { key: 'right', position: [width / 2 - bar / 2, sill + height / 2], size: [bar, height] },
    { key: 'mullion', position: [0, sill + height / 2], size: [bar * 0.6, height - bar * 2] },
  ]

  return (
    <group position={[x, 0, z]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, sill + height / 2, 0]} raycast={() => undefined} renderOrder={2}>
        <boxGeometry args={[width - bar, height - bar, 0.01]} />
        <meshStandardMaterial
          color={SCENE_COLORS.glass}
          transparent
          opacity={0.42}
          roughness={0.15}
          metalness={0}
          depthWrite={false}
        />
      </mesh>
      {bars.map((entry) => (
        <mesh
          key={entry.key}
          position={[entry.position[0], entry.position[1], 0]}
          raycast={() => undefined}
        >
          <boxGeometry args={[entry.size[0], entry.size[1], depth]} />
          <meshStandardMaterial color={frameColor} roughness={0.7} metalness={0} />
        </mesh>
      ))}
    </group>
  )
}
