import { useCallback, useEffect, useRef, useState } from 'react'
import * as api from '../api/endpoints'
import { ApiError, setAuthToken, setUnauthorizedHandler } from '../api/http'
import type { User } from '../types/account'
import { loadSession, saveSession } from '../utils/sessionStorage'

/** checking = token tersimpan sedang dicek ke /auth/me. */
export type AccountStatus = 'checking' | 'guest' | 'signed-in'

interface UseAccountOptions {
  /** Dipanggil saat server menolak token (kedaluwarsa atau akun hilang). */
  onSessionExpired: () => void
  /** Dipanggil sekali setelah token tersimpan selesai dicek saat halaman dimuat. */
  onSessionRestored: () => void
}

function readInitialSession() {
  const session = loadSession()
  setAuthToken(session?.token ?? null)
  return session
}

export function useAccount({ onSessionExpired, onSessionRestored }: UseAccountOptions) {
  const [initialSession] = useState(readInitialSession)
  const [user, setUser] = useState<User | null>(initialSession?.user ?? null)
  const [status, setStatus] = useState<AccountStatus>(initialSession ? 'checking' : 'guest')
  const [sessionExpired, setSessionExpired] = useState(false)
  const onExpiredRef = useRef(onSessionExpired)
  const onRestoredRef = useRef(onSessionRestored)

  useEffect(() => {
    onExpiredRef.current = onSessionExpired
    onRestoredRef.current = onSessionRestored
  }, [onSessionExpired, onSessionRestored])

  const clearSession = useCallback(() => {
    setAuthToken(null)
    saveSession(null)
    setUser(null)
    setStatus('guest')
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession()
      setSessionExpired(true)
      onExpiredRef.current()
    })
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  useEffect(() => {
    if (!initialSession) return
    let cancelled = false
    api
      .fetchMe()
      .then((freshUser) => {
        if (cancelled) return
        setUser(freshUser)
        setStatus('signed-in')
        saveSession({ token: initialSession.token, user: freshUser })
        onRestoredRef.current()
      })
      .catch((error: unknown) => {
        // 401 sudah ditangani handler global. Gagal jaringan (server tidur) tetap memakai
        // data user yang tersimpan; permintaan berikutnya akan memeriksa token lagi.
        if (cancelled || (error instanceof ApiError && error.status === 401)) return
        setStatus((current) => (current === 'checking' ? 'signed-in' : current))
        onRestoredRef.current()
      })
    return () => {
      cancelled = true
    }
  }, [initialSession])

  const applyAuth = useCallback((result: api.AuthResult) => {
    setAuthToken(result.token)
    saveSession({ token: result.token, user: result.user })
    setUser(result.user)
    setStatus('signed-in')
    setSessionExpired(false)
    return result.user
  }, [])

  const login = useCallback(
    async (email: string, password: string) => applyAuth(await api.login({ email, password })),
    [applyAuth],
  )

  const register = useCallback(
    async (email: string, password: string, name?: string) =>
      applyAuth(await api.register({ email, password, name })),
    [applyAuth],
  )

  const logout = useCallback(() => {
    clearSession()
    setSessionExpired(false)
  }, [clearSession])

  const dismissExpiredNotice = useCallback(() => setSessionExpired(false), [])

  return { user, status, sessionExpired, login, register, logout, dismissExpiredNotice }
}
