import type { Item } from '~/types/library'

export function useExtractionPoll(items: ComputedRef<Item[]>) {
  const library = useLibraryStore()
  let timer: ReturnType<typeof setInterval> | undefined

  function pendingIds() {
    return items.value
      .filter(item => item.extractionStatus === 'PENDING' || item.extractionStatus === 'EXTRACTING')
      .map(item => item.id)
  }

  async function refreshPending() {
    const ids = pendingIds()
    if (!ids.length) return
    await Promise.all(ids.map(id => library.refreshItem(id).catch(() => undefined)))
    await library.invalidateLibraryQueries()
  }

  watch(
    () => pendingIds().join(','),
    (key) => {
      if (timer) {
        clearInterval(timer)
        timer = undefined
      }
      if (!key || !import.meta.client) return
      timer = setInterval(() => { void refreshPending() }, 2000)
    },
    { immediate: true }
  )

  onBeforeUnmount(() => {
    if (timer) clearInterval(timer)
  })
}
