import cors from 'cors'
import express, { type RequestHandler } from 'express'
import * as helmetModule from 'helmet'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { router } from './routes/index.js'

type HelmetFactory = () => RequestHandler

// Vercel's builder reads helmet's CommonJS typings, so the default export can show up one
// level deeper than under Node's ESM loader. Pick whichever level holds the function.
function resolveHelmet(): HelmetFactory {
  const candidate = (helmetModule as unknown as { default: unknown }).default
  if (typeof candidate === 'function') return candidate as HelmetFactory
  return (candidate as { default: HelmetFactory }).default
}

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  // Vercel terminates TLS at its proxy; trust it so req.ip and req.secure are correct.
  app.set('trust proxy', 1)
  app.use(resolveHelmet()())
  app.use(cors({ origin: env.CORS_ORIGIN, allowedHeaders: ['Content-Type', 'Authorization'] }))
  // A full 200-item layout is about 50 KB of JSON.
  app.use(express.json({ limit: '256kb' }))

  app.use(router)
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}

// Vercel looks for a default-exported Express app in src/app.ts; server.ts reuses it locally.
const app = createApp()
export default app
