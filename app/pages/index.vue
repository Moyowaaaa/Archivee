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

useHead({ title: 'All Items' })

const library = useLibraryStore()
const route = useRoute()

watch(
  () => route.query.tag,
  (tag) => {
    library.activeTag = typeof tag === 'string' ? tag : null
    void library.fetchItems({ reset: true }).catch(() => {})
  },
  { immediate: true }
)

const visible = computed(() => library.filtered())
const featured = computed(() => visible.value[0] ?? null)
const rest = computed(() => visible.value.slice(1))
const topRow = computed(() => rest.value.slice(0, 3))
const moreItems = computed(() => rest.value.slice(3))

const auth = useAuthStore()
const eyebrow = computed(() => `${formatLongDate()} · ${formatGreeting()}, ${auth.user?.firstName || 'there'}`)
const sub = computed(
  () => `${library.recentCount} items saved this week · ${library.unreadCount} articles waiting to be read`
)
</script>

<template>
  <div>
    <AppTopbar title="All Items" :count="library.totalCount" show-view-toggle show-sort />

    <PageHeading :eyebrow="eyebrow" headline="Everything worth remembering, in one place." :sub="sub" />

    <TypeFilterChips />

    <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4 max-md:pb-4">
      <div v-if="library.loading && !library.items.length" class="flex items-center justify-center rounded-md border border-border bg-surface px-6 py-12 text-sm text-fg-tertiary">
        <Icon name="lucide:loader-circle" :size="16" class="mr-2 animate-spin" />
        Loading your library…
      </div>

      <template v-else-if="featured">
        <SectionHeader title="Recently saved" class="max-md:hidden">
          <template #action>
            <NuxtLink to="/search" class="pressable flex items-center gap-1 text-sm font-medium text-accent-text">
              View all
              <Icon name="lucide:arrow-right" :size="14" />
            </NuxtLink>
          </template>
        </SectionHeader>

        <div class="stagger-item">
<ItemCardFeatured :item="featured" />
</div>

        <div :class="library.view === 'grid' ? 'grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-md:grid-cols-1' : 'flex flex-col gap-3'">
          <ItemCard v-for="item in topRow" :key="item.id" :item="item" class="stagger-item" />
        </div>

        <ItemList v-if="moreItems.length" :items="moreItems" />

        <UiButton v-if="library.hasMore" variant="outline" size="md" class="self-center" @click="library.loadMore()">
          Load more
        </UiButton>
      </template>

      <UiEmptyState
        v-else
        icon="lucide:library"
        title="Nothing here yet — a clean shelf."
        description="Save a link and it will land here, sorted by when you found it."
      >
        <UiButton variant="accent" size="md" class="mt-2" @click="useSaveDialogStore().show()">
          Save your first link
        </UiButton>
      </UiEmptyState>
    </div>
  </div>
</template>
