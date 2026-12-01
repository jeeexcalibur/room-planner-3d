import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { router } from './routes/index.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  // Render terminates TLS at its proxy; trust it so req.ip and req.secure are correct.
  app.set('trust proxy', 1)
  app.use(helmet())
  app.use(cors({ origin: env.CORS_ORIGIN, allowedHeaders: ['Content-Type', 'Authorization'] }))
  // A full 200-item layout is about 50 KB of JSON.
  app.use(express.json({ limit: '256kb' }))

  app.use(router)
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
