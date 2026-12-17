<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'

definePageMeta({ middleware: 'not-found' })

const route = useRoute()
const library = useLibraryStore()

// The `not-found` middleware guarantees this resolves before the page renders.
const item = computed(() => library.items.find(i => i.id === route.params.id)!)

useHead({ title: () => item.value.title })

const { progress } = useReadingProgress()

const collection = computed(() => library.collectionById(item.value.collectionId ?? ''))
const published = computed(() =>
  item.value.publishedAt
    ? new Date(item.value.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null
)

const paragraphs = computed(() => {
  if (item.value.readerContent) return item.value.readerContent.split(/\n{2,}/).filter(Boolean)
  return [item.value.excerpt].filter(Boolean) as string[]
})

let extractionTimer: ReturnType<typeof setInterval> | undefined

onMounted(async () => {
  try {
    await library.refreshItem(item.value.id)
    if (item.value.extractionStatus === 'PENDING' || item.value.extractionStatus === 'EXTRACTING') {
      extractionTimer = setInterval(async () => {
        try {
          const refreshed = await library.refreshItem(item.value.id)
          if (refreshed.extractionStatus !== 'PENDING' && refreshed.extractionStatus !== 'EXTRACTING') {
            if (extractionTimer) clearInterval(extractionTimer)
            extractionTimer = undefined
          }
        } catch { /* keep the current item visible while the API is unavailable */ }
      }, 1500)
    }
  } catch { /* the page already has the item loaded from the library */ }
})

onBeforeUnmount(() => {
  if (extractionTimer) clearInterval(extractionTimer)
})

async function handleDeleted() {
  await navigateTo('/')
}

async function deleteItem() {
  if (import.meta.client && !window.confirm('Delete this saved item permanently?')) return
  if (await library.removeItem(item.value.id)) await navigateTo('/')
}
</script>

<template>
  <div>
    <!-- Reading progress -->
    <div class="sticky top-0 z-20 h-[3px] w-full bg-border-soft">
      <div class="h-full bg-accent transition-[width] duration-150 ease-out" :style="{ width: `${progress * 100}%` }" />
    </div>

    <AppTopbar :title="collection?.title ?? 'All Items'" :count="undefined" />

    <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <NuxtLink to="/" class="flex items-center gap-1.5 text-sm text-fg-secondary hover:text-fg">
        <Icon name="lucide:arrow-left" :size="14" />
        All Items · {{ item.siteName }}
      </NuxtLink>

      <div class="flex gap-5 max-lg:flex-col">
        <!-- Article -->
        <article class="flex min-w-0 flex-1 flex-col gap-3.5 rounded-lg border border-border bg-surface p-[30px] max-md:p-5">
          <span class="text-2xs-plus font-bold uppercase tracking-[1.2px] text-accent-text">
            {{ item.siteName }} · {{ item.kind }}
          </span>
          <h1 class="font-serif text-9xl font-semibold leading-[1.15] text-fg max-md:text-7xl">
            {{ item.title }}
          </h1>
          <p class="text-xs-md text-fg-tertiary">
            <template v-if="item.author">{{ item.author }} · </template>
            <template v-if="published">{{ published }} · </template>
            <template v-if="item.readMinutes">{{ item.readMinutes }} min read · </template>
            Saved {{ formatRelative(item.savedAt) }}
          </p>

          <img
            v-if="item.thumbnailUrl"
            :src="item.thumbnailUrl"
            :alt="`${item.title} preview`"
            class="max-h-[520px] w-full rounded-md bg-sidebar object-contain"
            loading="eager"
          >

          <iframe
            v-else-if="item.kind === 'pdf'"
            :src="item.url"
            :title="`${item.title} document preview`"
            class="h-[620px] w-full rounded-md border border-border"
          />

          <div v-if="paragraphs.length" class="flex flex-col gap-4">
            <p
              v-for="(paragraph, i) in paragraphs"
              :key="i"
              class="font-serif text-lg-md leading-[1.65] text-fg"
            >
              {{ paragraph }}
            </p>
          </div>
          <div v-else class="rounded-md bg-sidebar p-4 text-sm text-fg-secondary">
            Readable archived content is not available yet. The saved URL is ready while extraction is being built.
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
              @click="library.toggleFavourite(item.id)"
            >
              <Icon name="lucide:star" :size="15" :class="item.favourite ? 'fill-accent-text text-accent-text' : ''" />
              {{ item.favourite ? 'Saved' : 'Favourite' }}
            </UiButton>
            <ItemActions :item="item" @deleted="handleDeleted" />
          </div>

          <div class="flex flex-col gap-2.5 rounded-md border border-border bg-surface p-4">
            <span class="text-2xs-plus font-bold uppercase tracking-[0.8px] text-fg-tertiary">Details</span>
            <div v-if="collection" class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Collection</span>
              <span class="text-sm font-medium text-fg">{{ collection.title }}</span>
            </div>
            <div class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Tags</span>
              <span class="text-sm font-medium text-fg">{{ item.tags.join(' · ') }}</span>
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
            class="flex items-center gap-2 rounded-sm bg-solid px-3.5 py-[11px] text-sm font-semibold text-on-solid transition-opacity hover:opacity-90"
          >
            View original ↗
          </a>

          <button
            type="button"
            class="flex items-center justify-center gap-2 rounded-sm border border-danger/30 px-3.5 py-[11px] text-sm font-semibold text-danger transition-colors hover:bg-danger-bg"
            @click="deleteItem"
          >
            <Icon name="lucide:trash-2" :size="14" />
            Delete saved item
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
  </div>
</template>
