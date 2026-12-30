<script setup lang="ts">
import ItemRow from '~/components/items/ItemRow.vue'
import type { Item } from '~/types/library'

defineProps<{ items: Item[]; collectionId?: string }>()
</script>

<template>
  <div class="overflow-hidden rounded-md border border-border bg-surface">
    <div
      v-for="(item, i) in items"
      :key="item.id"
      :class="i > 0 ? 'border-t border-border-soft' : ''"
    >
      <ItemRow :item="item" :collection-id="collectionId" />
    </div>
  </div>
</template>
