import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig({
    ...base,
    testDir: './tests/visual',
    outputDir: './test-results/visual',
    snapshotPathTemplate: '{testDir}/snapshots/{arg}{ext}',
    use: {...base.use, reducedMotion: 'reduce'},
    expect: {toHaveScreenshot: {maxDiffPixelRatio: 0.005}},
});
