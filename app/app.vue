<script setup lang="ts">
useAppearance()
useHead({ titleTemplate: (title) => (title ? `${title} · Archive` : 'Archive') })
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
