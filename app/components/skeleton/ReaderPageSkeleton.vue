<template>
  <div class="flex flex-col gap-[18px] px-7 pb-7 pt-1 max-md:px-4" role="status" aria-busy="true" aria-label="Loading item">
    <span class="sr-only">Loading item</span>
    <UiSkeleton class="h-3.5 w-40 rounded-sm" />
    <div class="flex gap-5 max-lg:flex-col">
      <article class="flex min-w-0 flex-1 flex-col gap-3.5 rounded-lg border border-border bg-surface p-[30px] max-md:p-5">
        <div class="flex items-start justify-between gap-3">
          <UiSkeleton class="h-2.5 w-28 rounded-sm" />
          <UiSkeleton class="size-7 rounded-sm" />
        </div>
        <UiSkeleton class="h-8 w-[92%] rounded-sm" />
        <UiSkeleton class="h-8 w-[68%] rounded-sm" />
        <UiSkeleton class="h-2.5 w-36 rounded-sm" />
        <UiSkeleton class="h-[280px] w-full rounded-md" />
        <div class="flex flex-col gap-3">
          <UiSkeleton class="h-3.5 w-full rounded-sm" />
          <UiSkeleton class="h-3.5 w-full rounded-sm" />
          <UiSkeleton class="h-3.5 w-[88%] rounded-sm" />
          <UiSkeleton class="h-3.5 w-[94%] rounded-sm" />
          <UiSkeleton class="h-3.5 w-[76%] rounded-sm" />
        </div>
      </article>
      <aside class="flex w-[300px] shrink-0 flex-col gap-3 max-lg:w-full">
        <div class="flex gap-2">
          <UiSkeleton class="h-10 flex-1 rounded-sm" />
          <UiSkeleton class="size-10 rounded-sm" />
        </div>
        <div class="flex flex-col gap-3 rounded-md border border-border bg-surface p-4">
          <UiSkeleton class="h-2.5 w-16 rounded-sm" />
          <UiSkeleton class="h-3 w-24 rounded-sm" />
          <UiSkeleton class="h-3 w-32 rounded-sm" />
        </div>
        <UiSkeleton class="h-10 w-full rounded-sm" />
        <UiSkeleton class="h-10 w-full rounded-sm" />
      </aside>
    </div>
  </div>
</template>
