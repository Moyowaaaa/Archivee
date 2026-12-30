<script setup lang="ts">
import type { Item } from '~/types/library'

const props = defineProps<{ item: Item; compact?: boolean }>()
const library = useLibraryStore()
const retrying = ref(false)

const pending = computed(() =>
  props.item.extractionStatus === 'PENDING' || props.item.extractionStatus === 'EXTRACTING'
)
const failed = computed(() => props.item.extractionStatus === 'FAILED')

async function retry() {
  retrying.value = true
  try {
    await library.retryExtraction(props.item.id)
    await library.invalidateLibraryQueries(props.item.id)
  } finally {
    retrying.value = false
  }
}
</script>

<template>
  <div v-if="pending || failed" class="flex items-center gap-2" @click.stop>
    <span
      v-if="pending"
      class="inline-flex items-center gap-1 text-2xs-plus text-fg-tertiary"
    >
      <Icon name="lucide:clock-3" :size="12" />
      {{ compact ? 'Extracting' : 'Extracting archive…' }}
    </span>
    <template v-else>
      <span class="inline-flex items-center gap-1 text-2xs-plus text-danger">
        <Icon name="lucide:circle-alert" :size="12" />
        {{ compact ? 'Failed' : 'Extraction failed' }}
      </span>
      <button
        type="button"
        class="text-2xs-plus font-semibold text-accent-text hover:underline"
        :disabled="retrying"
        @click="retry"
      >
        {{ retrying ? 'Retrying…' : 'Retry' }}
      </button>
    </template>
  </div>
</template>
