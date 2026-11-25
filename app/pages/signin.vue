<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'Sign in' })

const email = ref('')
const error = ref('')
const submitting = ref(false)

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function onSubmit() {
  error.value = ''
  if (!emailPattern.test(email.value.trim())) {
    error.value = 'Enter the email address you signed up with.'
    return
  }

  submitting.value = true
  await navigateTo({
    path: '/magic-link',
    query: { email: email.value.trim(), from: 'signin' }
  })
  submitting.value = false
}
</script>

<template>
  <form class="flex flex-col gap-[18px]" novalidate @submit.prevent="onSubmit">
    <h1 class="text-8xl font-semibold leading-[1.2] text-fg">Welcome back</h1>
    <p class="text-base leading-[1.5] text-fg-secondary">
      Enter your email and we'll send a sign-in link. No password to remember.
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

    <button
      type="submit"
      :disabled="submitting"
      class="pressable flex items-center justify-center gap-2 rounded-sm bg-accent px-4 py-[13px] text-base-md font-semibold text-on-accent transition-colors duration-150 ease-out hover:bg-accent/90 disabled:opacity-60"
    >
      <Icon name="lucide:send" :size="16" />
      {{ submitting ? 'Sending link…' : 'Send sign-in link' }}
    </button>

    <p class="text-sm text-fg-secondary">
      New here?
      <NuxtLink to="/signup" class="font-medium text-accent-text hover:underline">Create an account</NuxtLink>
    </p>
  </form>
</template>
