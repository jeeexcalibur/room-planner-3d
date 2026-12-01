import 'dotenv/config'
import { createPrismaClient } from '../src/lib/prisma.js'
import { FURNITURE_CATALOG_SEED } from './catalogData.js'

const prisma = createPrismaClient(process.env.DATABASE_URL ?? '')

async function main() {
  for (const { id, ...data } of FURNITURE_CATALOG_SEED) {
    await prisma.furnitureCatalog.upsert({
      where: { id },
      create: { id, ...data, isPublic: true },
      update: { ...data, isPublic: true },
    })
  }
  console.log(`Seeded ${FURNITURE_CATALOG_SEED.length} furniture presets.`)
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
