<template>
  <article class="flex overflow-hidden rounded-lg border border-border bg-surface max-md:flex-col">
    <div class="flex min-w-0 flex-1 flex-col gap-3 p-6 max-md:p-5">
      <div class="flex items-center gap-2">
        <UiSkeleton class="size-[22px] rounded-[6px]" />
        <UiSkeleton class="h-3 w-28 rounded-sm" />
      </div>
      <UiSkeleton class="h-7 w-[92%] rounded-sm" />
      <UiSkeleton class="h-7 w-[70%] rounded-sm" />
      <UiSkeleton class="h-3.5 w-full max-w-[62ch] rounded-sm max-md:hidden" />
      <UiSkeleton class="h-3.5 w-[80%] max-w-[52ch] rounded-sm max-md:hidden" />
      <div class="mt-auto flex items-center justify-between pt-1">
        <UiSkeleton class="h-2.5 w-32 rounded-sm" />
        <div class="flex gap-2 max-md:hidden">
          <UiSkeleton class="size-7 rounded-sm" />
          <UiSkeleton class="size-7 rounded-sm" />
        </div>
      </div>
    </div>
    <UiSkeleton class="min-h-[220px] w-[340px] shrink-0 self-stretch rounded-none max-md:hidden" />
  </article>
</template>
