<script setup lang="ts">
const library = useLibraryStore()
const auth = useAuthStore()
const saveDialog = useSaveDialogStore()
const createCollection = useCreateCollectionStore()
const route = useRoute()

const { collapsed, toggle, mobileOpen, closeMobile } = useSidebar()
const { tip, instant, show, hide } = useRailTooltip(collapsed)

// A drawer navigation choice should land on the page with the drawer gone.
watch(() => route.fullPath, closeMobile)

const primaryNav = computed(() => [
  { label: 'All Items', icon: 'lucide:layout-grid', to: '/', count: library.totalCount },
  { label: 'Recently saved', icon: 'lucide:history', to: '/?range=week', count: library.recentCount },
  { label: 'Favourites', icon: 'lucide:star', to: '/favourites', count: library.favouriteCount }
])

const secondaryNav = [
  { label: 'Trash', icon: 'lucide:trash-2', to: '/trash' },
  { label: 'Settings', icon: 'lucide:settings', to: '/settings' }
]

function isActive(to: string) {
  const [path, query] = to.split('?')
  if (route.path !== path) return false
  if (path !== '/') return true
  const range = new URLSearchParams(query ?? '').get('range')
  if (range === 'week') return route.query.range === 'week'
  return route.query.range !== 'week'
}

function tipFor(label: string) {
  if (!collapsed.value) return {}
  return {
    onMouseenter: (event: MouseEvent) => show(event, label),
    onMouseleave: hide,
    onFocus: (event: FocusEvent) => {
      if (event.currentTarget instanceof HTMLElement) {
        const rect = event.currentTarget.getBoundingClientRect()
        tip.value = { label, top: rect.top + rect.height / 2 }
      }
    },
    onBlur: hide
  }
}
</script>

