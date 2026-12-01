import { Router } from 'express'
import * as designs from '../controllers/design.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { designSchema, designUpdateSchema } from '../schemas/design.js'

export const designRouter = Router()

// Public, and registered before /:id so "share" is never read as a design id.
designRouter.get('/share/:slug', designs.getShared)

designRouter.use(requireAuth)
designRouter.get('/', designs.list)
designRouter.post('/', validateBody(designSchema), designs.create)
designRouter.get('/:id', designs.get)
designRouter.put('/:id', validateBody(designUpdateSchema), designs.update)
designRouter.delete('/:id', designs.remove)
