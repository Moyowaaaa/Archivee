<script setup lang="ts">
import ItemCardSkeleton from '~/components/skeleton/ItemCardSkeleton.vue'
import ItemListSkeleton from '~/components/skeleton/ItemListSkeleton.vue'

defineProps<{ view: 'grid' | 'list' }>()
</script>

<template>
  <div class="flex flex-col gap-[18px]" role="status" aria-busy="true" aria-label="Loading collection">
    <span class="sr-only">Loading collection</span>
    <ItemListSkeleton v-if="view === 'list'" :rows="6" />
    <div v-else class="grid grid-cols-2 gap-3.5 max-md:grid-cols-1">
      <div class="flex flex-col gap-2.5 rounded-md border border-border bg-tint p-5">
        <UiSkeleton class="h-2.5 w-28 rounded-sm" />
        <UiSkeleton class="h-6 w-[86%] rounded-sm" />
        <UiSkeleton class="h-6 w-[64%] rounded-sm" />
        <UiSkeleton class="h-3 w-full rounded-sm" />
        <UiSkeleton class="h-3 w-[72%] rounded-sm" />
      </div>
      <div class="grid grid-cols-1 gap-3.5">
        <ItemCardSkeleton />
        <ItemCardSkeleton />
      </div>
    </div>
  </div>
</template>
