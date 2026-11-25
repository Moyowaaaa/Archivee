<script setup lang="ts">
import { cva } from 'class-variance-authority'

const chipVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap font-ui transition-colors',
  {
    variants: {
      tone: {
        /** Solid dark chip — the active filter. */
        solid: 'rounded-full bg-solid text-on-solid text-xs-md font-semibold',
        /** Bordered chip — an inactive filter or an editable pill. */
        outline: 'rounded-full border border-border bg-surface text-fg-secondary text-xs-md hover:text-fg',
        /** Tinted accent chip — applied filters, type pills. */
        accent: 'rounded-full bg-accent-soft text-accent-text text-xs font-semibold',
        /** Neutral tag chip. */
        tag: 'rounded-full bg-tag text-fg-secondary text-xs-plus',
        /** Video. */
        red: 'rounded-full bg-pill-red text-danger text-2xs-plus font-semibold',
        /** Thread. */
        blue: 'rounded-full bg-pill-blue text-pill-blue-text text-2xs-plus font-semibold'
      },
      size: {
        sm: 'px-[9px] py-1', // tag chip: 4/9
        md: 'px-3 py-[7px]', // filter chip: 7/12
        lg: 'px-[11px] py-1.5' // applied pill: 6/11
      }
    },
    compoundVariants: [
      { tone: ['red', 'blue'], size: ['sm', 'md', 'lg'], class: 'px-2 py-[3px]' }
    ],
    defaultVariants: { tone: 'outline', size: 'md' }
  }
)

interface Props {
  tone?: 'solid' | 'outline' | 'accent' | 'tag' | 'red' | 'blue'
  size?: 'sm' | 'md' | 'lg'
}

const props = defineProps<Props>()
</script>

<template>
  <span :class="cn(chipVariants({ tone: props.tone, size: props.size }))">
    <slot />
  </span>
</template>
