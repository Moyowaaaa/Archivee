<script setup lang="ts">
import UiButton from '~/components/ui/UiButton.vue'

const saveDialog = useSaveDialogStore()
const { openMobile } = useSidebar()
</script>

<template>
  <header class="flex items-center justify-between px-4 py-3.5"><button type="button" aria-label="Open library navigation" class="pressable -ml-1 mr-1 flex size-9 items-center justify-center rounded-sm text-fg-secondary transition-colors duration-150 ease-out hover:text-fg" @click="openMobile"><Icon name="lucide:panel-left-open" :size="18" /></button>
    <NuxtLink to="/" class="flex items-center gap-2">
      <span class="flex size-7 items-center justify-center rounded-[7px] bg-accent">
        <Icon name="lucide:archive" :size="15" class="text-on-accent" />
      </span>
      <span class="text-md font-semibold text-fg">Archive</span>
    </NuxtLink>
    <div class="flex items-center gap-2">
      <NuxtLink
        to="/search"
        aria-label="Search"
        class="text-fg-secondary transition-colors hover:text-fg"
      >
        <Icon name="lucide:search" :size="18" />
      </NuxtLink>
      <UiButton variant="accent" size="pill" class="gap-[5px] px-3 py-2" @click="saveDialog.show()">
        <Icon name="lucide:plus" :size="14" />
        Save
      </UiButton>
    </div>
  </header>
</template>
