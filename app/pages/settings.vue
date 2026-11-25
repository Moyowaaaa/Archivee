<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import SettingRow from '~/components/settings/SettingRow.vue'

useHead({ title: 'Settings' })
const { preference, setTheme } = useAppearance()

const themes = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' }
] as const

const themeModel = computed({
  get: () => preference.value,
  set: (v: string) => setTheme(v as 'light' | 'dark' | 'system')
})
</script>

<template>
  <div>
    <AppTopbar title="Settings" />

    <div class="flex max-w-[760px] flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <div class="flex flex-col overflow-hidden rounded-md border border-border bg-surface">
        <div class="border-b border-border-soft px-[18px] py-[18px]">
          <h2 class="text-md font-semibold text-fg">Saving & appearance</h2>
        </div>

        <SettingRow label="Default collection" value="Inbox — triage weekly" clickable />
        <div class="border-t border-border-soft">
          <SettingRow label="Auto-fetch full text" value="On · PDFs included" clickable />
        </div>

        <div class="flex items-center justify-between border-t border-border-soft px-[18px] py-[13px]">
          <span class="text-sm-md font-medium text-fg">Appearance</span>
          <div class="flex items-center gap-0.5 rounded-sm border border-border p-[3px]" role="radiogroup" aria-label="Appearance">
            <button
              v-for="theme in themes"
              :key="theme.value"
              type="button"
              role="radio"
              :aria-checked="themeModel === theme.value"
              :class="
                cn(
                  'rounded-[5px] px-2.5 py-1 text-xs transition-colors',
                  themeModel === theme.value
                    ? 'bg-sidebar font-semibold text-fg'
                    : 'text-fg-tertiary hover:text-fg'
                )
              "
              @click="themeModel = theme.value"
            >
              {{ theme.label }}
            </button>
          </div>
        </div>

        <div class="border-t border-border-soft">
          <SettingRow label="Export" value="Download .zip · last export Nov 1" clickable />
        </div>
      </div>

      <UiEmptyState
        icon="lucide:inbox"
        title="Trash is empty — nothing to restore."
        description="Deleted items rest here for 30 days. Empty collections show a similar calm state with a clear next step."
      />
    </div>
  </div>
</template>
