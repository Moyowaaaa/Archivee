<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import SettingRow from '~/components/settings/SettingRow.vue'
import UiButton from '~/components/ui/UiButton.vue'

useHead({ title: 'Settings' })
const { preference, setTheme } = useAppearance()
const auth = useAuthStore()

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

        <SettingRow label="Default collection" value="Coming in a later stage" />
        <div class="border-t border-border-soft">
          <SettingRow label="Auto-fetch full text" value="Coming with extraction" />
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
          <SettingRow label="Export" value="Coming in a later stage" />
        </div>
      </div>

      <div class="flex items-center justify-between rounded-md border border-border bg-surface px-[18px] py-[16px]">
        <div class="flex flex-col gap-0.5">
          <span class="text-sm-md font-medium text-fg">Trash</span>
          <span class="text-xs text-fg-tertiary">Restore items, or delete them forever.</span>
        </div>
        <UiButton variant="outline" size="sm" @click="navigateTo('/trash')">Open trash</UiButton>
      </div>
      <UiButton variant="outline" size="md" class="self-start" @click="auth.logout().then(() => navigateTo('/signin'))">
        Sign out
      </UiButton>
    </div>
  </div>
</template>
