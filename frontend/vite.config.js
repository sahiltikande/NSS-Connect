import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the Vite server forwards API and file requests to the Spring Boot backend.
const backend = 'http://localhost:8080';

export default defineConfig({
  // GitHub Pages serves the site from /<repo>/; set VITE_BASE there. Locally and in Docker it is /.
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      '/files': { target: backend, changeOrigin: true },
      '/swagger-ui': { target: backend, changeOrigin: true },
      '/v3': { target: backend, changeOrigin: true },
    },
  },
});
