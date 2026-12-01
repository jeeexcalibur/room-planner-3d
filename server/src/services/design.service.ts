import { Prisma } from '../generated/prisma/client.js'
import { prisma } from '../lib/db.js'
import { HttpError, notFound } from '../lib/httpError.js'
import { createShareSlug } from '../lib/shareSlug.js'
import { designSchema, type DesignInput, type DesignUpdateInput } from '../schemas/design.js'
import { toDesignDetail, toDesignSummary, toSharedDesign } from './serializers.js'

const SLUG_ATTEMPTS = 3

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'

export async function listDesigns(userId: string) {
  const designs = await prisma.design.findMany({
    where: { userId },
    omit: { layout: true, userId: true },
    orderBy: { updatedAt: 'desc' },
  })
  return designs.map(toDesignSummary)
}

// Another user's design and a missing one both return 404, so ids can't be probed.
async function findOwnedDesign(userId: string, id: string) {
  const design = await prisma.design.findFirst({ where: { id, userId } })
  if (!design) throw notFound('Design not found')
  return design
}

export async function getDesign(userId: string, id: string) {
  return toDesignDetail(await findOwnedDesign(userId, id))
}

export async function createDesign(userId: string, input: DesignInput) {
  for (let attempt = 1; attempt <= SLUG_ATTEMPTS; attempt++) {
    try {
      const design = await prisma.design.create({
        data: {
          userId,
          title: input.title,
          roomWidth: input.room_width,
          roomLength: input.room_length,
          roomHeight: input.room_height,
          layout: input.layout,
          isPublic: input.is_public,
          shareSlug: createShareSlug(),
        },
      })
      return toDesignDetail(design)
    } catch (error) {
      if (!isUniqueViolation(error) || attempt === SLUG_ATTEMPTS) throw error
    }
  }
  throw new HttpError(500, 'Could not allocate a share link')
}

export async function updateDesign(userId: string, id: string, patch: DesignUpdateInput) {
  const current = await findOwnedDesign(userId, id)

  // Re-validate the merged design so a size-only patch can't strand doors or items outside the new room.
  const merged = designSchema.parse({
    title: patch.title ?? current.title,
    room_width: patch.room_width ?? current.roomWidth,
    room_length: patch.room_length ?? current.roomLength,
    room_height: patch.room_height ?? current.roomHeight,
    layout: patch.layout ?? current.layout,
    is_public: patch.is_public ?? current.isPublic,
  })

  const updated = await prisma.design.update({
    where: { id: current.id },
    data: {
      title: merged.title,
      roomWidth: merged.room_width,
      roomLength: merged.room_length,
      roomHeight: merged.room_height,
      layout: merged.layout,
      isPublic: merged.is_public,
    },
  })
  return toDesignDetail(updated)
}

export async function deleteDesign(userId: string, id: string) {
  const { count } = await prisma.design.deleteMany({ where: { id, userId } })
  if (count === 0) throw notFound('Design not found')
}

export async function getSharedDesign(slug: string) {
  const design = await prisma.design.findFirst({ where: { shareSlug: slug, isPublic: true } })
  if (!design) throw notFound('Design not found')
  return toSharedDesign(design)
}
