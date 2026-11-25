<template>
  <div class="flex min-h-dvh bg-bg">
    <AuthBrandPanel class="w-1/2 max-lg:hidden" />

    <main class="flex w-1/2 flex-col justify-center bg-surface px-16 py-16 max-lg:w-full max-lg:px-6 max-lg:py-10">
      <div class="w-full max-w-[592px]">
        <slot />
      </div>
    </main>
  </div>
</template>
