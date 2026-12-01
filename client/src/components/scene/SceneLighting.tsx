import { Environment, Lightformer } from '@react-three/drei'
import type { RoomDimensions } from '../../types/room'
import { cmToMeters } from '../../utils/units'

interface SceneLightingProps {
  dimensions: RoomDimensions
}

const SHADOW_MAP_SIZE = 1024

export function SceneLighting({ dimensions }: SceneLightingProps) {
  const width = cmToMeters(dimensions.roomWidth)
  const length = cmToMeters(dimensions.roomLength)
  // Kamera bayangan cukup selebar kamar plus sedikit sisa agar resolusi peta bayangan tidak terbuang.
  const shadowHalfExtent = Math.max(width, length) / 2 + 0.8

  return (
    <>
      <hemisphereLight args={['#fff6e8', '#9a8a74', 0.55]} />
      <directionalLight
        castShadow
        color='#fff1da'
        position={[-3.6, 8.5, 3.8]}
        intensity={2.1}
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
        shadow-camera-left={-shadowHalfExtent}
        shadow-camera-right={shadowHalfExtent}
        shadow-camera-top={shadowHalfExtent}
        shadow-camera-bottom={-shadowHalfExtent}
        shadow-camera-near={1}
        shadow-camera-far={24}
      />
      <directionalLight color='#dfe6e8' position={[5, 4, -2]} intensity={0.35} />

      {/* Peta lingkungan dibuat sekali dari bidang cahaya lokal, tanpa unduhan HDR. Memberi pantulan
          pada kuningan, logam, dan kayu berpernis. */}
      <Environment resolution={128} frames={1} environmentIntensity={0.55}>
        <Lightformer form='rect' color='#fff4e2' intensity={2.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer form='rect' color='#ffe8cc' intensity={1.2} position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form='rect' color='#e6eef0' intensity={0.7} position={[-6, 2, -2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form='rect' color='#b8a990' intensity={0.5} position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
      </Environment>
    </>
  )
}
