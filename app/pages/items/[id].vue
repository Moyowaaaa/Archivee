<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'

definePageMeta({ middleware: 'not-found' })

const route = useRoute()
const library = useLibraryStore()

// The `not-found` middleware guarantees this resolves before the page renders.
const item = computed(() => library.items.find(i => i.id === route.params.id)!)

useHead({ title: () => item.value.title })

const { progress } = useReadingProgress()

const collection = computed(() => library.collectionById(item.value.collectionId ?? ''))
const published = computed(() =>
  item.value.publishedAt
    ? new Date(item.value.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null
)

// Placeholder body until archived full text is fetched from the API.
const paragraphs = computed(() => [
  item.value.excerpt,
  'The internet has always rewarded aggregators — those who control demand and modularize supply. Search did it with intent, social did it with attention, and now conversational interfaces are doing it with tasks.',
  'What changes with chat-native interfaces is not the theory but the leverage point. When the interface becomes the destination, distribution shifts from links to answers, and the question of who captures value gets asked all over again.',
  'The winners will be the companies that own the relationship with the user at the moment of asking — not necessarily those with the best model, but those with the most trusted surface.'
].filter(Boolean) as string[])
</script>

<template>
  <div>
    <!-- Reading progress -->
    <div class="sticky top-0 z-20 h-[3px] w-full bg-border-soft">
      <div class="h-full bg-accent transition-[width] duration-150 ease-out" :style="{ width: `${progress * 100}%` }" />
    </div>

    <AppTopbar :title="collection?.title ?? 'All Items'" :count="undefined" />

    <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <NuxtLink to="/" class="flex items-center gap-1.5 text-sm text-fg-secondary hover:text-fg">
        <Icon name="lucide:arrow-left" :size="14" />
        All Items · {{ item.siteName }}
      </NuxtLink>

      <div class="flex gap-5 max-lg:flex-col">
        <!-- Article -->
        <article class="flex min-w-0 flex-1 flex-col gap-3.5 rounded-lg border border-border bg-surface p-[30px] max-md:p-5">
          <span class="text-2xs-plus font-bold uppercase tracking-[1.2px] text-accent-text">
            {{ item.siteName }} · {{ item.kind }}
          </span>
          <h1 class="font-serif text-9xl font-semibold leading-[1.15] text-fg max-md:text-7xl">
            {{ item.title }}
          </h1>
          <p class="text-xs-md text-fg-tertiary">
            <template v-if="item.author">{{ item.author }} · </template>
            <template v-if="published">{{ published }} · </template>
            <template v-if="item.readMinutes">{{ item.readMinutes }} min read · </template>
            Saved {{ formatRelative(item.savedAt) }}
          </p>

          <div class="flex flex-col justify-center gap-2 rounded-md bg-cover-paper px-[26px] py-[26px]">
            <p class="font-serif text-5xl text-cover-ink">“Control demand, and you control the market.”</p>
          </div>

          <div class="flex flex-col gap-4">
            <p
              v-for="(paragraph, i) in paragraphs"
              :key="i"
              class="font-serif text-lg-md leading-[1.65] text-fg"
            >
              {{ paragraph }}
            </p>
          </div>
        </article>

        <!-- Side rail -->
        <aside class="flex w-[300px] shrink-0 flex-col gap-3 max-lg:w-full">
          <div class="flex gap-2">
            <UiButton
              :variant="item.favourite ? 'soft' : 'outline'"
              size="md"
              block
              class="gap-1.5 py-2.5 text-sm"
              @click="library.toggleFavourite(item.id)"
            >
              <Icon name="lucide:star" :size="15" :class="item.favourite ? 'fill-accent-text text-accent-text' : ''" />
              {{ item.favourite ? 'Saved' : 'Favourite' }}
            </UiButton>
            <UiButton variant="outline" size="icon" class="size-9 shrink-0" aria-label="More actions">
              <Icon name="lucide:ellipsis" :size="15" />
            </UiButton>
          </div>

          <div class="flex flex-col gap-2.5 rounded-md border border-border bg-surface p-4">
            <span class="text-2xs-plus font-bold uppercase tracking-[0.8px] text-fg-tertiary">Details</span>
            <div v-if="collection" class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Collection</span>
              <span class="text-sm font-medium text-fg">{{ collection.title }}</span>
            </div>
            <div class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Tags</span>
              <span class="text-sm font-medium text-fg">{{ item.tags.join(' · ') }}</span>
            </div>
            <div v-if="item.author" class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Author</span>
              <span class="text-sm font-medium text-fg">{{ item.author }}</span>
            </div>
            <div v-if="published" class="flex flex-col gap-0.5">
              <span class="text-xs-plus text-fg-tertiary">Published</span>
              <span class="text-sm font-medium text-fg">{{ published }}</span>
            </div>
          </div>

          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-2 rounded-sm bg-solid px-3.5 py-[11px] text-sm font-semibold text-on-solid transition-opacity hover:opacity-90"
          >
            View original ↗
          </a>

          <div v-if="item.archived" class="flex gap-2 rounded-sm bg-success-bg p-3">
            <Icon name="lucide:check" :size="14" class="mt-0.5 shrink-0 text-success" />
            <p class="text-xs text-success">
              Archived copy saved — readable even if the original goes down.
            </p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
