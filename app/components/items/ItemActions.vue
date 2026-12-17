<script setup lang="ts">
import type { Item } from '~/types/library'

const props = defineProps<{ item: Item }>()
const emit = defineEmits<{ deleted: [] }>()
const library = useLibraryStore()
const open = ref(false)
const busy = ref(false)

async function visit() {
  open.value = false
  await library.visitItem(props.item.id)
  if (import.meta.client) window.open(props.item.url, '_blank', 'noopener,noreferrer')
}

async function toggleArchive() {
  open.value = false
  busy.value = true
  try { await library.toggleArchived(props.item.id) } finally { busy.value = false }
}

async function remove() {
  if (import.meta.client && !window.confirm('Delete this saved item permanently?')) return
  open.value = false
  busy.value = true
  try {
    if (await library.removeItem(props.item.id)) emit('deleted')
  } finally { busy.value = false }
}
</script>

<template>
  <div class="relative">
    <UiIconButton icon="lucide:ellipsis" label="More actions" :disabled="busy" @click.stop="open = !open" />
    <div
      v-if="open"
      class="absolute right-0 top-full z-30 mt-1 flex min-w-[170px] flex-col rounded-md border border-border bg-surface p-1 shadow-lg"
      @click.stop
    >
      <button type="button" class="item-action" @click="visit">
        <Icon name="lucide:external-link" :size="14" /> Open original
      </button>
      <button type="button" class="item-action" @click="library.toggleFavourite(item.id); open = false">
        <Icon name="lucide:star" :size="14" /> {{ item.favourite ? 'Remove favourite' : 'Add favourite' }}
      </button>
      <button type="button" class="item-action" @click="toggleArchive">
        <Icon :name="item.isArchived ? 'lucide:archive-restore' : 'lucide:archive'" :size="14" />
        {{ item.isArchived ? 'Unarchive' : 'Archive' }}
      </button>
      <button type="button" class="item-action item-action-danger" @click="remove">
        <Icon name="lucide:trash-2" :size="14" /> Delete permanently
      </button>
    </div>
  </div>
</template>

<style scoped>
.item-action {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  border-radius: 0.25rem;
  padding: 0.55rem 0.65rem;
  color: var(--text);
  font-size: 0.75rem;
  text-align: left;
}
.item-action:hover { background: var(--sidebar); }
.item-action-danger { color: var(--danger); }
</style>
