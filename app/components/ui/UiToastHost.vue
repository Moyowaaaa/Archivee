<script setup lang="ts">
import { useToastStore } from '~/stores/toast'

const store = useToastStore()
</script>

<template>
<div class="toast-host">
  <UiToast v-for="t in store.toasts" :key="t.id" :toast="t" @close="store.dismiss(t.id)" />
</div>
</template>
