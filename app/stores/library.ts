import { defineStore } from 'pinia'
import { api } from '~/lib/api'
import { useToastStore } from '~/stores/toast'
import type { ApiCollection, ApiLibraryStats, ApiSavedItem, ApiTag } from '~/types/api'
import type { Collection, Item, MediaKind, SortKey, Tag, ViewMode } from '~/types/library'

function contentTypeToKind(type: ApiSavedItem['contentType']): MediaKind {
  if (type === 'VIDEO') return 'video'
  if (type === 'SOCIAL_POST' || type === 'DISCUSSION') return 'thread'
  if (type === 'IMAGE') return 'image'
  if (type === 'DOCUMENT') return 'pdf'
  return 'article'
}

/** The API's contentType is a coarse bucket; a file extension is more specific. */
function kindFromUrl(url: string): MediaKind | undefined {
  const path = url.split(/[?#]/)[0].toLowerCase()
  if (path.endsWith('.pdf')) return 'pdf'
  if (/\.(png|jpe?g|gif|webp|avif|svg)$/.test(path)) return 'image'
  if (/(youtube\.com|youtu\.be|vimeo\.com|tiktok\.com)/.test(url)) return 'video'
  return undefined
}

function kindToContentType(kind: MediaKind): string {
  return ({ article: 'ARTICLE', video: 'VIDEO', thread: 'SOCIAL_POST', image: 'IMAGE', pdf: 'DOCUMENT' } as Record<MediaKind, string>)[kind]
}

function mapCollection(collection: ApiCollection): Collection {
  const initials = collection.name.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]?.toUpperCase()).join('') || 'N'
  return {
    id: collection.id, title: collection.name, description: collection.description ?? '', itemCount: collection.itemCount,
    coverKicker: initials, coverLine: collection.name,
    coverVariant: ((collection.id.charCodeAt(0) % 6) + 1) as Collection['coverVariant'],
    color: collection.color ?? undefined, createdAt: collection.createdAt, updatedAt: collection.updatedAt
  }
}

function mapTag(tag: ApiTag): Tag & { id: string } {
  return { id: tag.id, slug: tag.name, label: tag.name, count: tag.itemCount }
}

function libraryQueries() {
  return useNuxtApp().$queryClient as {
    invalidateQueries: (opts: { queryKey: unknown[] }) => Promise<unknown>
    removeQueries: (opts: { queryKey: unknown[] }) => void
    getQueriesData: (opts: { queryKey: unknown[] }) => Array<[unknown[], unknown]>
    setQueryData: (queryKey: unknown[], data: unknown) => void
  }
}

function optimisticCollection(title: string): Collection {
  const now = new Date().toISOString()
  return mapCollection({
    id: `optimistic-collection-${crypto.randomUUID()}`,
    name: title,
    description: null,
    color: null,
    itemCount: 0,
    createdAt: now,
    updatedAt: now
  })
}

function optimisticSavedItem(url: string, collection?: Collection): ApiSavedItem {
  const now = new Date().toISOString()
  let siteName = url
  try { siteName = new URL(url).hostname.replace(/^www\./, '') } catch { /* keep the raw url */ }
  return {
    id: `optimistic-item-${crypto.randomUUID()}`,
    originalUrl: url,
    normalizedUrl: url,
    title: url,
    description: null,
    readerContent: null,
    siteName,
    faviconUrl: null,
    thumbnailUrl: null,
    contentType: 'WEBSITE',
    extractionStatus: 'PENDING',
    extractionError: null,
    isFavorite: false,
    isArchived: false,
    archivedAt: null,
    lastVisitedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    collections: collection ? [{ id: collection.id, name: collection.title, color: collection.color ?? null }] : [],
    tags: []
  }
}

function itemMatchesFilters(item: ApiSavedItem, filters: Record<string, unknown> = {}) {
  if (filters.isFavorite) return false
  if (filters.q || filters.tagId) return false
  if (filters.collectionId && !item.collections.some(collection => collection.id === filters.collectionId)) return false
  if (filters.contentType && item.contentType !== filters.contentType) return false
  return true
}

function prependToItemPages(old: any, item: ApiSavedItem) {
  if (!old?.pages?.length) return old
  const [first, ...rest] = old.pages
  if (first.data.some((row: ApiSavedItem) => row.id === item.id)) return old
  return { ...old, pages: [{ ...first, data: [item, ...first.data] }, ...rest] }
}

