<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import ItemActions from '~/components/items/ItemActions.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import ReaderPageSkeleton from '~/components/skeleton/ReaderPageSkeleton.vue'
import { useToastStore } from '~/stores/toast'

definePageMeta({ middleware: 'not-found' })

const route = useRoute()
const library = useLibraryStore()
const itemId = computed(() => String(route.params.id))
const itemQuery = useSavedItemQuery(itemId)
const contentQuery = useSavedItemContentQuery(itemId)

// The `not-found` middleware guarantees this resolves before the page renders.
const item = computed(() => {
  const queried = itemQuery.data.value ? mapApiItem(itemQuery.data.value) : library.items.find(i => i.id === itemId.value)
  if (!queried) return undefined
  const content = contentQuery.data.value?.content
  return content ? { ...queried, readerContent: content } : queried
})
const itemPending = computed(() => !item.value && itemQuery.isPending.value)
const contentPending = computed(() => Boolean(item.value) && contentQuery.isPending.value && !contentQuery.data.value)

useHead({ title: () => item.value?.title ?? '' })

const { progress } = useReadingProgress()

const expanded = ref(false)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && expanded.value) expanded.value = false
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

watch(expanded, (isOpen) => {
  if (!import.meta.client) return
  document.body.style.overflow = isOpen ? 'hidden' : ''
})

