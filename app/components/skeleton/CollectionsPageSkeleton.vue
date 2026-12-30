<script setup lang="ts">
import CollectionCardSkeleton from '~/components/skeleton/CollectionCardSkeleton.vue'

defineProps<{ view: 'grid' | 'list' }>()
</script>

<template>
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading collections"
    :class="view === 'grid' ? 'grid grid-cols-2 gap-4 max-md:grid-cols-1' : 'flex flex-col gap-2'"
  >
    <span class="sr-only">Loading collections</span>
    <CollectionCardSkeleton v-for="card in 4" :key="card" />
  </div>
</template>
