import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-01',
  modules: ['@pinia/nuxt'],
  devtools: { enabled: false },
  vite: { plugins: [tailwindcss()] },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'Isoform — Isometric Design & Animation Studio',
      meta: [
        { name: 'description', content: 'Drag & drop isometric design and animation studio. Directly in your browser.' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ]
    }
  }
})
