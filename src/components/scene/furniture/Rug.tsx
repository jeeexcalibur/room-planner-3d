import type { FurnitureModelProps } from './modelTypes'
import { shadeColor } from './modelTypes'

export function RugModel({ width, height, depth, color }: FurnitureModelProps) {
  const border = Math.min(width, depth) * 0.055
  const fieldWidth = width - border * 2
  const fieldDepth = depth - border * 2
  const fieldHeight = height * 0.96
  const borderColor = shadeColor(color, 0.72)

  return (
    <group>
      <mesh position={[0, fieldHeight / 2, 0]}>
        <boxGeometry args={[fieldWidth, fieldHeight, fieldDepth]} />
        <meshStandardMaterial color={color} roughness={0.98} metalness={0} />
      </mesh>

      {[-1, 1].map((side) => (
        <mesh key={`rug-side-${side}`} position={[side * (width / 2 - border / 2), height / 2, 0]}>
          <boxGeometry args={[border, height, depth]} />
          <meshStandardMaterial color={borderColor} roughness={0.98} metalness={0} />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <mesh key={`rug-end-${side}`} position={[0, height / 2, side * (depth / 2 - border / 2)]}>
          <boxGeometry args={[fieldWidth, height, border]} />
          <meshStandardMaterial color={borderColor} roughness={0.98} metalness={0} />
        </mesh>
      ))}

      <mesh position={[0, height - height * 0.03, depth * 0.31]}>
        <boxGeometry args={[fieldWidth * 0.72, height * 0.06, depth * 0.018]} />
        <meshStandardMaterial color={shadeColor(color, 0.88)} roughness={0.98} metalness={0} />
      </mesh>
    </group>
  )
}
