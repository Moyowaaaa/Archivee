<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  type DialogRootEmits,
  type DialogRootProps
} from 'reka-ui'

const props = defineProps<
  DialogRootProps & {
    title: string
    width?: string
    /** Hide the header title visually while keeping it for screen readers. */
    hideHeader?: boolean
  }
>()
defineEmits<DialogRootEmits>()
defineOptions({ inheritAttrs: false })

const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <DialogRoot v-model:open="open" :modal="props.modal ?? true">
    <!-- Plain scrim: no portal or animation-utility dependency. -->
    <Transition name="scrim">
      <div v-if="open" class="dialog-overlay" aria-hidden="true" @click="open = false" />
    </Transition>
    <DialogPortal>
      <DialogContent
        v-bind="$attrs"
        :class="
          cn(
            'fixed left-1/2 top-1/2 z-50 flex max-h-[90dvh] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-lg border border-border bg-surface p-6 shadow-none',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-200',
            'max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none'
          )
        "
        :style="{ width: width ?? '560px' }"
      >
        <div v-if="!hideHeader" class="flex items-center justify-between">
          <DialogTitle class="font-ui text-lg font-semibold text-fg">{{ title }}</DialogTitle>
          <DialogClose
            class="rounded-sm p-0.5 text-fg-tertiary transition-colors hover:text-fg"
            aria-label="Close"
          >
            <Icon name="lucide:x" :size="16" />
          </DialogClose>
        </div>
        <DialogDescription v-else class="sr-only">{{ title }}</DialogDescription>
        <slot />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
