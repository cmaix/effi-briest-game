import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        // Phaser in eigenen Chunk auslagern → besseres Browser-Caching
        manualChunks: { phaser: ['phaser'] },
      },
    },
  },
  server: {
    port: 3000,
    host: true, // Erreichbar von außerhalb des Containers
  },
});
