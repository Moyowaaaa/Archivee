<script setup lang="ts">
const previewItems = [
  { dot: '#4F46E5', title: 'Aggregation Theory and the Next Wave of AI Interfaces', sub: 'stratechery.com · Article · 12 min' },
  { dot: '#B42318', title: 'How Linear Builds Product: Design Systems at Speed', sub: 'youtube.com · Video · 18:42' },
  { dot: '#0C6EAD', title: 'Everything I learned rebuilding our onboarding', sub: 'x.com · Thread · 14 posts' }
]
</script>

<template>
  <aside class="flex flex-col gap-7 bg-art-1 p-16">
    <!-- Logo -->
    <NuxtLink to="/" class="flex items-center gap-2.5">
      <span class="flex size-9 items-center justify-center rounded-[10px] bg-accent">
        <Icon name="lucide:archive" :size="19" class="text-white" />
      </span>
      <span class="text-xl font-semibold text-white">Archive</span>
    </NuxtLink>

    <!-- Headline -->
    <h1 class="font-serif text-[38px] font-medium leading-[1.15] text-white">
      Everything worth remembering, in one place.
    </h1>

    <p class="text-md leading-[1.5] text-[#C9C4B8]">
      Save articles, videos, threads, and PDFs. Revisit them in a calm, beautifully organised library.
    </p>

    <!-- Product preview -->
    <div class="overflow-hidden rounded-md bg-white">
      <div class="flex items-center justify-between px-4 py-3">
        <span class="text-sm font-semibold text-[#1C1B1A]">Recently saved</span>
        <span class="text-xs text-[#A8A29A]">1,284 items</span>
      </div>

      <div
        v-for="(item, i) in previewItems"
        :key="item.title"
        class="flex items-center gap-3 px-4 py-3"
        :class="i > 0 ? 'border-t border-[#EFECE5]' : ''"
      >
        <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: item.dot }" aria-hidden="true" />
        <div class="flex min-w-0 flex-col gap-0.5">
          <span class="truncate text-sm font-medium text-[#1C1B1A]">{{ item.title }}</span>
          <span class="truncate text-xs-plus text-[#A8A29A]">{{ item.sub }}</span>
        </div>
      </div>
    </div>

    <!-- Quote -->
    <div class="mt-auto flex flex-col gap-1.5">
      <p class="font-serif text-lg leading-[1.5] text-white">
        “Archive replaced three bookmark tools and a notes app. It's the first one that feels like a library, not a filing cabinet.”
      </p>
      <p class="text-xs text-[#C9C4B8]">June Park · Researcher, 2,400 saved items</p>
    </div>
  </aside>
</template>
