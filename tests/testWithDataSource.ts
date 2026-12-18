import { test as base } from '@playwright/test';

export const testWithDataSource = base.extend({
    page: async ({ page }, use, testInfo) => {
        // Сollect logs
        const browserLog: string[] = [];

        page.on('pageerror', e => browserLog.push(`[pageerror] ${e.message}`));
        page.on('console', m => {
            const type = m.type();
            if (type === 'error' || type === 'warning')
                browserLog.push(`[console:${type}] ${m.text()}`);
        });
        page.on('requestfailed', r =>
            browserLog.push(`[requestfailed] ${r.url()} — ${r.failure()?.errorText ?? 'unknown'}`));
        page.on('response', r => {
            if (r.status() >= 400) browserLog.push(`[http ${r.status()}] ${r.url()}`);
        });

        await page.goto('/', { waitUntil: 'domcontentloaded' });
        await use(page);

        if (testInfo.status === testInfo.expectedStatus) return;

        // Dump console logs on test failure
        console.log(`\n──── browser log: ${testInfo.title} ────\n`
            + (browserLog.length ? browserLog.join('\n') : '(browser reported nothing)')
            + '\n────────────────────────────────────────');
    },
});
