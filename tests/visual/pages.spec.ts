import {test, expect} from '../e2e/fixtures';
for (const [name, path] of [
    ['home', '/fr-fr'],
    ['products', '/fr-fr/click-and-collect'],
    ['cart', '/fr-fr/cart'],
]) {
    for (const [size, width, height] of [
        ['desktop', 1440, 1000],
        ['mobile', 390, 844],
    ] as const) {
        test(`${name} ${size}`, async ({page}) => {
            test.setTimeout(90000);
            await page.setViewportSize({width, height});
            await page.addInitScript(() => localStorage.setItem('cookie-consent', 'denied'));
            await page.clock.install();
            await page.goto(path, {waitUntil: 'networkidle'});
            await page.locator('main').waitFor({state: 'visible'});
            await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);
            await page.evaluate(async () => {
                const images = [...document.images];
                images.forEach((image) => {
                    image.loading = 'eager';
                });
                await Promise.all(images.map((image) => image.decode().catch(() => {})));
                await document.fonts.ready;
                document.querySelectorAll('video').forEach((video) => {
                    video.pause();
                    video.currentTime = 0;
                });
            });
            await expect(page).toHaveScreenshot(`${name}-${size}.png`, {fullPage: true, animations: 'disabled'});
        });
    }
}
