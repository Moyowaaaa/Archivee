<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'

useHead({ title: 'Favourites' })
const library = useLibraryStore()
onMounted(() => { void library.fetchItems({ reset: true, favourite: true }).catch(() => {}) })
onBeforeUnmount(() => { void library.fetchItems({ reset: true }).catch(() => {}) })

const favourites = computed(() => library.items.filter(i => i.favourite))
const collectionSpread = computed(
  () => new Set(favourites.value.flatMap(i => i.collectionIds ?? (i.collectionId ? [i.collectionId] : []))).size
)
</script>

<template>
  <div>
    <AppTopbar title="Favourites" :count="favourites.length" show-view-toggle show-sort />

    <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <p class="text-sm-md text-fg-secondary">
        Your starred shelf — {{ favourites.length }} favourites across {{ collectionSpread }} collections.
      </p>

      <div
        :class="
          library.view === 'grid'
            ? 'grid grid-cols-2 gap-3.5 max-md:grid-cols-1'
            : 'flex flex-col gap-2'
        "
      >
        <NuxtLink
          v-for="item in favourites"
          :key="item.id"
          :to="`/items/${item.id}`"
          class="flex flex-col gap-1.5 rounded-md border border-border bg-surface p-[18px] transition-colors hover:border-fg-tertiary/40"
        >
          <div class="flex items-center justify-between">
            <span class="text-2xs-plus font-bold uppercase tracking-[0.8px] text-accent-text">
              ★ Favourite
            </span>
            <Icon name="lucide:star" :size="15" class="fill-accent text-accent" />
          </div>
          <span class="text-base-md font-semibold text-fg">{{ item.title }}</span>
          <span class="text-xs text-fg-tertiary">
            {{ item.siteName }} · {{ item.kind }}<template v-if="item.readMinutes"> · {{ item.readMinutes }} min read</template>
            · Saved {{ formatRelative(item.savedAt) }}
          </span>
        </NuxtLink>
      </div>

      <UiEmptyState
        v-if="!favourites.length"
        icon="lucide:star"
        title="No favourites yet."
        description="Star an item from any list or the reader and it lands here."
      />
    </div>
  </div>
</template>
