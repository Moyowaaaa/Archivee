<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'Check your inbox' })

await navigateTo('/signin', { replace: true })

const route = useRoute()

const email = computed(() =>
  typeof route.query.email === 'string' && route.query.email ? route.query.email : 'your email'
)

// Password authentication is the active Stage 1 contract; keep this legacy
// route as a safe redirect for old links.
const backTo = computed(() => (route.query.from === 'signin' ? '/signin' : '/signup'))
const backLabel = computed(() => (route.query.from === 'signin' ? 'Try a different email.' : 'Go back and try again.'))

const resending = ref(false)
const resent = ref(false)
let cooldown: ReturnType<typeof setTimeout> | null = null

async function resend() {
  if (resending.value || resent.value) return
  resending.value = true
  await navigateTo('/signin')
  resending.value = false
  resent.value = true
  cooldown = setTimeout(() => {
    resent.value = false
  }, 4000)
}

onBeforeUnmount(() => {
  if (cooldown) clearTimeout(cooldown)
})
</script>

<template>
  <div class="flex flex-col gap-[18px]">
    <h1 class="text-8xl font-semibold leading-[1.2] text-fg">Check your inbox</h1>
    <p class="text-base leading-[1.5] text-fg-secondary">
      We sent a sign-in link to {{ email }}. It expires in 15 minutes.
    </p>

    <div class="flex items-start gap-3 rounded-md bg-success-bg p-4">
      <Icon name="lucide:check" :size="18" class="mt-0.5 shrink-0 text-success" />
      <p class="text-sm leading-[1.5] text-success">
        Link sent — check spam if it doesn't arrive in a minute.
      </p>
    </div>

    <button
      type="button"
      :disabled="resending || resent"
      class="pressable flex items-center justify-center gap-2 rounded-sm border border-border bg-surface px-4 py-[13px] text-base font-medium transition-colors duration-150 ease-out hover:border-fg-tertiary/50 disabled:opacity-60"
      :class="resent ? 'text-success' : 'text-fg-secondary'"
      @click="resend"
    >
      <Icon
        :name="resent ? 'lucide:check' : 'lucide:refresh-cw'"
        :size="16"
        :class="resending ? 'animate-spin' : ''"
      />
      {{ resending ? 'Sending…' : resent ? 'Link sent again' : 'Resend link' }}
    </button>

    <p class="text-sm text-fg-secondary">
      Wrong email?
      <NuxtLink :to="backTo" class="font-medium text-accent-text hover:underline">{{ backLabel }}</NuxtLink>
    </p>
  </div>
</template>
