import type { RequestHandler } from 'express'
import { listPublicFurniture } from '../services/furniture.service.js'

export const list: RequestHandler = async (_req, res) => {
  res.json({ furniture: await listPublicFurniture() })
}
