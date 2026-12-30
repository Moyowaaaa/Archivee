<script setup lang="ts">
import ItemActions from '~/components/items/ItemActions.vue'
import ExtractionStatus from '~/components/items/ExtractionStatus.vue'
import type { Item } from '~/types/library'

const props = defineProps<{ item: Item; collectionId?: string }>()
const library = useLibraryStore()

const sub = computed(() => {
  const parts: string[] = [props.item.siteName]
  if (props.item.author) parts.push(props.item.author)
  if (props.item.kind === 'pdf') parts.push('PDF')
  else if (props.item.kind === 'video') parts.push(props.item.duration ?? '')
  else if (props.item.kind === 'thread') parts.push(`${props.item.postCount ?? 0} posts`)
  else parts.push('Saved ' + formatRelative(props.item.savedAt))
  return parts.filter(Boolean).join(' · ')
})
</script>

<template>
  <div class="group flex items-center gap-3 px-4 py-[13px] transition-colors duration-150 ease-out hover:bg-sidebar/60">
    <UiFaviconTile :domain="item.siteName" :size="30" />
    <div class="flex min-w-0 flex-1 flex-col gap-0.5">
      <NuxtLink :to="`/items/${item.id}`" class="title-link truncate text-base font-medium text-fg hover:underline">
        {{ item.title }}
      </NuxtLink>
      <span class="truncate text-xs text-fg-tertiary">{{ sub }}</span>
      <ExtractionStatus :item="item" compact />
    </div>
    <UiIconButton
      :icon="item.favourite ? 'lucide:star' : 'lucide:star'"
      :label="item.favourite ? 'Remove from favourites' : 'Add to favourites'"
      :active="item.favourite"
      :class="cn('max-md:hidden', item.favourite ? 'text-accent' : '')"
      @click="library.toggleFavourite(item.id, item.favourite)"
    />
    <ItemActions :item="item" :collection-id="collectionId" />
  </div>
</template>
