<script setup lang="ts">
import UiDialog from '~/components/ui/UiDialog.vue'
import UiButton from '~/components/ui/UiButton.vue'
import { COVER_COLORS, COLLECTION_ICONS } from '~/stores/create-collection'

const create = useCreateCollectionStore()

// Computed bridge to the store: Reka's close paths write back through this
// setter, so every close route lands in create.hide().
const dialogOpen = computed({
  get: () => create.open,
  set: (value: boolean) => {
    if (value) create.open = true
    else create.hide()
  }
})

function onSubmit() {
  create.submit()
}
</script>

<template>
  <UiDialog v-model:open="dialogOpen" title="New collection">
    <form class="flex flex-col gap-[18px]" @submit.prevent="onSubmit">
      <p class="text-sm text-fg-secondary">
        A shelf for things that belong together. You can rename or delete it anytime.
      </p>

      <div class="flex flex-col gap-1.5">
        <label for="collection-name" class="text-xs font-semibold text-fg-secondary">Name</label>
        <input
          id="collection-name"
          v-model="create.name"
          type="text"
          autocomplete="off"
          placeholder="e.g. Design Systems — Q1"
          class="w-full rounded-sm border-[1.5px] border-accent bg-surface px-3 py-[11px] text-sm-md text-fg placeholder:text-fg-tertiary focus:outline-none"
        >
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="collection-desc" class="text-xs font-semibold text-fg-secondary">Description · optional</label>
        <textarea
          id="collection-desc"
          v-model="create.description"
          rows="2"
          placeholder="What belongs in this shelf?"
          class="w-full resize-none rounded-sm border border-border bg-surface px-3 py-[11px] text-sm-md text-fg placeholder:text-fg-tertiary focus:border-accent focus:outline-none"
        />
      </div>

      <div class="flex flex-col gap-2">
        <span class="text-xs font-semibold text-fg-secondary">Cover colour</span>
        <div class="flex gap-2" role="radiogroup" aria-label="Cover colour">
          <button
            v-for="color in COVER_COLORS"
            :key="color"
            type="button"
            role="radio"
            :aria-checked="create.color === color"
            :aria-label="`Cover colour ${color}`"
            class="pressable flex size-8 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            :style="{ backgroundColor: color }"
            @click="create.color = color"
          >
            <Icon v-if="create.color === color" name="lucide:check" :size="16" class="text-white" />
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <span class="text-xs font-semibold text-fg-secondary">Icon</span>
        <div class="flex gap-2" role="radiogroup" aria-label="Icon">
          <button
            v-for="icon in COLLECTION_ICONS"
            :key="icon"
            type="button"
            role="radio"
            :aria-checked="create.icon === icon"
            :aria-label="`Icon ${icon}`"
            class="pressable flex size-10 items-center justify-center rounded-[8px] border bg-sidebar transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            :class="create.icon === icon ? 'border-accent text-accent-text' : 'border-border text-fg-secondary hover:text-fg'"
            @click="create.icon = icon"
          >
            <Icon :name="`lucide:${icon}`" :size="18" />
          </button>
        </div>
      </div>

      <div class="flex gap-2" role="radiogroup" aria-label="Visibility">
        <button
          type="button"
          role="radio"
          :aria-checked="create.visibility === 'private'"
          class="pressable flex flex-1 items-center gap-2 rounded-sm border px-3 py-2.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          :class="create.visibility === 'private' ? 'border-accent bg-accent-soft font-semibold text-accent-text' : 'border-border bg-surface text-fg-secondary hover:text-fg'"
          @click="create.visibility = 'private'"
        >
          <Icon name="lucide:lock" :size="15" :class="create.visibility === 'private' ? 'text-accent-text' : 'text-fg-secondary'" />
          Private — only you
        </button>
        <button
          type="button"
          role="radio"
          :aria-checked="create.visibility === 'shared'"
          class="pressable flex flex-1 items-center gap-2 rounded-sm border px-3 py-2.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          :class="create.visibility === 'shared' ? 'border-accent bg-accent-soft font-semibold text-accent-text' : 'border-border bg-surface text-fg-secondary hover:text-fg'"
          @click="create.visibility = 'shared'"
        >
          <Icon name="lucide:users" :size="15" :class="create.visibility === 'shared' ? 'text-accent-text' : 'text-fg-secondary'" />
          Shared with team
        </button>
      </div>

      <div class="flex items-center justify-between">
        <span class="text-xs text-fg-tertiary">You can add items right after</span>
        <div class="flex gap-2">
          <UiButton type="button" variant="outline" size="md" @click="create.hide()">Cancel</UiButton>
          <UiButton type="submit" variant="accent" size="md" :disabled="!create.canCreate">
            <Icon name="lucide:plus" :size="14" />
            Create collection
          </UiButton>
        </div>
      </div>
    </form>
  </UiDialog>
</template>
