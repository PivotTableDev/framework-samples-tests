import { expect } from '@playwright/test';
import { testWithDataSource } from './testWithDataSource';

testWithDataSource.describe('Top Navigation Bar', () => {
    testWithDataSource('header is visible and fixed', async ({ page }) => {
        await expect(page.locator('header.mainheader')).toBeVisible();
        await expect(page.locator('header.mainheader')).toHaveClass(/fixed-head/);
    });

    testWithDataSource('logo is visible and links to pivottable.dev', async ({ page }) => {
        await expect(page.locator('nav.mainnav img.logo')).toBeVisible();
        await expect(page.locator('nav.mainnav a').first()).toHaveAttribute('href', /^https:\/\/www\.pivottable\.dev\//);
    });

    testWithDataSource('nav links have correct text and hrefs', async ({ page }) => {
        const links = page.locator('nav.mainnav ul li a');
        await expect(links).toHaveCount(3);

        const expectedHrefs = [
            /^https:\/\/www\.pivottable\.dev\/doc\/[a-z]+\/intro$/,
            /^https:\/\/www\.pivottable\.dev\/api-reference\/intro$/,
            /^https:\/\/www\.pivottable\.dev\/roadmap$/,
        ];
        const expectedTexts = ['Docs', 'API reference', 'Roadmap'];

        for (let i = 0; i < 3; i++) {
            await expect(links.nth(i)).toHaveText(expectedTexts[i]);
            const href = await links.nth(i).getAttribute('href');
            expect(href?.split('?')[0]).toMatch(expectedHrefs[i]);
        }
    });

    testWithDataSource('all nav links open in a new tab', async ({ page }) => {
        const links = page.locator('nav.mainnav ul li a');
        await expect(links).toHaveCount(3);

        for (const link of await links.all()) {
            await expect(link).toHaveAttribute('target', 'blank');
        }
    });
});
