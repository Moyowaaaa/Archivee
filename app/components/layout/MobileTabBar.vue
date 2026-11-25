<script setup lang="ts">
const route = useRoute()

const tabs = computed(() => [
  { label: 'Home', icon: 'lucide:house', to: '/', active: route.path === '/' },
  { label: 'Search', icon: 'lucide:search', to: '/search', active: route.path === '/search' },
  {
    label: 'Saved',
    icon: 'lucide:star',
    to: '/favourites',
    active: route.path === '/favourites'
  },
  {
    label: 'Shelves',
    icon: 'lucide:library',
    to: '/collections',
    active: route.path.startsWith('/collections')
  }
])
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-30 flex items-center border-t border-border bg-surface px-2 py-2.5"
    aria-label="Primary"
  >
    <NuxtLink
      v-for="tab in tabs"
      :key="tab.label"
      :to="tab.to"
      class="pressable flex flex-1 flex-col items-center gap-[3px]"
      :aria-current="tab.active ? 'page' : undefined"
    >
      <Icon
        :name="tab.icon"
        :size="19"
        :class="tab.active ? 'text-accent' : 'text-fg-tertiary'"
      />
      <span
        :class="
          cn(
            'text-3xs',
            tab.active ? 'font-semibold text-accent-text' : 'text-fg-tertiary'
          )
        "
      >{{ tab.label }}</span>
    </NuxtLink>
  </nav>
</template>
