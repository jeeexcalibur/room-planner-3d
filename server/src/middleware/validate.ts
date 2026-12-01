import type { RequestHandler } from 'express'
import type { z } from 'zod'

/** Parses req.body and replaces it with the parsed (trimmed, defaulted) value. ZodErrors go to the error handler. */
export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body)
    next()
  }
}
