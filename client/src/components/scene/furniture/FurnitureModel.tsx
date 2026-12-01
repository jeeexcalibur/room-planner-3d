import { BeanBagModel } from './BeanBag'
import { BedModel } from './Beds'
import { BookshelfModel } from './Bookshelf'
import { DeskModel } from './Desk'
import { MiniFridgeModel } from './MiniFridge'
import type { FurnitureModelProps } from './modelTypes'
import { NightstandModel } from './Nightstand'
import { OfficeChairModel } from './OfficeChair'
import { RugModel } from './Rug'
import { WardrobeModel } from './Wardrobe'

interface FurnitureModelSwitchProps extends FurnitureModelProps {
  furnitureId: string
}

function FallbackModel({ width, height, depth, color }: FurnitureModelProps) {
  return (
    <mesh position={[0, height / 2, 0]}>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={color} roughness={0.82} metalness={0} />
    </mesh>
  )
}

export function FurnitureModel({ furnitureId, ...props }: FurnitureModelSwitchProps) {
  switch (furnitureId) {
    case 'bed-single':
    case 'bed-super-single':
      return <BedModel {...props} pillowCount={1} />
    case 'bed-queen':
      return <BedModel {...props} pillowCount={2} />
    case 'wardrobe-2-door':
      return <WardrobeModel {...props} />
    case 'nightstand':
      return <NightstandModel {...props} />
    case 'bookshelf':
      return <BookshelfModel {...props} />
    case 'mini-fridge':
      return <MiniFridgeModel {...props} />
    case 'desk':
      return <DeskModel {...props} />
    case 'office-chair':
      return <OfficeChairModel {...props} />
    case 'bean-bag':
      return <BeanBagModel {...props} />
    case 'rug':
      return <RugModel {...props} />
    default:
      return <FallbackModel {...props} />
  }
}
