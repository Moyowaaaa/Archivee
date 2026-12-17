import { defineStore } from 'pinia'
import { api } from '~/lib/api'
import type { Item, MediaKind } from '~/types/library'

export const useSearchStore = defineStore('search', {
  state: () => ({
    query: '', activeTypes: [] as MediaKind[], collectionId: null as string | null,
    sort: 'relevance' as 'relevance' | 'recent', isSearching: false, results: [] as Item[], error: '', nextCursor: null as string | null, hasMore: false
  }),
  getters: {
    bestMatch: state => state.results[0] ?? null,
    otherResults: state => state.results.slice(1)
  },
  actions: {
    async run(options: { reset?: boolean } = {}) {
      const q = this.query.trim()
      if (!q) { this.results = []; this.nextCursor = null; this.hasMore = false; return }
      this.isSearching = true; this.error = ''
      try {
        const type = this.activeTypes[0]
        const contentType = type === 'video' ? 'VIDEO' : type === 'image' ? 'IMAGE' : type === 'pdf' ? 'DOCUMENT' : type === 'thread' ? 'SOCIAL_POST' : undefined
        if (options.reset ?? true) this.nextCursor = null
        const result = await api.savedItems.list({ q, collectionId: this.collectionId ?? undefined, contentType, limit: 50, sort: 'newest', cursor: options.reset === false ? this.nextCursor ?? undefined : undefined })
        const library = useLibraryStore()
        const mapped = result.data.map(item => {
          const existing = library.items.find(candidate => candidate.id === item.id)
          if (existing) return existing
          return {
            id: item.id, url: item.originalUrl, title: item.title ?? item.originalUrl,
            excerpt: item.description ?? undefined, kind: item.contentType === 'VIDEO' ? 'video' : item.contentType === 'IMAGE' ? 'image' : item.contentType === 'DOCUMENT' ? 'pdf' : 'article',
            siteName: item.siteName ?? new URL(item.originalUrl).hostname, collectionId: item.collections[0]?.id,
            collectionIds: item.collections.map(collection => collection.id), tags: item.tags.map(tag => tag.name),
            tagIds: item.tags.map(tag => tag.id), savedAt: item.createdAt, favourite: item.isFavorite,
            archived: item.extractionStatus === 'COMPLETED', isArchived: item.isArchived
          } as Item
        })
        this.results = options.reset === false ? [...this.results, ...mapped] : mapped
        this.nextCursor = result.nextCursor
        this.hasMore = result.hasMore
      } catch (cause: any) { this.error = cause?.message ?? 'Search failed' }
      finally { this.isSearching = false }
    },
    async loadMore() {
      if (this.hasMore && !this.isSearching) await this.run({ reset: false })
    }
  }
})
