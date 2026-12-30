export type MediaKind = 'article' | 'video' | 'thread' | 'image' | 'pdf'

export interface Tag {
  slug: string
  label: string
  count: number
}

export interface Collection {
  id: string
  title: string
  description: string
  itemCount: number
  /** Short mono kicker drawn on the cover art, e.g. "LD" / "No. 04". */
  coverKicker: string
  /** Serif line drawn on the cover art. */
  coverLine: string
  /** Index into the theme-invariant art palette (1–6). */
  coverVariant: 1 | 2 | 3 | 4 | 5 | 6
  /** Cover swatch chosen in the create-collection dialog (hex). */
  color?: string
  createdAt: string
  updatedAt: string
}

export interface Item {
  id: string
  url: string
  title: string
  /** Plain-text excerpt or description. */
  excerpt?: string
  readerContent?: string
  kind: MediaKind
  author?: string
  /** Reading time in minutes; videos use duration instead. */
  readMinutes?: number
  duration?: string
  siteName: string
  collectionId?: string
  collectionIds?: string[]
  tags: string[]
  tagIds?: string[]
  savedAt: string
  deletedAt?: string
  publishedAt?: string
  favourite: boolean
  /** Whether a readable archived copy exists. */
  archived: boolean
  isArchived?: boolean
  extractionStatus?: 'PENDING' | 'EXTRACTING' | 'COMPLETED' | 'FAILED'
  extractionError?: string
  faviconUrl?: string
  thumbnailUrl?: string
  assetUrl?: string
  /** For thread items. */
  postCount?: number
  /** For image items. */
  imageArt?: { font: string; specimen: string; caption: string; variant: 1 | 2 | 3 | 4 | 5 | 6 }
}

export type SortKey = 'recent' | 'oldest' | 'title' | 'relevance'
export type ViewMode = 'grid' | 'list'
