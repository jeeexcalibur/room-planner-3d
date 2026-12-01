import { Line } from '@react-three/drei'
import { useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { Door } from '../../types/layout'
import { DOOR_VISUAL_HEIGHT_CM } from '../../types/layout'
import type { RoomDimensions } from '../../types/room'
import { cmToMeters } from '../../utils/units'
import { getDoorSwing, getSwingArcPoints, getWallFrame, pointOnWall } from '../../utils/walls'
import { SCENE_COLORS, WALL_THICKNESS_CM } from './sceneConstants'

interface DoorMeshProps {
  door: Door
  dimensions: RoomDimensions
  isBlocked: boolean
  isActive: boolean
}

const FRAME_CM = 4
const FLOOR_Y = 0.006

function toVector(point: { x: number; z: number }, y = FLOOR_Y) {
  return new THREE.Vector3(cmToMeters(point.x), y, cmToMeters(point.z))
}

export function DoorMesh({ door, dimensions, isBlocked, isActive }: DoorMeshProps) {
  const { roomWidth, roomLength, roomHeight } = dimensions
  const frame = getWallFrame(door.wall, roomWidth, roomLength)
  const doorHeight = cmToMeters(Math.min(DOOR_VISUAL_HEIGHT_CM, roomHeight - 10))
  const depth = cmToMeters(WALL_THICKNESS_CM + 2)
  const rotationY = frame.along.x !== 0 ? 0 : Math.PI / 2
  const wallCenterOffset = -WALL_THICKNESS_CM / 2
  const isInward = door.swingDirection === 'inward'

  const center = pointOnWall(frame, door.offset + door.width / 2, wallCenterOffset)
  const leftJamb = pointOnWall(frame, door.offset - FRAME_CM / 2, wallCenterOffset)
  const rightJamb = pointOnWall(frame, door.offset + door.width + FRAME_CM / 2, wallCenterOffset)
  const handleAlong = door.hingeSide === 'left' ? door.offset + door.width - 9 : door.offset + 9
  const handle = pointOnWall(frame, handleAlong, isInward ? 1.5 : -WALL_THICKNESS_CM - 1.5)

  const swingPoints = useMemo(() => {
    const swing = getDoorSwing(door, roomWidth, roomLength)
    const arc = getSwingArcPoints(swing)
    return {
      hinge: toVector(swing.hinge),
      arc: arc.map((point) => toVector(point)),
      closedEnd: toVector(arc[0]),
      openEnd: toVector(arc[arc.length - 1]),
    }
  }, [door, roomLength, roomWidth])

  const fanGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const vertices: number[] = []
    const { hinge, arc } = swingPoints
    for (let index = 0; index < arc.length - 1; index += 1) {
      vertices.push(hinge.x, hinge.y, hinge.z)
      vertices.push(arc[index].x, arc[index].y, arc[index].z)
      vertices.push(arc[index + 1].x, arc[index + 1].y, arc[index + 1].z)
    }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    return geometry
  }, [swingPoints])

  useLayoutEffect(() => () => fanGeometry.dispose(), [fanGeometry])

  const zoneColor = isBlocked ? SCENE_COLORS.danger : SCENE_COLORS.accent
  const leafColor = isActive ? SCENE_COLORS.accent : SCENE_COLORS.doorLeaf

  return (
    <group>
      <mesh
        position={[cmToMeters(center.x), doorHeight / 2, cmToMeters(center.z)]}
        rotation={[0, rotationY, 0]}
        raycast={() => undefined}
      >
        <boxGeometry args={[cmToMeters(door.width) - 0.006, doorHeight - 0.004, depth * 0.6]} />
        {/* Daun pintu dibuat tembus pandang: pintu di dinding dekat kamera tidak boleh menutupi isi kamar. */}
        <meshStandardMaterial
          color={leafColor}
          roughness={0.6}
          metalness={0}
          transparent
          opacity={isActive ? 0.72 : 0.42}
          depthWrite={false}
        />
      </mesh>

      {[leftJamb, rightJamb].map((jamb, index) => (
        <mesh
          key={`jamb-${index}`}
          position={[cmToMeters(jamb.x), doorHeight / 2, cmToMeters(jamb.z)]}
          rotation={[0, rotationY, 0]}
          raycast={() => undefined}
        >
          <boxGeometry args={[cmToMeters(FRAME_CM), doorHeight, depth]} />
          <meshStandardMaterial color={SCENE_COLORS.doorFrame} roughness={0.8} metalness={0} />
        </mesh>
      ))}

      <mesh
        position={[cmToMeters(center.x), doorHeight + cmToMeters(FRAME_CM) / 2, cmToMeters(center.z)]}
        rotation={[0, rotationY, 0]}
        raycast={() => undefined}
      >
        <boxGeometry args={[cmToMeters(door.width + FRAME_CM * 2), cmToMeters(FRAME_CM), depth]} />
        <meshStandardMaterial color={SCENE_COLORS.doorFrame} roughness={0.8} metalness={0} />
      </mesh>

      <mesh
        position={[cmToMeters(handle.x), doorHeight * 0.5, cmToMeters(handle.z)]}
        raycast={() => undefined}
      >
        <sphereGeometry args={[0.022, 12, 8]} />
        <meshStandardMaterial color='#b78956' roughness={0.3} metalness={0.85} />
      </mesh>

      {isInward ? (
        <>
          <mesh geometry={fanGeometry} raycast={() => undefined} renderOrder={1}>
            <meshBasicMaterial
              color={zoneColor}
              transparent
              opacity={isBlocked ? 0.24 : 0.12}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <Line
            points={swingPoints.arc}
            color={zoneColor}
            lineWidth={1.6}
            transparent
            opacity={0.9}
            depthWrite={false}
            renderOrder={2}
            raycast={() => undefined}
          />
          <Line
            points={[swingPoints.hinge, swingPoints.openEnd]}
            color={zoneColor}
            lineWidth={1.6}
            transparent
            opacity={0.9}
            depthWrite={false}
            renderOrder={2}
            raycast={() => undefined}
          />
        </>
      ) : (
        <Line
          points={[swingPoints.hinge, ...swingPoints.arc, swingPoints.hinge]}
          color={SCENE_COLORS.muted}
          lineWidth={1}
          dashed
          dashSize={0.06}
          gapSize={0.05}
          transparent
          opacity={0.6}
          depthWrite={false}
          raycast={() => undefined}
        />
      )}
    </group>
  )
}
