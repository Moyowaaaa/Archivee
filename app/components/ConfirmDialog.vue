<script setup lang="ts">
import UiDialog from '~/components/ui/UiDialog.vue'
import UiButton from '~/components/ui/UiButton.vue'

const confirm = useConfirmDialogStore()

const dialogOpen = computed({
  get: () => confirm.open,
  set: (value: boolean) => {
    if (value) confirm.open = true
    else confirm.hide()
  }
})
</script>

<template>
  <UiDialog v-model:open="dialogOpen" :title="confirm.title" width="440px">
    <div class="flex flex-col gap-[18px]">
      <p class="text-sm leading-[1.5] text-fg-secondary">
        {{ confirm.description }}
      </p>

      <p v-if="confirm.error" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
        {{ confirm.error }}
      </p>

      <div class="flex items-center justify-end gap-2">
        <UiButton type="button" variant="outline" size="md" :disabled="confirm.submitting" @click="confirm.hide()">
          Cancel
        </UiButton>
        <UiButton
          type="button"
          :variant="confirm.intent === 'purge' ? 'danger' : 'solid'"
          size="md"
          :disabled="confirm.submitting"
          @click="confirm.confirm()"
        >
          {{ confirm.submitting ? 'Working…' : confirm.confirmLabel }}
        </UiButton>
      </div>
    </div>
  </UiDialog>
</template>
