<template>
  <div class="overflow-hidden rounded-md border border-border bg-surface" role="status" aria-busy="true" aria-label="Loading trash">
    <span class="sr-only">Loading trash</span>
    <div
      v-for="row in 5"
      :key="row"
      class="flex items-center gap-3 px-4 py-[13px] max-md:flex-col max-md:items-stretch"
      :class="row > 1 ? 'border-t border-border-soft' : ''"
    >
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <UiSkeleton class="size-[30px] shrink-0 rounded-[7px]" />
        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
          <UiSkeleton class="h-3.5 w-[58%] rounded-sm" />
          <UiSkeleton class="h-2.5 w-[34%] rounded-sm" />
        </div>
      </div>
      <div class="flex shrink-0 items-center gap-2 max-md:justify-end">
        <UiSkeleton class="h-8 w-[72px] rounded-sm" />
        <UiSkeleton class="h-8 w-[118px] rounded-sm" />
      </div>
    </div>
  </div>
</template>
