import type { RequestHandler } from 'express'
import { unauthorized } from '../lib/httpError.js'
import { verifyAccessToken } from '../lib/jwt.js'

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.get('authorization')
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : null
  const userId = token ? verifyAccessToken(token) : null
  if (!userId) {
    next(unauthorized('Missing or invalid token'))
    return
  }
  req.user = { id: userId }
  next()
}

/** Reads req.user after requireAuth; throws if a route forgot to mount it. */
export function currentUserId(req: Express.Request): string {
  if (!req.user) throw unauthorized('Missing or invalid token')
  return req.user.id
}
