<script setup lang="ts">
const ART_CLASSES: Record<number, string> = {
  1: 'bg-art-1',
  2: 'bg-art-2',
  3: 'bg-art-3',
  4: 'bg-art-4',
  5: 'bg-art-5',
  6: 'bg-art-6'
}

const props = withDefaults(
  defineProps<{
    kicker: string
    line: string
    variant: 1 | 2 | 3 | 4 | 5 | 6
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' }
)
</script>

<template>
  <div
    :class="
      cn(
        'flex flex-col justify-center',
        ART_CLASSES[props.variant],
        props.size === 'sm' ? 'gap-1.5 p-5' : 'gap-1.5 p-[18px]'
      )
    "
  >
    <span class="text-2xs-plus font-bold uppercase tracking-[1.2px] text-white/67">
      {{ props.kicker }}
    </span>
    <span
      :class="
        cn(
          'font-serif italic text-white',
          props.size === 'sm' ? 'text-3xl font-medium' : 'text-2xl'
        )
      "
    >{{ props.line }}</span>
  </div>
</template>
