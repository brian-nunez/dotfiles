// The e2e run: BASE_URL names the stack under test (there is no default host), no retries (a flake
// is a finding), and a test.only fails the run.
import { defineConfig } from '@playwright/test';

const baseURL = process.env['BASE_URL'];
if (baseURL === undefined || baseURL === '') {
  throw new Error('BASE_URL is required: the URL of the stack the e2e run tests');
}

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: true,
  retries: 0,
  use: { baseURL, trace: 'retain-on-failure' },
});
