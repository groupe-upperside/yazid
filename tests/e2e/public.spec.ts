import {test, expect} from './fixtures';
for (const lang of ['fr-fr', 'en-us']) {
    for (const path of [
        '',
        '/chef',
        ...(lang === 'fr-fr' ? ['/press'] : []),
        '/click-and-collect',
        '/cart',
        '/contact/informations',
    ]) {
        test(`${lang}${path} keeps its public Prismic page`, async ({page}) => {
            const errors: string[] = [];
            page.on('pageerror', (error) => errors.push(error.message));
            const response = await page.goto(`/${lang}${path}`);
            expect(response?.status()).toBe(200);
            await expect(page.locator('main')).toBeVisible();
            await expect(page.locator('html')).toHaveAttribute('lang', lang);
            expect(errors).toEqual([]);
        });
    }
}
test('root URL keeps the default French content and assets remain accessible', async ({page, request}) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-fr');
    expect((await request.get('/api/health')).ok()).toBeTruthy();
    expect((await request.get('/fonts/AvenirLTStd-Roman.otf')).ok()).toBeTruthy();
});
test('analytics requires consent and cookie choices can be reopened', async ({page}) => {
    await page.goto('/fr-fr');
    const dialog = page.getByRole('dialog', {name: 'Gestion des cookies'});
    await expect(dialog).toBeVisible();
    expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
    await dialog.getByRole('button', {name: 'Refuser', exact: true}).click();
    await expect(dialog).toBeHidden();
    await page.getByRole('button', {name: 'Gérer mes cookies'}).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', {name: 'Accepter', exact: true}).click();
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(1);
});
test('simulator without its production secret cannot expose Slice Machine', async ({page}) => {
    await page.goto('/fr-fr/slice-simulator');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('iframe')).toHaveCount(0);
});
