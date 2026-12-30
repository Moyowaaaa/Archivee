<script setup lang="ts">
import ItemRowSkeleton from '~/components/skeleton/ItemRowSkeleton.vue'

withDefaults(defineProps<{ rows?: number }>(), { rows: 6 })
</script>

<template>
  <div class="overflow-hidden rounded-md border border-border bg-surface" role="status" aria-busy="true" aria-label="Loading items">
    <span class="sr-only">Loading items</span>
    <div
      v-for="row in rows"
      :key="row"
      :class="row > 1 ? 'border-t border-border-soft' : ''"
    >
      <ItemRowSkeleton />
    </div>
  </div>
</template>
