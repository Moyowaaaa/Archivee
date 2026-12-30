<script setup lang="ts">
import CoverArt from '~/components/collection/CoverArt.vue'
import type { Collection } from '~/types/library'

const props = defineProps<{ collection: Collection }>()
const createCollection = useCreateCollectionStore()
const confirm = useConfirmDialogStore()
const { open: menuOpen, toggle, close, triggerRef, menuRef, menuStyle } = usePopupMenu()

async function remove() {
  close()
  await confirm.askDeleteCollection(props.collection)
}
</script>

<template>
  <article class="relative flex flex-col overflow-hidden rounded-md border border-border bg-surface transition-colors hover:border-fg-tertiary/40">
    <div ref="triggerRef" class="absolute right-3 top-3 z-10">
      <UiIconButton
        icon="lucide:ellipsis"
        label="Collection actions"
        aria-haspopup="menu"
        :aria-expanded="menuOpen"
        @click.stop="toggle"
      />
      <Teleport to="body">
        <div
          v-if="menuOpen"
          ref="menuRef"
          class="fixed z-40 flex min-w-[150px] flex-col rounded-md border border-border bg-surface p-1 shadow-lg"
          :style="menuStyle"
          role="menu"
          @click.stop
        >
          <button type="button" class="item-action" role="menuitem" @click="createCollection.showEdit(collection); close()">
            <Icon name="lucide:pencil" :size="14" /> Edit
          </button>
          <button type="button" class="item-action item-action-danger" role="menuitem" @click="remove">
            <Icon name="lucide:trash-2" :size="14" /> Delete
          </button>
        </div>
      </Teleport>
    </div>
    <NuxtLink :to="`/collections/${collection.id}`" class="flex flex-col">
      <CoverArt
        :kicker="collection.coverKicker"
        :line="collection.coverLine"
        :variant="collection.coverVariant"
        size="sm"
      />
      <div class="flex flex-col gap-1.5 px-4 pt-4 pb-4">
        <span class="text-md font-semibold text-fg">{{ collection.title }}</span>
        <span class="text-sm text-fg-secondary">{{ collection.description }}</span>
        <span class="text-xs text-fg-tertiary">
          {{ collection.itemCount }} items · Updated {{ formatRelative(collection.updatedAt) }}
        </span>
      </div>
    </NuxtLink>
  </article>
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
