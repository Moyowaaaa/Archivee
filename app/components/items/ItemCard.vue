<script setup lang="ts">
import ItemActions from '~/components/items/ItemActions.vue'
import ExtractionStatus from '~/components/items/ExtractionStatus.vue'
import type { Item } from '~/types/library'

const props = defineProps<{ item: Item; collectionId?: string }>()

const typeLabel = computed(() => {
  switch (props.item.kind) {
    case 'video':
      return `Video · ${props.item.duration ?? '—'}`
    case 'thread':
      return `Thread · ${props.item.postCount ?? 0} posts`
    case 'pdf':
      return 'PDF'
    case 'image':
      return 'Image'
    default:
      return ''
  }
})

// Static map so Tailwind can see every class.
const ART_CLASSES: Record<number, string> = {
  1: 'bg-art-1',
  2: 'bg-art-2',
  3: 'bg-art-3',
  4: 'bg-art-4',
  5: 'bg-art-5',
  6: 'bg-art-6'
}

const artClass = computed(() => ART_CLASSES[props.item.imageArt?.variant ?? 5])
</script>

<template>
  <article class="relative hover-lift flex flex-col overflow-hidden rounded-md border border-border bg-surface">
    <div class="absolute right-3 top-3 z-10">
      <ItemActions :item="item" :collection-id="collectionId" />
    </div>
    <!-- Video -->
    <template v-if="item.kind === 'video'">
      <div class="flex flex-col items-center justify-center gap-2 bg-art-6 p-5 max-md:p-5.5">
        <span class="flex size-11 items-center justify-center rounded-full bg-white">
          <Icon name="lucide:play" :size="18" style="color: #1c1b1a" />
        </span>
        <span class="text-2xs-plus text-[#CFCFD6]">{{ item.duration }} {{ item.siteName }}</span>
      </div>
      <div class="flex flex-col gap-2 p-4">
        <div class="flex items-center gap-2">
          <span class="text-xs text-fg-secondary">{{ item.siteName }}</span>
          <UiChip tone="red">{{ typeLabel }}</UiChip>
        </div>
        <NuxtLink :to="`/items/${item.id}`" class="title-link line-wrap text-md font-semibold text-fg hover:underline">
          {{ item.title }}
        </NuxtLink>
        <p class="text-xs text-fg-tertiary">
          {{ item.author }} · Saved {{ formatRelative(item.savedAt) }}
        </p>
        <ExtractionStatus :item="item" />
      </div>
    </template>

    <!-- Thread -->
    <template v-else-if="item.kind === 'thread'">
      <div class="flex flex-col gap-2.5 p-4.5">
        <div class="flex items-center gap-2">
          <UiFaviconTile :domain="item.siteName" :size="22" variant="circle" />
          <span class="text-xs text-fg-secondary">{{ item.siteName }} · {{ item.author }}</span>
          <UiChip tone="blue">{{ typeLabel }}</UiChip>
        </div>
        <NuxtLink :to="`/items/${item.id}`" class="title-link line-wrap text-md font-semibold text-fg hover:underline">
          {{ item.title }}
        </NuxtLink>
        <p class="text-sm text-fg-secondary">{{ item.excerpt }}</p>
        <p class="text-xs text-fg-tertiary">
          Saved {{ formatRelative(item.savedAt) }}
          <template v-if="item.tags.length"> · <span v-for="(tag, i) in item.tags" :key="tag">#{{ tag }}{{ i < item.tags.length - 1 ? ' ' : '' }}</span></template>
        </p>
        <ExtractionStatus :item="item" />
      </div>
    </template>

    <!-- Image -->
    <template v-else-if="item.kind === 'image' && item.imageArt">
      <div :class="cn('flex flex-col justify-center gap-1.5 p-5.5', artClass)">
        <span class="font-serif text-10xl font-semibold text-[#F5F0E6]">{{ item.imageArt.font }}</span>
        <span class="text-2xs-plus text-[#B9B0A6]">{{ item.imageArt.specimen }}</span>
      </div>
      <div class="flex flex-col gap-1.5 p-4">
        <NuxtLink :to="`/items/${item.id}`" class="title-link line-wrap text-base font-semibold text-fg hover:underline">
          {{ item.title }}
        </NuxtLink>
        <p class="text-xs text-fg-tertiary">
          {{ item.siteName }} · Saved {{ formatRelative(item.savedAt) }}
        </p>
        <ExtractionStatus :item="item" />
      </div>
    </template>

    <!-- Article / PDF -->
    <template v-else>
      <div class="flex flex-col gap-2 p-4.5">
        <div class="flex items-center gap-2">
          <UiFaviconTile :domain="item.siteName" :size="20" />
          <span class="text-xs text-fg-secondary">{{ item.siteName }}</span>
          <UiChip v-if="typeLabel" :tone="item.kind === 'pdf' ? 'tag' : 'accent'" size="sm" class="px-2 py-[3px]">
            {{ typeLabel }}
          </UiChip>
        </div>
        <NuxtLink :to="`/items/${item.id}`" class="title-link line-wrap text-md font-semibold text-fg hover:underline">
          {{ item.title }}
        </NuxtLink>
        <p class="line-clamp-3 whitespace-pre-line text-sm text-fg-secondary">{{ item.excerpt }}</p>
        <ExtractionStatus :item="item" />
      </div>
    </template>
  </article>
</template>
