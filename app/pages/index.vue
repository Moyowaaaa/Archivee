<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import PageHeading from '~/components/layout/PageHeading.vue'
import SectionHeader from '~/components/layout/SectionHeader.vue'
import TypeFilterChips from '~/components/items/TypeFilterChips.vue'
import ItemCardFeatured from '~/components/items/ItemCardFeatured.vue'
import ItemCard from '~/components/items/ItemCard.vue'
import ItemList from '~/components/items/ItemList.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import UiButton from '~/components/ui/UiButton.vue'
import LibraryPageSkeleton from '~/components/skeleton/LibraryPageSkeleton.vue'

const library = useLibraryStore()
const route = useRoute()
const weekOnly = computed(() => route.query.range === 'week')

useHead({ title: () => weekOnly.value ? 'Recently saved' : 'All Items' })

const itemFilters = computed(() => ({
  limit: 50,
  sort: apiSort(library.sort),
  contentType: apiContentType(library.typeFilter),
  tagId: library.activeTag ? library.tagByName(library.activeTag)?.id : undefined,
  createdFrom: weekOnly.value ? weekAgoIso() : undefined
}))
const itemsQuery = useSavedItemsQuery(itemFilters)
const queryData = itemsQuery.data
const queryIsPending = itemsQuery.isPending
const queryHasNextPage = itemsQuery.hasNextPage
const queryIsFetchingNextPage = itemsQuery.isFetchingNextPage

watch(
  () => route.query.tag,
  (tag) => {
    library.activeTag = typeof tag === 'string' ? tag : null
  },
  { immediate: true }
)

const visible = computed(() => queryData.value?.pages.flatMap(page => page.data.map(mapApiItem)) ?? [])
useExtractionPoll(visible)
const featured = computed(() => visible.value[0] ?? null)
const rest = computed(() => visible.value.slice(1))
const topRow = computed(() => rest.value.slice(0, 3))
const moreItems = computed(() => rest.value.slice(3))

const auth = useAuthStore()
const saveDialog = useSaveDialogStore()
const eyebrow = computed(() => `${formatLongDate()} · ${formatGreeting()}, ${auth.user?.firstName || 'there'}`)
const filtered = computed(() => library.typeFilter !== 'all' || Boolean(library.activeTag))
const headerCount = computed(() => {
  if (filtered.value) return visible.value.length
  return weekOnly.value ? library.recentCount : library.totalCount
})
const sub = computed(
  () => weekOnly.value
    ? `${library.recentCount} items saved this week`
    : `${library.recentCount} items saved this week · ${library.unreadCount} waiting to be read`
)
</script>

<template>
  <div>
    <AppTopbar :title="weekOnly ? 'Recently saved' : 'All Items'" :count="headerCount" show-view-toggle show-sort />

    <PageHeading
      :eyebrow="eyebrow"
      :headline="weekOnly ? 'What you saved in the last seven days.' : 'Everything worth remembering, in one place.'"
      :sub="sub"
    >
      <template #action>
        <UiButton variant="accent" size="lg" class="max-md:w-full" @click="saveDialog.show()">
          <Icon name="lucide:plus" :size="15" />
          Save URL
        </UiButton>
      </template>
    </PageHeading>

    <TypeFilterChips />

    <div class="flex flex-col gap-6 px-7 pb-6 max-md:px-4 max-md:pb-4">
      <LibraryPageSkeleton v-if="queryIsPending" :view="library.view" />

      <template v-else-if="visible.length">
        <ItemList v-if="library.view === 'list'" :items="visible" />

        <template v-else>
          <SectionHeader title="Recently saved" class="max-md:hidden">
            <template #action>
              <NuxtLink to="/search" class="pressable flex items-center gap-1 text-sm font-medium text-accent-text">
                View all
                <Icon name="lucide:arrow-right" :size="14" />
              </NuxtLink>
            </template>
          </SectionHeader>

          <div v-if="featured" class="stagger-item">
            <ItemCardFeatured :item="featured" />
          </div>

          <div class="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-md:grid-cols-1">
            <ItemCard v-for="item in topRow" :key="item.id" :item="item" class="stagger-item" />
          </div>

          <ItemList v-if="moreItems.length" :items="moreItems" />
        </template>

        <UiButton v-if="queryHasNextPage" variant="outline" size="md" class="self-center" :disabled="queryIsFetchingNextPage" @click="itemsQuery.fetchNextPage()">
          {{ queryIsFetchingNextPage ? 'Loading…' : 'Load more' }}
        </UiButton>
      </template>

      <UiEmptyState
        v-else
        icon="lucide:library"
        :title="weekOnly ? 'Nothing saved this week.' : 'Nothing here yet — a clean shelf.'"
        :description="weekOnly ? 'New saves from the last seven days will land here.' : 'Save a link and it will land here, sorted by when you found it.'"
      >
        <UiButton variant="accent" size="md" @click="useSaveDialogStore().show()">
          Save your first link
        </UiButton>
      </UiEmptyState>
    </div>
  </div>
</template>
