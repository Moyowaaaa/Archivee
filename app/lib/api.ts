import type {
  ApiCollection,
  ApiErrorBody,
  ApiSavedItem,
  ApiTag,
  ApiUser,
  AuthResponse,
  Paginated
} from '~/types/api'
import type { FetchOptions } from 'ofetch'

export class ApiError extends Error {
  status: number
  body: ApiErrorBody | null

  constructor(status: number, body: ApiErrorBody | null, fallback = 'Something went wrong') {
    const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message
    super(message || fallback)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

type RequestOptions = FetchOptions

function tokenCookie(name: 'access' | 'refresh') {
  return useCookie<string | null>(`archive_${name}_token`, {
    sameSite: 'lax',
    default: () => null
  })
}

async function rawRequest<T>(path: string, options: RequestOptions = {}, token?: string | null): Promise<T> {
  const config = useRuntimeConfig()
  const headers = new Headers((options.headers ?? {}) as HeadersInit)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  try {
    return await $fetch<T>(path, {
      ...options,
      baseURL: config.public.apiBase,
      headers
    })
  } catch (error: any) {
    const body = error?.data as ApiErrorBody | undefined
    const message = error?.response
      ? error?.message
      : `Archive API is unavailable at ${config.public.apiBase}. Start the API and try again.`
    throw new ApiError(error?.response?.status ?? error?.statusCode ?? 503, body ?? null, message)
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = tokenCookie('refresh')
  if (!refresh.value) return null

  try {
    const result = await rawRequest<AuthResponse>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken: refresh.value }
    })
    tokenCookie('access').value = result.accessToken
    refresh.value = result.refreshToken
    return result.accessToken
  } catch {
    tokenCookie('access').value = null
    refresh.value = null
    return null
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const access = tokenCookie('access')
  try {
    return await rawRequest<T>(path, options, access.value)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || path === '/auth/refresh') throw error
    const refreshed = await refreshAccessToken()
    if (!refreshed) throw error
    return rawRequest<T>(path, options, refreshed)
  }
}

export const api = {
  auth: {
    register: (body: { email: string; password: string; firstName?: string; lastName?: string }) =>
      apiRequest<AuthResponse>('/auth/register', { method: 'POST', body }),
    login: (body: { email: string; password: string }) =>
      apiRequest<AuthResponse>('/auth/login', { method: 'POST', body }),
    logout: async () => {
      const refresh = tokenCookie('refresh').value
      if (refresh) await apiRequest('/auth/logout', { method: 'POST', body: { refreshToken: refresh } })
    },
    me: () => apiRequest<ApiUser>('/auth/me')
  },
  savedItems: {
    list: (query: Record<string, string | number | boolean | undefined> = {}) =>
      apiRequest<Paginated<ApiSavedItem>>('/saved-items', { query }),
    get: (id: string) => apiRequest<ApiSavedItem>(`/saved-items/${id}`),
    create: (body: { url: string; collectionIds?: string[]; tagIds?: string[]; isFavorite?: boolean; contentType?: string }) =>
      apiRequest<ApiSavedItem>('/saved-items', { method: 'POST', body }),
    update: (id: string, body: Record<string, unknown>) =>
      apiRequest<ApiSavedItem>(`/saved-items/${id}`, { method: 'PATCH', body }),
    remove: (id: string) => apiRequest<void>(`/saved-items/${id}`, { method: 'DELETE' }),
    visit: (id: string) => apiRequest<ApiSavedItem>(`/saved-items/${id}/visit`, { method: 'POST' }),
    extract: (id: string) => apiRequest<ApiSavedItem>(`/saved-items/${id}/extract`, { method: 'POST' })
  },
  collections: {
    list: () => apiRequest<ApiCollection[]>('/collections'),
    get: (id: string, query: Record<string, string | number | boolean | undefined> = {}) =>
      apiRequest<ApiCollection & { savedItems: Paginated<ApiSavedItem> }>(`/collections/${id}`, { query }),
    create: (body: { name: string; description?: string; color?: string }) =>
      apiRequest<ApiCollection>('/collections', { method: 'POST', body }),
    update: (id: string, body: { name?: string; description?: string; color?: string }) =>
      apiRequest<ApiCollection>(`/collections/${id}`, { method: 'PATCH', body }),
    remove: (id: string) => apiRequest<void>(`/collections/${id}`, { method: 'DELETE' })
  },
  tags: {
    list: () => apiRequest<ApiTag[]>('/tags'),
    create: (name: string) => apiRequest<ApiTag>('/tags', { method: 'POST', body: { name } }),
    update: (id: string, name: string) => apiRequest<ApiTag>(`/tags/${id}`, { method: 'PATCH', body: { name } }),
    remove: (id: string) => apiRequest<void>(`/tags/${id}`, { method: 'DELETE' })
  }
}

export function clearSession() {
  tokenCookie('access').value = null
  tokenCookie('refresh').value = null
}

