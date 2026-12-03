import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/transporte-escolar/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Transporte Escolar Rural',
        short_name: 'Transporte',
        description: 'Registro diário do transporte escolar (ida) com funcionamento offline',
        lang: 'pt-BR',
        display: 'standalone',
        background_color: '#f4f6f8',
        theme_color: '#1b7f3b',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
})
