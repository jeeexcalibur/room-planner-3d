import { Router } from 'express'
import * as auth from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import { loginSchema, registerSchema } from '../schemas/auth.js'

export const authRouter = Router()

authRouter.post('/register', validateBody(registerSchema), auth.register)
authRouter.post('/login', validateBody(loginSchema), auth.login)
authRouter.get('/me', requireAuth, auth.me)
