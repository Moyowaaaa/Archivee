export type ThemePreference = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'archive-theme'

/**
 * Single source of truth for light / dark / system. Writes `data-theme` on <html>,
 * which the `dark` custom variant and the token blocks in main.css key off.
 * The blocking script in nuxt.config.ts applies the same logic pre-paint.
 */
export function useAppearance() {
  const preference = useState<ThemePreference>('appearance', () => 'system')

  function resolve(pref: ThemePreference): 'light' | 'dark' {
    if (pref !== 'system') return pref
    return import.meta.client && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }

  function apply(pref: ThemePreference) {
    preference.value = pref
    if (!import.meta.client) return
    document.documentElement.dataset.theme = resolve(pref)
    try {
      localStorage.setItem(STORAGE_KEY, pref)
    } catch {
      // Private mode or blocked storage — the page still renders correctly.
    }
  }

  function setTheme(pref: ThemePreference) {
    apply(pref)
  }

  function toggle() {
    apply(resolve(preference.value) === 'dark' ? 'light' : 'dark')
  }

  onMounted(() => {
    let stored: ThemePreference | null = null
    try {
      stored = localStorage.getItem(STORAGE_KEY) as ThemePreference | null
    } catch {
      stored = null
    }
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      preference.value = stored
      document.documentElement.dataset.theme = resolve(stored)
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (preference.value === 'system') document.documentElement.dataset.theme = resolve('system')
    }
    mq.addEventListener('change', onChange)
    onBeforeUnmount(() => mq.removeEventListener('change', onChange))
  })

  return { preference, setTheme, toggle }
}
