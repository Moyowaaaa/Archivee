import { defineStore } from 'pinia'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  message: string
  tone: ToastTone
  /** Set on the way out; the host drops the toast after EXIT_MS. */
  leaving?: boolean
}

const DURATION_MS: Record<ToastTone, number> = { success: 2600, info: 3200, error: 5000 }
const EXIT_MS = 180

let nextId = 1

export const useToastStore = defineStore('toast', {
  state: () => ({ toasts: [] as ToastItem[] }),
  actions: {
    push(message: string, tone: ToastTone = 'info') {
      const id = nextId++
      this.toasts = [...this.toasts, { id, message, tone }]
      setTimeout(() => this.dismiss(id), DURATION_MS[tone])
    },
    dismiss(id: number) {
      if (!this.toasts.some(t => t.id === id)) return
      this.toasts = this.toasts.map(t => (t.id === id ? { ...t, leaving: true } : t))
      setTimeout(() => { this.toasts = this.toasts.filter(t => t.id !== id) }, EXIT_MS)
    }
  }
})
