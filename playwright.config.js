const { defineConfig } = require('playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
    },
  },
  webServer: {
    command: 'npm start',
    url: 'http://127.0.0.1:3000/api/tasks',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
