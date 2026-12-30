import { defineStore } from 'pinia'
import type { Collection, Item, Tag } from '~/types/library'

export type ConfirmIntent = 'trash' | 'purge' | 'delete-collection' | 'delete-tag' | 'empty-trash'

let resolveAsk: ((confirmed: boolean) => void) | null = null

function settle(confirmed: boolean) {
  resolveAsk?.(confirmed)
  resolveAsk = null
}

export const useConfirmDialogStore = defineStore('confirmDialog', {
  state: () => ({
    open: false,
    intent: 'trash' as ConfirmIntent,
    itemId: '',
    itemTitle: '',
    submitting: false,
    error: ''
  }),

  getters: {
    title: (state) => {
      if (state.intent === 'purge') return 'Delete forever?'
      if (state.intent === 'empty-trash') return 'Empty trash?'
      if (state.intent === 'delete-collection') return 'Delete collection?'
      if (state.intent === 'delete-tag') return 'Delete tag?'
      return 'Move to trash?'
    },
    confirmLabel: (state) => {
      if (state.intent === 'purge') return 'Delete forever'
      if (state.intent === 'empty-trash') return 'Empty trash'
      if (state.intent === 'delete-collection') return 'Delete collection'
      if (state.intent === 'delete-tag') return 'Delete tag'
      return 'Move to trash'
    },
    description: (state) => {
      const name = state.itemTitle || 'This item'
      if (state.intent === 'empty-trash') return 'Everything in the trash and its archived copies will be removed. This cannot be undone.'
      if (state.intent === 'purge') return `“${name}” and its archived copy will be removed. This cannot be undone.`
      if (state.intent === 'delete-collection') return `“${name}” will be removed. Saved items stay in your library.`
      if (state.intent === 'delete-tag') return `“${name}” will be removed from every item. The items themselves stay in your library.`
      return `“${name}” will leave your library. You can restore it from Trash.`
    },
    danger: state => state.intent !== 'trash'
  },

  actions: {
    askTrash(item: Pick<Item, 'id' | 'title'>) {
      return this.ask('trash', item)
    },
    askPurge(item: Pick<Item, 'id' | 'title'>) {
      return this.ask('purge', item)
    },
    askEmptyTrash() {
      return this.ask('empty-trash', { id: 'trash', title: '' })
    },
    askDeleteCollection(collection: Pick<Collection, 'id' | 'title'>) {
      return this.ask('delete-collection', { id: collection.id, title: collection.title })
    },
    askDeleteTag(tag: Pick<Tag, 'label'> & { id: string }) {
      return this.ask('delete-tag', { id: tag.id, title: tag.label })
    },
    ask(intent: ConfirmIntent, item: { id: string; title: string }) {
      settle(false)
      this.intent = intent
      this.itemId = item.id
      this.itemTitle = item.title
      this.submitting = false
      this.error = ''
      this.open = true
      return new Promise<boolean>((resolve) => {
        resolveAsk = resolve
      })
    },
    hide() {
      if (this.submitting) return
      this.open = false
      settle(false)
    },
    async confirm() {
      if (!this.itemId || this.submitting) return false
      const library = useLibraryStore()
      this.submitting = true
      this.error = ''
      try {
        let ok = false
        if (this.intent === 'purge') ok = await library.purgeItem(this.itemId)
        else if (this.intent === 'empty-trash') ok = await library.emptyTrash()
        else if (this.intent === 'delete-collection') ok = await library.deleteCollection(this.itemId)
        else if (this.intent === 'delete-tag') ok = await library.deleteTag(this.itemId)
        else ok = await library.removeItem(this.itemId)
        if (!ok) {
          this.error = this.intent === 'empty-trash'
            ? 'Unable to empty the trash.'
            : this.intent === 'purge'
            ? 'Unable to delete this item.'
            : this.intent === 'delete-collection'
              ? 'Unable to delete this collection.'
              : this.intent === 'delete-tag'
                ? 'Unable to delete this tag.'
                : 'Unable to move this item to trash.'
          return false
        }
        this.open = false
        settle(true)
        return true
      } finally {
        this.submitting = false
      }
    }
  }
})
