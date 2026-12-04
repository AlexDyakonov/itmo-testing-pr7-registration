const { defineConfig } = require('@playwright/test');

const port = process.env.JUICE_SHOP_PORT ?? '3000';

module.exports = defineConfig({
  testDir: './tests',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never', title: 'ПР7 · Регистрация в Juice Shop · Дьяконов А. В.' }],
  ],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: 'chromium',
    locale: 'en-US',
    screenshot: 'on',
    video: 'on',
    trace: 'retain-on-failure',
  },
});
