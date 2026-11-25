<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <div class="flex items-center justify-between">
    <h3 class="text-md font-semibold text-fg">{{ title }}</h3>
    <slot name="action" />
  </div>
</template>
