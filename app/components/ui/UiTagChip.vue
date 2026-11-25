<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <UiChip tone="tag" size="sm">{{ label }}</UiChip>
</template>
