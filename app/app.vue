<script setup lang="ts">
useAppearance()

const description = 'Save articles, videos, threads, and PDFs. Revisit them in a calm personal library.'

useHead({ titleTemplate: (pageTitle) => (pageTitle ? `${pageTitle} · Archive` : 'Archive') })
useSeoMeta({
  description,
  ogDescription: description,
  ogType: 'website',
  ogSiteName: 'Archive',
  ogImage: '/og.png',
  ogImageAlt: 'Archive — Everything worth remembering, in one place.',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
  twitterTitle: 'Archive',
  twitterDescription: description,
  twitterImage: '/og.png',
  twitterImageAlt: 'Archive — Everything worth remembering, in one place.'
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
