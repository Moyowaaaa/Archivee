<script setup lang="ts">
import ItemActions from '~/components/items/ItemActions.vue'
import ExtractionStatus from '~/components/items/ExtractionStatus.vue'
import type { Item } from '~/types/library'

const props = defineProps<{ item: Item }>()
const library = useLibraryStore()

const domain = computed(() => props.item.siteName)
const typeLabel = computed(() => props.item.kind === 'article' ? '' : props.item.kind)
const published = computed(() =>
  props.item.publishedAt
    ? new Date(props.item.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null
)

// Key on favourite so the star re-mounts and replays its pulse on toggle.
const starKey = computed(() => `${props.item.id}-${props.item.favourite ? 'on' : 'off'}`)
</script>

<template>
<article class="hero-card group flex overflow-hidden rounded-lg border border-border bg-surface max-md:flex-col">
  <!-- Lead story -->
  <div class="flex min-w-0 flex-1 flex-col gap-3 p-6 max-md:gap-2.5 max-md:p-5">
    <!-- Meta row -->
    <div class="flex items-center gap-2">
      <UiFaviconTile :domain="domain" :size="22" />
      <span class="text-sm font-medium text-fg-secondary">{{ domain }}</span>
      <UiChip v-if="typeLabel" tone="accent" size="sm" class="px-2 py-[3px]">{{ typeLabel }}</UiChip>
      <span v-if="published" class="ml-auto text-xs text-fg-tertiary">{{ published }}</span>
    </div>

    <!-- Headline — the hero -->
    <NuxtLink
      :to="`/items/${item.id}`"
      class="title-link line-wrap font-serif text-8xl font-semibold leading-[1.08] tracking-tight text-fg hover:underline max-md:text-6xl max-md:leading-[1.12]"
    >
      {{ item.title }}
    </NuxtLink>

    <!-- Excerpt -->
    <p v-if="item.excerpt" class="max-w-[62ch] font-serif text-lg-md leading-[1.55] text-fg-secondary max-md:hidden">
      {{ item.excerpt }}
    </p>

    <!-- Tags -->
    <div v-if="item.tags.length" class="flex flex-wrap gap-1.5 max-md:hidden">
      <UiTagChip v-for="tag in item.tags" :key="tag" :label="tag" />
    </div>

    <!-- Footer -->
    <div class="mt-auto flex items-center justify-between pt-1 max-md:mt-0">
      <span class="flex flex-col gap-1 text-xs text-fg-tertiary">
        <span>Saved {{ formatRelative(item.savedAt) }}<template v-if="item.author"> · {{ item.author }}</template></span>
        <ExtractionStatus :item="item" />
      </span>
      <div class="flex items-center gap-2 max-md:hidden">
        <UiIconButton
          :key="starKey"
          icon="lucide:star"
          :size="17"
          :label="item.favourite ? 'Remove from favourites' : 'Add to favourites'"
          :active="item.favourite"
          :class="cn('star-pulse', item.favourite ? 'text-accent' : '')"
          @click="library.toggleFavourite(item.id, item.favourite)"
        />
        <ItemActions :item="item" />
      </div>
    </div>
  </div>

  <!-- Marginalia — the editorial panel -->
  <aside
    class="relative flex w-[340px] shrink-0 flex-col justify-between overflow-hidden bg-art-1 p-7 max-md:hidden"
  >
    <img
      v-if="item.thumbnailUrl"
      :src="item.thumbnailUrl"
      :alt="`${item.title} thumbnail`"
      class="absolute inset-0 size-full object-cover"
      loading="lazy"
    >
    <!-- subtle art gradient — the one decorative moment -->
    <div class="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/15 via-black/5 to-black/50" aria-hidden="true" />
 
  </aside>
</article>
</template>

<style scoped>
/* Editorial hero: slightly deeper than a standard card, restrained. */
.hero-card {
  box-shadow: 0 1px 2px rgb(28 27 26 / 0.04);
  transition:
    transform 200ms cubic-bezier(0.23, 1, 0.32, 1),
    box-shadow 200ms cubic-bezier(0.23, 1, 0.32, 1),
    border-color 200ms cubic-bezier(0.23, 1, 0.32, 1);
}
@media (hover: hover) and (pointer: fine) {
  .hero-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 20px 48px -20px rgb(28 27 26 / 0.28);
    border-color: color-mix(in srgb, var(--border) 55%, var(--text-tertiary));
  }
}
/* Star pulse on toggle — quick, subtle, answers the action. Not a celebration. */
@keyframes star-pop {
  0% { transform: scale(1); }
  40% { transform: scale(1.25); }
  100% { transform: scale(1); }
}
.star-pulse {
  animation: star-pop 220ms cubic-bezier(0.23, 1, 0.32, 1);
}
@media (prefers-reduced-motion: reduce) {
  .hero-card { transition: none; }
  .hero-card:hover { transform: none; box-shadow: 0 1px 2px rgb(28 27 26 / 0.04); }
  .star-pulse { animation: none; }
}
</style>
