import { Router } from 'express'
import { authRouter } from './auth.routes.js'
import { designRouter } from './design.routes.js'
import { furnitureRouter } from './furniture.routes.js'

export const router = Router()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()) })
})
router.use('/auth', authRouter)
router.use('/furniture', furnitureRouter)
router.use('/designs', designRouter)
