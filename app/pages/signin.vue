<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({
  title: 'Sign in',
  description: 'Sign in to Archive and open your personal library.',
  ogTitle: 'Sign in · Archive',
  ogDescription: 'Sign in to Archive and open your personal library.',
  twitterTitle: 'Sign in · Archive',
  twitterDescription: 'Sign in to Archive and open your personal library.'
})

const email = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)
const auth = useAuthStore()

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function onSubmit() {
  error.value = ''
  if (!emailPattern.test(email.value.trim()) || password.value.length < 8) {
    error.value = 'Enter a valid email and password.'
    return
  }

  submitting.value = true
  const ok = await auth.login(email.value.trim(), password.value)
  if (ok) await navigateTo('/')
  else error.value = auth.error || 'Unable to sign in.'
  submitting.value = false
}
</script>

<template>
  <form class="flex flex-col gap-[18px]" novalidate @submit.prevent="onSubmit">
    <h1 class="text-8xl font-semibold leading-[1.2] text-fg">Welcome back</h1>
    <p class="text-base leading-[1.5] text-fg-secondary">
      Sign in to continue building your personal library.
    </p>

    <AuthField
      id="signin-email"
      v-model="email"
      label="Email"
      icon="lucide:mail"
      type="email"
      placeholder="you@studio.co"
      autocomplete="email"
      :error="error"
    />

    <AuthField
      id="signin-password"
      v-model="password"
      label="Password"
      icon="lucide:lock"
      type="password"
      placeholder="Your password"
      autocomplete="current-password"
      :error="error"
    />

    <button
      type="submit"
      :disabled="submitting"
      class="pressable flex items-center justify-center gap-2 rounded-sm bg-accent px-4 py-[13px] text-base-md font-semibold text-on-accent transition-colors duration-150 ease-out hover:bg-accent/90 disabled:opacity-60"
    >
      <Icon name="lucide:send" :size="16" />
      {{ submitting ? 'Signing in…' : 'Sign in' }}
    </button>

    <p class="text-sm text-fg-secondary">
      New here?
      <NuxtLink to="/signup" class="font-medium text-accent-text hover:underline">Create an account</NuxtLink>
    </p>
  </form>
</template>
