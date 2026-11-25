const COOKIE_KEY = 'archive-sidebar-collapsed'

/**
 * Cookie-backed so the rail state survives reloads without a first-paint flash
 * (a localStorage read would have to wait for onMounted).
 */
export function useSidebar() {
  const stored = useCookie<string>(COOKIE_KEY, {
    defaultValue: '0',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax'
  })

  // useCookie returns a fresh ref on every call, so two callers would never see
  // each other's changes. useState is the shared reactive source; the cookie is
  // just the hydration and persistence layer.
  const collapsed = useState<boolean>('sidebar-collapsed', () => stored.value === '1')
  const mobileOpen = useState<boolean>('sidebar-mobile-open', () => false)

  watch(collapsed, (value) => {
    stored.value = value ? '1' : '0'
  })

  function toggle() {
    collapsed.value = !collapsed.value
  }

  function openMobile() {
    mobileOpen.value = true
  }

  function closeMobile() {
    mobileOpen.value = false
  }

  function toggleMobile() {
    mobileOpen.value = !mobileOpen.value
  }

  return { collapsed, toggle, mobileOpen, openMobile, closeMobile, toggleMobile }
}

export interface RailTip {
  label: string
  top: number
}

/**
 * One shared tooltip for the collapsed rail. Being outside the clipped shell
 * keeps it from being cut off; the timestamp makes adjacent hovers instant.
 */
export function useRailTooltip(collapsed: Ref<boolean>) {
  const tip = ref<RailTip | null>(null)
  const instant = ref(false)
  let lastOpened = 0
  let hideTimer: ReturnType<typeof setTimeout> | null = null

  function show(event: MouseEvent, label: string) {
    if (!collapsed.value || !(event.currentTarget instanceof HTMLElement)) return
    if (hideTimer) clearTimeout(hideTimer)

    const now = Date.now()
    // Once a tooltip is open, adjacent ones appear immediately without motion.
    instant.value = tip.value !== null && now - lastOpened < 600
    lastOpened = now

    const rect = event.currentTarget.getBoundingClientRect()
    tip.value = { label, top: rect.top + rect.height / 2 }
  }

  function hide() {
    if (hideTimer) clearTimeout(hideTimer)
    hideTimer = setTimeout(() => {
      tip.value = null
      instant.value = false
    }, 60)
  }

  onBeforeUnmount(() => {
    if (hideTimer) clearTimeout(hideTimer)
  })

  return { tip, instant, show, hide }
}
