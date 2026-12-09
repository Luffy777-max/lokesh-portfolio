import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const hasAssignedPort = Boolean(process.env.PASEO_PORT || process.env.PORT);
const port = Number(process.env.PASEO_PORT || process.env.PORT || 5173);
const host = process.env.HOST || '127.0.0.1';
const previewUrl = process.env.ARENA_PREVIEW_URL || '';
const listener = {
  host,
  port,
  strictPort: hasAssignedPort,
  allowedHosts: URL.canParse(previewUrl) ? [new URL(previewUrl).hostname] : [],
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: listener,
  preview: listener,
  build: {
    target: 'es2022',
    // three.js streams in with the lazily loaded canvas, so the entry stays small.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lucide-react'],
        },
      },
    },
  },
});
