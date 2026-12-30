const PUBLIC_PATHS = new Set(['/signin', '/signup', '/magic-link'])

export default defineNuxtRouteMiddleware(async (to) => {
  const access = useCookie<string | null>('archive_access_token', { sameSite: 'lax' })
  const refresh = useCookie<string | null>('archive_refresh_token', { sameSite: 'lax' })
  if (PUBLIC_PATHS.has(to.path)) {
    if (access.value || refresh.value) {
      const auth = useAuthStore()
      if (await auth.initialize()) return navigateTo('/')
    }
    return
  }
  if (!access.value && !refresh.value) return navigateTo('/signin')
  const auth = useAuthStore()
  if (!(await auth.initialize())) return navigateTo('/signin')
  await useLibraryStore().initialize()
})

