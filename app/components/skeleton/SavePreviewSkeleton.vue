<template>
  <div class="flex gap-3.5 rounded-md bg-sidebar p-3.5" role="status" aria-busy="true" aria-label="Fetching page details">
    <span class="sr-only">Fetching page details</span>
    <UiSkeleton class="h-[52px] w-[120px] shrink-0 rounded-[6px]" />
    <div class="flex min-w-0 flex-1 flex-col justify-center gap-2">
      <UiSkeleton class="h-3.5 w-[78%] rounded-sm" />
      <UiSkeleton class="h-2.5 w-[42%] rounded-sm" />
    </div>
  </div>
</template>
