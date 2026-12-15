import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En dev : Vite (5173) redirige /api vers le serveur Node (3001).
export default defineConfig({
  root: 'client',
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true },
  server: {
    port: 5173,
    strictPort: true,
    // changeOrigin: false garde l'adresse du site, que l'API compare pour refuser les autres sites (proteger.ts)
    proxy: { '/api': { target: 'http://127.0.0.1:3001', changeOrigin: false } },
  },
});
