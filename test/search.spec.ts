import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSearchStore } from '~/stores/search'
import { api } from '~/lib/api'

const row = (id: string) => ({
  id, originalUrl: `https://example.com/${id}`, title: id, description: null, siteName: null,
  contentType: 'DOCUMENT', collections: [], tags: [], createdAt: '2026-12-30T00:00:00Z',
  isFavorite: false, isArchived: false, extractionStatus: 'COMPLETED'
})
const reply = (ids: string[], nextCursor: string | null = null) =>
  ({ data: ids.map(row), nextCursor, hasMore: Boolean(nextCursor) }) as never

describe('search', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('does not call the API for a blank query', async () => {
    const list = vi.spyOn(api.savedItems, 'list')
    const search = useSearchStore()
    search.query = '   '
    await search.run()
    expect(list).not.toHaveBeenCalled()
  })

  it('sends the type filter and appends the next page', async () => {
    const list = vi.spyOn(api.savedItems, 'list')
      .mockResolvedValueOnce(reply(['one'], 'cursor-1'))
      .mockResolvedValueOnce(reply(['two']))
    const search = useSearchStore()
    search.query = 'guide'
    search.activeTypes = ['pdf']

    await search.run()
    await search.loadMore()

    expect(list.mock.calls[0]![0]).toMatchObject({ q: 'guide', contentType: 'DOCUMENT' })
    expect(list.mock.calls[1]![0]).toMatchObject({ cursor: 'cursor-1' })
    expect(search.results.map(item => item.id)).toEqual(['one', 'two'])
    expect(search.results[0]!.kind).toBe('pdf')
  })

  it('reports a failed search', async () => {
    vi.spyOn(api.savedItems, 'list').mockRejectedValue(new Error('Archive API is unavailable'))
    const search = useSearchStore()
    search.query = 'guide'
    await search.run()
    expect(search.error).toBe('Archive API is unavailable')
    expect(search.isSearching).toBe(false)
  })
})
