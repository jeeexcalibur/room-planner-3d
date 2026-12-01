import { Router } from 'express'
import * as furniture from '../controllers/furniture.controller.js'

export const furnitureRouter = Router()

furnitureRouter.get('/', furniture.list)
