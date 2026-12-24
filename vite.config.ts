import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['ikon/*.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,webp,glb,json,mp3,woff2}'], maximumFileSizeToCacheInBytes: 5_000_000 },
      manifest: {
        name: 'CERIA', short_name: 'CERIA', lang: 'id',
        description: 'Game 3D belajar untuk anak',
        start_url: './', scope: './', display: 'standalone', orientation: 'portrait',
        background_color: '#bfe9ff', theme_color: '#bfe9ff',
        icons: [
          { src: 'ikon/192.png', sizes: '192x192', type: 'image/png' },
          { src: 'ikon/512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'ikon/512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
