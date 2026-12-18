import { testTable, expect } from './fixtures/testTable';
import { toolbarTabs } from './fixtures/testToolbar';

// A formatted number such as 7, 1,234 or 19,694
const NUMBER = /^\d{1,3}(,\d{3})*$/;
const NUMBER_OR_EMPTY = /^(\d{1,3}(,\d{3})*)?$/;

testTable.describe('Page Content', () => {
    testTable('shows title, description, and navigation steps', async ({ page }) => {
        await expect(page.locator('h1.page-title')).toHaveText('PivotTableDev');
        await expect(page.locator('.text-wrap p')).toHaveCount(2);
        await expect(page.locator('.text-wrap p').first()).toContainText('150MB dataset with 5.6M records');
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
    testTable('shows correct headers and data across US states', async ({ pivotTable }) => {
        await pivotTable.waitForDataLoadedAndRendered();

        // Column structure headers
        await expect(pivotTable.getCell(0, 0)).toHaveText('Year');
        await expect(pivotTable.getCell(1, 0)).toHaveText('Gender');
        await expect(pivotTable.getCell(1, 1)).toHaveText('US State');
        await expect(pivotTable.getCell(2, 0)).toHaveText('Name');

        // State columns
        await expect(pivotTable.getCell(2, 1)).toHaveText('AK');
        await expect(pivotTable.getCell(2, 2)).toHaveText('AL');
        await expect(pivotTable.getCell(2, 3)).toHaveText('AR');
        await expect(pivotTable.getCell(2, 4)).toHaveText('AZ');

        // Year rows
        await expect(pivotTable.getCell(3, 0)).toHaveText('1910');
        await expect(pivotTable.getCell(4, 0)).toHaveText('1911');
        await expect(pivotTable.getCell(6, 0)).toHaveText('1913');

        // Data cells: the dataset on the demo server can change, so check the
        // format only (a number such as 1,234, or empty), not the values
        const dataTexts: string[] = [];
        for (const row of [3, 4, 6]) {
            for (let col = 1; col <= 4; col++) {
                const cell = pivotTable.getCell(row, col);
                await expect(cell).toHaveText(NUMBER_OR_EMPTY);
                dataTexts.push((await cell.textContent())?.trim() ?? '');
            }
        }
        // ...and that the values have loaded: at least one of these cells has a number
        expect(dataTexts.some((text) => NUMBER.test(text))).toBe(true);
    });
});

testTable.describe('Flat Table', () => {
    testTable('shows all column headers and first data row', async ({ switchToFlatTable, flatTable }) => {
        await switchToFlatTable();
        await flatTable.waitForDataLoadedAndRendered();

        await expect(flatTable.getCell(0, 0)).toHaveText('Name');
        await expect(flatTable.getCell(0, 1)).toHaveText('Year');
        await expect(flatTable.getCell(0, 2)).toHaveText('Gender');
        await expect(flatTable.getCell(0, 3)).toHaveText('US State');
        await expect(flatTable.getCell(0, 4)).toHaveText('Name Occurrences');

        await expect(flatTable.getCell(1, 0)).toHaveText('Mary');
        await expect(flatTable.getCell(1, 1)).toHaveText('1910');
        await expect(flatTable.getCell(1, 2)).toHaveText('F');
        await expect(flatTable.getCell(1, 3)).toHaveText('AK');
        // Name Occurrences: check the format only, the value depends on the dataset
        await expect(flatTable.getCell(1, 4)).toHaveText(NUMBER);
    });
});
