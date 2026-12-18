import { expect, Locator, Page } from "@playwright/test";
import { testWithDataSource } from "../testWithDataSource";

export class TestTableComponent {
    public readonly grid: Locator;
    public readonly preloader: Locator;
    public readonly scrollPane: Locator;

    constructor(public readonly page: Page, public readonly parent: string = '') {
        this.grid = page.locator(`${this.parent} ptd-grid`);
        this.preloader = page.locator(`${this.parent} ptd-preloader`);
        this.scrollPane = page.locator(`${this.parent} .ptd-scroller`);
    }

    public async waitForPreloaderToShow() {
        await this.preloader.waitFor({ state: 'visible' });
    }

    public async waitForPreloaderToHide(timeout: number = 30000) {
        await this.preloader.waitFor({ state: 'hidden', timeout: timeout });
    }

    public async waitForDataLoadedAndRendered() {
        await this.grid.waitFor({ state: 'visible' });
        await this.page.evaluate(
            () => new Promise(async (resolve) => {
                // Both tables sit in the DOM at the same time — the inactive one is
                // display:none — so pick the rendered one rather than whichever tag
                // happens to come first.
                const control = [
                    document.getElementsByTagName("ptd-pivot-table")[0],
                    document.getElementsByTagName("ptd-flat-table")[0],
                ].find((table) => table?.checkVisibility());
                await (control as any)["isDatasetComplete"];
                resolve(true);
            })
        );

        await this.waitForRender();
    }

    public async waitForRender() {
        await this.page.evaluate(
            () => new Promise((resolve) => {
                const timeout = setTimeout(() => {
                    resolve(false);
                }, 100);
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        clearTimeout(timeout);
                        resolve(true);
                    });
                });
            })
        );
    }

    public getCell(rowIdx: number, colIdx: number) {
        let cell = this.grid.locator(`.ptd-cell[data-r="${rowIdx}"][data-c="${colIdx}"]`);
        if (!cell) throw new Error(`Cell not found at row ${rowIdx} and column ${colIdx}`);
        return cell.first();
    }

    public async clickExpandHandler(rowIdx: number, colIdx: number) {
        let expanded = this.getCell(rowIdx, colIdx).locator(`.ptd-expand`);
        if (!expanded || !expanded.first()) throw new Error(`Expand handler not found at row ${rowIdx} and column ${colIdx}`);
        try {
            await expanded.first().click();
            return this.waitForRender();
        } catch (error: any) {
            throw new Error(`Failed to click expand handler at row ${rowIdx} and column ${colIdx}: ${error.message}`);
        }
    }

    public async isExpanded(rowIdx: number, colIdx: number) {
        await expect(this.getCell(rowIdx, colIdx)).toHaveClass(/ptd-expanded/);
    }

    public async isCollapsed(rowIdx: number, colIdx: number) {
        await expect(this.getCell(rowIdx, colIdx)).toHaveClass(/ptd-collapsed/);
    }

    public getColumnResizer(rowIdx: number, colIdx: number) {
        return this.getCell(rowIdx, colIdx).locator(`ptd-column-resizer`).first();
    }

    public getRowResizer(rowIdx: number, colIdx: number) {
        return this.getCell(rowIdx, colIdx).locator(`ptd-row-resizer`).first();
    }

    public async scrollToRow(rowIdx: number) {
        await this.page.locator('ptd-flat-table, ptd-pivot-table').evaluate((table: any, rowIdx: number) => {
            table.scrollToRow(rowIdx);
        }, rowIdx);
        return this.waitForRender();
    }

    public async scrollToColumn(colIdx: number) {
        await this.page.locator('ptd-flat-table, ptd-pivot-table').evaluate((table: any, colIdx: number) => {
            table.scrollToColumn(colIdx);
        }, colIdx);
        return this.waitForRender();
    }

    public async setFilters(filters: any[]) {
        await this.page.locator('ptd-flat-table, ptd-pivot-table').evaluate((table: any, filters: any[]) => {
            table.setFilters(filters);
        }, filters);
        return this.waitForRender();
    }

}

type TestTableFixtures = {
    flatTable: TestTableComponent;
    pivotTable: TestTableComponent;
    switchToFlatTable: () => Promise<void>;
    switchToPivotTable: () => Promise<void>;
}

export const testTable = testWithDataSource.extend<TestTableFixtures>({
    flatTable: async ({ page }, use) => {
        await use(new TestTableComponent(page, 'ptd-flat-table'));
    },
    pivotTable: async ({ page }, use) => {
        await use(new TestTableComponent(page, 'ptd-pivot-table'));
    },
    switchToFlatTable: async ({ page }, use) => {
        await use(async () => {
            await page.locator('ptd-toolbar ptd-flat-toolbar-button ptd-toolbar-button a').click();
            await page.locator('ptd-flat-table').waitFor({ state: 'visible' });
        });
    },
    switchToPivotTable: async ({ page }, use) => {
        await use(async () => {
            await page.locator('ptd-toolbar ptd-pivot-toolbar-button ptd-toolbar-button a').click();
            await page.locator('ptd-pivot-table').waitFor({ state: 'visible' });
        });
    },
});

export { expect } from '@playwright/test';
