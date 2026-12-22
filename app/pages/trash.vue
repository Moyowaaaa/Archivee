<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import UiButton from '~/components/ui/UiButton.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import { api } from '~/lib/api'
import type { Item } from '~/types/library'

useHead({ title: 'Trash' })

const library = useLibraryStore()
const confirm = useConfirmDialogStore()

const items = ref<Item[]>([])
const loading = ref(true)
const error = ref('')

async function loadTrash() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.savedItems.trash()
    items.value = result.data.map(mapApiItem)
  } catch (cause: any) {
    error.value = cause?.message ?? 'Unable to load trash.'
  } finally {
    loading.value = false
  }
}

async function restore(item: Item) {
  const restored = await library.restoreItem(item.id)
  if (restored) items.value = items.value.filter(candidate => candidate.id !== item.id)
}

async function purge(item: Item) {
  const confirmed = await confirm.askPurge(item)
  if (confirmed) items.value = items.value.filter(candidate => candidate.id !== item.id)
}

onMounted(() => { void loadTrash() })
</script>

<template>
  <div>
    <AppTopbar title="Trash" :count="items.length" />
    <div class="flex max-w-[760px] flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <p class="text-sm-md text-fg-secondary">
        Items stay here until you restore them or delete them forever.
      </p>

      <div v-if="loading" class="flex items-center justify-center rounded-md border border-border bg-surface px-6 py-12 text-sm text-fg-tertiary">
        <Icon name="lucide:loader-circle" :size="16" class="mr-2 animate-spin" />
        Loading trash…
      </div>

      <p v-else-if="error" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
        {{ error }}
      </p>

      <div v-else-if="items.length" class="overflow-hidden rounded-md border border-border bg-surface">
        <div
          v-for="(item, i) in items"
          :key="item.id"
          class="flex items-center gap-3 px-4 py-[13px] max-md:flex-col max-md:items-stretch"
          :class="i > 0 ? 'border-t border-border-soft' : ''"
        >
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <UiFaviconTile :domain="item.siteName" :size="30" />
            <div class="flex min-w-0 flex-col gap-0.5">
              <span class="truncate text-base font-medium text-fg">{{ item.title }}</span>
              <span class="truncate text-xs text-fg-tertiary">
                {{ item.siteName }}
                <template v-if="item.deletedAt"> · Moved {{ formatRelative(item.deletedAt) }}</template>
              </span>
            </div>
          </div>
          <div class="flex shrink-0 items-center gap-2 max-md:justify-end">
            <UiButton variant="outline" size="sm" @click="restore(item)">Restore</UiButton>
            <UiButton
              variant="outline"
              size="sm"
              class="border-danger/40 bg-danger-bg text-danger hover:border-danger hover:text-danger"
              @click="purge(item)"
            >
              <Icon name="lucide:trash-2" :size="13" />
              Delete forever
            </UiButton>
          </div>
        </div>
      </div>

      <UiEmptyState
        v-else
        icon="lucide:inbox"
        title="Trash is empty — nothing to restore."
        description="Items you move to trash will rest here until you restore or delete them."
      />
    </div>
  </div>
</template>
