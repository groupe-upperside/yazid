import {defineConfig, devices} from '@playwright/test';
import 'dotenv/config';
const port = Number(process.env.E2E_PORT ?? 3103);
export default defineConfig({
    testDir: './tests/e2e',
    outputDir: './test-results/functional',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: 2,
    reporter: process.env.CI ? [['github'], ['html', {open: 'never'}]] : 'list',
    use: {
        baseURL: `http://localhost:${port}`,
        locale: 'fr-FR',
        timezoneId: 'Europe/Paris',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
    },
    projects: [{name: 'chromium', use: {...devices['Desktop Chrome']}}],
    webServer: {
        command: `bun run start --port ${port}`,
        url: `http://localhost:${port}/api/health`,
        reuseExistingServer: false,
        timeout: 120000,
        env: {
            APP_MAILJET_KEY: 'test',
            APP_MAILJET_SECRET: 'test',
            SNIPCART_SECRET_KEY: 'test',
            SLICE_SIMULATOR_SECRET: 'e2e-simulator-secret',
        },
    },
});
