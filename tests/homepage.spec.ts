import { testTable, expect } from './fixtures/testTable';
import { toolbarTabs } from './fixtures/testToolbar';

testTable.describe('Page Content', () => {
    testTable('shows title, description, and navigation steps', async ({ page }) => {
        await expect(page.locator('h1.page-title')).toHaveText('PivotTableDev');
        await expect(page.locator('.text-wrap p')).toHaveCount(2);
        await expect(page.locator('.text-wrap p').first()).toContainText('ProductSales dataset with 999 records');
        await expect(page.locator('.text-wrap p').nth(1)).toContainText('Check out how to add PivotTableDev to your project:');

        const steps = page.locator('ol.steps-list li');
        await expect(steps).toHaveCount(3);
        await expect(steps.nth(0).locator('a')).toHaveText('Install the PivotTableDev server');
        await expect(steps.nth(1).locator('a')).toHaveText('Embed the PivotTableDev UI');
        await expect(steps.nth(2).locator('a')).toHaveText('Feed your data');
    });

    testTable('step links point to correct documentation pages', async ({ page }) => {
        const steps = page.locator('ol.steps-list li');
        const expectedHrefs = [
            /^https:\/\/www\.pivottable\.dev\/doc\/[a-z]+\/install-pivottabledev-server$/,
            /^https:\/\/www\.pivottable\.dev\/doc\/[a-z]+\/embed-pivottabledev-ui$/,
            /^https:\/\/www\.pivottable\.dev\/doc\/[a-z]+\/supported-data-sources$/,
        ];
        for (let i = 0; i < 3; i++) {
            const href = await steps.nth(i).locator('a').getAttribute('href');
            expect(href?.split('?')[0]).toMatch(expectedHrefs[i]);
        }
    });
});

testTable.describe('View Tabs', () => {
    testTable('shows Pivot and Flat tabs', async ({ page }) => {
        await expect(page.locator('ptd-pivot-toolbar-button ptd-toolbar-button a')).toHaveText('Pivot');
        await expect(page.locator('ptd-flat-toolbar-button ptd-toolbar-button a')).toHaveText('Flat');
    });
});

testTable.describe('Toolbar', () => {
    testTable('renders all toolbar tabs', async ({ page }) => {
        await expect(page.locator('ptd-toolbar')).toBeVisible();

        for (const { selector, label } of toolbarTabs) {
            const tab = page.locator(`ptd-toolbar ${selector}`);
            await expect(tab).toHaveCount(1);
            await expect(tab.locator('ptd-toolbar-button a').first()).toHaveText(label);
        }
    });
});

testTable.describe('Pivot Table', () => {
    testTable('shows correct headers and data across countries', async ({ pivotTable }) => {
        await pivotTable.waitForDataLoadedAndRendered();

        // Row and column structure headers
        await expect(pivotTable.getCell(0, 0)).toHaveText('Category');
        await expect(pivotTable.getCell(0, 1)).toHaveText('Country');
        await expect(pivotTable.getCell(1, 0)).toHaveText('Color');

        // Country columns
        await expect(pivotTable.getCell(1, 1)).toHaveText('Australia');
        await expect(pivotTable.getCell(1, 2)).toHaveText('Canada');
        await expect(pivotTable.getCell(1, 3)).toHaveText('France');
        await expect(pivotTable.getCell(1, 4)).toHaveText('Germany');

        // Category rows
        await expect(pivotTable.getCell(2, 0)).toHaveText('Accessories');
        await expect(pivotTable.getCell(3, 0)).toHaveText('Bikes');
        await expect(pivotTable.getCell(4, 0)).toHaveText('Cars');
        await expect(pivotTable.getCell(5, 0)).toHaveText('Clothing');
        await expect(pivotTable.getCell(6, 0)).toHaveText('Components');
        await expect(pivotTable.getCell(7, 0)).toHaveText('Grand total');

        // Sum of Price
        await expect(pivotTable.getCell(2, 1)).toHaveText('3,452');
        await expect(pivotTable.getCell(3, 2)).toHaveText('46,193');
        await expect(pivotTable.getCell(4, 3)).toHaveText('987,387');
        await expect(pivotTable.getCell(6, 4)).toHaveText('42,892');
        await expect(pivotTable.getCell(7, 1)).toHaveText('1,372,281');
    });
});

testTable.describe('Flat Table', () => {
    testTable('shows all column headers and first data row', async ({ switchToFlatTable, flatTable }) => {
        await switchToFlatTable();
        await flatTable.waitForDataLoadedAndRendered();

        await expect(flatTable.getCell(0, 0)).toHaveText('Category');
        await expect(flatTable.getCell(0, 1)).toHaveText('Size');
        await expect(flatTable.getCell(0, 2)).toHaveText('Color');
        await expect(flatTable.getCell(0, 3)).toHaveText('Destination');
        await expect(flatTable.getCell(0, 4)).toHaveText('Business Type');

        await expect(flatTable.getCell(1, 0)).toHaveText('Accessories');
        await expect(flatTable.getCell(1, 1)).toHaveText('262 oz');
        await expect(flatTable.getCell(1, 2)).toHaveText('red');
        await expect(flatTable.getCell(1, 3)).toHaveText('Australia');
        await expect(flatTable.getCell(1, 4)).toHaveText('Specialty Bike Shop');
    });
});
