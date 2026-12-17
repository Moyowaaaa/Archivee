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
    url: 'https://archive.local',
    name: 'Archive'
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
