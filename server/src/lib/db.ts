import { env } from '../config/env.js'
import { createPrismaClient } from './prisma.js'

export const prisma = createPrismaClient(env.DATABASE_URL)
