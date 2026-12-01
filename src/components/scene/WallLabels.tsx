import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { WallSide } from '../../types/layout'
import { WALL_LABELS, WALL_SIDES } from '../../types/layout'
import type { RoomDimensions } from '../../types/room'
import { cmToMeters } from '../../utils/units'
import { getWallFrame, pointOnWall } from '../../utils/walls'
import { SCENE_COLORS } from './sceneConstants'

interface WallLabelsProps {
  dimensions: RoomDimensions
}

const LABEL_GAP_CM = 30
const LABEL_HEIGHT_M = 0.16
const TEXTURE_SCALE = 4

interface LabelTexture {
  texture: THREE.CanvasTexture
  aspect: number
}

// Sprite tekstur kanvas, bukan <Html>, agar label permanen tidak menambah root React di DOM.
function createLabelTexture(text: string): LabelTexture {
  const fontSize = 11 * TEXTURE_SCALE
  const paddingX = 7 * TEXTURE_SCALE
  const height = 20 * TEXTURE_SCALE
  const font = `600 ${fontSize}px ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif`

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return { texture: new THREE.CanvasTexture(canvas), aspect: 1 }

  context.font = font
  const width = Math.ceil(context.measureText(text).width + paddingX * 2)
  canvas.width = width
  canvas.height = height

  context.font = font
  context.fillStyle = 'rgba(255, 253, 247, 0.92)'
  context.strokeStyle = 'rgba(156, 141, 119, 0.8)'
  context.lineWidth = TEXTURE_SCALE
  context.beginPath()
  context.roundRect(TEXTURE_SCALE / 2, TEXTURE_SCALE / 2, width - TEXTURE_SCALE, height - TEXTURE_SCALE, 4 * TEXTURE_SCALE)
  context.fill()
  context.stroke()
  context.fillStyle = SCENE_COLORS.muted
  context.textBaseline = 'middle'
  context.fillText(text, paddingX, height / 2 + TEXTURE_SCALE / 2)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return { texture, aspect: width / height }
}

/** Nama dinding di luar lantai agar user tahu dinding mana yang diatur di panel pintu & jendela. */
export function WallLabels({ dimensions }: WallLabelsProps) {
  const textures = useMemo(
    () =>
      Object.fromEntries(
        WALL_SIDES.map((wall) => [wall, createLabelTexture(WALL_LABELS[wall])]),
      ) as Record<WallSide, LabelTexture>,
    [],
  )

  useEffect(
    () => () => {
      for (const wall of WALL_SIDES) textures[wall].texture.dispose()
    },
    [textures],
  )

  return (
    <>
      {WALL_SIDES.map((wall) => {
        const frame = getWallFrame(wall, dimensions.roomWidth, dimensions.roomLength)
        const point = pointOnWall(frame, frame.length / 2, -LABEL_GAP_CM)
        const { texture, aspect } = textures[wall]
        return (
          <sprite
            key={wall}
            position={[cmToMeters(point.x), LABEL_HEIGHT_M / 2 + 0.02, cmToMeters(point.z)]}
            scale={[LABEL_HEIGHT_M * aspect, LABEL_HEIGHT_M, 1]}
            raycast={() => undefined}
          >
            <spriteMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
          </sprite>
        )
      })}
    </>
  )
}
