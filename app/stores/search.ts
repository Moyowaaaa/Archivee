import { defineStore } from 'pinia'
import type { Item, MediaKind } from '~/types/library'

export const useSearchStore = defineStore('search', {
  state: () => ({
    query: '',
    activeTypes: [] as MediaKind[],
    collectionId: null as string | null,
    sort: 'relevance' as 'relevance' | 'recent',
    isSearching: false
  }),

  getters: {
    results: (state) => {
      const library = useLibraryStore()
      const q = state.query.trim().toLowerCase()
      if (!q) return []
      return library.items.filter((i) => {
        const haystack = `${i.title} ${i.excerpt ?? ''} ${i.siteName} ${i.tags.join(' ')}`.toLowerCase()
        const matchesQuery = haystack.includes(q) || q.split(/\s+/).every((w) => haystack.includes(w))
        if (!matchesQuery) return false
        if (state.activeTypes.length && !state.activeTypes.includes(i.kind)) return false
        if (state.collectionId && i.collectionId !== state.collectionId) return false
        return true
      })
    },
    bestMatch(): Item | null {
      return this.results[0] ?? null
    },
    otherResults(): Item[] {
      return this.results.slice(1)
    }
  }
})
