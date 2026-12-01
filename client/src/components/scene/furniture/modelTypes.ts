import { Color } from 'three'

export interface FurnitureModelProps {
  width: number
  height: number
  depth: number
  color: string
}

export const MODEL_COLORS = {
  mattress: '#f5efe4',
  sheet: '#e9dfcf',
  pillow: '#fffaf1',
  woodDark: '#4a3e32',
  metal: '#5d5b56',
  metalDark: '#3f3d39',
  brass: '#b78956',
  shadow: '#3c3228',
} as const

export function shadeColor(color: string, factor: number) {
  return `#${new Color(color).multiplyScalar(factor).getHexString()}`
}
