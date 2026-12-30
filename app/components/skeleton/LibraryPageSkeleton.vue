<script setup lang="ts">
import FeaturedCardSkeleton from '~/components/skeleton/FeaturedCardSkeleton.vue'
import ItemCardSkeleton from '~/components/skeleton/ItemCardSkeleton.vue'
import ItemListSkeleton from '~/components/skeleton/ItemListSkeleton.vue'

defineProps<{ view: 'grid' | 'list' }>()
</script>

<template>
  <div class="flex flex-col gap-6" role="status" aria-busy="true" aria-label="Loading library">
    <span class="sr-only">Loading library</span>
    <ItemListSkeleton v-if="view === 'list'" :rows="8" />
    <template v-else>
      <div class="flex items-center justify-between max-md:hidden">
        <UiSkeleton class="h-4 w-32 rounded-sm" />
        <UiSkeleton class="h-3 w-16 rounded-sm" />
      </div>
      <FeaturedCardSkeleton />
      <div class="grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-md:grid-cols-1">
        <ItemCardSkeleton v-for="card in 3" :key="card" />
      </div>
      <ItemListSkeleton :rows="3" />
    </template>
  </div>
</template>
