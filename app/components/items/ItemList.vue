<script setup lang="ts">
import type { Item } from '~/types/library'

defineProps<{ items: Item[] }>()
</script>

<template>
  <div class="overflow-hidden rounded-md border border-border bg-surface">
    <div
      v-for="(item, i) in items"
      :key="item.id"
      :class="i > 0 ? 'border-t border-border-soft' : ''"
    >
      <ItemRow :item="item" />
    </div>
  </div>
</template>
