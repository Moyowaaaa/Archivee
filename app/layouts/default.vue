<script setup lang="ts">
import AppSidebar from '~/components/layout/AppSidebar.vue'

const saveDialog = useSaveDialogStore()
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
</script>

<template>
  <div class="flex h-dvh overflow-hidden bg-bg text-fg">
    <Transition name="scrim"><div v-if="mobileOpen" class="sidebar-scrim" aria-hidden="true" @click="closeMobile" /></Transition>
<AppSidebar />

    <div class="flex min-w-0 flex-1 flex-col overflow-y-auto">
      <MobileTopbar class="lg:hidden" />
      <main class="flex-1 pb-20 lg:pb-0">
        <slot />
      </main>
    </div>

    <MobileTabBar class="lg:hidden" />
    <SaveUrlDialog />
    <CreateCollectionDialog />
  </div>
</template>
