<script setup lang="ts">
import type { Collection } from '~/types/library'

defineProps<{ collection: Collection }>()
</script>

<template>
  <NuxtLink
    :to="`/collections/${collection.id}`"
    class="flex flex-col overflow-hidden rounded-md border border-border bg-surface transition-colors hover:border-fg-tertiary/40"
  >
    <CoverArt
      :kicker="collection.coverKicker"
      :line="collection.coverLine"
      :variant="collection.coverVariant"
      size="sm"
    />
    <div class="flex flex-col gap-1.5 px-4 pt-4 pb-4">
      <span class="text-md font-semibold text-fg">{{ collection.title }}</span>
      <span class="text-sm text-fg-secondary">{{ collection.description }}</span>
      <span class="text-xs text-fg-tertiary">
        {{ collection.itemCount }} items · Updated {{ formatRelative(collection.updatedAt) }}
      </span>
    </div>
  </NuxtLink>
</template>
