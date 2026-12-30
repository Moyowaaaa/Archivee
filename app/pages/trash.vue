<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import UiButton from '~/components/ui/UiButton.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import TrashPageSkeleton from '~/components/skeleton/TrashPageSkeleton.vue'
import { api } from '~/lib/api'
import type { Item } from '~/types/library'

useHead({ title: 'Trash' })

/** Matches the API's retention window. */
const RETENTION_DAYS = 30

function daysLeft(deletedAt: string) {
  const remaining = Math.ceil((Date.parse(deletedAt) + RETENTION_DAYS * 86_400_000 - Date.now()) / 86_400_000)
  if (remaining <= 0) return 'Deletes soon'
  return remaining === 1 ? '1 day left' : `${remaining} days left`
}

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

async function emptyTrash() {
  if (await confirm.askEmptyTrash()) items.value = []
}

onMounted(() => { void loadTrash() })
</script>

<template>
  <div>
    <AppTopbar title="Trash" :count="items.length" />
    <div class="flex max-w-[760px] flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <div class="flex items-center justify-between gap-4 max-md:flex-col max-md:items-stretch">
        <p class="text-sm-md text-fg-secondary">
          Items are deleted forever after {{ RETENTION_DAYS }} days in the trash.
        </p>
        <UiButton
          v-if="items.length"
          variant="outline"
          size="sm"
          class="shrink-0 border-danger/40 bg-danger-bg text-danger hover:border-danger hover:text-danger max-md:self-end"
          @click="emptyTrash"
        >
          Empty trash
        </UiButton>
      </div>

      <TrashPageSkeleton v-if="loading" />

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
                <template v-if="item.deletedAt"> · Moved {{ formatRelative(item.deletedAt) }} · {{ daysLeft(item.deletedAt) }}</template>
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
        description="Items you move to trash rest here for 30 days, so you can restore them."
      />
    </div>
  </div>
</template>
