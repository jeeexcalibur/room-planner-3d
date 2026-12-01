import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), tailwindcss()],
  build: {
    // Inti three.js sendiri sekitar 700 kB setelah minify dan tidak bisa dipecah lebih jauh;
    // batas ini menjaga peringatan tetap muncul kalau chunk lain ikut membengkak.
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        // Library jarang berubah dipisah dari kode aplikasi, jadi deploy berikutnya cukup
        // mengunduh ulang chunk aplikasi yang kecil. Grup dengan priority lebih tinggi dicek
        // lebih dulu; react harus menang agar tidak ikut tertarik ke chunk react-three.
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/, priority: 30 },
            {
              name: 'react-three',
              test: /node_modules[\\/](@react-three|three-stdlib|troika-|camera-controls|maath|zustand|its-fine|suspend-react|@monogrid|@use-gesture|meshline|stats-gl|hls\.js)/,
              priority: 20,
            },
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 40 },
          ],
        },
      },
    },
  },
})
