<script setup lang="ts">
import AppTopbar from '~/components/layout/AppTopbar.vue'
import SettingRow from '~/components/settings/SettingRow.vue'
import UiButton from '~/components/ui/UiButton.vue'
import UiSelect from '~/components/ui/UiSelect.vue'
import { useToastStore } from '~/stores/toast'
import { api } from '~/lib/api'

useHead({ title: 'Settings' })
const { preference, setTheme } = useAppearance()
const auth = useAuthStore()
const library = useLibraryStore()
const toast = useToastStore()

const themes = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' }
] as const

const themeModel = computed({
  get: () => preference.value,
  set: (v: string) => setTheme(v as 'light' | 'dark' | 'system')
})

const firstName = ref(auth.user?.firstName ?? '')
const lastName = ref(auth.user?.lastName ?? '')
const savingProfile = ref(false)
const profileError = ref('')

const defaultCollectionId = ref(auth.user?.defaultCollectionId ?? 'inbox')
const savingDefault = ref(false)
const defaultError = ref('')
const collectionOptions = computed(() => [
  { value: 'inbox', label: 'Inbox' },
  ...library.collections.map(collection => ({ value: collection.id, label: collection.title }))
])

watch(() => auth.user?.defaultCollectionId, (id) => {
  defaultCollectionId.value = id ?? 'inbox'
}, { immediate: true })

async function saveDefaultCollection() {
  savingDefault.value = true
  defaultError.value = ''
  const next = defaultCollectionId.value === 'inbox' ? null : defaultCollectionId.value
  const ok = await auth.updateProfile({ defaultCollectionId: next })
  savingDefault.value = false
  if (!ok) {
    defaultError.value = auth.error || 'Unable to save the default collection.'
    return
  }
  toast.push('Default collection updated', 'success')
}

const exporting = ref(false)

