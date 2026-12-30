import { defineStore } from 'pinia'
import type { Item } from '~/types/library'

export const useOrganizeItemStore = defineStore('organizeItem', {
  state: () => ({
    open: false,
    itemId: '',
    itemTitle: '',
    collectionIds: [] as string[],
    tagIds: [] as string[],
    newTagName: '',
    submitting: false,
    error: ''
  }),

  actions: {
    show(item: Pick<Item, 'id' | 'title' | 'collectionIds' | 'tagIds'>) {
      this.itemId = item.id
      this.itemTitle = item.title
      this.collectionIds = [...(item.collectionIds ?? [])]
      this.tagIds = [...(item.tagIds ?? [])]
      this.newTagName = ''
      this.submitting = false
      this.error = ''
      this.open = true
    },
    hide() {
      if (this.submitting) return
      this.open = false
    },
    toggleCollection(id: string) {
      this.collectionIds = this.collectionIds.includes(id)
        ? this.collectionIds.filter(candidate => candidate !== id)
        : [...this.collectionIds, id]
    },
    toggleTag(id: string) {
      this.tagIds = this.tagIds.includes(id)
        ? this.tagIds.filter(candidate => candidate !== id)
        : [...this.tagIds, id]
    },
    async submit() {
      if (!this.itemId || this.submitting) return false
      const library = useLibraryStore()
      this.submitting = true
      this.error = ''
      try {
        const tagIds = [...this.tagIds]
        const pending = this.newTagName.trim()
        if (pending) {
          const created = await library.ensureTag(pending)
          if (!tagIds.includes(created.id)) tagIds.push(created.id)
        }
        const ok = await library.organizeItem(this.itemId, {
          collectionIds: this.collectionIds,
          tagIds
        })
        if (!ok) {
          this.error = library.error || 'Unable to update this item.'
          return false
        }
        this.open = false
        return true
      } catch (cause: any) {
        this.error = cause?.message ?? 'Unable to update this item.'
        return false
      } finally {
        this.submitting = false
      }
    }
  }
})
