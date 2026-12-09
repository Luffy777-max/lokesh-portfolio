import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const hasAssignedPort = Boolean(process.env.PASEO_PORT || process.env.PORT);
const port = Number(process.env.PASEO_PORT || process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  server: {
    host,
    port,
    strictPort: hasAssignedPort,
    allowedHosts: true,
  },
  preview: {
    host,
    port,
    strictPort: hasAssignedPort,
    allowedHosts: true,
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          vendor: ['react', 'react-dom', 'lucide-react'],
        },
      },
    },
  },
});
