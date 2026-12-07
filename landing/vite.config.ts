import { defineConfig } from 'vite';
export default defineConfig({
  base: '/landing/', // served from the Next.js app's public/landing and rewritten to /
  build: { target: 'es2022', rollupOptions: { output: { manualChunks: (id) => (id.includes('node_modules/three') ? 'three' : undefined) } } },
});
