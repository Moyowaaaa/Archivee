/**
 * Resolve route params against the store during middleware so pages always
 * render a stable root element. Rendering content behind a root-level `v-if`
 * makes Nuxt treat the page as a client-only route (nothing is SSR'd).
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const library = useLibraryStore()

  if (to.name === 'collections-id') {
    const id = to.params.id
    if (!library.collectionById(id as string)) {
      throw createError({ statusCode: 404, statusMessage: 'Collection not found', fatal: true })
    }
    library.setActiveCollection(id as string)
  }

  if (to.name === 'items-id') {
    const id = to.params.id
    if (!library.items.some(i => i.id === id)) {
      try { await library.refreshItem(id as string) }
      catch { throw createError({ statusCode: 404, statusMessage: 'Item not found', fatal: true }) }
    }
  }
})
