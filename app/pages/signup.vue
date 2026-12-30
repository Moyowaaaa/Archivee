<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({
  title: 'Create your account',
  description: 'Create an Archive account and start saving articles, videos, threads, and PDFs.',
  ogTitle: 'Create your account · Archive',
  ogDescription: 'Create an Archive account and start saving articles, videos, threads, and PDFs.',
  twitterTitle: 'Create your account · Archive',
  twitterDescription: 'Create an Archive account and start saving articles, videos, threads, and PDFs.'
})

const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)
const auth = useAuthStore()

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function onSubmit() {
  error.value = ''
  if (!emailPattern.test(email.value.trim()) || password.value.length < 8) {
    error.value = 'Enter a valid email and a password with at least 8 characters.'
    return
  }

  submitting.value = true
  const parts = name.value.trim().split(/\s+/).filter(Boolean)
  const ok = await auth.register({
    email: email.value.trim(),
    password: password.value,
    firstName: parts[0],
    lastName: parts.slice(1).join(' ') || undefined
  })
  if (ok) await navigateTo('/')
  else error.value = auth.error || 'Unable to create your account.'
  submitting.value = false
}
</script>

<template>
  <form class="flex flex-col gap-[18px]" novalidate @submit.prevent="onSubmit">
    <h1 class="text-8xl font-semibold leading-[1.2] text-fg">Start your library</h1>
    <p class="text-base leading-[1.5] text-fg-secondary">
      Start your personal library with a free account.
    </p>

    <AuthField
      id="signup-name"
      v-model="name"
      label="Name"
      icon="lucide:user"
      placeholder="Maya Krishnan"
      autocomplete="name"
    />

    <AuthField
      id="signup-password"
      v-model="password"
      label="Password"
      icon="lucide:lock"
      type="password"
      placeholder="At least 8 characters"
      autocomplete="new-password"
      :error="error"
    />

    <AuthField
      id="signup-email"
      v-model="email"
      label="Email"
      icon="lucide:mail"
      type="email"
      placeholder="you@studio.co"
      autocomplete="email"
      :error="error"
    />

    <button
      type="submit"
      :disabled="submitting"
      class="pressable flex items-center justify-center gap-2 rounded-sm bg-accent px-4 py-[13px] text-base-md font-semibold text-on-accent transition-colors duration-150 ease-out hover:bg-accent/90 disabled:opacity-60"
    >
      <Icon name="lucide:send" :size="16" />
      {{ submitting ? 'Creating account…' : 'Create my account' }}
    </button>

    <p class="text-xs leading-[1.25] text-fg-tertiary">
      By continuing you agree to the Terms and Privacy Policy.
    </p>

    <p class="text-sm text-fg-secondary">
      Already have an account?
      <NuxtLink to="/signin" class="font-medium text-accent-text hover:underline">Sign in</NuxtLink>
    </p>
  </form>
</template>
