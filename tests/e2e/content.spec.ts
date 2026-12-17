import {test, expect} from './fixtures';
import baseline from '../fixtures/public-content.json';
const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();
for (const [path, content] of Object.entries(baseline)) {
    test(`${path} preserves pre-migration content, navigation and media`, async ({page}) => {
        await page.addInitScript(() => localStorage.setItem('cookie-consent', 'denied'));
        await page.goto(path, {waitUntil: 'networkidle'});
        await expect(page).toHaveTitle(content.title);
        expect(normalize(await page.locator('main').innerText())).toBe(normalize(content.text));
        const links = await page.locator('a').evaluateAll((elements) =>
            elements.map((el) => ({
                text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
                href: el.getAttribute('href'),
            })),
        );
        expect(links).toEqual(content.links);
        const media = await page
            .locator('main img,main video')
            .evaluateAll((elements) =>
                elements.map((el) => ({src: el.getAttribute('src')?.split('?')[0], alt: el.getAttribute('alt')})),
            );
        const unique = (items: typeof media) => [...new Set(items.map((item) => JSON.stringify(item)))].sort();
        expect(unique(media)).toEqual(unique(content.media.map((el) => ({...el, src: el.src?.split('?')[0]}))));
    });
}
