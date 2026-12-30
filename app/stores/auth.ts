import { api, clearSession, ApiError } from '~/lib/api'
import type { ApiUser } from '~/types/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<ApiUser | null>(null)
  const loading = ref(false)
  const initialized = ref(false)
  const error = ref('')
  const displayName = computed(() => {
    const name = [user.value?.firstName, user.value?.lastName].filter(Boolean).join(' ')
    return name || user.value?.email || 'Your account'
  })

  async function initialize() {
    if (initialized.value || loading.value) return user.value
    loading.value = true
    try {
      user.value = await api.auth.me()
      return user.value
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) clearSession()
      user.value = null
      return null
    } finally {
      initialized.value = true
      loading.value = false
    }
  }

  async function login(email: string, password: string) {
    loading.value = true
    error.value = ''
    try {
      const result = await api.auth.login({ email, password })
      useCookie<string | null>('archive_access_token', { sameSite: 'lax' }).value = result.accessToken
      useCookie<string | null>('archive_refresh_token', { sameSite: 'lax' }).value = result.refreshToken
      user.value = result.user
      initialized.value = true
      return true
    } catch (cause: any) {
      error.value = cause instanceof Error ? cause.message : 'Unable to sign in'
      return false
    } finally { loading.value = false }
  }

  async function register(input: { email: string; password: string; firstName?: string; lastName?: string }) {
    loading.value = true
    error.value = ''
    try {
      const result = await api.auth.register(input)
      useCookie<string | null>('archive_access_token', { sameSite: 'lax' }).value = result.accessToken
      useCookie<string | null>('archive_refresh_token', { sameSite: 'lax' }).value = result.refreshToken
      user.value = result.user
      initialized.value = true
      return true
    } catch (cause: any) {
      error.value = cause instanceof Error ? cause.message : 'Unable to create your account'
      return false
    } finally { loading.value = false }
  }

  async function updateProfile(input: { firstName?: string; lastName?: string; defaultCollectionId?: string | null }) {
    error.value = ''
    try {
      user.value = await api.users.updateMe(input)
      return true
    } catch (cause: any) {
      error.value = cause instanceof Error ? cause.message : 'Unable to update your profile'
      return false
    }
  }

  async function changePassword(currentPassword: string, newPassword: string) {
    error.value = ''
    try {
      await api.users.changePassword({ currentPassword, newPassword })
      await logout()
      return true
    } catch (cause: any) {
      error.value = cause instanceof Error ? cause.message : 'Unable to change your password'
      return false
    }
  }

  async function logout() {
    try { await api.auth.logout() } catch { /* clear the local session even if the API is unavailable */ }
    clearSession()
    user.value = null
    initialized.value = true
  }

  return { user, loading, initialized, error, displayName, initialize, login, register, updateProfile, changePassword, logout }
})

