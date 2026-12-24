import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    // Chunk splitting for faster initial load
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'animation-vendor': ['gsap', 'framer-motion'],
          'ui-vendor': ['lucide-react'],
        },
      },
    },
    // Warn if chunks exceed 800kb
    chunkSizeWarningLimit: 800,
    // Keep fonts as files: the security policy doesn't allow them inline
    assetsInlineLimit: 0,
  },
});
