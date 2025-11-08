// vite.config.js

import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: 'src',
  publicDir: '../public',

  server: {
    port: 3000,
    open: true,
    cors: true,
  },

  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
      },
    },
    sourcemap: true,
  },

  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@js': resolve(__dirname, 'src/js'),
      '@services': resolve(__dirname, 'src/js/services'),
      '@components': resolve(__dirname, 'src/js/components'),
      '@views': resolve(__dirname, 'src/js/views'),
      '@utils': resolve(__dirname, 'src/js/utils'),
    },
  },

  // Para usar variables de entorno (opcional)
  define: {
    'process.env': {}
  },
});
