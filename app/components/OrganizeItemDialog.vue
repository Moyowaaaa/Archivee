<script setup lang="ts">
import UiDialog from '~/components/ui/UiDialog.vue'
import UiButton from '~/components/ui/UiButton.vue'

const organize = useOrganizeItemStore()
const library = useLibraryStore()

const dialogOpen = computed({
  get: () => organize.open,
  set: (value: boolean) => {
    if (value) organize.open = true
    else organize.hide()
  }
})
</script>

<template>
  <UiDialog v-model:open="dialogOpen" title="Organize item" width="520px">
    <form class="flex flex-col gap-[18px]" @submit.prevent="organize.submit()">
      <p class="text-sm text-fg-secondary">
        Choose the shelves and tags for “{{ organize.itemTitle }}”.
      </p>

      <div class="flex flex-col gap-2">
        <span class="text-xs font-semibold text-fg-secondary">Collections</span>
        <p v-if="!library.collections.length" class="text-xs text-fg-tertiary">
          No collections yet. Create one from the sidebar, then add this item.
        </p>
        <label
          v-for="collection in library.collections"
          :key="collection.id"
          class="flex cursor-pointer items-center gap-2.5 rounded-sm px-2 py-1.5 hover:bg-sidebar/60"
        >
          <input
            type="checkbox"
            class="size-3.5 accent-[var(--accent)]"
            :checked="organize.collectionIds.includes(collection.id)"
            @change="organize.toggleCollection(collection.id)"
          >
          <span class="text-sm-md text-fg">{{ collection.title }}</span>
        </label>
      </div>

      <div class="flex flex-col gap-2">
        <span class="text-xs font-semibold text-fg-secondary">Tags</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="tag in library.tags"
            :key="tag.id"
            type="button"
            @click="organize.toggleTag(tag.id)"
          >
            <UiChip :tone="organize.tagIds.includes(tag.id) ? 'accent' : 'outline'" size="sm">
              #{{ tag.label }}
            </UiChip>
          </button>
        </div>
        <input
          v-model="organize.newTagName"
          type="text"
          autocomplete="off"
          placeholder="Add a new tag"
          class="w-full rounded-sm border border-border bg-surface px-3 py-[11px] text-sm-md text-fg placeholder:text-fg-tertiary focus:border-accent focus:outline-none"
        >
      </div>

      <p v-if="organize.error" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
        {{ organize.error }}
      </p>

      <div class="flex items-center justify-end gap-2">
        <UiButton type="button" variant="outline" size="md" :disabled="organize.submitting" @click="organize.hide()">
          Cancel
        </UiButton>
        <UiButton type="submit" variant="accent" size="md" :disabled="organize.submitting">
          {{ organize.submitting ? 'Saving…' : 'Save' }}
        </UiButton>
      </div>
    </form>
  </UiDialog>
</template>
