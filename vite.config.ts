import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(), 
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'biddagriha-logo.png',
          'biddagriha-256.png',
          'biddagriha.ico',
          'icon.svg',
          'icon.png',
          'icon.ico',
          'fonts/**/*.woff2',
          'fonts/**/*.ttf'
        ],
        manifest: {
          name: 'বিদ্যাগৃহ (Biddagriha)',
          short_name: 'বিদ্যাগৃহ',
          description: 'বিদ্যাগৃহ (Biddagriha) — School & Institution Management',
          theme_color: '#ffffff',
          icons: [
            {
              src: 'biddagriha-256.png',
              sizes: '256x256',
              type: 'image/png'
            },
            {
              src: 'biddagriha-logo.png',
              sizes: '512x512',
              type: 'image/png'
            }
          ]
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          maximumFileSizeToCacheInBytes: 5000000,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,ttf}'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/\/api\//],
          runtimeCaching: [
            {
              urlPattern: /^https?:\/\/.*\/api\/.*$/,
              handler: 'NetworkOnly'
            }
          ]
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('xlsx') || id.includes('jspdf') || id.includes('html2canvas')) {
                return 'vendor-export';
              }
              if (id.includes('dexie')) {
                return 'vendor-storage';
              }
              if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom') || id.includes('zustand')) {
                return 'vendor-react';
              }
            }
          },
        },
      },
    },
  };
});
