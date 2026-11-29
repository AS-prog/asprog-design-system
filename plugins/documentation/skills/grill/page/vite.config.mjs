import { defineConfig } from 'vite';

export default defineConfig({
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: '../assets',
    emptyOutDir: false,
    lib: { entry: 'src/main.jsx', formats: ['iife'], name: 'camino', fileName: () => 'page.js', cssFileName: 'page' },
  },
});
