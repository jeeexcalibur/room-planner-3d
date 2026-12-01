const DEFAULT_API_URL = 'http://localhost:4000'

export const API_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, '')

export interface ApiErrorDetail {
  path: string
  message: string
}

/** status 0 berarti server tidak terjangkau (jaringan putus, CORS, atau server mati). */
export class ApiError extends Error {
  readonly status: number
  readonly details: ApiErrorDetail[]

  constructor(status: number, message: string, details: ApiErrorDetail[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

let authToken: string | null = null
let unauthorizedHandler: (() => void) | null = null

export function setAuthToken(token: string | null) {
  authToken = token
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  auth?: boolean
  signal?: AbortSignal
  keepalive?: boolean
}

function readDetails(value: unknown): ApiErrorDetail[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) =>
    typeof entry === 'object' &&
    entry !== null &&
    typeof entry.path === 'string' &&
    typeof entry.message === 'string'
      ? [{ path: entry.path, message: entry.message }]
      : [],
  )
}

function toApiError(status: number, data: unknown): ApiError {
  if (typeof data === 'object' && data !== null && 'message' in data) {
    const message = typeof data.message === 'string' ? data.message : `HTTP ${status}`
    const details = 'details' in data ? readDetails(data.details) : []
    return new ApiError(status, message, details)
  }
  return new ApiError(status, `HTTP ${status}`)
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = false, signal, keepalive } = options
  const token = auth ? authToken : null
  if (auth && !token) throw new ApiError(401, 'Not signed in')

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      keepalive,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(0, 'Network error')
  }

  if (response.status === 204) return undefined as T
  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    // Abaikan 401 dari permintaan lama yang masih membawa token sesi sebelumnya.
    if (response.status === 401 && token && token === authToken) unauthorizedHandler?.()
    throw toApiError(response.status, data)
  }
  return data as T
}
