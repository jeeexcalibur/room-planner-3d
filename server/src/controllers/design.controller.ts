import type { Request, RequestHandler } from 'express'
import { currentUserId } from '../middleware/auth.js'
import {
  designIdParamsSchema,
  shareSlugParamsSchema,
  type DesignInput,
  type DesignUpdateInput,
} from '../schemas/design.js'
import * as designService from '../services/design.service.js'
import { notFound } from '../lib/httpError.js'

// A malformed id can't belong to anyone, so it gets the same 404 as a missing design.
function designId(req: Request): string {
  const parsed = designIdParamsSchema.safeParse(req.params)
  if (!parsed.success) throw notFound('Design not found')
  return parsed.data.id
}

export const list: RequestHandler = async (req, res) => {
  res.json({ designs: await designService.listDesigns(currentUserId(req)) })
}

export const get: RequestHandler = async (req, res) => {
  res.json({ design: await designService.getDesign(currentUserId(req), designId(req)) })
}

export const create: RequestHandler = async (req, res) => {
  const design = await designService.createDesign(currentUserId(req), req.body as DesignInput)
  res.status(201).json({ design })
}

export const update: RequestHandler = async (req, res) => {
  const userId = currentUserId(req)
  const design = await designService.updateDesign(userId, designId(req), req.body as DesignUpdateInput)
  res.json({ design })
}

export const remove: RequestHandler = async (req, res) => {
  await designService.deleteDesign(currentUserId(req), designId(req))
  res.status(204).end()
}

export const getShared: RequestHandler = async (req, res) => {
  const parsed = shareSlugParamsSchema.safeParse(req.params)
  if (!parsed.success) throw notFound('Design not found')
  res.json({ design: await designService.getSharedDesign(parsed.data.slug) })
}
