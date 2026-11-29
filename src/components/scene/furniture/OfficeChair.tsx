import { RoundedBox } from '@react-three/drei'
import type { FurnitureModelProps } from './modelTypes'
import { MODEL_COLORS, shadeColor } from './modelTypes'

export function OfficeChairModel({ width, height, depth, color }: FurnitureModelProps) {
  const baseHeight = height * 0.035
  const barWidth = width * 0.08
  const columnRadius = Math.min(width, depth) * 0.045
  const columnTop = height * 0.38
  const columnHeight = columnTop - baseHeight
  const seatWidth = width * 0.78
  const seatDepth = depth * 0.72
  const seatHeight = height * 0.08
  const seatY = height * 0.41
  const backrestWidth = width * 0.78
  const backrestHeight = height * 0.52
  const backrestDepth = depth * 0.1
  const backrestY = height - backrestHeight / 2
  const backrestZ = -depth * 0.34
  const armrestX = width * 0.34
  const armrestHeight = height * 0.15
  const armrestY = height * 0.54

  return (
    <group>
      <mesh position={[0, baseHeight / 2, 0]}>
        <boxGeometry args={[width, baseHeight, barWidth]} />
        <meshStandardMaterial color={MODEL_COLORS.metalDark} roughness={0.58} metalness={0.35} />
      </mesh>
      <mesh position={[0, baseHeight / 2, 0]}>
        <boxGeometry args={[barWidth, baseHeight, depth]} />
        <meshStandardMaterial color={MODEL_COLORS.metalDark} roughness={0.58} metalness={0.35} />
      </mesh>

      {[
        [-width * 0.43, 0],
        [width * 0.43, 0],
        [0, -depth * 0.43],
        [0, depth * 0.43],
      ].map(([x, z], index) => (
        <mesh key={`chair-caster-${index}`} position={[x, height * 0.018, z]}>
          <sphereGeometry args={[height * 0.018, 10, 8]} />
          <meshStandardMaterial color={MODEL_COLORS.metalDark} roughness={0.62} metalness={0.25} />
        </mesh>
      ))}

      <mesh position={[0, baseHeight + columnHeight / 2, 0]}>
        <cylinderGeometry args={[columnRadius, columnRadius * 0.82, columnHeight, 12]} />
        <meshStandardMaterial color={MODEL_COLORS.metal} roughness={0.42} metalness={0.48} />
      </mesh>

      <RoundedBox
        args={[seatWidth, seatHeight, seatDepth]}
        radius={seatHeight * 0.32}
        smoothness={2}
        position={[0, seatY, 0]}
      >
        <meshStandardMaterial color={color} roughness={0.88} metalness={0} />
      </RoundedBox>

      <mesh position={[0, (seatY + backrestY) / 2, -depth * 0.28]}>
        <boxGeometry args={[width * 0.09, height * 0.16, depth * 0.06]} />
        <meshStandardMaterial color={MODEL_COLORS.metal} roughness={0.46} metalness={0.4} />
      </mesh>

      <RoundedBox
        args={[backrestWidth, backrestHeight, backrestDepth]}
        radius={backrestDepth * 0.34}
        smoothness={3}
        position={[0, backrestY, backrestZ]}
      >
        <meshStandardMaterial color={color} roughness={0.9} metalness={0} />
      </RoundedBox>

      {[-armrestX, armrestX].map((x, index) => (
        <group key={`chair-armrest-${index}`}>
          <mesh position={[x, seatY + armrestHeight * 0.3, -depth * 0.02]}>
            <boxGeometry args={[width * 0.055, armrestHeight, depth * 0.06]} />
            <meshStandardMaterial
              color={MODEL_COLORS.metal}
              roughness={0.44}
              metalness={0.4}
            />
          </mesh>
          <mesh position={[x, armrestY, depth * 0.02]}>
            <boxGeometry args={[width * 0.12, height * 0.035, depth * 0.3]} />
            <meshStandardMaterial color={shadeColor(color, 0.86)} roughness={0.9} metalness={0} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
