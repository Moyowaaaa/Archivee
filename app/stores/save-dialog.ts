import { defineStore } from 'pinia'
import { api } from '~/lib/api'
import { useToastStore } from '~/stores/toast'

type SaveState = 'idle' | 'fetching' | 'ready' | 'saving' | 'error'

interface MetadataPreview {
  title: string
  siteName: string
  kind: string
  readMinutes?: number
  /** False when the source could not be read and only the hostname is known. */
  fetched: boolean
}

/**
 * Options-syntax store: state is plain and serialisable (the debounce timer
 * lives in module scope, outside reactive state, so it never enters the payload).
 */
let fetchTimer: ReturnType<typeof setTimeout> | null = null
/** Bumped on every change so a slow reply for an earlier URL is ignored. */
let fetchRun = 0
const PREVIEW_DELAY_MS = 500
const KIND_LABELS: Record<string, string> = { ARTICLE: 'Article', VIDEO: 'Video', DOCUMENT: 'PDF', IMAGE: 'Image', SOCIAL_POST: 'Post', CODE: 'Code', DISCUSSION: 'Discussion' }

function cancelPreview() {
  if (fetchTimer) clearTimeout(fetchTimer)
  fetchTimer = null
  fetchRun += 1
}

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
    creatingCollection: false,
    newCollectionName: '',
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
      this.collectionId = undefined
      this.creatingCollection = false
      this.newCollectionName = ''
      this.tagsText = ''
      cancelPreview()
    },
    show(initialUrl?: string, collectionId?: string) {
      this.reset()
      this.open = true
      const preferred = collectionId ?? useAuthStore().user?.defaultCollectionId ?? undefined
      if (preferred) this.collectionId = preferred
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
    /** Previews the page once typing pauses. Saving never waits on this. */
    fetchMetadata() {
      cancelPreview()
      this.preview = null
      this.errorMessage = ''

      if (!this.isValidUrl(this.url)) {
        this.state = 'idle'
        return
      }

      this.state = 'fetching'
      this.duplicateItemId = null
      const run = fetchRun
      const url = this.url.trim()
      fetchTimer = setTimeout(async () => {
        const host = domainFromUrl(url)
        let preview: MetadataPreview = { title: host, siteName: host, kind: 'Link', fetched: false }
        try {
          const found = await api.savedItems.preview(url)
          preview = {
            title: found.title || host,
            siteName: found.siteName || host,
            kind: KIND_LABELS[found.contentType] ?? 'Link',
            readMinutes: found.readMinutes ?? undefined,
            fetched: true
          }
        } catch { /* the hostname is still enough to save */ }
        if (run !== fetchRun) return
        this.preview = preview
        this.state = 'ready'
      }, PREVIEW_DELAY_MS)
    },
    /** Saves into the API. */
    async submit(): Promise<'saved' | 'duplicate' | 'invalid' | 'error'> {
      if (!this.isValidUrl(this.url)) {
        this.state = 'error'
        this.errorMessage = "That doesn't look like a valid link — try a full https:// URL."
        return 'invalid'
      }

      if (this.creatingCollection && !this.newCollectionName.trim()) {
        this.state = 'error'
        this.errorMessage = 'Name the new collection before saving.'
        return 'invalid'
      }

      const library = useLibraryStore()
      const payload = {
        url: this.url,
        collectionId: this.creatingCollection ? undefined : this.collectionId,
        newCollectionTitle: this.creatingCollection ? this.newCollectionName.trim() : undefined,
        tags: parseTags(this.tagsText)
      }
      cancelPreview()
      this.state = 'saving'
      this.hide()
      try {
        await library.saveItem(payload)
        useToastStore().push('Link saved', 'success')
        return 'saved'
      } catch (cause: any) {
        this.open = true
        this.state = 'error'
        this.duplicateItemId = cause?.body?.existingItem?.id ?? null
        this.errorMessage = cause?.status === 409 ? 'This link is already in your library.' : cause?.message ?? 'Unable to save this link.'
        return cause?.status === 409 ? 'duplicate' : 'error'
      }
    }
  }
})
