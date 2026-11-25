import { defineStore } from 'pinia'

export type CollectionVisibility = 'private' | 'shared'

/** Cover swatches from the pen.dev "Create Collection" dialog, in order. */
export const COVER_COLORS = ['#4F46E5', '#059669', '#D97706', '#DB2777', '#0C6EAD', '#1C1B1A'] as const

/** Icon tiles from the pen.dev "Create Collection" dialog, in order. */
export const COLLECTION_ICONS = ['layers', 'book-open', 'sparkles', 'folder', 'lightbulb', 'compass'] as const

/**
 * Options-syntax store: state is plain and serialisable, mirroring the
 * save-dialog store. The dialog is a thin view over this state.
 */
export const useCreateCollectionStore = defineStore('createCollection', {
  state: () => ({
    open: false,
    name: '',
    description: '',
    color: COVER_COLORS[0] as string,
    icon: COLLECTION_ICONS[0] as string,
    visibility: 'private' as CollectionVisibility
  }),

  getters: {
    canCreate: state => state.name.trim().length > 0
  },

  actions: {
    reset() {
      this.name = ''
      this.description = ''
      this.color = COVER_COLORS[0]
      this.icon = COLLECTION_ICONS[0]
      this.visibility = 'private'
    },
    show() {
      this.reset()
      this.open = true
    },
    hide() {
      this.open = false
    },
    /** Creates the collection in the library store and closes. Returns the new id, or null when the name is blank. */
    submit(): string | null {
      if (!this.canCreate) return null
      const library = useLibraryStore()
      const id = library.createCollection({
        title: this.name.trim(),
        description: this.description.trim(),
        color: this.color,
        icon: this.icon,
        visibility: this.visibility
      })
      this.hide()
      return id
    }
  }
})
