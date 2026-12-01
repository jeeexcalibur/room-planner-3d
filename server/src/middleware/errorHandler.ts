import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { HttpError } from '../lib/httpError.js'

interface ErrorBody {
  status: number
  message: string
  details?: { path: string; message: string }[]
}

export const notFoundHandler: RequestHandler = (req, res) => {
  const body: ErrorBody = { status: 404, message: `Route ${req.method} ${req.path} not found` }
  res.status(404).json(body)
}

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  let body: ErrorBody

  if (error instanceof ZodError) {
    body = {
      status: 400,
      message: 'Validation failed',
      details: error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    }
  } else if (error instanceof HttpError) {
    body = { status: error.status, message: error.message }
  } else if (isBodyParserError(error)) {
    body = { status: error.status, message: error.status === 413 ? 'Payload too large' : 'Malformed JSON body' }
  } else {
    console.error(error)
    body = {
      status: 500,
      message: env.NODE_ENV === 'production' ? 'Internal server error' : String(error),
    }
  }

  res.status(body.status).json(body)
}

function isBodyParserError(error: unknown): error is { status: number; type: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 500
  )
}
