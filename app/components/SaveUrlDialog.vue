<script setup lang="ts">
import UiDialog from '~/components/ui/UiDialog.vue'
import UiSelect from '~/components/ui/UiSelect.vue'
import UiButton from '~/components/ui/UiButton.vue'
import SavePreviewSkeleton from '~/components/skeleton/SavePreviewSkeleton.vue'

const save = useSaveDialogStore()
const library = useLibraryStore()
const urlInput = ref<HTMLInputElement | null>(null)

function focusUrl(event?: Event) {
  event?.preventDefault()
  urlInput.value?.focus()
}

const collectionOptions = computed(() => [
  { value: 'inbox', label: 'Inbox' },
  ...library.collections.map(c => ({ value: c.id, label: c.title }))
])

const canSave = computed(() =>
  save.isValidUrl(save.url)
  && save.state !== 'saving'
  && (!save.creatingCollection || save.newCollectionName.trim().length > 0)
)

const dialogOpen = computed({
  get: () => save.open,
  set: (value: boolean) => {
    if (value) save.open = true
    else save.hide()
  }
})

const previewThumb = computed(() => {
  const title = save.preview?.title?.trim()
  if (!title) return 'Link'
  const words = title.split(/\s+/).filter(Boolean)
  return words[words.length - 1] ?? title
})

const previewMeta = computed(() => {
  if (!save.preview) return ''
  const parts = [save.preview.siteName, save.preview.kind]
  if (save.preview.readMinutes) parts.push(`${save.preview.readMinutes} min`)
  const summary = parts.filter(Boolean).join(' · ')
  return save.preview.fetched
    ? `${summary} — metadata fetched ✓`
    : `${summary} — preview unavailable, you can still save`
})

watch(() => save.open, (isOpen) => {
  if (!isOpen) return
  if (!save.collectionId) save.collectionId = 'inbox'
  nextTick(() => urlInput.value?.focus())
})

function startCreateCollection() {
  save.creatingCollection = true
  save.newCollectionName = ''
  save.errorMessage = ''
  if (save.state === 'error') save.state = save.preview ? 'ready' : 'idle'
}

function useExistingCollection() {
  save.creatingCollection = false
  save.newCollectionName = ''
  if (!save.collectionId) save.collectionId = 'inbox'
}

async function onSubmit() {
  await save.submit()
}
</script>

<template>
  <UiDialog v-model:open="dialogOpen" title="Save to Archive" @open-auto-focus="focusUrl">
    <form class="flex flex-col gap-3.5" @submit.prevent="onSubmit">
      <label
        class="flex items-center gap-2 rounded-sm border-[1.5px] bg-surface px-3.5 py-3 transition-colors"
        :class="save.state === 'error' ? 'border-danger' : 'border-accent'"
      >
        <span class="sr-only">URL</span>
        <Icon
          name="lucide:link"
          :size="15"
          :class="save.state === 'error' ? 'text-danger' : 'text-accent-text'"
        />
        <input
          ref="urlInput"
          v-model="save.url"
          type="url"
          inputmode="url"
          autocomplete="off"
          spellcheck="false"
          placeholder="https://…"
          class="w-full bg-transparent text-sm-md text-fg placeholder:text-fg-tertiary focus:outline-none"
          @input="save.fetchMetadata()"
        >
      </label>

      <SavePreviewSkeleton v-if="save.state === 'fetching'" />

      <div
        v-else-if="save.preview"
        class="flex gap-3.5 rounded-md bg-sidebar p-3.5"
      >
        <div class="flex w-[120px] shrink-0 flex-col justify-center rounded-[6px] bg-art-6 p-3.5">
          <span class="truncate font-serif text-md italic text-white">{{ previewThumb }}</span>
        </div>
        <div class="flex min-w-0 flex-col gap-1">
          <span class="line-wrap text-sm-md font-semibold text-fg">{{ save.preview.title }}</span>
          <span class="text-xs" :class="save.preview.fetched ? 'text-success' : 'text-fg-tertiary'">{{ previewMeta }}</span>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-3">
          <span class="text-xs font-semibold text-fg-secondary">Save to</span>
          <button
            v-if="save.creatingCollection"
            type="button"
            class="text-xs font-medium text-accent-text hover:underline"
            @click="useExistingCollection"
          >
            Choose existing
          </button>
        </div>

        <div v-if="!save.creatingCollection" class="flex gap-2">
          <div class="min-w-0 flex-1">
            <UiSelect
              v-model="save.collectionId"
              :options="collectionOptions"
              variant="input"
              placeholder="Collection"
            />
          </div>
          <button
            type="button"
            class="pressable flex shrink-0 items-center gap-1.5 rounded-sm border border-accent bg-accent-soft px-3 py-2.5 text-sm font-semibold text-accent-text"
            @click="startCreateCollection"
          >
            <Icon name="lucide:plus" :size="14" />
            New…
          </button>
        </div>

        <div v-else class="flex flex-col gap-2 rounded-md bg-sidebar p-3.5">
          <label for="inline-collection-name" class="text-xs font-semibold text-fg-secondary">
            Create collection inline — no context switch
          </label>
          <input
            id="inline-collection-name"
            v-model="save.newCollectionName"
            type="text"
            autocomplete="off"
            placeholder="Collection name"
            class="w-full rounded-sm border-[1.5px] border-accent bg-surface px-3 py-2.5 text-sm text-fg placeholder:text-fg-tertiary focus:outline-none"
          >
        </div>
      </div>

      <div class="flex items-center justify-between">
        <span class="text-xs text-fg-tertiary">Press ⏎ to save instantly</span>
        <UiButton type="submit" variant="accent" size="lg" :disabled="!canSave">
          {{ save.state === 'saving' ? 'Saving…' : 'Save item' }}
        </UiButton>
      </div>
    </form>

    <div
      v-if="save.state === 'error'"
      class="flex items-center gap-2.5 rounded-sm border border-danger bg-danger-bg px-4 py-3"
      role="alert"
    >
      <Icon name="lucide:triangle-alert" :size="16" class="shrink-0 text-danger" />
      <p class="text-xs-md text-danger">
        {{ save.errorMessage }}
        <NuxtLink v-if="save.duplicateItemId" :to="`/items/${save.duplicateItemId}`" class="ml-1 font-semibold underline" @click="save.hide()">Open it</NuxtLink>
      </p>
    </div>
  </UiDialog>
</template>
