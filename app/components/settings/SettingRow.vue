<script setup lang="ts">
defineProps<{
  label: string
  value: string
  clickable?: boolean
}>()
</script>

<template>
  <component
    :is="clickable ? 'button' : 'div'"
    :type="clickable ? 'button' : undefined"
    class="flex w-full items-center justify-between px-[18px] py-[13px] text-left transition-colors"
    :class="clickable ? 'hover:bg-sidebar/60' : ''"
  >
    <span class="text-sm-md font-medium text-fg">{{ label }}</span>
    <span class="text-sm text-fg-secondary">{{ value }}</span>
  </component>
</template>
