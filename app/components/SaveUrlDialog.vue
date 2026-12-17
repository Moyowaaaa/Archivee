<script setup lang="ts">
import UiDialog from '~/components/ui/UiDialog.vue'
import UiSelect from '~/components/ui/UiSelect.vue'
import UiButton from '~/components/ui/UiButton.vue'

const save = useSaveDialogStore()
const library = useLibraryStore()

const collectionOptions = computed(() => [
  { value: 'inbox', label: 'Inbox' },
  ...library.collections.map(c => ({ value: c.id, label: c.title }))
])

// Save is enabled as soon as there is a plausible URL — submitting while
// metadata is still loading is fine and must not silently do nothing.
const canSave = computed(() => save.isValidUrl(save.url) && save.state !== 'saving')

// Computed bridge to the store: Reka's close paths write back through this
// setter, so every close route lands in save.hide().
const dialogOpen = computed({
  get: () => save.open,
  set: (value: boolean) => {
    if (value) save.open = true
    else save.hide()
  }
})

watch(() => save.open, (isOpen) => {
  if (isOpen && !save.collectionId) save.collectionId = 'inbox'
})

async function onSubmit() {
  // The store always closes the dialog on submit. An invalid URL is the one
  // case that keeps it open, so the user can correct it.
  await save.submit()
}
</script>

<template>
  <UiDialog v-model:open="dialogOpen" title="Save to Archive">
    <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
      <label class="flex items-center gap-2 rounded-sm border-[1.5px] bg-surface px-3.5 py-3 transition-colors"
        :class="save.state === 'error' ? 'border-danger' : 'border-accent'">
        <span class="sr-only">URL</span>
        <Icon
          name="lucide:link"
          :size="15"
          :class="save.state === 'error' ? 'text-danger' : 'text-accent-text'"
        />
        <input
          v-model="save.url"
          type="url"
          inputmode="url"
          autocomplete="off"
          spellcheck="false"
          placeholder="https://…"
          class="w-full bg-transparent text-sm-md text-fg placeholder:text-fg-tertiary focus:outline-none"
          @input="save.fetchMetadata()"
        >
        <Icon
          v-if="save.state === 'fetching'"
          name="lucide:loader-circle"
          :size="15"
          class="animate-spin text-fg-tertiary"
        />
      </label>

      <div
        v-if="save.preview"
        class="flex gap-3.5 rounded-md bg-sidebar p-3.5 animate-in fade-in-0 duration-200"
      >
        <div class="flex w-[120px] shrink-0 flex-col justify-center rounded-[6px] bg-cover-paper p-3.5">
          <span class="font-serif text-md italic text-cover-ink">“{{ save.preview.kind }}…”</span>
        </div>
        <div class="flex min-w-0 flex-col gap-1">
          <span class="text-sm-md font-semibold text-fg">{{ save.preview.title }}</span>
          <span class="text-xs text-success">
            {{ save.preview.siteName }} · ready to save
          </span>
        </div>
      </div>

      <div v-else-if="save.state === 'idle'" class="rounded-md bg-sidebar px-3.5 py-3">
        <p class="text-xs text-fg-tertiary">Paste a link and Archive will save it now, then fetch its metadata safely.</p>
      </div>

      <div class="flex gap-2">
        <UiSelect
          v-model="save.collectionId"
          :options="collectionOptions"
          variant="input"
          placeholder="Collection"
          class="flex-1"
        />
        <label class="flex flex-1 items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2.5">
          <Icon name="lucide:tag" :size="14" class="text-fg-tertiary" />
          <input
            v-model="save.tagsText"
            type="text"
            placeholder="Add tags…"
            class="w-full bg-transparent text-sm text-fg placeholder:text-fg-tertiary focus:outline-none"
          >
        </label>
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
      class="flex items-center gap-2.5 rounded-sm border border-danger bg-danger-bg px-4 py-3 animate-in fade-in-0 slide-in-from-top-1 duration-200"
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
