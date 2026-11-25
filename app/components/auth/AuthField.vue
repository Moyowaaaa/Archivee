<script setup lang="ts">
const props = defineProps<{
  id: string
  label: string
  icon: string
  type?: string
  placeholder?: string
  autocomplete?: string
  error?: string
}>()

const model = defineModel<string>({ default: '' })
</script>

<template>
  <div class="flex flex-col gap-2">
    <label :for="props.id" class="text-xs-md font-semibold text-fg-secondary">{{ props.label }}</label>
    <div
      class="flex items-center gap-2.5 rounded-sm border bg-surface px-3.5 py-[13px] transition-colors duration-150 ease-out"
      :class="props.error ? 'border-danger' : 'border-border focus-within:border-accent'"
    >
      <Icon :name="props.icon" :size="16" :class="props.error ? 'text-danger' : 'text-fg-tertiary'" />
      <input
        :id="props.id"
        v-model="model"
        :type="props.type ?? 'text'"
        :placeholder="props.placeholder"
        :autocomplete="props.autocomplete"
        :aria-invalid="!!props.error"
        class="w-full bg-transparent text-base text-fg placeholder:text-fg-tertiary focus:outline-none"
      >
    </div>
    <p v-if="props.error" class="text-xs text-danger">{{ props.error }}</p>
  </div>
</template>
