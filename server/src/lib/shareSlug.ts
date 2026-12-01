import { randomBytes } from 'node:crypto'

// 9 random bytes encode to exactly 12 base64url characters (72 bits of entropy).
export function createShareSlug(): string {
  return randomBytes(9).toString('base64url')
}
