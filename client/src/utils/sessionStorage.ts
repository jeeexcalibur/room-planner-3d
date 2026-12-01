import type { User } from '../types/account'

const SESSION_KEY = 'room-planner-3d:session'
const OPEN_DESIGN_KEY = 'room-planner-3d:open-design'

export interface StoredSession {
  token: string
  user: User
}

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  const storage = getStorage()
  if (!storage) return
  try {
    if (value === null) storage.removeItem(key)
    else storage.setItem(key, value)
  } catch {
    // Storage penuh atau diblokir: sesi tetap jalan sampai tab ditutup.
  }
}

function read(key: string): string | null {
  try {
    return getStorage()?.getItem(key) ?? null
  } catch {
    return null
  }
}

export function loadSession(): StoredSession | null {
  const raw = read(SESSION_KEY)
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'token' in parsed &&
      'user' in parsed &&
      typeof parsed.token === 'string' &&
      typeof parsed.user === 'object' &&
      parsed.user !== null &&
      'email' in parsed.user &&
      typeof parsed.user.email === 'string'
    ) {
      return parsed as StoredSession
    }
  } catch {
    // Data rusak diperlakukan seperti belum masuk.
  }
  return null
}

export function saveSession(session: StoredSession | null) {
  write(SESSION_KEY, session ? JSON.stringify(session) : null)
}

export function loadOpenDesignId(): string | null {
  return read(OPEN_DESIGN_KEY)
}

export function saveOpenDesignId(id: string | null) {
  write(OPEN_DESIGN_KEY, id)
}
