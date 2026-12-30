<script setup lang="ts">
import type { ToastItem, ToastTone } from '~/stores/toast'

const props = defineProps<{ toast: ToastItem }>()
const emit = defineEmits<{ (e: 'close', id: number): void }>()

const ICONS: Record<ToastTone, string> = {
  success: 'lucide:check',
  error: 'lucide:alert-circle',
  info: 'lucide:info'
}

const TONE_CLASS: Record<ToastTone, string> = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-fg-tertiary'
}
</script>

<template>
<div
  class="toast"
  :class="{ 'toast-leaving': props.toast.leaving }"
  :role="props.toast.tone === 'error' ? 'alert' : 'status'"
>
  <Icon :name="ICONS[props.toast.tone]" :size="15" class="mt-0.5 shrink-0" :class="TONE_CLASS[props.toast.tone]" />
  <p class="toast-message">{{ props.toast.message }}</p>
  <UiIconButton icon="lucide:x" label="Dismiss notification" @click="emit('close', props.toast.id)" />
</div>
</template>
