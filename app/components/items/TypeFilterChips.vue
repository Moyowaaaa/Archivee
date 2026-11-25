<script setup lang="ts">
import type { MediaKind } from '~/types/library'

const library = useLibraryStore()

const all: { value: MediaKind | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'article', label: 'Articles' },
  { value: 'video', label: 'Videos' },
  { value: 'thread', label: 'Threads' },
  { value: 'image', label: 'Images' },
  { value: 'pdf', label: 'PDFs' }
]

const mobile = all.slice(0, 4)
</script>

<template>
  <div class="flex items-center gap-2 px-7 py-3.5 max-md:overflow-x-auto max-md:px-4 max-md:py-3 max-md:[scrollbar-width:none]">
    <UiFilterChip
      v-for="option in all"
      :key="option.value"
      :label="option.label"
      :active="library.typeFilter === option.value"
      :class="option.value === 'image' || option.value === 'pdf' ? 'max-md:hidden' : ''"
      class="md:last:inline-flex"
      @click="library.setType(option.value)"
    />
  </div>
</template>
