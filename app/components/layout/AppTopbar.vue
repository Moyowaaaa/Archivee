<script setup lang="ts">
import type { SortKey } from '~/types/library'

const props = defineProps<{
  title: string
  count?: number
  showViewToggle?: boolean
  showSort?: boolean
}>()

const library = useLibraryStore()

const sortOptions = [
  { value: 'recent', label: 'Recently saved' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' }
]

const sortValue = computed({
  get: () => (library.sort === 'relevance' ? 'recent' : library.sort),
  set: (v: string) => {
    library.sort = v as SortKey
  }
})
</script>

<template>
<header class="flex items-center justify-between px-7 py-[18px]">
  <div class="flex items-center gap-2">
    <h1 class="text-xl font-semibold text-fg">{{ props.title }}</h1>
    <span v-if="props.count !== undefined" class="text-xs font-medium text-fg-secondary">
      {{ formatCount(props.count) }}
    </span>
  </div>

  <div class="flex items-center gap-2.5">
    <button
      type="button"
      class="pressable flex w-[280px] items-center gap-2 rounded-sm border border-border bg-surface px-3 py-2 text-left transition-colors duration-150 ease-out hover:border-fg-tertiary/50 max-lg:hidden"
      @click="navigateTo('/search')"
    >
      <Icon name="lucide:search" :size="15" class="text-fg-tertiary" />
      <span class="text-sm text-fg-tertiary">Search library… ⌘K</span>
    </button>

    <UiViewToggle v-if="props.showViewToggle" v-model="library.view" />

    <UiSelect
      v-if="props.showSort"
      v-model="sortValue"
      :options="sortOptions"
      variant="bare"
      class="max-md:hidden"
    />
  </div>
</header>
</template>
