import type { Design, DesignInput, DesignSummary, SharedDesign, User } from '../types/account'
import type { FurniturePreset } from '../types/furniture'
import { apiRequest } from './http'
import {
  toDesign,
  toDesignPayload,
  toDesignSummary,
  toFurniturePreset,
  toSharedDesign,
  toUser,
} from './mappers'
import type {
  AuthResponseDto,
  DesignDto,
  DesignSummaryDto,
  FurnitureDto,
  SharedDesignDto,
  UserDto,
} from './types'

export interface AuthResult {
  token: string
  user: User
}

function toAuthResult(dto: AuthResponseDto): AuthResult {
  return { token: dto.token, user: toUser(dto.user) }
}

export async function register(input: { email: string; password: string; name?: string }) {
  const dto = await apiRequest<AuthResponseDto>('/auth/register', { method: 'POST', body: input })
  return toAuthResult(dto)
}

export async function login(input: { email: string; password: string }) {
  const dto = await apiRequest<AuthResponseDto>('/auth/login', { method: 'POST', body: input })
  return toAuthResult(dto)
}

export async function fetchMe(): Promise<User> {
  const dto = await apiRequest<{ user: UserDto }>('/auth/me', { auth: true })
  return toUser(dto.user)
}

export async function fetchFurniture(signal?: AbortSignal): Promise<FurniturePreset[]> {
  const dto = await apiRequest<{ furniture: FurnitureDto[] }>('/furniture', { signal })
  return (Array.isArray(dto.furniture) ? dto.furniture : []).flatMap((entry) => {
    const preset = toFurniturePreset(entry)
    return preset ? [preset] : []
  })
}

export async function listDesigns(signal?: AbortSignal): Promise<DesignSummary[]> {
  const dto = await apiRequest<{ designs: DesignSummaryDto[] }>('/designs', { auth: true, signal })
  return dto.designs.map(toDesignSummary)
}

export async function getDesign(id: string): Promise<Design> {
  const dto = await apiRequest<{ design: DesignDto }>(`/designs/${encodeURIComponent(id)}`, {
    auth: true,
  })
  return toDesign(dto.design)
}

export async function createDesign(input: DesignInput & { title: string }): Promise<Design> {
  const dto = await apiRequest<{ design: DesignDto }>('/designs', {
    method: 'POST',
    auth: true,
    body: toDesignPayload(input),
  })
  return toDesign(dto.design)
}

export async function updateDesign(
  id: string,
  input: DesignInput,
  options: { keepalive?: boolean } = {},
): Promise<Design> {
  const dto = await apiRequest<{ design: DesignDto }>(`/designs/${encodeURIComponent(id)}`, {
    method: 'PUT',
    auth: true,
    body: toDesignPayload(input),
    keepalive: options.keepalive,
  })
  return toDesign(dto.design)
}

export async function deleteDesign(id: string): Promise<void> {
  await apiRequest<void>(`/designs/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true })
}

/** Hanya is_public yang dikirim supaya tidak menimpa layout yang sedang di-autosave. */
export async function setDesignPublic(id: string, isPublic: boolean): Promise<Design> {
  return updateDesign(id, { isPublic })
}

/** Publik, tanpa token. 404 berarti slug salah atau desain tidak lagi publik. */
export async function fetchSharedDesign(slug: string, signal?: AbortSignal): Promise<SharedDesign> {
  const dto = await apiRequest<{ design: SharedDesignDto }>(
    `/designs/share/${encodeURIComponent(slug)}`,
    { signal },
  )
  return toSharedDesign(dto.design)
}
