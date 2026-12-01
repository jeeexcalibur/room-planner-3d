import { RoundedBox } from '@react-three/drei'
import type { FurnitureModelProps } from './modelTypes'
import { MODEL_COLORS, shadeColor } from './modelTypes'

export function DeskModel({ width, height, depth, color }: FurnitureModelProps) {
  const topThickness = height * 0.045
  const legWidth = width * 0.045
  const legDepth = depth * 0.045
  const legHeight = height - topThickness
  const legX = width / 2 - legWidth / 2 - width * 0.035
  const legZ = depth / 2 - legDepth / 2 - depth * 0.045
  const drawerWidth = width * 0.32
  const drawerHeight = height * 0.24
  const drawerDepth = depth * 0.68
  const drawerX = width * 0.28
  const drawerY = height - topThickness - drawerHeight / 2
  const drawerZ = -depth * 0.04
  const faceThickness = Math.max(0.01, depth * 0.025)
  const handleRadius = Math.min(0.01, width * 0.012)

  return (
    <group>
      <RoundedBox
        args={[width, topThickness, depth]}
        radius={topThickness * 0.35}
        smoothness={2}
        position={[0, height - topThickness / 2, 0]}
      >
        <meshStandardMaterial color={color} roughness={0.6} metalness={0} />
      </RoundedBox>

      {[
        [-legX, -legZ],
        [-legX, legZ],
        [legX, -legZ],
        [legX, legZ],
      ].map(([x, z], index) => (
        <mesh key={`desk-leg-${index}`} position={[x, legHeight / 2, z]}>
          <boxGeometry args={[legWidth, legHeight, legDepth]} />
          <meshStandardMaterial color={shadeColor(color, 0.8)} roughness={0.62} metalness={0} />
        </mesh>
      ))}

      <mesh position={[0, height * 0.58, -depth * 0.37]}>
        <boxGeometry args={[width * 0.74, height * 0.25, depth * 0.035]} />
        <meshStandardMaterial color={shadeColor(color, 0.76)} roughness={0.6} metalness={0} />
      </mesh>

      <mesh position={[drawerX, drawerY, drawerZ]}>
        <boxGeometry args={[drawerWidth, drawerHeight, drawerDepth]} />
        <meshStandardMaterial color={shadeColor(color, 0.86)} roughness={0.62} metalness={0} />
      </mesh>

      <mesh position={[drawerX, drawerY, drawerZ + drawerDepth / 2 + faceThickness / 2]}>
        <boxGeometry args={[drawerWidth * 0.92, drawerHeight * 0.78, faceThickness]} />
        <meshStandardMaterial color={shadeColor(color, 0.94)} roughness={0.6} metalness={0} />
      </mesh>

      <mesh
        position={[
          drawerX,
          drawerY,
          drawerZ + drawerDepth / 2 + faceThickness + handleRadius,
        ]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[handleRadius, handleRadius, drawerWidth * 0.32, 10]} />
        <meshStandardMaterial color={MODEL_COLORS.brass} roughness={0.3} metalness={0.85} />
      </mesh>
    </group>
  )
}
