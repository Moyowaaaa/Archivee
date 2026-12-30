<script setup lang="ts">
import type { Item } from '~/types/library'

const props = defineProps<{ item: Item; collectionId?: string }>()
const emit = defineEmits<{ deleted: [] }>()
const library = useLibraryStore()
const queryMutations = useSavedItemMutations()
const organize = useOrganizeItemStore()
const { open, toggle, close, triggerRef, menuRef, menuStyle } = usePopupMenu()
const busy = ref(false)

async function visit() {
  close()
  await library.visitItem(props.item.id)
  if (import.meta.client) window.open(props.item.url, '_blank', 'noopener,noreferrer')
}

async function toggleArchive() {
  close()
  busy.value = true
  try {
    await library.toggleArchived(props.item.id, props.item.isArchived)
    await queryMutations.invalidate(props.item.id)
  } finally { busy.value = false }
}

async function remove() {
  close()
  const confirmed = await useConfirmDialogStore().askTrash(props.item)
  if (!confirmed) return
  await queryMutations.invalidate(props.item.id)
  emit('deleted')
}

function organizeItem() {
  close()
  organize.show(props.item)
}

async function removeFromCollection() {
  if (!props.collectionId) return
  close()
  busy.value = true
  try {
    const ok = await library.removeFromCollection(props.collectionId, props.item.id)
    if (ok) emit('deleted')
  } finally { busy.value = false }
}

function toggleFavourite() {
  library.toggleFavourite(props.item.id, props.item.favourite)
  close()
}
</script>

<template>
  <div ref="triggerRef" class="relative">
    <UiIconButton
      icon="lucide:ellipsis"
      label="More actions"
      :disabled="busy"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click.stop="toggle"
    />
    <Teleport to="body">
      <div
        v-if="open"
        ref="menuRef"
        class="fixed z-40 flex min-w-[170px] flex-col rounded-md border border-border bg-surface p-1 shadow-lg"
        :style="menuStyle"
        role="menu"
        @click.stop
      >
        <button type="button" class="item-action" role="menuitem" @click="visit">
          <Icon name="lucide:external-link" :size="14" /> Open original
        </button>
        <button type="button" class="item-action" role="menuitem" @click="toggleFavourite">
          <Icon name="lucide:star" :size="14" /> {{ item.favourite ? 'Remove favourite' : 'Add favourite' }}
        </button>
        <button type="button" class="item-action" role="menuitem" @click="toggleArchive">
          <Icon :name="item.isArchived ? 'lucide:archive-restore' : 'lucide:archive'" :size="14" />
          {{ item.isArchived ? 'Unarchive' : 'Archive' }}
        </button>
        <button type="button" class="item-action" role="menuitem" @click="organizeItem">
          <Icon name="lucide:folder-input" :size="14" /> Organize
        </button>
        <button v-if="collectionId" type="button" class="item-action" role="menuitem" @click="removeFromCollection">
          <Icon name="lucide:folder-minus" :size="14" /> Remove from collection
        </button>
        <button type="button" class="item-action item-action-danger" role="menuitem" @click="remove">
          <Icon name="lucide:trash-2" :size="14" /> Move to trash
        </button>
      </div>
    </Teleport>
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
