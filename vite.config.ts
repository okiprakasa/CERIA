import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Hanya berkas dari situs ini yang boleh jalan atau dihubungi. Tidak dipasang di `npm run dev` karena Vite memakai skrip sisipan. */
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'";
const pasangCsp: Plugin = {
  name: 'ceria-csp', apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
};

export default defineConfig({
  base: './',
  plugins: [
    pasangCsp,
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