const organize = useOrganizeItemStore()
const itemCollections = computed(() =>
  (item.value?.collectionIds ?? []).map(id => library.collectionById(id)).filter(Boolean)
)
const collection = computed(() => itemCollections.value[0] ?? library.collectionById(item.value?.collectionId ?? ''))
const published = computed(() =>
  item.value?.publishedAt
    ? new Date(item.value.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null
)

const paragraphs = computed(() => {
  if (!item.value) return []
  if (item.value.readerContent) return item.value.readerContent.split(/\n{2,}/).filter(Boolean)
  return [item.value.excerpt].filter(Boolean) as string[]
})

let extractionTimer: ReturnType<typeof setInterval> | undefined
let lastExtractionStatus: string | undefined

onMounted(async () => {
  // Opening the reader counts as reading it.
  await library.visitItem(itemId.value)
  try {
    await library.refreshItem(item.value?.id ?? '')
    await library.refreshContent(item.value?.id ?? '')
    if (item.value?.thumbnailUrl || item.value?.kind === 'image' || item.value?.kind === 'pdf') await library.refreshAsset(item.value.id)
  } catch { /* the page already has the item loaded from the library */ }
  lastExtractionStatus = item.value?.extractionStatus
  if (item.value?.extractionStatus === 'PENDING' || item.value?.extractionStatus === 'EXTRACTING') {
    extractionTimer = setInterval(async () => {
      try {
        const refreshed = await library.refreshItem(item.value?.id ?? '')
        const status = refreshed.extractionStatus
        if (status !== lastExtractionStatus) {
          lastExtractionStatus = status
          if (status === 'COMPLETED') useToastStore().push('Extraction complete', 'success')
          else if (status === 'FAILED') useToastStore().push(refreshed.extractionError || 'Extraction failed', 'error')
        }
        if (status !== 'PENDING' && status !== 'EXTRACTING') {
          if (extractionTimer) clearInterval(extractionTimer)
          extractionTimer = undefined
        }
      } catch { /* keep the current item visible while the API is unavailable */ }
    }, 1500)
  }
})

onBeforeUnmount(() => {
  if (extractionTimer) clearInterval(extractionTimer)
})

async function handleDeleted() {
  await navigateTo('/')
}

async function deleteItem() {
  if (!item.value) return
  const confirmed = await useConfirmDialogStore().askTrash(item.value)
  if (confirmed) await navigateTo('/')
}
</script>

<template>
  <div>
    <!-- Reading progress -->
    <div class="sticky top-0 z-20 h-[3px] w-full bg-border-soft">
      <div class="h-full bg-accent transition-[width] duration-150 ease-out" :style="{ width: `${progress * 100}%` }" />
    </div>

    <AppTopbar :title="collection?.title ?? 'All Items'" :count="undefined" />

    <ReaderPageSkeleton v-if="itemPending" />

    <div v-else-if="item" class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <NuxtLink to="/" class="pressable flex items-center gap-1.5 text-sm text-fg-secondary transition-colors duration-150 ease-out hover:text-fg">
        <Icon name="lucide:arrow-left" :size="14" />
        All Items · {{ item.siteName }}
      </NuxtLink>

      <div class="flex gap-5 max-lg:flex-col">
        <!-- Article -->
        <article
          :class="[
            'flex min-w-0 flex-1 flex-col gap-3.5 rounded-lg border border-border bg-surface p-[30px] max-md:p-5',
            expanded ? 'fixed inset-0 z-50 overflow-y-auto rounded-none border-0 max-md:p-6' : ''
          ]"
        >
          <div class="flex items-start justify-between gap-3">
            <span class="text-2xs-plus font-bold uppercase tracking-[1.2px] text-accent-text">
              {{ item.siteName }}
            </span>
            <UiIconButton
              :icon="expanded ? 'lucide:minimize-2' : 'lucide:maximize-2'"
              :label="expanded ? 'Exit full screen' : 'Read full screen'"
              @click="expanded = !expanded"
            />
          </div>
          <h1 class="line-wrap max-w-full font-serif text-9xl font-semibold leading-[1.15] text-fg max-md:text-7xl">
            {{ item.title }}
          </h1>
          <p class="text-xs-md text-fg-tertiary">
            <template v-if="item.author">{{ item.author }} · </template>
            <template v-if="published">{{ published }} · </template>
            Saved {{ formatRelative(item.savedAt) }}
          </p>

          <img
            v-if="item.assetUrl || item.thumbnailUrl"
            :src="item.assetUrl || item.thumbnailUrl"
            :alt="`${item.title} preview`"
            class="max-h-[520px] w-full rounded-md bg-sidebar object-contain"
            loading="eager"
          >

          <iframe
            v-else-if="item.kind === 'pdf'"
            :src="item.assetUrl || item.url"
            :title="`${item.title} document preview`"
            class="h-[620px] w-full rounded-md border border-border"
          />

          <div v-if="contentPending" class="flex flex-col gap-3" role="status" aria-busy="true" aria-label="Loading archived text">
            <span class="sr-only">Loading archived text</span>
            <UiSkeleton class="h-3.5 w-full rounded-sm" />
            <UiSkeleton class="h-3.5 w-full rounded-sm" />
            <UiSkeleton class="h-3.5 w-[90%] rounded-sm" />
            <UiSkeleton class="h-3.5 w-[96%] rounded-sm" />
            <UiSkeleton class="h-3.5 w-[74%] rounded-sm" />
          </div>
          <div v-else-if="paragraphs.length" class="flex flex-col gap-4">
            <p
              v-for="(paragraph, i) in paragraphs"
              :key="i"
              class="font-serif text-lg-md leading-[1.65] text-fg"
            >
              {{ paragraph }}
            </p>
          </div>
          <div v-else class="rounded-md bg-sidebar p-4 text-sm text-fg-secondary">
            A readable copy isn't available for this page yet. The original link is still available.
          </div>
        </article>

        <!-- Side rail -->
        <aside class="flex w-[300px] shrink-0 flex-col gap-3 max-lg:w-full">
          <div class="flex gap-2">
            <UiButton
              :variant="item.favourite ? 'soft' : 'outline'"
              size="md"
              block
              class="gap-1.5 py-2.5 text-sm"
              @click="library.toggleFavourite(item.id, item.favourite)"
            >
              <Icon name="lucide:star" :size="15" :class="item.favourite ? 'fill-accent-text text-accent-text' : ''" />
              {{ item.favourite ? 'Saved' : 'Favourite' }}
            </UiButton>
            <ItemActions :item="item" @deleted="handleDeleted" />
          </div>

          <div class="flex flex-col gap-2.5 rounded-md border border-border bg-surface p-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-2xs-plus font-bold uppercase tracking-[0.8px] text-fg-tertiary">Details</span>
              <button type="button" class="text-xs font-semibold text-accent-text hover:underline" @click="organize.show(item)">
                Organize
              </button>
            </div>
            <div class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Collections</span>
              <span v-if="itemCollections.length" class="text-sm font-medium text-fg">
                {{ itemCollections.map(entry => entry?.title).join(' · ') }}
              </span>
              <span v-else class="text-sm text-fg-tertiary">Inbox</span>
            </div>
            <div class="flex flex-col gap-1.5">
              <span class="text-xs-plus text-fg-tertiary">Tags</span>
              <div v-if="item.tags.length" class="flex flex-wrap gap-1.5">
                <UiTagChip v-for="tag in item.tags" :key="tag" :label="tag" />
              </div>
              <span v-else class="text-sm text-fg-tertiary">No tags yet</span>
            </div>
            <div v-if="item.author" class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Author</span>
              <span class="text-sm font-medium text-fg">{{ item.author }}</span>
            </div>
            <div v-if="published" class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Published</span>
              <span class="text-sm font-medium text-fg">{{ published }}</span>
            </div>
          </div>

          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="pressable flex items-center justify-center gap-2 rounded-sm bg-solid px-3.5 py-[11px] text-sm font-semibold text-on-solid transition-opacity duration-150 ease-out hover:opacity-90"
          >
            View original ↗
          </a>

          <button
            type="button"
            class="pressable flex items-center justify-center gap-2 rounded-sm border border-danger/30 px-3.5 py-[11px] text-sm font-semibold text-danger transition-colors duration-150 ease-out hover:bg-danger-bg"
            @click="deleteItem"
          >
            <Icon name="lucide:trash-2" :size="14" />
            Move to trash
          </button>

          <div v-if="item.archived" class="flex gap-2 rounded-sm bg-success-bg p-3">
            <Icon name="lucide:check" :size="14" class="mt-0.5 shrink-0 text-success" />
            <p class="text-xs text-success">
              Archived copy saved — readable even if the original goes down.
            </p>
          </div>
          <div v-else-if="item.extractionStatus !== 'FAILED'" class="flex gap-2 rounded-sm bg-sidebar p-3">
            <Icon name="lucide:clock-3" :size="14" class="mt-0.5 shrink-0 text-fg-tertiary" />
            <p class="text-xs text-fg-secondary">Archive extraction is pending. The original link remains available below.</p>
          </div>
          <div v-if="item.extractionStatus === 'FAILED'" class="flex flex-col gap-2 rounded-sm border border-danger/20 bg-danger-bg p-3">
            <p class="text-xs text-danger">{{ item.extractionError || 'Metadata extraction failed.' }}</p>
            <UiButton variant="outline" size="sm" @click="library.retryExtraction(item.id)">Retry extraction</UiButton>
          </div>
        </aside>
      </div>
    </div>
    <UiEmptyState
      v-else
      icon="lucide:search"
      title="Item not found"
      description="It may have been deleted."
    />
  </div>
</template>
