import {test, expect} from './fixtures';

test('revoking consent from another tab clears analytics after reloading', async ({page}) => {
    await page.goto('/fr-fr');
    await page.getByRole('button', {name: 'Accepter', exact: true}).click();
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(1);
    await Promise.all([
        page.waitForEvent('load'),
        page.evaluate(() => {
            document.cookie = '_ga_review=tracking; path=/';
            localStorage.setItem('cookie-consent', 'denied');
            window.dispatchEvent(new StorageEvent('storage', {key: 'cookie-consent', newValue: 'denied'}));
        }),
    ]);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.cookie)).not.toContain('_ga_review');
    expect(await page.evaluate(() => typeof window.gtag)).toBe('undefined');
});

test('closing and reopening a product resets its quantity', async ({page}) => {
    await page.addInitScript(() => localStorage.setItem('cookie-consent', 'denied'));
    await page.goto('/fr-fr/click-and-collect');
    const card = page
        .locator(
            'main button.snipcart-add-item:not([data-item-id="1"]):not([data-item-id="2"]):not([data-item-id="13"])',
        )
        .first()
        .locator('..');
    await card.locator('.group').first().click();
    const add = page.getByRole('button', {name: 'Ajouter au panier', exact: true});
    const initial = Number(await add.getAttribute('data-item-quantity'));
    await page.getByRole('button', {name: 'Augmenter la quantité'}).click();
    await expect(add).toHaveAttribute('data-item-quantity', String(initial + 1));
    await page.getByRole('button', {name: 'Close', exact: true}).click();
    await expect(add).toHaveCount(0);
    await card.locator('.group').first().click();
    await expect(add).toHaveAttribute('data-item-quantity', String(initial));
    await page.getByRole('button', {name: 'Close', exact: true}).click();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
});
