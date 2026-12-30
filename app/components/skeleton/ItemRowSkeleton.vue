<template>
  <div class="flex items-center gap-3 px-4 py-[13px]">
    <UiSkeleton class="size-[30px] shrink-0 rounded-[7px]" />
    <div class="flex min-w-0 flex-1 flex-col gap-1.5">
      <UiSkeleton class="h-3.5 w-[62%] rounded-sm" />
      <UiSkeleton class="h-2.5 w-[38%] rounded-sm" />
    </div>
    <UiSkeleton class="size-7 shrink-0 rounded-sm max-md:hidden" />
    <UiSkeleton class="size-7 shrink-0 rounded-sm" />
  </div>
</template>
