import { defineStore } from 'pinia'
import type { Collection, Item, MediaKind, SortKey, Tag, ViewMode } from '~/types/library'

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

function uniqueId(items: Item[], base: string) {
  const id = base || 'item'
  if (!items.some(i => i.id === id)) return id
  let n = 2
  while (items.some(i => i.id === `${id}-${n}`)) n++
  return `${id}-${n}`
}

const now = Date.now()
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString()
const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString()

const SEED_COLLECTIONS: Collection[] = [
  {
    id: 'design-inspiration',
    title: 'Design Inspiration',
    description:
      'Interfaces, systems, and small details worth stealing. A working shelf for the redesign — mostly dashboards, readers, and type.',
    itemCount: 128,
    coverKicker: 'LD',
    coverLine: 'No. 04 — Interaction notes',
    coverVariant: 1,
    createdAt: '2026-03-12T10:00:00.000Z',
    updatedAt: hoursAgo(4)
  },
  {
    id: 'ai-reading-list',
    title: 'AI Reading List',
    description: 'Papers, essays, and threads on where this goes.',
    itemCount: 46,
    coverKicker: 'AI',
    coverLine: 'Attention is all you need, revisited',
    coverVariant: 3,
    createdAt: '2026-01-08T10:00:00.000Z',
    updatedAt: hoursAgo(26)
  },
  {
    id: 'type-and-typography',
    title: 'Type & Typography',
    description: 'Faces, specimens, and typesetting craft.',
    itemCount: 35,
    coverKicker: 'Aa',
    coverLine: 'Fraunces · optical sizing',
    coverVariant: 2,
    createdAt: '2025-11-20T10:00:00.000Z',
    updatedAt: daysAgo(5)
  },
  {
    id: 'side-project-ideas',
    title: 'Side Project Ideas',
    description: 'Seeds: tools, prompts, tiny products.',
    itemCount: 21,
    coverKicker: 'SP',
    coverLine: 'Ship something small',
    coverVariant: 4,
    createdAt: '2025-10-02T10:00:00.000Z',
    updatedAt: daysAgo(8)
  }
]

const SEED_TAGS: Tag[] = [
  { slug: 'essays', label: 'essays', count: 84 },
  { slug: 'to-read', label: 'to-read', count: 57 },
  { slug: 'reference', label: 'reference', count: 43 }
]