function replaceInItemPages(old: any, tempId: string, item: ApiSavedItem) {
  if (!old?.pages?.length) return old
  return {
    ...old,
    pages: old.pages.map((page: any) => ({
      ...page,
      data: page.data.map((row: ApiSavedItem) => row.id === tempId ? item : row)
    }))
  }
}

function removeFromItemPages(old: any, id: string) {
  if (!old?.pages?.length) return old
  return {
    ...old,
    pages: old.pages.map((page: any) => ({
      ...page,
      data: page.data.filter((row: ApiSavedItem) => row.id !== id)
    }))
  }
}

function mapItem(item: ApiSavedItem): Item {
  let siteName = item.siteName
  try { siteName ||= new URL(item.originalUrl).hostname.replace(/^www\./, '') } catch { siteName ||= 'Unknown site' }
  return {
    id: item.id, url: item.originalUrl, title: decodeHtmlEntities(item.title ?? item.originalUrl),
    excerpt: decodeHtmlEntities(item.description ?? undefined) || undefined, kind: kindFromUrl(item.originalUrl) ?? contentTypeToKind(item.contentType), siteName: decodeHtmlEntities(siteName),
    readerContent: decodeHtmlEntities(item.readerContent ?? undefined) || undefined,
    author: decodeHtmlEntities(item.author ?? undefined) || undefined,
    collectionId: item.collections[0]?.id, collectionIds: item.collections.map(collection => collection.id),
    tags: item.tags.map(tag => tag.name), tagIds: item.tags.map(tag => tag.id), savedAt: item.createdAt,
    deletedAt: item.deletedAt ?? undefined,
    favourite: item.isFavorite, archived: item.extractionStatus === 'COMPLETED', isArchived: item.isArchived,
    extractionStatus: item.extractionStatus, extractionError: item.extractionError ?? undefined, faviconUrl: item.faviconUrl ?? undefined, thumbnailUrl: item.thumbnailUrl ?? undefined
  }
}

