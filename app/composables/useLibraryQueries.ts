import { computed, type ComputedRef } from 'vue'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { QueryClient } from '@tanstack/vue-query'
import { api } from '~/lib/api'
import { useToastStore } from '~/stores/toast'
import type { ApiSavedItem } from '~/types/api'
import type { Item, MediaKind } from '~/types/library'

function apiType(kind: MediaKind | 'all') {
  return kind === 'all' ? undefined : ({ article: 'ARTICLE', video: 'VIDEO', thread: 'SOCIAL_POST', image: 'IMAGE', pdf: 'DOCUMENT' } as Record<MediaKind, string>)[kind]
}

export function mapApiItem(item: ApiSavedItem): Item {
  let siteName = item.siteName ?? ''
  try { siteName ||= new URL(item.originalUrl).hostname.replace(/^www\./, '') } catch { siteName ||= 'Unknown site' }
  const kindFromUrl = (() => {
    const path = item.originalUrl.split(/[?#]/)[0].toLowerCase()
    if (path.endsWith('.pdf')) return 'pdf'
    if (/\.(png|jpe?g|gif|webp|avif|svg)$/.test(path)) return 'image'
    if (/(youtube\.com|youtu\.be|vimeo\.com|tiktok\.com)/.test(item.originalUrl)) return 'video'
    return undefined
  })()
  const kind = kindFromUrl ?? (item.contentType === 'VIDEO' ? 'video' : item.contentType === 'IMAGE' ? 'image' : item.contentType === 'DOCUMENT' ? 'pdf' : item.contentType === 'SOCIAL_POST' || item.contentType === 'DISCUSSION' ? 'thread' : 'article')
  return {
    id: item.id, url: item.originalUrl, title: decodeHtmlEntities(item.title ?? item.originalUrl),
    excerpt: decodeHtmlEntities(item.description ?? undefined) || undefined, readerContent: decodeHtmlEntities(item.readerContent ?? undefined) || undefined,
    kind, siteName: decodeHtmlEntities(siteName), author: decodeHtmlEntities(item.author ?? undefined) || undefined,
    collectionId: item.collections[0]?.id, collectionIds: item.collections.map(c => c.id),
    tags: item.tags.map(t => t.name), tagIds: item.tags.map(t => t.id), savedAt: item.createdAt,
    deletedAt: item.deletedAt ?? undefined,
    favourite: item.isFavorite, archived: item.extractionStatus === 'COMPLETED', isArchived: item.isArchived,
    extractionStatus: item.extractionStatus, extractionError: item.extractionError ?? undefined,
    faviconUrl: item.faviconUrl ?? undefined, thumbnailUrl: item.thumbnailUrl ?? undefined
  }
}

export const libraryQueryKeys = {
  all: ['library'] as const,
  items: (filters: Record<string, unknown> = {}) => ['library', 'items', filters] as const,
  item: (id: string) => ['library', 'item', id] as const,
  content: (id: string) => ['library', 'content', id] as const,
  collection: (id: string, filters: Record<string, unknown> = {}) => ['library', 'collection', id, filters] as const
}

function getQueryClient(): QueryClient {
  return useNuxtApp().$queryClient as QueryClient
}

export function useSavedItemsQuery(filters: ComputedRef<Record<string, string | number | boolean | undefined>>, enabled: ComputedRef<boolean> = computed(() => true)) {
  return useInfiniteQuery({
    queryKey: computed(() => libraryQueryKeys.items(filters.value)),
    initialPageParam: undefined as string | undefined,
    staleTime: 30_000,
    queryFn: ({ pageParam }) => api.savedItems.list({ ...filters.value, cursor: pageParam }),
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.nextCursor ?? undefined : undefined,
    enabled
  }, getQueryClient())
}

export function useSavedItemQuery(id: ComputedRef<string>) {
  return useQuery({ queryKey: computed(() => libraryQueryKeys.item(id.value)), queryFn: () => api.savedItems.get(id.value), enabled: computed(() => Boolean(id.value)), staleTime: 30_000 }, getQueryClient())
}

export function useSavedItemContentQuery(id: ComputedRef<string>) {
  return useQuery({ queryKey: computed(() => libraryQueryKeys.content(id.value)), queryFn: () => api.savedItems.content(id.value), enabled: computed(() => Boolean(id.value)), staleTime: 30_000 }, getQueryClient())
}

export function useCollectionItemsQuery(id: ComputedRef<string>, filters: ComputedRef<Record<string, string | number | boolean | undefined>> = computed(() => ({ limit: 50, sort: 'newest' }))) {
  return useInfiniteQuery({
    queryKey: computed(() => libraryQueryKeys.collection(id.value, filters.value)),
    initialPageParam: undefined as string | undefined,
    staleTime: 30_000,
    queryFn: ({ pageParam }) => api.collections.get(id.value, { ...filters.value, cursor: pageParam }),
    getNextPageParam: (lastPage) => lastPage.savedItems.hasMore ? lastPage.savedItems.nextCursor ?? undefined : undefined,
    enabled: computed(() => Boolean(id.value))
  }, getQueryClient())
}

export function useSavedItemMutations() {
  const queryClient = getQueryClient()
  const toast = useToastStore()
  const invalidate = (id?: string) => Promise.all([
    queryClient.invalidateQueries({ queryKey: libraryQueryKeys.all }),
    id ? queryClient.invalidateQueries({ queryKey: libraryQueryKeys.item(id) }) : Promise.resolve()
  ])
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<{ isFavorite: boolean; isArchived: boolean; collectionId: string; tags: string[] }> }) => api.savedItems.update(id, body),
    onSuccess: (_, variables) => { invalidate(variables.id); toast.push('Item updated', 'success') },
    onError: (error: unknown) => toast.push(error instanceof Error ? error.message : 'Unable to update item', 'error')
  })
  const remove = useMutation({
    mutationFn: (id: string) => api.savedItems.remove(id),
    onSuccess: (_, id) => { queryClient.removeQueries({ queryKey: libraryQueryKeys.item(id) }); invalidate(); toast.push('Item deleted', 'success') },
    onError: (error: unknown) => toast.push(error instanceof Error ? error.message : 'Unable to delete item', 'error')
  })
  const extract = useMutation({
    mutationFn: (id: string) => api.savedItems.extract(id),
    onSuccess: (_, id) => { invalidate(id); toast.push('Extraction restarted', 'info') },
    onError: (error: unknown) => toast.push(error instanceof Error ? error.message : 'Unable to restart extraction', 'error')
  })
  return { update, remove, extract, invalidate }
}
