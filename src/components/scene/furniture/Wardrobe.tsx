import type { FurnitureModelProps } from './modelTypes'
import { MODEL_COLORS, shadeColor } from './modelTypes'

export function WardrobeModel({ width, height, depth, color }: FurnitureModelProps) {
  const plinthHeight = height * 0.04
  const bodyHeight = height * 0.93
  const topHeight = height * 0.03
  const doorHeight = height * 0.78
  const doorWidth = width * 0.43
  const doorGap = width * 0.02
  const doorThickness = Math.max(0.012, depth * 0.032)
  const doorCenter = doorGap / 2 + doorWidth / 2
  const handleRadius = Math.min(0.011, width * 0.014)

  return (
    <group>
      <mesh position={[0, plinthHeight / 2, 0]}>
        <boxGeometry args={[width * 0.9, plinthHeight, depth * 0.86]} />
        <meshStandardMaterial color={MODEL_COLORS.woodDark} roughness={0.84} metalness={0} />
      </mesh>

      <mesh position={[0, plinthHeight + bodyHeight / 2, 0]}>
        <boxGeometry args={[width * 0.98, bodyHeight, depth * 0.92]} />
        <meshStandardMaterial color={color} roughness={0.76} metalness={0} />
      </mesh>

      <mesh position={[0, height - topHeight / 2, 0]}>
        <boxGeometry args={[width, topHeight, depth]} />
        <meshStandardMaterial color={shadeColor(color, 0.82)} roughness={0.72} metalness={0} />
      </mesh>

      {[-doorCenter, doorCenter].map((x, index) => (
        <group key={`wardrobe-door-${index}`}>
          <mesh position={[x, height * 0.48, depth / 2 - doorThickness / 2]}>
            <boxGeometry args={[doorWidth, doorHeight, doorThickness]} />
            <meshStandardMaterial
              color={shadeColor(color, index === 0 ? 0.94 : 0.88)}
              roughness={0.74}
              metalness={0}
            />
          </mesh>
          <mesh
            position={[
              index === 0 ? -width * 0.055 : width * 0.055,
              height * 0.55,
              depth / 2 - handleRadius,
            ]}
          >
            <cylinderGeometry args={[handleRadius, handleRadius, height * 0.12, 10]} />
            <meshStandardMaterial color={MODEL_COLORS.brass} roughness={0.38} metalness={0.45} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, plinthHeight + bodyHeight * 0.5, depth / 2 - depth * 0.02]}>
        <boxGeometry args={[width * 0.012, bodyHeight * 0.8, depth * 0.012]} />
        <meshStandardMaterial color={MODEL_COLORS.woodDark} roughness={0.8} metalness={0} />
      </mesh>
    </group>
  )
}
