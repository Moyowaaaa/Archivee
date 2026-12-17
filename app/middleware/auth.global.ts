const PUBLIC_PATHS = new Set(['/signin', '/signup', '/magic-link'])

export default defineNuxtRouteMiddleware(async (to) => {
  if (PUBLIC_PATHS.has(to.path)) return
  const access = useCookie<string | null>('archive_access_token', { sameSite: 'lax' })
  const refresh = useCookie<string | null>('archive_refresh_token', { sameSite: 'lax' })
  if (!access.value && !refresh.value) return navigateTo('/signin')
  const auth = useAuthStore()
  if (!(await auth.initialize())) return navigateTo('/signin')
  await useLibraryStore().initialize()
})

