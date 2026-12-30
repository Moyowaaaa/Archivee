<script setup lang="ts">
import { cva } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'vue'

const buttonVariants = cva(
  'pressable inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-ui transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        accent: 'bg-accent text-on-accent hover:bg-accent/90',
        solid: 'bg-solid text-on-solid hover:bg-solid/90',
        outline: 'border border-border bg-surface text-fg-secondary hover:border-fg-tertiary/50 hover:text-fg',
        ghost: 'text-fg-secondary hover:bg-sidebar hover:text-fg',
        soft: 'bg-accent-soft text-accent-text hover:bg-accent-soft/80',
        danger: 'bg-danger text-white hover:bg-danger/90'
      },
      size: {
        sm: 'h-7 rounded-sm px-3 text-sm font-medium',
        md: 'h-8 rounded-sm px-3.5 text-sm font-semibold',
        lg: 'h-9 rounded-sm px-5 text-sm-md font-semibold',
        pill: 'h-8 rounded-full px-3 text-sm font-semibold',
        auto: 'rounded-sm px-4 py-2.5 text-sm font-semibold',
        icon: 'size-7 rounded-sm'
      },
      block: {
        true: 'w-full'
      }
    },
    defaultVariants: { variant: 'solid', size: 'md' }
  }
)

interface Props {
  variant?: 'accent' | 'solid' | 'outline' | 'ghost' | 'soft' | 'danger'
  size?: 'sm' | 'md' | 'lg' | 'pill' | 'auto' | 'icon'
  block?: boolean
  type?: ButtonHTMLAttributes['type']
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), { type: 'button' })
defineOptions({ inheritAttrs: false })
</script>

<template>
  <button v-bind="$attrs" :type="props.type" :disabled="props.disabled" :class="cn(buttonVariants({ variant: props.variant, size: props.size, block: props.block }))">
    <slot />
  </button>
</template>