<template>
<div class="sidebar-shell shrink-0 bg-sidebar" :class="{ 'is-collapsed': collapsed, 'is-mobile-open': mobileOpen }">
  <aside class="flex h-full w-full flex-col gap-1 overflow-y-auto overflow-x-hidden bg-sidebar p-3.5 pb-5" aria-label="Library navigation">
    <!-- Brand + collapse: side by side when open, stacked in the rail -->
    <div class="sidebar-head flex items-center gap-1.5 px-1">
      <NuxtLink to="/" class="flex min-w-0 items-center gap-2.5" v-bind="tipFor('Archive')">
        <span class="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-accent">
          <Icon name="lucide:archive" :size="17" class="text-on-accent" />
        </span>
        <span class="rail-label flex flex-col gap-px">
          <span class="text-md font-semibold leading-tight text-fg">Archive</span>
          <span class="text-2xs-plus leading-tight text-fg-tertiary">Personal library</span>
        </span>
      </NuxtLink>
      <button
        type="button"
        class="head-toggle rail-nav pressable ml-auto flex size-7 shrink-0 items-center justify-center rounded-sm text-fg-secondary hover:bg-surface/60 hover:text-fg"
        :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        :aria-expanded="!collapsed"
        :title="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        v-bind="tipFor(collapsed ? 'Expand sidebar' : 'Collapse sidebar')"
        @click="toggle"
      >
        <Icon name="lucide:panel-left-close" :size="16" class="rail-chevron shrink-0" />
      </button>
    </div>

    <button type="button" aria-label="Close navigation" class="pressable mb-1 mt-3 flex h-8 items-center gap-2.5 rounded-sm px-2.5 text-fg-secondary hover:bg-surface/60 lg:hidden" @click="closeMobile"><Icon name="lucide:x" :size="16" /><span class="text-sm-md">Close</span></button>

    <UiButton
      variant="accent"
      size="sm"
      block
      class="rail-action mt-2 h-9 gap-2"
      :title="collapsed ? 'Save URL' : undefined"
      @click="saveDialog.show()"
    >
      <Icon name="lucide:plus" :size="16" class="shrink-0" />
      <span class="rail-label">Save URL</span>
    </UiButton>

    <div class="h-2" />

    <UiSectionLabel label="Library" class="rail-label px-1" />

    <NuxtLink
      v-for="nav in primaryNav"
      :key="nav.label"
      :to="nav.to"
      v-bind="tipFor(nav.label)"
      class="rail-nav rail-link flex h-8 items-center justify-between rounded-sm px-2.5 py-2"
      :class="
        cn(
          isActive(nav.to)
            ? 'border border-border bg-surface'
            : 'border border-transparent hover:bg-surface/60'
        )
      "
    >
      <span class="flex items-center gap-2.5">
        <Icon
          :name="nav.icon"
          :size="16"
          class="shrink-0"
          :class="isActive(nav.to) ? 'text-accent-text' : 'text-fg-secondary'"
        />
        <span
          class="rail-label text-sm-md"
          :class="isActive(nav.to) ? 'font-semibold text-fg' : 'text-fg-secondary'"
        >{{ nav.label }}</span>
      </span>
      <span class="rail-label text-xs text-fg-tertiary">{{ formatCount(nav.count) }}</span>
    </NuxtLink>

    <div class="h-2" />

    <div class="rail-label flex items-center justify-between px-1">
      <UiSectionLabel label="Collections" />
      <button
        type="button"
        aria-label="New collection"
        class="text-fg-tertiary hover:text-fg"
        @click="createCollection.show()"
      >
        <Icon name="lucide:plus" :size="14" />
      </button>
    </div>

    <NuxtLink
      v-for="collection in library.collections"
      :key="collection.id"
      :to="`/collections/${collection.id}`"
      v-bind="tipFor(collection.title)"
      class="rail-nav rail-link flex h-[30px] items-center justify-between rounded-sm px-2.5 py-[7px] hover:bg-surface/60"
    >
      <span class="flex items-center gap-2.5">
        <span
          class="size-2 shrink-0 rounded-full"
          :style="{ backgroundColor: dotColorFor(collection.id) }"
          aria-hidden="true"
        />
        <span class="rail-label truncate text-sm-md text-fg-secondary">{{ collection.title }}</span>
      </span>
      <span class="rail-label text-xs text-fg-tertiary">{{ collection.itemCount }}</span>
    </NuxtLink>

    <div class="h-2" />

    <div class="rail-label flex items-center justify-between px-1">
      <UiSectionLabel label="Tags" />
      <NuxtLink to="/tags" aria-label="Manage tags" class="text-fg-tertiary hover:text-fg">
        <Icon name="lucide:settings-2" :size="14" />
      </NuxtLink>
    </div>

    <NuxtLink
      v-for="tag in library.tags"
      :key="tag.slug"
      :to="`/?tag=${tag.slug}`"
      v-bind="tipFor(`#${tag.label}`)"
      class="rail-nav rail-link flex h-[30px] items-center justify-between rounded-sm px-2.5 py-[7px] hover:bg-surface/60"
    >
      <span class="flex items-center gap-2">
        <Icon name="lucide:hash" :size="14" class="shrink-0 text-fg-tertiary" />
        <span class="rail-label text-sm-md text-fg-secondary">{{ tag.label }}</span>
      </span>
      <span class="rail-label text-xs text-fg-tertiary">{{ tag.count }}</span>
    </NuxtLink>

    <div class="h-1.5" />
    <div class="h-px bg-border-soft" />

    <NuxtLink
      v-for="nav in secondaryNav"
      :key="nav.label"
      :to="nav.to"
      v-bind="tipFor(nav.label)"
      class="rail-nav rail-link flex h-8 items-center gap-2.5 rounded-sm px-2.5 py-2 text-fg-secondary hover:bg-surface/60 hover:text-fg"
    >
      <Icon :name="nav.icon" :size="16" class="shrink-0" />
      <span class="rail-label text-sm-md">{{ nav.label }}</span>
    </NuxtLink>

    <div class="h-px bg-border-soft" />

    <div class="mt-auto flex items-center gap-2.5 px-2.5 py-1.5">
      <span class="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-text">M</span>
      <span class="rail-label flex min-w-0 flex-col gap-px">
        <span class="truncate text-sm font-medium text-fg">{{ auth.displayName }}</span>
        <span class="truncate text-2xs-plus text-fg-tertiary">Personal library</span>
      </span>
    </div>
  </aside>

  <!-- Teleported so the clipped shell can't cut the tooltip off. Keeping it
       inside the single root lets the layout's class attribute inherit. -->
  <Teleport to="body">
    <div v-if="tip" class="rail-tip" :class="{ 'is-instant': instant }" :style="{ top: `${tip.top}px` }" role="tooltip">
      {{ tip.label }}
    </div>
  </Teleport>
</div>
</template>
