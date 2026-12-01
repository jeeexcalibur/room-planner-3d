import { RoundedBox } from '@react-three/drei'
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
        <meshStandardMaterial color={MODEL_COLORS.woodDark} roughness={0.66} metalness={0} />
      </mesh>

      <RoundedBox
        args={[width * 0.98, bodyHeight, depth * 0.92]}
        radius={0.01}
        smoothness={2}
        position={[0, plinthHeight + bodyHeight / 2, 0]}
      >
        <meshStandardMaterial color={color} roughness={0.6} metalness={0} />
      </RoundedBox>

      <RoundedBox
        args={[width, topHeight, depth]}
        radius={Math.min(0.008, topHeight * 0.45)}
        smoothness={2}
        position={[0, height - topHeight / 2, 0]}
      >
        <meshStandardMaterial color={shadeColor(color, 0.82)} roughness={0.6} metalness={0} />
      </RoundedBox>

      {[-doorCenter, doorCenter].map((x, index) => (
        <group key={`wardrobe-door-${index}`}>
          <RoundedBox
            args={[doorWidth, doorHeight, doorThickness]}
            radius={doorThickness * 0.4}
            smoothness={2}
            position={[x, height * 0.48, depth / 2 - doorThickness / 2]}
          >
            <meshStandardMaterial
              color={shadeColor(color, index === 0 ? 0.94 : 0.88)}
              roughness={0.58}
              metalness={0}
            />
          </RoundedBox>
          <mesh
            position={[
              index === 0 ? -width * 0.055 : width * 0.055,
              height * 0.55,
              depth / 2 - handleRadius,
            ]}
          >
            <cylinderGeometry args={[handleRadius, handleRadius, height * 0.12, 10]} />
            <meshStandardMaterial color={MODEL_COLORS.brass} roughness={0.3} metalness={0.85} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, plinthHeight + bodyHeight * 0.5, depth / 2 - depth * 0.02]}>
        <boxGeometry args={[width * 0.012, bodyHeight * 0.8, depth * 0.012]} />
        <meshStandardMaterial color={MODEL_COLORS.woodDark} roughness={0.66} metalness={0} />
      </mesh>
    </group>
  )
}
