const GAP = 4
const PAD = 8

/**
 * One overflow menu at a time, teleported and placed against the trigger so
 * clipped cards and lists cannot cut the last actions off.
 */
export function usePopupMenu() {
  const menuId = useId()
  const openMenuId = useState<string | null>('archive-open-popup-menu', () => null)
  const open = computed(() => openMenuId.value === menuId)
  const triggerRef = ref<HTMLElement | null>(null)
  const menuRef = ref<HTMLElement | null>(null)
  const coords = reactive({ top: 0, left: 0, ready: false })

  const menuStyle = computed(() => ({
    top: `${coords.top}px`,
    left: `${coords.left}px`,
    visibility: coords.ready ? 'visible' : 'hidden'
  }))

  function close() {
    if (openMenuId.value === menuId) openMenuId.value = null
  }

  function toggle() {
    openMenuId.value = open.value ? null : menuId
  }

  function place() {
    const trigger = triggerRef.value
    const menu = menuRef.value
    if (!trigger || !menu) return

    const rect = trigger.getBoundingClientRect()
    const menuRect = menu.getBoundingClientRect()
    const width = menuRect.width || menu.offsetWidth
    const height = menuRect.height || menu.offsetHeight

    let top = rect.bottom + GAP
    if (top + height > window.innerHeight - PAD) {
      top = rect.top - GAP - height
    }
    top = Math.max(PAD, Math.min(top, window.innerHeight - height - PAD))

    let left = rect.right - width
    left = Math.max(PAD, Math.min(left, window.innerWidth - width - PAD))

    coords.top = top
    coords.left = left
    coords.ready = true
  }

  function onPointerDown(event: PointerEvent) {
    const target = event.target as Node | null
    if (!target) return
    if (triggerRef.value?.contains(target) || menuRef.value?.contains(target)) return
    close()
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') close()
  }

  function bind() {
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeydown)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
  }

  function unbind() {
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('keydown', onKeydown)
    window.removeEventListener('resize', place)
    window.removeEventListener('scroll', place, true)
  }

  watch(open, async (isOpen) => {
    if (!import.meta.client) return
    if (isOpen) {
      coords.ready = false
      bind()
      await nextTick()
      place()
    } else {
      unbind()
      coords.ready = false
    }
  })

  onBeforeUnmount(() => {
    if (!import.meta.client) return
    unbind()
    close()
  })

  return { open, toggle, close, triggerRef, menuRef, menuStyle }
}
