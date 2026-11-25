import { defineStore } from 'pinia'

type SaveState = 'idle' | 'fetching' | 'ready' | 'error'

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
    /** Debounced metadata fetch. Replaced by a real API call once the backend exists. */
    fetchMetadata() {
      if (fetchTimer) clearTimeout(fetchTimer)
      this.preview = null
      this.errorMessage = ''

      if (!this.isValidUrl(this.url)) {
        this.state = 'idle'
        return
      }

      this.state = 'fetching'
      fetchTimer = setTimeout(() => {
        const domain = domainFromUrl(this.url)
        if (domain.includes('unreachable') || domain.includes('example.invalid')) {
          this.state = 'error'
          this.errorMessage =
            "Couldn't fetch metadata — the link will still save, and we'll retry extraction."
          return
        }
        this.preview = {
          title: this.url.includes('aggregation')
            ? 'Aggregation Theory and the Next Wave of AI Interfaces'
            : domain,
          siteName: domain,
          kind: 'Article',
          readMinutes: 12
        }
        this.state = 'ready'
      }, 650)
    },
    /** Saves into the library store. Always closes the dialog on submit. */
    submit(): 'saved' | 'duplicate' | 'invalid' {
      if (!this.isValidUrl(this.url)) {
        this.state = 'error'
        this.errorMessage = "That doesn't look like a valid link — try a full https:// URL."
        return 'invalid'
      }

      const library = useLibraryStore()
      const preview = this.preview
      const ok = library.saveItem({
        url: this.url,
        title: preview?.title ?? domainFromUrl(this.url),
        siteName: preview?.siteName ?? domainFromUrl(this.url),
        readMinutes: preview?.readMinutes,
        collectionId: this.collectionId,
        tags: parseTags(this.tagsText)
      })

      this.hide()
      return ok ? 'saved' : 'duplicate'
    }
  }
})
