<script setup lang="ts">
import ItemListSkeleton from '~/components/skeleton/ItemListSkeleton.vue'

defineProps<{ view: 'grid' | 'list' }>()
</script>

<template>
  <div role="status" aria-busy="true" aria-label="Loading favourites">
    <span class="sr-only">Loading favourites</span>
    <ItemListSkeleton v-if="view === 'list'" :rows="6" />
    <div v-else class="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
      <div
        v-for="card in 4"
        :key="card"
        class="flex flex-col gap-2 rounded-md border border-border bg-surface p-[18px]"
      >
        <div class="flex items-center justify-between">
          <UiSkeleton class="h-2.5 w-20 rounded-sm" />
          <UiSkeleton class="size-4 rounded-sm" />
        </div>
        <UiSkeleton class="h-4 w-[78%] rounded-sm" />
        <UiSkeleton class="h-2.5 w-[46%] rounded-sm" />
      </div>
    </div>
  </div>
</template>
