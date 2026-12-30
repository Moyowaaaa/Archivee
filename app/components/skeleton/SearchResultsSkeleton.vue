<template>
  <div class="grid grid-cols-2 gap-3.5 max-md:grid-cols-1" role="status" aria-busy="true" aria-label="Searching">
    <span class="sr-only">Searching</span>
    <div class="flex flex-col gap-2 rounded-md border-[1.5px] border-border bg-surface p-5">
      <UiSkeleton class="h-2.5 w-20 rounded-sm" />
      <UiSkeleton class="h-5 w-[84%] rounded-sm" />
      <UiSkeleton class="h-3 w-full rounded-sm" />
      <UiSkeleton class="h-3 w-[70%] rounded-sm" />
    </div>
    <div class="overflow-hidden rounded-md border border-border bg-surface">
      <div
        v-for="row in 4"
        :key="row"
        class="flex flex-col gap-1.5 px-4 py-3"
        :class="row > 1 ? 'border-t border-border-soft' : ''"
      >
        <UiSkeleton class="h-3.5 w-[72%] rounded-sm" />
        <UiSkeleton class="h-2.5 w-[40%] rounded-sm" />
      </div>
    </div>
  </div>
</template>
