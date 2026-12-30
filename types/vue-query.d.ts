import type { QueryClient } from '@tanstack/vue-query'

declare module '#app' {
  interface NuxtApp {
    $queryClient: QueryClient
  }
}

export {}
