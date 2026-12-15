import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// VITE_BASE permite publicar en una subcarpeta (GitHub Pages: /corteya/)
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE ?? '/',
});
