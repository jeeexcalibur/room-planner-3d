import { RoundedBox } from '@react-three/drei'
import type { FurnitureModelProps } from './modelTypes'
import { MODEL_COLORS, shadeColor } from './modelTypes'

export function NightstandModel({ width, height, depth, color }: FurnitureModelProps) {
  const legHeight = height * 0.15
  const bodyHeight = height * 0.795
  const bodyWidth = width * 0.86
  const bodyDepth = depth * 0.96
  const topHeight = height * 0.055
  const legWidth = width * 0.055
  const faceWidth = width * 0.7
  const faceHeight = height * 0.22
  const faceThickness = Math.max(0.008, depth * 0.025)
  const knobRadius = Math.min(height * 0.026, width * 0.026)

  return (
    <group>
      {[
        [-width / 2 + legWidth * 1.4, -depth / 2 + legWidth * 1.4],
        [-width / 2 + legWidth * 1.4, depth / 2 - legWidth * 1.4],
        [width / 2 - legWidth * 1.4, -depth / 2 + legWidth * 1.4],
        [width / 2 - legWidth * 1.4, depth / 2 - legWidth * 1.4],
      ].map(([x, z], index) => (
        <mesh key={`nightstand-leg-${index}`} position={[x, legHeight / 2, z]}>
          <cylinderGeometry args={[legWidth * 0.5, legWidth * 0.42, legHeight, 8]} />
          <meshStandardMaterial color={MODEL_COLORS.woodDark} roughness={0.66} metalness={0} />
        </mesh>
      ))}

      <mesh position={[0, legHeight + bodyHeight / 2, 0]}>
        <boxGeometry args={[bodyWidth, bodyHeight, bodyDepth]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0} />
      </mesh>

      {[0.34, 0.64].map((position, index) => (
        <group key={`nightstand-drawer-${index}`}>
          <mesh position={[0, height * position, depth / 2 - faceThickness / 2]}>
            <boxGeometry args={[faceWidth, faceHeight, faceThickness]} />
            <meshStandardMaterial
              color={shadeColor(color, index === 0 ? 0.9 : 0.96)}
              roughness={0.58}
              metalness={0}
            />
          </mesh>
          {[-width * 0.16, width * 0.16].map((x, knobIndex) => (
            <mesh
              key={`nightstand-knob-${index}-${knobIndex}`}
              position={[x, height * position, depth / 2 - knobRadius]}
            >
              <sphereGeometry args={[knobRadius, 12, 8]} />
              <meshStandardMaterial color={MODEL_COLORS.brass} roughness={0.3} metalness={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      <RoundedBox
        args={[width, topHeight, depth]}
        radius={topHeight * 0.35}
        smoothness={2}
        position={[0, height - topHeight / 2, 0]}
      >
        <meshStandardMaterial color={shadeColor(color, 0.82)} roughness={0.6} metalness={0} />
      </RoundedBox>
    </group>
  )
}
