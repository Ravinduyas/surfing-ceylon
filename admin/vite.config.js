import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The booking desk is served under /admin/ (by the backend, from dist/).
// `npm run dev` runs it on http://localhost:5173/admin/ and forwards /api to the backend.
const BACKEND = process.env.BACKEND_URL || 'http://localhost:4000';

export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': { target: BACKEND, changeOrigin: false } }
  },
  build: { outDir: 'dist', emptyOutDir: true }
});
