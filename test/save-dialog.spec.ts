import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSaveDialogStore } from '~/stores/save-dialog'
import { useLibraryStore } from '~/stores/library'
import { ApiError, api } from '~/lib/api'

const page = (title: string) => ({
  title, siteName: 'Example', description: null, thumbnailUrl: null, contentType: 'ARTICLE', readMinutes: 4
})

function type(url: string) {
  const save = useSaveDialogStore()
  save.url = url
  save.fetchMetadata()
  return save
}

describe('save dialog', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
    vi.useFakeTimers()
  })
  afterEach(() => { vi.useRealTimers() })

  it('shows the real title and site once typing pauses', async () => {
    const preview = vi.spyOn(api.savedItems, 'preview').mockResolvedValue(page('A real title'))
    type('https://example.com/a')
    const save = type('https://example.com/article')
    expect(save.state).toBe('fetching')

    await vi.advanceTimersByTimeAsync(500)

    expect(preview).toHaveBeenCalledTimes(1)
    expect(save.preview).toMatchObject({ title: 'A real title', siteName: 'Example', kind: 'Article', fetched: true })
  })

  it('falls back to the hostname when the page cannot be read', async () => {
    vi.spyOn(api.savedItems, 'preview').mockRejectedValue(new ApiError(422, null))
    const save = type('https://example.com/private')

    await vi.advanceTimersByTimeAsync(500)

    expect(save.state).toBe('ready')
    expect(save.preview).toMatchObject({ title: 'example.com', fetched: false })
  })

  it('ignores a slow reply for a URL that has since changed', async () => {
    let finishFirst!: (value: ReturnType<typeof page>) => void
    vi.spyOn(api.savedItems, 'preview')
      .mockImplementationOnce(() => new Promise((resolve) => { finishFirst = resolve }))
      .mockResolvedValue(page('Second'))

    type('https://example.com/first')
    await vi.advanceTimersByTimeAsync(500)
    const save = type('https://example.com/second')
    await vi.advanceTimersByTimeAsync(500)
    finishFirst(page('First'))
    await vi.advanceTimersByTimeAsync(0)

    expect(save.preview?.title).toBe('Second')
  })

  it('reopens with a link to the existing item on a duplicate', async () => {
    vi.spyOn(useLibraryStore(), 'saveItem').mockRejectedValue(
      new ApiError(409, { existingItem: { id: 'item-9' } } as never)
    )
    const save = useSaveDialogStore()
    save.url = 'https://example.com'

    await expect(save.submit()).resolves.toBe('duplicate')
    expect(save).toMatchObject({ open: true, state: 'error', duplicateItemId: 'item-9' })
  })
})
