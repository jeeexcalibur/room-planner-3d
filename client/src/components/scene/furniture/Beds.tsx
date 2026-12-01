import { RoundedBox } from '@react-three/drei'
import type { FurnitureModelProps } from './modelTypes'
import { MODEL_COLORS, shadeColor } from './modelTypes'

interface BedModelProps extends FurnitureModelProps {
  pillowCount: 1 | 2
}

export function BedModel({
  width,
  height,
  depth,
  color,
  pillowCount,
}: BedModelProps) {
  const legHeight = height * 0.14
  const frameHeight = height * 0.15
  const frameTop = legHeight + frameHeight
  const frameColor = shadeColor(color, 0.78)
  const legRadius = Math.min(width, depth) * 0.022

  const mattressWidth = width * 0.9
  const mattressDepth = depth * 0.8
  const mattressHeight = height * 0.3
  const mattressZ = depth * 0.035
  const mattressTop = frameTop + mattressHeight
  const mattressRadius = Math.min(mattressWidth, mattressHeight, mattressDepth) * 0.08

  const headboardHeight = height * 0.84
  const headboardThickness = depth * 0.045
  const headboardPanelThickness = depth * 0.024

  const blanketHeight = height * 0.08
  const blanketDepth = depth * 0.22
  const blanketY = mattressTop + blanketHeight / 2 - height * 0.01
  const blanketZ = mattressZ + mattressDepth / 2 - blanketDepth / 2

  const pillowWidth = pillowCount === 1 ? width * 0.5 : width * 0.36
  const pillowHeight = height * 0.11
  const pillowDepth = depth * 0.16
  const pillowY = mattressTop + pillowHeight / 2 - height * 0.012
  const pillowZ = mattressZ - mattressDepth / 2 + pillowDepth / 2 + depth * 0.02
  const pillowXs = pillowCount === 1 ? [0] : [-width * 0.21, width * 0.21]

  return (
    <group>
      <RoundedBox
        args={[width, frameHeight, depth]}
        radius={frameHeight * 0.18}
        smoothness={2}
        position={[0, legHeight + frameHeight / 2, 0]}
      >
        <meshStandardMaterial color={frameColor} roughness={0.62} metalness={0} />
      </RoundedBox>

      {[
        [-width / 2 + legRadius * 2.2, -depth / 2 + legRadius * 2.2],
        [-width / 2 + legRadius * 2.2, depth / 2 - legRadius * 2.2],
        [width / 2 - legRadius * 2.2, -depth / 2 + legRadius * 2.2],
        [width / 2 - legRadius * 2.2, depth / 2 - legRadius * 2.2],
      ].map(([x, z], index) => (
        <mesh key={`bed-leg-${index}`} position={[x, legHeight / 2, z]}>
          <cylinderGeometry args={[legRadius, legRadius * 0.86, legHeight, 8]} />
          <meshStandardMaterial color={MODEL_COLORS.woodDark} roughness={0.66} metalness={0} />
        </mesh>
      ))}

      <RoundedBox
        args={[width * 0.98, headboardHeight, headboardThickness]}
        radius={headboardThickness * 0.4}
        smoothness={2}
        position={[0, height - headboardHeight / 2, -depth / 2 + headboardThickness / 2]}
      >
        <meshStandardMaterial color={color} roughness={0.6} metalness={0} />
      </RoundedBox>

      <mesh
        position={[
          0,
          height * 0.57,
          -depth / 2 + headboardThickness + headboardPanelThickness / 2,
        ]}
      >
        <boxGeometry args={[width * 0.84, height * 0.52, headboardPanelThickness]} />
        <meshStandardMaterial color={MODEL_COLORS.sheet} roughness={0.92} metalness={0} />
      </mesh>

      <RoundedBox
        args={[mattressWidth, mattressHeight, mattressDepth]}
        radius={mattressRadius}
        smoothness={2}
        position={[0, frameTop + mattressHeight / 2, mattressZ]}
      >
        <meshStandardMaterial color={MODEL_COLORS.mattress} roughness={0.94} metalness={0} />
      </RoundedBox>

      <mesh position={[0, mattressTop + height * 0.006, mattressZ]}>
        <boxGeometry args={[mattressWidth * 0.97, height * 0.012, mattressDepth * 0.97]} />
        <meshStandardMaterial color={MODEL_COLORS.sheet} roughness={0.96} metalness={0} />
      </mesh>

      <RoundedBox
        args={[width * 0.94, blanketHeight, blanketDepth]}
        radius={blanketHeight * 0.28}
        smoothness={2}
        position={[0, blanketY, blanketZ]}
      >
        <meshStandardMaterial color={color} roughness={0.9} metalness={0} />
      </RoundedBox>

      <mesh position={[0, blanketY + blanketHeight * 0.53, blanketZ + blanketDepth * 0.16]}>
        <boxGeometry args={[width * 0.9, height * 0.014, blanketDepth * 0.4]} />
        <meshStandardMaterial color={MODEL_COLORS.sheet} roughness={0.94} metalness={0} />
      </mesh>

      {pillowXs.map((x, index) => (
        <RoundedBox
          key={`bed-pillow-${index}`}
          args={[pillowWidth, pillowHeight, pillowDepth]}
          radius={pillowHeight * 0.34}
          smoothness={2}
          position={[x, pillowY, pillowZ]}
        >
          <meshStandardMaterial color={MODEL_COLORS.pillow} roughness={0.94} metalness={0} />
        </RoundedBox>
      ))}
    </group>
  )
}
