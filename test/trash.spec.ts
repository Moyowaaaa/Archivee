import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useConfirmDialogStore } from '~/stores/confirm-dialog'
import { useLibraryStore } from '~/stores/library'
import { api } from '~/lib/api'

describe('trash actions', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
    vi.spyOn(useLibraryStore(), 'invalidateLibraryQueries').mockResolvedValue()
  })

  it('empties the trash only after confirmation', async () => {
    const empty = vi.spyOn(api.savedItems, 'emptyTrash').mockResolvedValue({ purged: 2 })
    const confirm = useConfirmDialogStore()

    const answer = confirm.askEmptyTrash()
    expect(confirm.danger).toBe(true)
    expect(empty).not.toHaveBeenCalled()
    await confirm.confirm()

    await expect(answer).resolves.toBe(true)
    expect(empty).toHaveBeenCalledTimes(1)
  })

  it('deletes nothing when the dialog is dismissed', async () => {
    const purge = vi.spyOn(api.savedItems, 'purge')
    const confirm = useConfirmDialogStore()

    const answer = confirm.askPurge({ id: 'item-1', title: 'Keep me' })
    confirm.hide()

    await expect(answer).resolves.toBe(false)
    expect(purge).not.toHaveBeenCalled()
  })

  it('keeps the dialog open when deleting fails', async () => {
    vi.spyOn(api.savedItems, 'emptyTrash').mockRejectedValue(new Error('offline'))
    const confirm = useConfirmDialogStore()

    void confirm.askEmptyTrash()
    await expect(confirm.confirm()).resolves.toBe(false)

    expect(confirm.open).toBe(true)
    expect(confirm.error).toBe('Unable to empty the trash.')
  })
})
