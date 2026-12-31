import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwind()],
  build: {
    lib: {entry: 'styles.js', formats: ['es'], cssFileName: 'styles'},
    copyPublicDir: false
  }
});
