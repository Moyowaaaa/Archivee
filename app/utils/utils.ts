import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge conditional class lists, resolving Tailwind conflicts last-wins. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCount(n: number) {
  return n.toLocaleString('en-US')
}

export function apiSort(sort: string) {
  return sort === 'oldest' ? 'oldest' : sort === 'title' ? 'title' : 'newest'
}

export function apiContentType(kind: string) {
  if (kind === 'all') return undefined
  return ({ article: 'ARTICLE', video: 'VIDEO', thread: 'SOCIAL_POST', image: 'IMAGE', pdf: 'DOCUMENT' } as Record<string, string>)[kind]
}

export function weekAgoIso() {
  return new Date(Date.now() - 7 * 86_400_000).toISOString()
}

export function domainFromUrl(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function initialOf(name: string) {
  return name.trim().charAt(0).toUpperCase()
}

const DOT_COLOURS = ['#4F46E5', '#059669', '#D97706', '#DB2777']

/** Deterministic colour for a collection, stable across sessions. */
export function dotColorFor(seed: string) {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0
  return DOT_COLOURS[Math.abs(hash) % DOT_COLOURS.length]
}

const FAVICON_COLOURS = ['#0A0A0A', '#161B22', '#4F46E5', '#0C6EAD']

/** Deterministic favicon tile colour derived from the domain. */
export function faviconColorFor(domain: string) {
  let hash = 0
  for (let i = 0; i < domain.length; i++) hash = (hash * 31 + domain.charCodeAt(i)) | 0
  return FAVICON_COLOURS[Math.abs(hash) % FAVICON_COLOURS.length]
}

export function formatRelative(date: string | Date) {
  const then = new Date(date).getTime()
  const mins = Math.round((Date.now() - then) / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days === 1) return 'yesterday'
  if (days < 7) return new Date(date).toLocaleDateString('en-US', { weekday: 'long' })
  if (days < 30) {
    const weeks = Math.round(days / 7)
    return `${weeks} week${weeks === 1 ? '' : 's'} ago`
  }
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatGreeting(now = new Date()) {
  const h = now.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export function formatLongDate(now = new Date()) {
  return now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

export function formatShortDate(now = new Date()) {
  return now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

/** Decode common HTML entities and normalise line endings in extracted text. */
export function decodeHtmlEntities(value: string | undefined | null): string {
  if (!value) return ''
  let out = String(value)
  const named: Record<string, string> = {
    '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'",
    '&nbsp;': ' ', '&rsquo;': '’', '&lsquo;': '‘', '&rdquo;': '”', '&ldquo;': '“',
    '&mdash;': '—', '&ndash;': '–', '&hellip;': '…'
  }
  for (const [entity, char] of Object.entries(named)) {
    out = out.split(entity).join(char)
  }
  out = out.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
  out = out.replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))
  out = out.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n')
  return out
}
