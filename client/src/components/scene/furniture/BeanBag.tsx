import { Vector2 } from 'three'
import type { FurnitureModelProps } from './modelTypes'
import { shadeColor } from './modelTypes'

const BEANBAG_PROFILE = [
  new Vector2(0, 0),
  new Vector2(0.3, 0),
  new Vector2(0.43, 0.05),
  new Vector2(0.5, 0.27),
  new Vector2(0.49, 0.44),
  new Vector2(0.42, 0.64),
  new Vector2(0.3, 0.81),
  new Vector2(0.15, 0.94),
  new Vector2(0, 1),
]

export function BeanBagModel({ width, height, depth, color }: FurnitureModelProps) {
  return (
    <group>
      <mesh scale={[width, height, depth]}>
        <latheGeometry args={[BEANBAG_PROFILE, 32]} />
        <meshStandardMaterial color={color} roughness={0.98} metalness={0} />
      </mesh>

      <mesh
        position={[0, height * 0.62, -depth * 0.3]}
        scale={[width * 0.56, height * 0.32, depth * 0.34]}
      >
        <sphereGeometry args={[0.5, 24, 16]} />
        <meshStandardMaterial color={shadeColor(color, 0.88)} roughness={0.98} metalness={0} />
      </mesh>
    </group>
  )
}
