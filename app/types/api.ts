export type ApiContentType =
  | 'ARTICLE'
  | 'WEBSITE'
  | 'VIDEO'
  | 'SOCIAL_POST'
  | 'IMAGE'
  | 'DOCUMENT'
  | 'CODE'
  | 'DISCUSSION'
  | 'OTHER'

export type ExtractionStatus = 'PENDING' | 'EXTRACTING' | 'COMPLETED' | 'FAILED'

export interface ApiUser {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  emailVerifiedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  tokenType: 'Bearer'
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: ApiUser
}

export interface ApiCollection {
  id: string
  name: string
  description: string | null
  readerContent: string | null
  color: string | null
  itemCount: number
  createdAt: string
  updatedAt: string
}

export interface ApiTag {
  id: string
  name: string
  itemCount: number
  createdAt: string
  updatedAt: string
}

export interface ApiSavedItem {
  id: string
  originalUrl: string
  normalizedUrl: string
  title: string | null
  description: string | null
  siteName: string | null
  faviconUrl: string | null
  thumbnailUrl: string | null
  contentType: ApiContentType
  extractionStatus: ExtractionStatus
  extractionError: string | null
  isFavorite: boolean
  isArchived: boolean
  archivedAt: string | null
  lastVisitedAt: string | null
  createdAt: string
  updatedAt: string
  collections: Array<{ id: string; name: string; color: string | null }>
  tags: Array<{ id: string; name: string }>
}

export interface Paginated<T> {
  data: T[]
  nextCursor: string | null
  hasMore: boolean
}

export interface ApiErrorBody {
  statusCode?: number
  message?: string | string[]
  error?: string
  existingItem?: ApiSavedItem
}

