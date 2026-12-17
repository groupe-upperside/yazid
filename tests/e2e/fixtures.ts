import {test as base, expect} from '@playwright/test';
export const test = base.extend({
    page: async ({page}, use) => {
        await page.route(
            /(snipcart\.com|static\.cdn\.prismic\.io|googletagmanager\.com|zenchef\.com|marker\.io)/,
            (route) => route.abort(),
        );
        await page.route('**/api/product/*', (route) =>
            route.fulfill({
                json: {
                    stock: ['1', '2', '13'].includes(route.request().url().split('/').at(-1) ?? '') ? 0 : 20,
                    allowOutOfStockPurchases: false,
                },
            }),
        );
        await use(page);
    },
});
export {expect};