export const useLibraryStore = defineStore('library', {
  state: () => ({
    collections: [] as Collection[], tags: [] as (Tag & { id: string })[], items: [] as Item[],
    stats: { total: 0, recent: 0, favourites: 0, trash: 0, unread: 0 } as ApiLibraryStats,
    activeCollectionId: null as string | null, typeFilter: 'all' as MediaKind | 'all', activeTag: null as string | null,
    sort: 'recent' as SortKey, view: 'grid' as ViewMode, loading: false, initialized: false, error: '',
    nextCursor: null as string | null, hasMore: false, itemsLoading: false, collectionItemPages: {} as Record<string, Item[]>,
    collectionItemCursors: {} as Record<string, string | null>, collectionItemHasMore: {} as Record<string, boolean>,
    collectionItemsLoading: false
  }),
  getters: {
    totalCount: state => state.stats.total,
    recentCount: state => state.stats.recent,
    favouriteCount: state => state.stats.favourites,
    unreadCount: state => state.stats.unread,
    collectionById: state => (id: string) => state.collections.find(collection => collection.id === id),
    tagByName: state => (name: string) => state.tags.find(tag => tag.slug === name || tag.label === name),
    filtered: state => () => {
      let items = [...state.items]
      if (state.typeFilter !== 'all') items = items.filter(item => item.kind === state.typeFilter)
      if (state.activeTag) items = items.filter(item => item.tags.includes(state.activeTag!))
      if (state.activeCollectionId) items = items.filter(item => item.collectionIds?.includes(state.activeCollectionId!) || item.collectionId === state.activeCollectionId)
      return items.sort((a, b) => state.sort === 'title' ? a.title.localeCompare(b.title) : state.sort === 'oldest' ? Date.parse(a.savedAt) - Date.parse(b.savedAt) : Date.parse(b.savedAt) - Date.parse(a.savedAt))
    }
  },
  actions: {
    async initialize() {
      if (this.initialized || this.loading) return
      this.loading = true; this.error = ''
      try {
        const [collections, tags, stats] = await Promise.all([api.collections.list(), api.tags.list(), api.savedItems.stats()])
        this.collections = collections.map(mapCollection); this.tags = tags.map(mapTag); this.stats = stats
        await this.fetchItems({ reset: true }); this.initialized = true
      } catch (cause: any) { this.error = cause instanceof Error ? cause.message : 'Unable to load your library' }
      finally { this.loading = false }
    },
    async fetchItems(options: { reset?: boolean; favourite?: boolean; archived?: boolean; collectionId?: string; query?: string } = {}) {
      if (this.itemsLoading) return []
      this.itemsLoading = true
      const reset = options.reset ?? false
      try {
        if (reset) this.nextCursor = null
        const result = await api.savedItems.list({
          limit: 50, cursor: reset ? undefined : this.nextCursor ?? undefined,
          sort: this.sort === 'oldest' ? 'oldest' : this.sort === 'title' ? 'title' : 'newest',
          contentType: this.typeFilter !== 'all' ? kindToContentType(this.typeFilter) : undefined,
          tagId: this.activeTag ? this.tagByName(this.activeTag)?.id : undefined,
          collectionId: options.collectionId, q: options.query, isFavorite: options.favourite, isArchived: options.archived
        })
        const mapped = result.data.map(mapItem)
        this.items = reset ? mapped : [...this.items, ...mapped]
        this.nextCursor = result.nextCursor; this.hasMore = result.hasMore
        return mapped
      } catch (cause: any) {
        this.error = cause instanceof Error ? cause.message : 'Unable to load saved items'
        throw cause
      } finally { this.itemsLoading = false }
    },
    async loadMore() {
      if (this.hasMore && !this.itemsLoading) {
        try { await this.fetchItems() } catch { useToastStore().push('Unable to load more items', 'error') }
      }
    },
    itemsFor(collectionId: string) { return this.collectionItemPages[collectionId] ?? this.items.filter(item => item.collectionIds?.includes(collectionId) || item.collectionId === collectionId) },
    async fetchCollectionItems(collectionId: string, reset = true) {
      if (this.collectionItemsLoading) return this.collectionItemPages[collectionId] ?? []
      this.collectionItemsLoading = true
      try {
        const result = await api.collections.get(collectionId, {
          limit: 50, sort: 'newest', cursor: reset ? undefined : this.collectionItemCursors[collectionId] ?? undefined
        })
        const mapped = result.savedItems.data.map(mapItem)
        this.collectionItemPages[collectionId] = reset ? mapped : [...(this.collectionItemPages[collectionId] ?? []), ...mapped]
        this.collectionItemCursors[collectionId] = result.savedItems.nextCursor
        this.collectionItemHasMore[collectionId] = result.savedItems.hasMore
        return this.collectionItemPages[collectionId]
      } catch (cause: any) {
        this.error = cause instanceof Error ? cause.message : 'Unable to load this collection'
        throw cause
      } finally { this.collectionItemsLoading = false }
    },
    async loadMoreCollectionItems(collectionId: string) {
      if (this.collectionItemHasMore[collectionId] && !this.collectionItemsLoading) {
        try { await this.fetchCollectionItems(collectionId, false) } catch { useToastStore().push('Unable to load more items', 'error') }
      }
    },
    async toggleFavourite(id: string, current?: boolean) {
      const item = this.items.find(candidate => candidate.id === id)
      const previous = current ?? item?.favourite ?? false
      if (item) item.favourite = !previous
      try {
        const mapped = mapItem(await api.savedItems.update(id, { isFavorite: !previous }))
        if (item) Object.assign(item, mapped)
        await this.invalidateLibraryQueries(id)
        useToastStore().push(!previous ? 'Added to favourites' : 'Removed from favourites', 'success')
        return true
      } catch (cause: any) {
        if (item) item.favourite = previous
        const message = cause?.message ?? 'Unable to update this item'
        this.error = message
        useToastStore().push(message, 'error')
        return false
      }
    },
    async toggleArchived(id: string, current?: boolean) {
      const item = this.items.find(candidate => candidate.id === id)
      const previous = current ?? item?.isArchived ?? false
      if (item) item.isArchived = !previous
      try {
        const mapped = mapItem(await api.savedItems.update(id, { isArchived: !previous }))
        if (item) Object.assign(item, mapped)
        await this.invalidateLibraryQueries(id)
        useToastStore().push(!previous ? 'Archived' : 'Unarchived', 'success')
        return true
      } catch (cause: any) {
        if (item) item.isArchived = previous
        const message = cause?.message ?? 'Unable to update this item'
        this.error = message
        useToastStore().push(message, 'error')
        return false
      }
    },
    async visitItem(id: string) {
      const item = this.items.find(candidate => candidate.id === id)
      try {
        const mapped = mapItem(await api.savedItems.visit(id))
        if (item) Object.assign(item, mapped)
        await this.refreshStats()
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to record this visit'
        return false
      }
    },
    async refreshStats() {
      try { this.stats = await api.savedItems.stats() } catch { /* keep the last known totals */ }
    },
    async refreshShelves() {
      try {
        const [collections, tags] = await Promise.all([api.collections.list(), api.tags.list()])
        this.collections = collections.map(mapCollection)
        this.tags = tags.map(mapTag)
      } catch { /* keep the last known shelves */ }
    },
    async invalidateLibraryQueries(id?: string) {
      const queryClient = libraryQueries()
      if (id) queryClient.removeQueries({ queryKey: ['library', 'item', id] })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['library'] }),
        this.refreshStats(),
        this.refreshShelves()
      ])
    },
    prependOptimisticItem(item: ApiSavedItem) {
      this.items.unshift(mapItem(item))
      const queryClient = libraryQueries()
      for (const [queryKey, data] of queryClient.getQueriesData({ queryKey: ['library', 'items'] })) {
        const filters = (queryKey[2] ?? {}) as Record<string, unknown>
        if (itemMatchesFilters(item, filters)) queryClient.setQueryData(queryKey, prependToItemPages(data, item))
      }
      for (const collection of item.collections) {
        for (const [queryKey, data] of queryClient.getQueriesData({ queryKey: ['library', 'collection', collection.id] })) {
          if (!data || typeof data !== 'object' || !('pages' in data)) continue
          const pages = (data as { pages: Array<{ savedItems: { data: ApiSavedItem[] } }> }).pages
          queryClient.setQueryData(queryKey, {
            ...(data as object),
            pages: pages.map((page, index) => index === 0
              ? { ...page, savedItems: { ...page.savedItems, data: [item, ...page.savedItems.data] } }
              : page)
          })
        }
        const local = this.collections.find(candidate => candidate.id === collection.id)
        if (local) local.itemCount += 1
      }
    },
    replaceOptimisticItem(tempId: string, item: ApiSavedItem) {
      const mapped = mapItem(item)
      const index = this.items.findIndex(candidate => candidate.id === tempId)
      if (index >= 0) this.items[index] = mapped
      else this.items.unshift(mapped)
      const queryClient = libraryQueries()
      for (const [queryKey, data] of queryClient.getQueriesData({ queryKey: ['library', 'items'] })) {
        queryClient.setQueryData(queryKey, replaceInItemPages(data, tempId, item))
      }
      for (const collection of item.collections) {
        for (const [queryKey, data] of queryClient.getQueriesData({ queryKey: ['library', 'collection', collection.id] })) {
          if (!data || typeof data !== 'object' || !('pages' in data)) continue
          const pages = (data as { pages: Array<{ savedItems: { data: ApiSavedItem[] } }> }).pages
          queryClient.setQueryData(queryKey, {
            ...(data as object),
            pages: pages.map(page => ({
              ...page,
              savedItems: {
                ...page.savedItems,
                data: page.savedItems.data.map(row => row.id === tempId ? item : row)
              }
            }))
          })
        }
      }
    },
    dropOptimisticItem(id: string) {
      this.dropLocalItem(id)
      const queryClient = libraryQueries()
      for (const [queryKey, data] of queryClient.getQueriesData({ queryKey: ['library', 'items'] })) {
        queryClient.setQueryData(queryKey, removeFromItemPages(data, id))
      }
      for (const [queryKey, data] of queryClient.getQueriesData({ queryKey: ['library', 'collection'] })) {
        if (!data || typeof data !== 'object' || !('pages' in data)) continue
        const pages = (data as { pages: Array<{ savedItems: { data: ApiSavedItem[] } }> }).pages
        queryClient.setQueryData(queryKey, {
          ...(data as object),
          pages: pages.map(page => ({
            ...page,
            savedItems: {
              ...page.savedItems,
              data: page.savedItems.data.filter(row => row.id !== id)
            }
          }))
        })
      }
    },
    dropLocalItem(id: string) {
      this.items = this.items.filter(item => item.id !== id)
      for (const collectionId of Object.keys(this.collectionItemPages)) {
        this.collectionItemPages[collectionId] = this.collectionItemPages[collectionId].filter(item => item.id !== id)
      }
    },
    async removeItem(id: string) {
      try {
        await api.savedItems.remove(id)
        this.dropLocalItem(id)
        await this.invalidateLibraryQueries(id)
        useToastStore().push('Moved to trash', 'success')
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to move this item to trash'
        useToastStore().push('Unable to move this item to trash', 'error')
        return false
      }
    },
    async restoreItem(id: string) {
      try {
        const restored = mapItem(await api.savedItems.restore(id))
        if (!this.items.some(item => item.id === id)) this.items.unshift(restored)
        await this.invalidateLibraryQueries(id)
        useToastStore().push('Restored to library', 'success')
        return restored
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to restore this item'
        useToastStore().push('Unable to restore this item', 'error')
        return null
      }
    },
    async purgeItem(id: string) {
      try {
        await api.savedItems.purge(id)
        this.dropLocalItem(id)
        await this.invalidateLibraryQueries(id)
        useToastStore().push('Deleted forever', 'success')
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to delete this item'
        useToastStore().push('Unable to delete this item', 'error')
        return false
      }
    },
    async emptyTrash() {
      try {
        const { purged } = await api.savedItems.emptyTrash()
        await this.invalidateLibraryQueries()
        useToastStore().push(purged === 1 ? 'Deleted 1 item forever' : `Deleted ${purged} items forever`, 'success')
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to empty the trash'
        useToastStore().push('Unable to empty the trash', 'error')
        return false
      }
    },
    setType(type: MediaKind | 'all') { this.typeFilter = type },
    setActiveCollection(id: string | null) { this.activeCollectionId = id },
    async createCollection(input: { title: string; description?: string; color?: string }) {
      const optimistic = optimisticCollection(input.title)
      this.collections.unshift(optimistic)
      try {
        const created = await api.collections.create({ name: input.title, description: input.description, color: input.color })
        const index = this.collections.findIndex(collection => collection.id === optimistic.id)
        if (index >= 0) this.collections[index] = mapCollection(created)
        await this.refreshShelves()
        return created.id
      } catch (cause) {
        this.collections = this.collections.filter(collection => collection.id !== optimistic.id)
        throw cause
      }
    },
    async saveItem(input: { url: string; collectionId?: string; newCollectionTitle?: string; tags?: string[] }) {
      let collection = input.collectionId && input.collectionId !== 'inbox'
        ? this.collectionById(input.collectionId)
        : undefined
      const pendingTitle = input.newCollectionTitle?.trim()
      const optimisticCollectionRow = pendingTitle ? optimisticCollection(pendingTitle) : undefined
      if (optimisticCollectionRow) {
        this.collections.unshift(optimisticCollectionRow)
        collection = optimisticCollectionRow
      }
      const optimistic = optimisticSavedItem(input.url, collection)
      this.prependOptimisticItem(optimistic)
      try {
        if (optimisticCollectionRow && pendingTitle) {
          const createdCollection = await api.collections.create({ name: pendingTitle })
          const index = this.collections.findIndex(candidate => candidate.id === optimisticCollectionRow.id)
          if (index >= 0) this.collections[index] = { ...mapCollection(createdCollection), itemCount: 1 }
          collection = this.collectionById(createdCollection.id)
        }
        const tagIds: string[] = []
        for (const rawName of input.tags ?? []) {
          const name = rawName.trim(); if (!name) continue
          const existing = this.tags.find(tag => tag.slug.toLowerCase() === name.toLowerCase() || tag.label.toLowerCase() === name.toLowerCase())
          const tag = existing ?? mapTag(await api.tags.create(name)); if (!existing) this.tags.push(tag); tagIds.push(tag.id)
        }
        const created = await api.savedItems.create({
          url: input.url,
          collectionIds: collection && !collection.id.startsWith('optimistic-collection-') ? [collection.id] : undefined,
          tagIds
        })
        this.replaceOptimisticItem(optimistic.id, created)
        await this.invalidateLibraryQueries(created.id)
        return true
      } catch (cause) {
        this.dropOptimisticItem(optimistic.id)
        if (optimisticCollectionRow && this.collections.some(candidate => candidate.id === optimisticCollectionRow.id)) {
          this.collections = this.collections.filter(candidate => candidate.id !== optimisticCollectionRow.id)
        } else if (collection) {
          const local = this.collections.find(candidate => candidate.id === collection!.id)
          if (local && local.itemCount > 0) local.itemCount -= 1
        }
        throw cause
      }
    },
    async refreshItem(id: string) {
      const mapped = mapItem(await api.savedItems.get(id)); const index = this.items.findIndex(candidate => candidate.id === id)
      if (index >= 0) this.items[index] = mapped; else this.items.unshift(mapped); return mapped
    },
    async retryExtraction(id: string) {
      try {
        const mapped = mapItem(await api.savedItems.extract(id))
        const index = this.items.findIndex(candidate => candidate.id === id)
        if (index >= 0) this.items[index] = mapped
        await this.invalidateLibraryQueries(id)
        useToastStore().push('Extraction restarted', 'info')
        return mapped
      } catch (cause: any) {
        const message = cause?.message ?? 'Unable to restart extraction'
        this.error = message
        useToastStore().push(message, 'error')
        return null
      }
    },
    async refreshContent(id: string) {
      const result = await api.savedItems.content(id)
      const item = this.items.find(candidate => candidate.id === id)
      if (item && result.content) item.readerContent = result.content
      return result
    },
    async refreshAsset(id: string) {
      try {
        const blob = await api.savedItems.asset(id)
        const item = this.items.find(candidate => candidate.id === id)
        if (item) {
          if (item.assetUrl?.startsWith('blob:')) URL.revokeObjectURL(item.assetUrl)
          item.assetUrl = URL.createObjectURL(blob)
        }
        return item?.assetUrl
      } catch {
        return undefined
      }
    },
    async updateCollection(id: string, input: { title?: string; description?: string; color?: string }) {
      try {
        const updated = mapCollection(await api.collections.update(id, {
          name: input.title,
          description: input.description,
          color: input.color
        }))
        const index = this.collections.findIndex(collection => collection.id === id)
        if (index >= 0) this.collections[index] = updated
        else this.collections.push(updated)
        useToastStore().push('Collection updated', 'success')
        return updated
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to update this collection'
        useToastStore().push(this.error, 'error')
        throw cause
      }
    },
    async deleteCollection(id: string) {
      try {
        await api.collections.remove(id)
        this.collections = this.collections.filter(collection => collection.id !== id)
        const auth = useAuthStore()
        if (auth.user?.defaultCollectionId === id) auth.user = { ...auth.user, defaultCollectionId: null }
        await this.invalidateLibraryQueries()
        useToastStore().push('Collection deleted', 'success')
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to delete this collection'
        useToastStore().push(this.error, 'error')
        return false
      }
    },
    async ensureTag(name: string) {
      const trimmed = name.trim()
      const existing = this.tags.find(tag => tag.slug.toLowerCase() === trimmed.toLowerCase() || tag.label.toLowerCase() === trimmed.toLowerCase())
      if (existing) return existing
      const created = mapTag(await api.tags.create(trimmed))
      this.tags.push(created)
      return created
    },
    async renameTag(id: string, name: string) {
      try {
        const updated = mapTag(await api.tags.update(id, name.trim()))
        const index = this.tags.findIndex(tag => tag.id === id)
        if (index >= 0) this.tags[index] = updated
        await this.invalidateLibraryQueries()
        useToastStore().push('Tag renamed', 'success')
        return updated
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to rename this tag'
        useToastStore().push(this.error, 'error')
        throw cause
      }
    },
    async deleteTag(id: string) {
      try {
        await api.tags.remove(id)
        this.tags = this.tags.filter(tag => tag.id !== id)
        await this.invalidateLibraryQueries()
        useToastStore().push('Tag deleted', 'success')
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to delete this tag'
        useToastStore().push(this.error, 'error')
        return false
      }
    },
    async organizeItem(id: string, input: { collectionIds: string[]; tagIds: string[] }) {
      try {
        const mapped = mapItem(await api.savedItems.update(id, {
          collectionIds: input.collectionIds,
          tagIds: input.tagIds
        }))
        const index = this.items.findIndex(item => item.id === id)
        if (index >= 0) this.items[index] = mapped
        await this.invalidateLibraryQueries(id)
        useToastStore().push('Item updated', 'success')
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to update this item'
        useToastStore().push(this.error, 'error')
        return false
      }
    },
    async removeFromCollection(collectionId: string, itemId: string) {
      try {
        await api.collections.removeItem(collectionId, itemId)
        await this.invalidateLibraryQueries(itemId)
        useToastStore().push('Removed from collection', 'success')
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to remove this item from the collection'
        useToastStore().push(this.error, 'error')
        return false
      }
    },
    async retry() {
      this.initialized = false
      this.error = ''
      await this.initialize()
    }
  }
})
