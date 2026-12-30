// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/fonts', '@nuxt/image', '@nuxt/icon/module', '@nuxtjs/device', '@nuxtjs/i18n', '@nuxtjs/seo', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()]
  },
  app: {
    head: {
      // lang is set by @nuxtjs/i18n — don't pin it here.
      title: 'Archive',
      meta: [
        { name: 'description', content: 'Save articles, videos, threads, and PDFs. Revisit them in a calm personal library.' },
        { name: 'theme-color', content: '#4F46E5' },
        { name: 'application-name', content: 'Archive' },
        { name: 'apple-mobile-web-app-title', content: 'Archive' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' }
      ],
      // Resolve the stored theme before first paint to avoid a flash of the wrong colour scheme.
      script: [
        {
          key: 'theme-init',
          innerHTML: `(function(){try{var t=localStorage.getItem('archive-theme')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}})()`
        }
      ]
    }
  },
  fonts: {
    families: [
      { name: 'Switzer', provider: 'fontshare' },
      { name: 'Inter', provider: 'google' },
      { name: 'Newsreader', provider: 'google', styles: ['normal', 'italic'] }
    ]
  },
  icon: {
    // Lucide is the only icon family in the design.
    serverBundle: 'local',
    collections: ['lucide']
  },
  i18n: {
    defaultLocale: 'en',
    locales: [{ code: 'en', name: 'English', file: 'en.json' }],
    strategy: 'no_prefix'
  },
  site: {
    url: process.env.NUXT_SITE_URL || 'http://localhost:3000',
    name: 'Archive',
    description: 'Save articles, videos, threads, and PDFs. Revisit them in a calm personal library.',
    defaultLocale: 'en'
  },
  seo: {
    fallbackTitle: false
  },
  robots: {
    credits: false
  },
  sitemap: {
    exclude: [
      '/',
      '/favourites',
      '/search',
      '/settings',
      '/trash',
      '/tags',
      '/magic-link',
      '/collections/**',
      '/items/**'
    ]
  },
  routeRules: {
    '/signin': { robots: 'index, follow' },
    '/signup': { robots: 'index, follow' },
    '/': { robots: 'noindex, nofollow' },
    '/favourites': { robots: 'noindex, nofollow' },
    '/search': { robots: 'noindex, nofollow' },
    '/settings': { robots: 'noindex, nofollow' },
    '/trash': { robots: 'noindex, nofollow' },
    '/tags': { robots: 'noindex, nofollow' },
    '/magic-link': { robots: 'noindex, nofollow' },
    '/collections/**': { robots: 'noindex, nofollow' },
    '/items/**': { robots: 'noindex, nofollow' }
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE ?? 'http://localhost:8000/api/v1'
    }
  },
  devServer: { port: 3000 },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true }
})