const SEED_ITEMS: Item[] = [
  {
    id: 'aggregation-theory',
    url: 'https://stratechery.com/2026/aggregation-ai-interfaces',
    title: 'Aggregation Theory and the Next Wave of AI Interfaces',
    excerpt:
      'Why the companies that control demand win — and what chat-native interfaces change about distribution, modularization, and who captures value.',
    kind: 'article',
    author: 'Ben Thompson',
    readMinutes: 12,
    siteName: 'stratechery.com',
    collectionId: 'ai-reading-list',
    tags: ['strategy', 'ai', 'to-read'],
    savedAt: hoursAgo(2),
    publishedAt: '2026-11-18T09:00:00.000Z',
    favourite: true,
    archived: true
  },
  {
    id: 'linear-design-systems',
    url: 'https://youtube.com/watch?v=linear-design-systems',
    title: 'How Linear Builds Product: Design Systems at Speed',
    kind: 'video',
    duration: '18:42',
    siteName: 'youtube.com',
    author: 'Design Engineering Daily',
    tags: ['to-read'],
    savedAt: daysAgo(1),
    favourite: false,
    archived: true
  },
  {
    id: 'onboarding-rebuild',
    url: 'https://x.com/guerriero_se/status/onboarding',
    title: 'Everything I learned rebuilding our onboarding in a weekend',
    excerpt:
      '“We cut activation drop-off 31% with three changes: one ask per screen, live preview, and a skip that doesn\'t punish…”',
    kind: 'thread',
    postCount: 14,
    siteName: 'x.com',
    author: '@guerriero_se',
    collectionId: 'design-inspiration',
    tags: ['onboarding', 'growth'],
    savedAt: daysAgo(3),
    favourite: false,
    archived: true
  },
  {
    id: 'fraunces-specimen',
    url: 'https://are.na/channel/fraunces',
    title: 'Fraunces variable specimens — soft serif exploration',
    kind: 'image',
    siteName: 'are.na',
    collectionId: 'type-and-typography',
    tags: ['type'],
    savedAt: daysAgo(7),
    favourite: false,
    archived: true,
    imageArt: {
      font: 'Aa',
      specimen: 'Fraunces · optical sizing study',
      caption: 'Var',
      variant: 5
    }
  },
  {
    id: 'svg-charting',
    url: 'https://github.com/danson/increment-charts',
    title: 'Increment · An SVG charting library without the bloat',
    kind: 'pdf',
    siteName: 'github.com',
    author: 'danson',
    collectionId: 'side-project-ideas',
    tags: ['reference'],
    savedAt: daysAgo(4),
    favourite: false,
    archived: true
  },
  {
    id: 'boring-technology',
    url: 'https://blog.danslimmon.com/2019/boring-technology',
    title: 'The quiet power of boring technology',
    kind: 'article',
    readMinutes: 9,
    siteName: 'blog.danslimmon.com',
    collectionId: 'side-project-ideas',
    tags: ['essays'],
    savedAt: daysAgo(5),
    favourite: false,
    archived: true
  },
  {
    id: 'figma-auto-layout',
    url: 'https://x.com/figma/status/auto-layout',
    title: 'Figma auto-layout masterclass — thread',
    kind: 'thread',
    postCount: 22,
    siteName: 'x.com',
    collectionId: 'design-inspiration',
    tags: ['reference'],
    savedAt: daysAgo(6),
    favourite: false,
    archived: true
  },
  {
    id: 'density-changelog',
    url: 'https://linear.app/changelog/density',
    title: 'Density is a feature — Linear changelog #214',
    kind: 'article',
    readMinutes: 4,
    siteName: 'linear.app',
    collectionId: 'design-inspiration',
    tags: ['reference'],
    savedAt: daysAgo(9),
    favourite: false,
    archived: true
  },
  {
    id: 'interface-density',
    url: 'https://linear.app/blog/interface-density',
    title: 'Interface density and the 4px grid',
    kind: 'article',
    readMinutes: 6,
    siteName: 'linear.app',
    collectionId: 'design-inspiration',
    tags: ['reference'],
    savedAt: daysAgo(12),
    favourite: false,
    archived: true
  },
  {
    id: 'dense-ui',
    url: 'https://x.com/rauno/status/dense',
    title: 'Why dense UI wins for power users',
    kind: 'thread',
    postCount: 11,
    siteName: 'x.com',
    collectionId: 'design-inspiration',
    tags: ['to-read'],
    savedAt: daysAgo(14),
    favourite: false,
    archived: true
  },
  {
    id: 'linear-empty-states',
    url: 'https://linear.app/case-studies/empty-states',
    title: "Designing with constraints: Linear's empty states",
    kind: 'article',
    readMinutes: 7,
    siteName: 'linear.app',
    collectionId: 'design-inspiration',
    tags: ['reference'],
    savedAt: daysAgo(24),
    favourite: true,
    archived: true
  },
  {
    id: 'the-shallows',
    url: 'https://www.ncolin.com/shallows',
    title: 'The Shallows — reading in an age of skimming',
    kind: 'article',
    readMinutes: 18,
    siteName: 'ncolin.com',
    collectionId: 'ai-reading-list',
    tags: ['essays'],
    savedAt: daysAgo(30),
    favourite: true,
    archived: true
  }
]

/**
 * Options-syntax store: every piece of state is a plain, serialisable ref so
 * Nuxt can round-trip it through the payload between server and client.
 */
