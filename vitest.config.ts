import galleryConfig from './gallery.config.ts';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { conditions: ['browser'] },
  plugins: galleryConfig.plugins,
  test: { server: { deps: { inline: ['@material/material-color-utilities'] } } }
});
