import { defineStore } from 'pinia'
import type { Collection } from '~/types/library'

/** Cover swatches from the pen.dev "Create Collection" dialog, in order. */
export const COVER_COLORS = ['#4F46E5', '#059669', '#D97706', '#DB2777', '#0C6EAD', '#1C1B1A'] as const

/**
 * Options-syntax store: state is plain and serialisable, mirroring the
 * save-dialog store. The dialog is a thin view over this state.
 */
export const useCreateCollectionStore = defineStore('createCollection', {
  state: () => ({
    open: false,
    mode: 'create' as 'create' | 'edit',
    collectionId: '',
    name: '',
    description: '',
    color: COVER_COLORS[0] as string,
    submitting: false,
    error: ''
  }),

  getters: {
    canCreate: state => state.name.trim().length > 0,
    dialogTitle: state => (state.mode === 'edit' ? 'Edit collection' : 'New collection'),
    submitLabel: state => {
      if (state.submitting) return state.mode === 'edit' ? 'Saving…' : 'Creating…'
      return state.mode === 'edit' ? 'Save changes' : 'Create collection'
    }
  },

  actions: {
    reset() {
      this.mode = 'create'
      this.collectionId = ''
      this.name = ''
      this.description = ''
      this.color = COVER_COLORS[0]
      this.submitting = false
      this.error = ''
    },
    show() {
      this.reset()
      this.open = true
    },
    showEdit(collection: Collection) {
      this.reset()
      this.mode = 'edit'
      this.collectionId = collection.id
      this.name = collection.title
      this.description = collection.description
      this.color = collection.color || COVER_COLORS[0]
      this.open = true
    },
    hide() {
      this.open = false
    },
    /** Creates or updates the collection in the library store and closes. Returns the id, or null when the name is blank. */
    async submit(): Promise<string | null> {
      if (!this.canCreate) return null
      const library = useLibraryStore()
      this.submitting = true
      this.error = ''
      try {
        if (this.mode === 'edit' && this.collectionId) {
          await library.updateCollection(this.collectionId, {
            title: this.name.trim(),
            description: this.description.trim(),
            color: this.color
          })
          this.hide()
          return this.collectionId
        }
        const id = await library.createCollection({
          title: this.name.trim(),
          description: this.description.trim(),
          color: this.color
        })
        this.hide()
        return id
      } catch (cause: any) {
        this.error = cause?.message ?? (this.mode === 'edit' ? 'Unable to update this collection.' : 'Unable to create this collection.')
        return null
      } finally { this.submitting = false }
    }
  }
})
