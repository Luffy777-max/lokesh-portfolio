import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// HOST and PORT come from the environment when a host assigns them; a fixed
// port is then strict, so a clash fails loudly instead of moving to another port.
const assignedPort = process.env.PORT;
const listener = {
  host: process.env.HOST || '127.0.0.1',
  port: Number(assignedPort || 5173),
  strictPort: Boolean(assignedPort),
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
