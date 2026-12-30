<script setup lang="ts">
import AppSidebar from '~/components/layout/AppSidebar.vue'
import UiToastHost from '~/components/ui/UiToastHost.vue'

const saveDialog = useSaveDialogStore()
const library = useLibraryStore()
const { mobileOpen, closeMobile } = useSidebar()

// ⌘K / Ctrl-K opens the save dialog from anywhere.
function onKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
    e.preventDefault()
    saveDialog.show()
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    navigateTo('/search')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
onMounted(() => { void library.initialize() })
</script>

<template>
  <div class="flex h-dvh overflow-hidden bg-bg text-fg">
    <Transition name="scrim"><div v-if="mobileOpen" class="sidebar-scrim" aria-hidden="true" @click="closeMobile" /></Transition>
<AppSidebar />

    <div class="flex min-w-0 flex-1 flex-col overflow-y-auto">
      <MobileTopbar class="lg:hidden" />
      <div v-if="library.error" class="flex items-center justify-between gap-3 border-b border-danger/20 bg-danger-bg px-5 py-2.5 text-xs text-danger max-md:px-4">
        <span>{{ library.error }}</span>
        <button type="button" class="font-semibold underline" @click="library.retry()">Retry</button>
      </div>
      <main class="flex-1 pb-20 lg:pb-0">
        <slot />
      </main>
    </div>

    <MobileTabBar class="lg:hidden" />
    <SaveUrlDialog />
    <CreateCollectionDialog />
    <OrganizeItemDialog />
    <ConfirmDialog />
    <UiToastHost />
  </div>
</template>
