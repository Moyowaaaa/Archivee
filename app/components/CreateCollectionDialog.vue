<script setup lang="ts">
import UiDialog from '~/components/ui/UiDialog.vue'
import UiButton from '~/components/ui/UiButton.vue'
import { COVER_COLORS } from '~/stores/create-collection'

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

async function onSubmit() {
  await create.submit()
}
</script>

<template>
  <UiDialog v-model:open="dialogOpen" :title="create.dialogTitle">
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

      <div class="flex items-center justify-between">
        <span class="text-xs text-fg-tertiary">{{ create.mode === 'edit' ? 'Saved items stay in this shelf' : 'You can add items right after' }}</span>
        <div class="flex gap-2">
          <UiButton type="button" variant="outline" size="md" @click="create.hide()">Cancel</UiButton>
          <UiButton type="submit" variant="accent" size="md" :disabled="!create.canCreate || create.submitting">
            <Icon v-if="create.mode === 'create'" name="lucide:plus" :size="14" />
            {{ create.submitLabel }}
          </UiButton>
        </div>
      </div>
      <p v-if="create.error" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
        {{ create.error }}
      </p>
    </form>
  </UiDialog>
</template>
