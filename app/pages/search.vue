<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import UiButton from '~/components/ui/UiButton.vue'
import SearchResultsSkeleton from '~/components/skeleton/SearchResultsSkeleton.vue'
import type { MediaKind } from '~/types/library'

useHead({ title: 'Search' })

const search = useSearchStore()
const library = useLibraryStore()
const route = useRoute()
const inputEl = ref<HTMLInputElement | null>(null)

const searchFilters = computed(() => ({
  q: search.query.trim() || undefined,
  collectionId: search.collectionId ?? undefined,
  contentType: search.activeTypes[0] ? apiContentType(search.activeTypes[0]) : undefined,
  limit: 50,
  sort: search.sort === 'oldest' ? 'oldest' : 'newest'
}))

const typeCycle: Array<MediaKind | null> = [null, 'article', 'video', 'thread', 'image', 'pdf']

function cycleType() {
  const current = search.activeTypes[0] ?? null
  const next = typeCycle[(typeCycle.indexOf(current) + 1) % typeCycle.length]
  search.activeTypes = next ? [next] : []
}

function cycleCollection() {
  const ids = [null, ...library.collections.map(collection => collection.id)]
  const next = ids[(ids.indexOf(search.collectionId) + 1) % ids.length] ?? null
  search.collectionId = next
}

function cycleSort() {
  search.sort = search.sort === 'oldest' ? 'newest' : 'oldest'
}
const searchQuery = useSavedItemsQuery(searchFilters, computed(() => Boolean(search.query.trim())))
const searchResults = computed(() => searchQuery.data.value?.pages.flatMap(page => page.data.map(mapApiItem)) ?? [])
useExtractionPoll(searchResults)
const bestMatch = computed(() => searchResults.value[0] ?? null)
const otherResults = computed(() => searchResults.value.slice(1))
const searchIsLoading = computed(() => Boolean(search.query.trim()) && (searchQuery.isPending.value || (searchQuery.isFetching.value && !searchResults.value.length)))
const searchIsFetchingNextPage = searchQuery.isFetchingNextPage
const searchError = computed(() => searchQuery.error.value instanceof Error ? searchQuery.error.value.message : '')
const searchHasMore = searchQuery.hasNextPage

if (typeof route.query.q === 'string') search.query = route.query.q
watch(() => route.query.q, (q) => {
  if (typeof q === 'string' && q !== search.query) search.query = q
})

const collectionName = computed(() =>
  search.collectionId ? library.collectionById(search.collectionId)?.title : null
)

const typeLabel = computed(() =>
  search.activeTypes.length
    ? search.activeTypes.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(', ')
    : null
)

onMounted(() => inputEl.value?.focus())
</script>

<template>
  <div>
    <AppTopbar title="Search" :count="library.totalCount" />

    <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <!-- Query -->
      <label class="flex items-center gap-2.5 rounded-md border border-border bg-surface px-4 py-3.5 focus-within:border-accent">
        <Icon name="lucide:search" :size="17" class="text-fg-tertiary" />
        <input
          ref="inputEl"
          v-model="search.query"
          type="search"
          placeholder="Search titles, descriptions, archived text, sites, and URLs"
          class="w-full bg-transparent text-md text-fg placeholder:text-fg-tertiary focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        >
        <button
          v-if="search.query"
          type="button"
          aria-label="Clear search"
          class="text-fg-tertiary hover:text-fg"
          @click="search.query = ''"
        >
          <Icon name="lucide:x" :size="15" />
        </button>
      </label>

      <!-- Active filters -->
      <div v-if="search.query" class="flex flex-wrap items-center gap-2">
        <button type="button" @click="cycleType">
          <UiChip :tone="typeLabel ? 'accent' : 'outline'" size="lg">{{ typeLabel ? `${typeLabel} ×` : 'Any type +' }}</UiChip>
        </button>
        <button type="button" @click="cycleCollection">
          <UiChip :tone="collectionName ? 'accent' : 'outline'" size="lg">{{ collectionName ? `In: ${collectionName} ×` : 'Any collection +' }}</UiChip>
        </button>
        <button type="button" @click="cycleSort">
          <UiChip tone="outline" size="lg">Sort: {{ search.sort === 'oldest' ? 'Oldest' : 'Newest' }}</UiChip>
        </button>
      </div>

      <p v-if="search.query && !searchIsLoading" class="text-xs-md text-fg-tertiary">
        {{ searchResults.length }} results · searched titles, descriptions, archived text, sites, and URLs
      </p>
      <UiSkeleton v-else-if="search.query" class="h-3 w-56 rounded-sm" />
      <p v-if="searchError" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
        {{ searchError }}
      </p>

      <SearchResultsSkeleton v-if="searchIsLoading" />

      <!-- Results -->
      <div v-else-if="bestMatch" class="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
        <div class="flex flex-col gap-2 rounded-md border-[1.5px] border-accent bg-surface p-5">
          <span class="text-2xs-plus font-bold uppercase tracking-[1px] text-accent-text">Best match</span>
          <NuxtLink :to="`/items/${bestMatch.id}`" class="line-wrap text-lg font-semibold text-fg hover:underline">
            {{ bestMatch.title }}
          </NuxtLink>
          <p class="text-sm text-fg-secondary">
            {{ bestMatch.excerpt || bestMatch.siteName }}
          </p>
        </div>

        <div v-if="otherResults.length" class="overflow-hidden rounded-md border border-border bg-surface">
          <div
            v-for="(item, i) in otherResults"
            :key="item.id"
            :class="i > 0 ? 'border-t border-border-soft' : ''"
          >
            <NuxtLink :to="`/items/${item.id}`" class="flex flex-col gap-0.5 px-4 py-3 hover:bg-sidebar/60">
              <span class="line-wrap text-sm-md font-medium text-fg">{{ item.title }}</span>
              <span class="text-xs text-fg-tertiary">
                {{ item.siteName }} · {{ library.collectionById(item.collectionId ?? '')?.title ?? item.kind }}
              </span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <UiEmptyState
        v-else-if="search.query && !searchIsLoading && !searchError"
        icon="lucide:search-x"
        title="No matches — try a broader phrase."
        description="Search covers titles, descriptions, archived text, sites, and URLs."
      />

      <UiEmptyState
        v-else-if="!search.query"
        icon="lucide:search"
        title="Search everything you've saved."
        description="Start typing — results update as you go."
      />

      <UiButton v-if="searchHasMore" variant="outline" size="md" class="self-center" :disabled="searchIsFetchingNextPage" @click="searchQuery.fetchNextPage()">
        Load more results
      </UiButton>
    </div>
  </div>
</template>
