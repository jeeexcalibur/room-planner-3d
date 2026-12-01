import type { FurnitureModelProps } from './modelTypes'
import { MODEL_COLORS, shadeColor } from './modelTypes'

export function MiniFridgeModel({ width, height, depth, color }: FurnitureModelProps) {
  const footHeight = height * 0.03
  const bodyHeight = height - footHeight
  const doorThickness = Math.max(0.01, depth * 0.04)
  const seamY = footHeight + bodyHeight * 0.72
  const handleRadius = Math.min(0.009, width * 0.02)

  return (
    <group>
      <mesh position={[0, footHeight / 2, 0]}>
        <boxGeometry args={[width * 0.9, footHeight, depth * 0.86]} />
        <meshStandardMaterial color={MODEL_COLORS.metalDark} roughness={0.5} metalness={0.55} />
      </mesh>

      <mesh position={[0, footHeight + bodyHeight / 2, -doorThickness / 2]}>
        <boxGeometry args={[width, bodyHeight, depth - doorThickness]} />
        <meshStandardMaterial color={color} roughness={0.34} metalness={0.05} />
      </mesh>

      {[
        { y: footHeight + (seamY - footHeight) / 2, h: seamY - footHeight - 0.006 },
        { y: seamY + (height - seamY) / 2, h: height - seamY - 0.006 },
      ].map((door, index) => (
        <mesh key={`fridge-door-${index}`} position={[0, door.y, depth / 2 - doorThickness / 2]}>
          <boxGeometry args={[width * 0.98, door.h, doorThickness]} />
          <meshStandardMaterial color={shadeColor(color, 1.04)} roughness={0.3} metalness={0.05} />
        </mesh>
      ))}

      <mesh position={[width * 0.38, seamY - height * 0.12, depth / 2 + handleRadius]}>
        <cylinderGeometry args={[handleRadius, handleRadius, height * 0.16, 10]} />
        <meshStandardMaterial color={MODEL_COLORS.metal} roughness={0.32} metalness={0.8} />
      </mesh>
    </group>
  )
}
