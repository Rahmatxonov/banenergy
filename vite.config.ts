import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['systeminformation'],
  },
  build: {
    rollupOptions: {
      external: ['systeminformation'], // 🔥 SHU HAL QILADI
    },
  },
});
