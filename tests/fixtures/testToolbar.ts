import { Locator, Page } from "@playwright/test";
import { testWithDataSource } from "../testWithDataSource";

/**
 * Toolbar tabs in DOM order, with the label each one renders.
 *
 * Tabs are asserted by element name rather than by index or count: the toolbar
 * collapses tabs it cannot fit into the "More" dropdown (marking them
 * `.ptd-wrapped` and the view `.ptd-hidden-tabs`), so how many tabs are laid out
 * depends on the viewport width. The elements themselves are always in the DOM.
 */
export const toolbarTabs = [
    { selector: "ptd-connect-toolbar-button", label: "Connect" },
    { selector: "ptd-open-report-toolbar-button", label: "Open" },
    { selector: "ptd-save-toolbar-button", label: "Save" },
    { selector: "ptd-flat-toolbar-button", label: "Flat" },
    { selector: "ptd-pivot-toolbar-button", label: "Pivot" },
    { selector: "ptd-field-list-toolbar-button", label: "Fields" },
    { selector: "ptd-cell-formatter-toolbar-button", label: "Format cells" },
    { selector: "ptd-fullscreen-toolbar-button", label: "Fullscreen" },
];

export class TestToolbar {
    public readonly toolbar: Locator;
    public readonly connectTab: Locator;
    public readonly openTab: Locator;
    public readonly saveTab: Locator;
    public readonly flatTab: Locator;
    public readonly pivotTab: Locator;
    public readonly fieldListTab: Locator;
    public readonly formatCellsTab: Locator;
    public readonly fullscreenTab: Locator;
    public readonly moreTab: Locator;

    constructor(public readonly page: Page) {
        this.toolbar = page.locator("ptd-toolbar");
        this.connectTab = this.toolbar.locator("ptd-connect-toolbar-button");
        this.openTab = this.toolbar.locator("ptd-open-report-toolbar-button");
        this.saveTab = this.toolbar.locator("ptd-save-toolbar-button");
        this.flatTab = this.toolbar.locator("ptd-flat-toolbar-button");
        this.pivotTab = this.toolbar.locator("ptd-pivot-toolbar-button");
        this.fieldListTab = this.toolbar.locator("ptd-field-list-toolbar-button");
        this.formatCellsTab = this.toolbar.locator("ptd-cell-formatter-toolbar-button");
        this.fullscreenTab = this.toolbar.locator("ptd-fullscreen-toolbar-button");
        this.moreTab = this.toolbar.locator("ptd-more-toolbar-button");
    }

    public async waitForRender() {
        await this.toolbar.locator("ptd-toolbar-view").waitFor({ state: "visible" });
    }

    public getTabLink(tab: Locator) {
        return tab.locator("ptd-toolbar-button a").first();
    }

    public async clickTab(tab: Locator) {
        await this.getTabLink(tab).click();
    }
}

type TestToolbarFixtures = {
    toolbar: TestToolbar;
};

export const testToolbar = testWithDataSource.extend<TestToolbarFixtures>({
    toolbar: async ({ page }, use) => {
        await use(new TestToolbar(page));
    },
});

export { expect } from "@playwright/test";
