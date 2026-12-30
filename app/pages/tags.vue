<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import UiButton from '~/components/ui/UiButton.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'

useHead({ title: 'Tags' })

const library = useLibraryStore()
const confirm = useConfirmDialogStore()
const newName = ref('')
const creating = ref(false)
const editingId = ref('')
const editingName = ref('')
const error = ref('')

async function createTag() {
  const name = newName.value.trim()
  if (!name) return
  creating.value = true
  error.value = ''
  try {
    await library.ensureTag(name)
    newName.value = ''
  } catch (cause: any) {
    error.value = cause?.message ?? 'Unable to create this tag.'
  } finally {
    creating.value = false
  }
}

function startRename(id: string, label: string) {
  editingId.value = id
  editingName.value = label
}

async function saveRename() {
  if (!editingId.value || !editingName.value.trim()) return
  try {
    await library.renameTag(editingId.value, editingName.value)
    editingId.value = ''
  } catch (cause: any) {
    error.value = cause?.message ?? 'Unable to rename this tag.'
  }
}

async function removeTag(tag: { id: string; label: string }) {
  await confirm.askDeleteTag(tag)
}
</script>

<template>
  <div>
    <AppTopbar title="Tags" :count="library.tags.length" />

    <div class="flex max-w-[760px] flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <form class="flex gap-2" @submit.prevent="createTag">
        <input
          v-model="newName"
          type="text"
          autocomplete="off"
          placeholder="New tag"
          class="min-w-0 flex-1 rounded-sm border border-border bg-surface px-3 py-[11px] text-sm-md text-fg placeholder:text-fg-tertiary focus:border-accent focus:outline-none"
        >
        <UiButton type="submit" variant="accent" size="md" :disabled="!newName.trim() || creating">
          {{ creating ? 'Adding…' : 'Add tag' }}
        </UiButton>
      </form>

      <p v-if="error" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
        {{ error }}
      </p>

      <div v-if="library.tags.length" class="overflow-hidden rounded-md border border-border bg-surface">
        <div
          v-for="(tag, i) in library.tags"
          :key="tag.id"
          class="flex items-center gap-3 px-4 py-[13px] max-md:flex-col max-md:items-stretch"
          :class="i > 0 ? 'border-t border-border-soft' : ''"
        >
          <div class="flex min-w-0 flex-1 items-center gap-2.5">
            <Icon name="lucide:hash" :size="14" class="shrink-0 text-fg-tertiary" />
            <form v-if="editingId === tag.id" class="flex min-w-0 flex-1 gap-2" @submit.prevent="saveRename">
              <input
                v-model="editingName"
                type="text"
                class="min-w-0 flex-1 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-sm-md text-fg focus:border-accent focus:outline-none"
              >
              <UiButton type="submit" variant="accent" size="sm">Save</UiButton>
              <UiButton type="button" variant="outline" size="sm" @click="editingId = ''">Cancel</UiButton>
            </form>
            <template v-else>
              <NuxtLink :to="`/?tag=${tag.slug}`" class="truncate text-sm-md font-medium text-fg hover:underline">
                {{ tag.label }}
              </NuxtLink>
              <span class="text-xs text-fg-tertiary">{{ tag.count }}</span>
            </template>
          </div>
          <div v-if="editingId !== tag.id" class="flex shrink-0 items-center gap-2 max-md:justify-end">
            <UiButton variant="outline" size="sm" @click="startRename(tag.id, tag.label)">Rename</UiButton>
            <UiButton
              variant="outline"
              size="sm"
              class="border-danger/40 bg-danger-bg text-danger hover:border-danger hover:text-danger"
              @click="removeTag(tag)"
            >
              Delete
            </UiButton>
          </div>
        </div>
      </div>

      <UiEmptyState
        v-else
        icon="lucide:hash"
        title="No tags yet."
        description="Add a tag here, or attach one while organizing a saved item."
      />
    </div>
  </div>
</template>
