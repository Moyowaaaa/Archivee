<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import UiButton from '~/components/ui/UiButton.vue'

useHead({ title: 'Search' })

const search = useSearchStore()
const library = useLibraryStore()
const route = useRoute()
const inputEl = ref<HTMLInputElement | null>(null)

if (typeof route.query.q === 'string') search.query = route.query.q
watch(() => route.query.q, (q) => {
  if (typeof q === 'string' && q !== search.query) search.query = q
})
watch(() => search.query, () => { void search.run({ reset: true }) }, { immediate: true })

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
          placeholder="Search titles, notes & full text"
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
        <UiChip v-if="typeLabel" tone="accent" size="lg">{{ typeLabel }} ×</UiChip>
        <UiChip v-if="collectionName" tone="outline" size="lg">In: {{ collectionName }} +</UiChip>
        <UiChip tone="outline" size="lg">Sort: Most relevant +</UiChip>
      </div>

      <p v-if="search.query" class="text-xs-md text-fg-tertiary">
        {{ search.results.length }} results · searched titles, notes & full text
      </p>
      <p v-if="search.isSearching" class="text-xs text-fg-tertiary">Searching…</p>
      <p v-if="search.error" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
        {{ search.error }}
      </p>

      <!-- Results -->
      <div v-if="search.bestMatch" class="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
        <div class="flex flex-col gap-2 rounded-md border-[1.5px] border-accent bg-surface p-5">
          <span class="text-2xs-plus font-bold uppercase tracking-[1px] text-accent-text">Best match</span>
          <NuxtLink :to="`/items/${search.bestMatch.id}`" class="text-lg font-semibold text-fg hover:underline">
            {{ search.bestMatch.title }}
          </NuxtLink>
          <p class="text-sm text-fg-secondary">
            Matches in title + 3 highlights — “{{ search.bestMatch.excerpt?.slice(0, 90) }}…”
          </p>
        </div>

        <div v-if="search.otherResults.length" class="overflow-hidden rounded-md border border-border bg-surface">
          <div
            v-for="(item, i) in search.otherResults"
            :key="item.id"
            :class="i > 0 ? 'border-t border-border-soft' : ''"
          >
            <NuxtLink :to="`/items/${item.id}`" class="flex flex-col gap-0.5 px-4 py-3 hover:bg-sidebar/60">
              <span class="text-sm-md font-medium text-fg">{{ item.title }}</span>
              <span class="text-xs text-fg-tertiary">
                {{ item.siteName }} · {{ library.collectionById(item.collectionId ?? '')?.title ?? item.kind }}
              </span>
            </NuxtLink>
          </div>
        </div>
      </div>

      <UiEmptyState
        v-else-if="search.query && !search.isSearching && !search.error"
        icon="lucide:search-x"
        title="No matches — try a broader phrase."
        description="Search covers titles, notes, tags, and archived full text."
      />

      <UiEmptyState
        v-else-if="!search.query"
        icon="lucide:search"
        title="Search everything you've saved."
        description="Start typing — results update as you go."
      />

      <UiButton v-if="search.hasMore" variant="outline" size="md" class="self-center" @click="search.loadMore()">
        Load more results
      </UiButton>
    </div>
  </div>
</template>