async function exportLibrary() {
  exporting.value = true
  try {
    const url = URL.createObjectURL(await api.savedItems.exportLibrary())
    const link = document.createElement('a')
    link.href = url
    link.download = `archive-export-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    toast.push('Export downloaded', 'success')
  } catch (cause: any) {
    toast.push(cause?.message ?? 'Unable to export your library', 'error')
  } finally {
    exporting.value = false
  }
}

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const savingPassword = ref(false)
const passwordError = ref('')

watch(() => auth.user, (user) => {
  firstName.value = user?.firstName ?? ''
  lastName.value = user?.lastName ?? ''
}, { immediate: true })

async function saveProfile() {
  savingProfile.value = true
  profileError.value = ''
  const ok = await auth.updateProfile({
    firstName: firstName.value.trim(),
    lastName: lastName.value.trim()
  })
  savingProfile.value = false
  if (!ok) {
    profileError.value = auth.error || 'Unable to update your profile.'
    return
  }
  toast.push('Profile updated', 'success')
}

async function savePassword() {
  passwordError.value = ''
  if (newPassword.value.length < 8) {
    passwordError.value = 'New password must be at least 8 characters.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = 'New password and confirmation do not match.'
    return
  }
  savingPassword.value = true
  const ok = await auth.changePassword(currentPassword.value, newPassword.value)
  savingPassword.value = false
  if (!ok) {
    passwordError.value = auth.error || 'Unable to change your password.'
    return
  }
  toast.push('Password changed. Sign in again.', 'success')
  await navigateTo('/signin')
}
</script>

<template>
  <div>
    <AppTopbar title="Settings" />

    <div class="flex max-w-[760px] flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4">
      <div class="flex flex-col overflow-hidden rounded-md border border-border bg-surface">
        <div class="border-b border-border-soft px-[18px] py-[18px]">
          <h2 class="text-md font-semibold text-fg">Account</h2>
        </div>

        <form class="flex flex-col gap-3 px-[18px] py-[16px]" @submit.prevent="saveProfile">
          <SettingRow label="Email" :value="auth.user?.email ?? ''" />
          <div class="grid grid-cols-2 gap-3 max-md:grid-cols-1">
            <label class="flex flex-col gap-1.5">
              <span class="text-xs font-semibold text-fg-secondary">First name</span>
              <input
                v-model="firstName"
                type="text"
                autocomplete="given-name"
                class="rounded-sm border border-border bg-surface px-3 py-[11px] text-sm-md text-fg focus:border-accent focus:outline-none"
              >
            </label>
            <label class="flex flex-col gap-1.5">
              <span class="text-xs font-semibold text-fg-secondary">Last name</span>
              <input
                v-model="lastName"
                type="text"
                autocomplete="family-name"
                class="rounded-sm border border-border bg-surface px-3 py-[11px] text-sm-md text-fg focus:border-accent focus:outline-none"
              >
            </label>
          </div>
          <p v-if="profileError" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
            {{ profileError }}
          </p>
          <UiButton type="submit" variant="solid" size="md" class="self-start" :disabled="savingProfile">
            {{ savingProfile ? 'Saving…' : 'Save profile' }}
          </UiButton>
        </form>

        <form class="flex flex-col gap-3 border-t border-border-soft px-[18px] py-[16px]" @submit.prevent="savePassword">
          <span class="text-sm-md font-medium text-fg">Change password</span>
          <p class="text-xs text-fg-tertiary">Changing your password signs you out of every session.</p>
          <label class="flex flex-col gap-1.5">
            <span class="text-xs font-semibold text-fg-secondary">Current password</span>
            <input
              v-model="currentPassword"
              type="password"
              autocomplete="current-password"
              class="rounded-sm border border-border bg-surface px-3 py-[11px] text-sm-md text-fg focus:border-accent focus:outline-none"
            >
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="text-xs font-semibold text-fg-secondary">New password</span>
            <input
              v-model="newPassword"
              type="password"
              autocomplete="new-password"
              class="rounded-sm border border-border bg-surface px-3 py-[11px] text-sm-md text-fg focus:border-accent focus:outline-none"
            >
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="text-xs font-semibold text-fg-secondary">Confirm new password</span>
            <input
              v-model="confirmPassword"
              type="password"
              autocomplete="new-password"
              class="rounded-sm border border-border bg-surface px-3 py-[11px] text-sm-md text-fg focus:border-accent focus:outline-none"
            >
          </label>
          <p v-if="passwordError" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
            {{ passwordError }}
          </p>
          <UiButton type="submit" variant="outline" size="md" class="self-start" :disabled="savingPassword || !currentPassword || !newPassword">
            {{ savingPassword ? 'Updating…' : 'Update password' }}
          </UiButton>
        </form>
      </div>

      <div class="flex flex-col overflow-hidden rounded-md border border-border bg-surface">
        <div class="border-b border-border-soft px-[18px] py-[18px]">
          <h2 class="text-md font-semibold text-fg">Saving & appearance</h2>
        </div>

        <form class="flex flex-col gap-3 px-[18px] py-[16px]" @submit.prevent="saveDefaultCollection">
          <div class="flex items-center justify-between gap-4 max-md:flex-col max-md:items-stretch">
            <div class="flex min-w-0 flex-col gap-0.5">
              <span class="text-sm-md font-medium text-fg">Default collection</span>
              <span class="text-xs text-fg-tertiary">New saves start in this shelf. Inbox keeps them ungrouped.</span>
            </div>
            <div class="w-[220px] shrink-0 max-md:w-full">
              <UiSelect v-model="defaultCollectionId" :options="collectionOptions" variant="input" />
            </div>
          </div>
          <p v-if="defaultError" class="rounded-sm border border-danger bg-danger-bg px-4 py-3 text-xs-md text-danger" role="alert">
            {{ defaultError }}
          </p>
          <UiButton type="submit" variant="outline" size="sm" class="self-start" :disabled="savingDefault">
            {{ savingDefault ? 'Saving…' : 'Save default' }}
          </UiButton>
        </form>
        <div class="border-t border-border-soft">
          <SettingRow label="Auto-fetch full text" value="Extraction runs when you save" />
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

        <div class="flex items-center justify-between gap-4 border-t border-border-soft px-[18px] py-[13px]">
          <div class="flex min-w-0 flex-col gap-0.5">
            <span class="text-sm-md font-medium text-fg">Export</span>
            <span class="text-xs text-fg-tertiary">Links, collections, tags and reader text as a JSON file.</span>
          </div>
          <UiButton variant="outline" size="sm" class="shrink-0" :disabled="exporting" @click="exportLibrary">
            {{ exporting ? 'Preparing…' : 'Export library' }}
          </UiButton>
        </div>
      </div>

      <div class="flex items-center justify-between rounded-md border border-border bg-surface px-[18px] py-[16px]">
        <div class="flex flex-col gap-0.5">
          <span class="text-sm-md font-medium text-fg">Tags</span>
          <span class="text-xs text-fg-tertiary">Rename tags, or remove ones you no longer use.</span>
        </div>
        <UiButton variant="outline" size="sm" @click="navigateTo('/tags')">Manage tags</UiButton>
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
