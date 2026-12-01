import bcrypt from 'bcrypt'
import { prisma } from '../lib/db.js'
import { HttpError, unauthorized } from '../lib/httpError.js'
import { signAccessToken } from '../lib/jwt.js'
import type { LoginInput, RegisterInput } from '../schemas/auth.js'
import { toPublicUser } from './serializers.js'

const BCRYPT_ROUNDS = 12
// Compared against when the email is unknown, so login takes the same time either way.
const DUMMY_HASH = bcrypt.hashSync('room-planner-timing-guard', BCRYPT_ROUNDS)

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } })
  if (existing) throw new HttpError(409, 'Email is already registered')

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)
  const user = await prisma.user.create({
    data: { email: input.email, name: input.name ?? null, passwordHash },
  })
  return { token: signAccessToken(user.id), user: toPublicUser(user) }
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  const passwordMatches = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH)
  if (!user || !passwordMatches) throw unauthorized('Invalid email or password')
  return { token: signAccessToken(user.id), user: toPublicUser(user) }
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw unauthorized('Account no longer exists')
  return toPublicUser(user)
}
