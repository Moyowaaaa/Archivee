<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import TypeFilterChips from '~/components/items/TypeFilterChips.vue'
import ItemCard from '~/components/items/ItemCard.vue'
import ItemList from '~/components/items/ItemList.vue'
import CoverArt from '~/components/collection/CoverArt.vue'
import CollectionDetailSkeleton from '~/components/skeleton/CollectionDetailSkeleton.vue'
import ExtractionStatus from '~/components/items/ExtractionStatus.vue'
import UiButton from '~/components/ui/UiButton.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'

definePageMeta({ middleware: 'not-found' })

const route = useRoute()
const library = useLibraryStore()
const collectionId = computed(() => String(route.params.id))
const collectionFilters = computed(() => ({
  limit: 50,
  sort: apiSort(library.sort),
  contentType: apiContentType(library.typeFilter)
}))
const collectionQuery = useCollectionItemsQuery(collectionId, collectionFilters)
const collectionPending = collectionQuery.isPending
const collectionHasNextPage = collectionQuery.hasNextPage
const collectionIsFetchingNextPage = collectionQuery.isFetchingNextPage

const collection = computed(() => library.collectionById(route.params.id as string))
const createCollection = useCreateCollectionStore()
const confirm = useConfirmDialogStore()
const saveDialog = useSaveDialogStore()
useHead({ title: () => collection.value?.title ?? 'Collection' })
onBeforeUnmount(() => library.setActiveCollection(null))

function saveHere() {
  saveDialog.show(undefined, collectionId.value)
}

const items = computed(() => collectionQuery.data.value?.pages.flatMap(page => page.savedItems.data.map(mapApiItem)) ?? [])
useExtractionPoll(items)

async function deleteCollection() {
  if (!collection.value) return
  const confirmed = await confirm.askDeleteCollection(collection.value)
  if (confirmed) await navigateTo('/collections')
}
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

      <div v-if="collection" class="flex gap-5 rounded-lg border border-border bg-surface p-[22px] max-md:flex-col">
        <CoverArt
          :kicker="`No. 0${coverNumber}`"
          :line="collection.coverLine"
          :variant="collection.coverVariant"
          class="w-[150px] shrink-0 rounded-md max-md:h-28 max-md:w-full"
        />
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <div class="flex items-start justify-between gap-3">
            <h2 class="text-6xl font-semibold text-fg">{{ collection.title }}</h2>
            <div class="flex shrink-0 gap-2">
              <UiButton variant="outline" size="sm" @click="createCollection.showEdit(collection)">Edit</UiButton>
              <UiButton
                variant="outline"
                size="sm"
                class="border-danger/40 bg-danger-bg text-danger hover:border-danger hover:text-danger"
                @click="deleteCollection"
              >
                Delete
              </UiButton>
            </div>
          </div>
          <p class="text-sm-md text-fg-secondary">{{ collection.description }}</p>
          <p class="text-xs text-fg-tertiary">{{ collection.itemCount }} items · Created {{ created }}</p>
        </div>
      </div>

      <CollectionDetailSkeleton v-if="collectionPending" :view="library.view" />

      <ItemList v-else-if="items.length && library.view === 'list'" :items="items" :collection-id="collectionId" />

      <div v-else-if="items.length" class="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
        <div v-if="pinned" class="flex flex-col gap-2.5 rounded-md border border-border bg-tint p-5">
          <span class="text-2xs-plus font-bold uppercase tracking-[1px] text-fg-tertiary">
            Pinned · {{ pinned.siteName }}
          </span>
          <NuxtLink :to="`/items/${pinned.id}`" class="line-wrap font-serif text-4xl font-semibold text-fg hover:underline">
            {{ pinned.title }}
          </NuxtLink>
          <p class="text-sm text-fg-secondary">{{ pinned.excerpt }}</p>
          <ExtractionStatus :item="pinned" />
        </div>
        <div class="grid grid-cols-1 gap-3.5">
          <ItemCard v-for="item in rest" :key="item.id" :item="item" :collection-id="collectionId" />
        </div>
      </div>

      <UiEmptyState
        v-if="!collectionPending && !items.length"
        prominent
        icon="lucide:folder-open"
        title="This shelf is empty"
        description="Save your first link, or move items here from All Items. Collections work best with 5–30 items."
      >
        <UiButton variant="accent" size="auto" class="gap-1.5" @click="saveHere">
          <Icon name="lucide:plus" :size="14" />
          Save a URL here
        </UiButton>
        <UiButton variant="outline" size="auto" class="font-medium" @click="navigateTo('/')">
          Browse All Items
        </UiButton>
      </UiEmptyState>
      <UiButton v-if="collectionHasNextPage" variant="outline" size="md" class="self-center" :disabled="collectionIsFetchingNextPage" @click="collectionQuery.fetchNextPage()">
        Load more items
      </UiButton>
    </div>
  </div>
</template>