export const useLibraryStore = defineStore('library', {
  state: () => ({
    collections: SEED_COLLECTIONS as Collection[],
    tags: SEED_TAGS as Tag[],
    items: SEED_ITEMS as Item[],
    activeCollectionId: null as string | null,
    typeFilter: 'all' as MediaKind | 'all',
    activeTag: null as string | null,
    sort: 'recent' as SortKey,
    view: 'grid' as ViewMode
  }),

  getters: {
    totalCount: state => state.items.length,
    recentCount: state =>
      state.items.filter(i => Date.now() - Date.parse(i.savedAt) < 7 * 86_400_000).length,
    favouriteCount: state => state.items.filter(i => i.favourite).length,
    unreadCount: state => state.items.filter(i => i.tags.includes('to-read')).length,
    collectionById: state => (id: string) => state.collections.find(c => c.id === id)
  },

  actions: {
    itemsFor(collectionId: string) {
      return this.items.filter(i => i.collectionId === collectionId)
    },
    toggleFavourite(id: string) {
      const item = this.items.find(i => i.id === id)
      if (item) item.favourite = !item.favourite
    },
    setType(type: MediaKind | 'all') {
      this.typeFilter = type
    },
    setActiveCollection(id: string | null) {
      this.activeCollectionId = id
    },
    /** Create a collection from the create-collection dialog. Returns the new id. */
  createCollection(input: {
    title: string
    description?: string
    color?: string
    icon?: string
    visibility?: 'private' | 'shared'
  }) {
    const title = input.title.trim()
    const id = uniqueId(
      this.collections.map(c => ({ id: c.id }) as Item),
      slugify(title) || 'collection'
    )
    const nowIso = new Date().toISOString()
    // Cover art is derived from the title so new collections render like seeds.
    const initials = title
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0]!.toUpperCase())
      .join('')
    const variant = ((Math.abs([...title].reduce((h, ch) => h * 31 + ch.charCodeAt(0), 0)) % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6
    this.collections.unshift({
      id,
      title,
      description: input.description?.trim() || 'A new shelf for things that belong together.',
      itemCount: 0,
      coverKicker: initials || 'N',
      coverLine: title,
      coverVariant: variant,
      color: input.color,
      icon: input.icon,
      visibility: input.visibility ?? 'private',
      createdAt: nowIso,
      updatedAt: nowIso
    })
    return id
  },
  /** Add an item to the library. Returns false if the URL is already saved. */
    saveItem(input: {
      url: string
      title: string
      siteName: string
      kind?: MediaKind
      readMinutes?: number
      collectionId?: string
      tags?: string[]
    }) {
      const url = input.url.trim()
      if (this.items.some(i => i.url === url)) return false

      const id = slugify(new URL(url).hostname + new URL(url).pathname)
      this.items.unshift({
        id: uniqueId(this.items, id),
        url,
        title: input.title,
        kind: input.kind ?? 'article',
        siteName: input.siteName,
        readMinutes: input.readMinutes,
        // 'inbox' is a UI sentinel, not a real collection.
        collectionId: input.collectionId && input.collectionId !== 'inbox' ? input.collectionId : undefined,
        tags: input.tags ?? [],
        savedAt: new Date().toISOString(),
        favourite: false,
        archived: false
      })
      return true
    },
    /** Filtered and sorted items for the currently active lens. */
    filtered(opts: { scope?: 'all' | 'favourites' | 'collection' } = {}) {
      const scope = opts.scope ?? 'all'
      let list = this.items
      if (scope === 'favourites') list = list.filter(i => i.favourite)
      if (scope === 'collection' && this.activeCollectionId)
        list = list.filter(i => i.collectionId === this.activeCollectionId)
      if (this.typeFilter !== 'all') list = list.filter(i => i.kind === this.typeFilter)
      if (this.activeTag) list = list.filter(i => i.tags.includes(this.activeTag!))

      return [...list].sort((a, b) => {
        switch (this.sort) {
          case 'oldest':
            return Date.parse(a.savedAt) - Date.parse(b.savedAt)
          case 'title':
            return a.title.localeCompare(b.title)
          default:
            return Date.parse(b.savedAt) - Date.parse(a.savedAt)
        }
      })
    }
  }
})
