import type { RequestHandler } from 'express'
import { currentUserId } from '../middleware/auth.js'
import type { LoginInput, RegisterInput } from '../schemas/auth.js'
import * as authService from '../services/auth.service.js'

export const register: RequestHandler = async (req, res) => {
  res.status(201).json(await authService.register(req.body as RegisterInput))
}

export const login: RequestHandler = async (req, res) => {
  res.json(await authService.login(req.body as LoginInput))
}

export const me: RequestHandler = async (req, res) => {
  res.json({ user: await authService.getProfile(currentUserId(req)) })
}
