import { defineStore } from 'pinia'

type SaveState = 'idle' | 'fetching' | 'ready' | 'saving' | 'error'

interface MetadataPreview {
  title: string
  siteName: string
  kind: string
  readMinutes?: number
}

/**
 * Options-syntax store: state is plain and serialisable (the debounce timer
 * lives in module scope, outside reactive state, so it never enters the payload).
 */
let fetchTimer: ReturnType<typeof setTimeout> | null = null

function parseTags(raw: string) {
  return raw
    .split(',')
    .map(t => t.trim().replace(/^#/, ''))
    .filter(Boolean)
}

export const useSaveDialogStore = defineStore('saveDialog', {
  state: () => ({
    open: false,
    url: '',
    state: 'idle' as SaveState,
    preview: null as MetadataPreview | null,
    errorMessage: '',
    duplicateItemId: null as string | null,
    collectionId: undefined as string | undefined,
    /** Raw comma-separated input; split into tags on submit. */
    tagsText: ''
  }),

  actions: {
    reset() {
      this.url = ''
      this.state = 'idle'
      this.preview = null
      this.errorMessage = ''
      this.duplicateItemId = null
      this.tagsText = ''
      if (fetchTimer) clearTimeout(fetchTimer)
    },
    show(initialUrl?: string) {
      this.reset()
      this.open = true
      if (initialUrl) {
        this.url = initialUrl
        this.fetchMetadata()
      }
    },
    hide() {
      this.open = false
    },
    isValidUrl(value: string) {
      try {
        const u = new URL(value.trim())
        return u.protocol === 'http:' || u.protocol === 'https:'
      } catch {
        return false
      }
    },
    /** The API saves immediately and starts safe metadata extraction in the background. */
    fetchMetadata() {
      if (fetchTimer) clearTimeout(fetchTimer)
      this.preview = null
      this.errorMessage = ''

      if (!this.isValidUrl(this.url)) {
        this.state = 'idle'
        return
      }

      this.state = 'ready'
      this.preview = { title: domainFromUrl(this.url), siteName: domainFromUrl(this.url), kind: 'Link' }
    },
    /** Saves into the API. */
    async submit(): Promise<'saved' | 'duplicate' | 'invalid' | 'error'> {
      if (!this.isValidUrl(this.url)) {
        this.state = 'error'
        this.errorMessage = "That doesn't look like a valid link — try a full https:// URL."
        return 'invalid'
      }

      const library = useLibraryStore()
      this.state = 'saving'
      try {
        await library.saveItem({ url: this.url, collectionId: this.collectionId, tags: parseTags(this.tagsText) })
        this.hide()
        return 'saved'
      } catch (cause: any) {
        this.state = 'error'
        this.duplicateItemId = cause?.body?.existingItem?.id ?? null
        this.errorMessage = cause?.status === 409 ? 'This link is already in your library.' : cause?.message ?? 'Unable to save this link.'
        return cause?.status === 409 ? 'duplicate' : 'error'
      }
    }
  }
})
