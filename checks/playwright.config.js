import { defineConfig } from '@playwright/test';

export default defineConfig({
  testMatch: '**/*.browser.js',
  workers: 1,
  timeout: 240_000,
  use: { browserName: 'firefox', reducedMotion: 'reduce', timezoneId: 'UTC', locale: 'it-IT' },
  webServer: [process.cwd(), process.env.BASE_DIR].filter(Boolean).map((cwd, i) => ({
    command: 'npx --no-install vite preview --config gallery.config.ts --host 127.0.0.1 --strictPort --port '+(6100+i),
    cwd, port: 6100+i
  }))
});
