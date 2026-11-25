<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'

useHead({ title: 'Trash' })
</script>

<template>
  <div>
    <AppTopbar title="Trash" />
    <div class="flex max-w-[760px] flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <UiEmptyState
        icon="lucide:inbox"
        title="Trash is empty — nothing to restore."
        description="Deleted items rest here for 30 days."
      />
    </div>
  </div>
</template>
