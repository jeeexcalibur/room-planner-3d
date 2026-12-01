import { prisma } from '../lib/db.js'
import { toFurnitureDto } from './serializers.js'

export async function listPublicFurniture() {
  const items = await prisma.furnitureCatalog.findMany({
    where: { isPublic: true },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  })
  return items.map(toFurnitureDto)
}
