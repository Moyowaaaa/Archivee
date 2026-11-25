<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <p class="font-ui text-2xs-plus font-semibold uppercase tracking-[0.8px] text-fg-tertiary">{{ label }}</p>
</template>
