<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import TypeFilterChips from '~/components/items/TypeFilterChips.vue'
import ItemList from '~/components/items/ItemList.vue'
import CoverArt from '~/components/collection/CoverArt.vue'

definePageMeta({ middleware: 'not-found' })

const route = useRoute()
const library = useLibraryStore()

const collection = computed(() => library.collectionById(route.params.id as string))
useHead({ title: () => collection.value?.title ?? 'Collection' })
onMounted(() => { void library.fetchCollectionItems(route.params.id as string).catch(() => {}) })

onBeforeUnmount(() => library.setActiveCollection(null))

const items = computed(() => library.itemsFor(route.params.id as string))
const pinned = computed(() => items.value[0] ?? null)
const rest = computed(() => items.value.slice(1))
const coverNumber = computed(() => (library.collections.findIndex(c => c.id === collection.value?.id) + 1) || 1)
const created = computed(() =>
  collection.value
    ? new Date(collection.value.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : ''
)
</script>

<template>
  <div>
    <AppTopbar :title="collection?.title ?? 'Collection'" :count="collection?.itemCount" show-view-toggle show-sort />

    <TypeFilterChips />

    <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <NuxtLink to="/collections" class="flex items-center gap-1.5 text-sm text-fg-secondary hover:text-fg">
        <Icon name="lucide:arrow-left" :size="14" />
        All collections
      </NuxtLink>

      <!-- Hero -->
      <div v-if="collection" class="flex gap-5 rounded-lg border border-border bg-surface p-[22px] max-md:flex-col">
        <CoverArt
          :kicker="`No. 0${coverNumber}`"
          :line="collection.coverLine"
          :variant="collection.coverVariant"
          class="w-[150px] shrink-0 rounded-md max-md:h-28 max-md:w-full"
        />
        <div class="flex flex-col gap-2">
          <h2 class="text-6xl font-semibold text-fg">{{ collection.title }}</h2>
          <p class="text-sm-md text-fg-secondary">{{ collection.description }}</p>
          <p class="text-xs text-fg-tertiary">{{ collection.itemCount }} items · Created {{ created }}</p>
          <div class="flex gap-2 pt-1">
          </div>
        </div>
      </div>

      <!-- Pinned + list -->
      <div class="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
        <div v-if="pinned" class="flex flex-col gap-2.5 rounded-md border border-border bg-tint p-5">
          <span class="text-2xs-plus font-bold uppercase tracking-[1px] text-fg-tertiary">
            Pinned · {{ pinned.siteName }}
          </span>
          <NuxtLink :to="`/items/${pinned.id}`" class="font-serif text-4xl font-semibold text-fg hover:underline">
            {{ pinned.title }}
          </NuxtLink>
          <p class="text-sm text-fg-secondary">{{ pinned.excerpt }}</p>
        </div>
        <ItemList v-if="rest.length" :items="rest" />
      </div>

      <UiEmptyState
        v-if="!items.length"
        icon="lucide:library"
        title="This shelf is empty."
        description="Add an item from your library, or save something new straight into it."
      />
      <UiButton v-if="library.collectionItemHasMore[route.params.id as string]" variant="outline" size="md" class="self-center" @click="library.loadMoreCollectionItems(route.params.id as string)">
        Load more items
      </UiButton>
    </div>
  </div>
</template>
