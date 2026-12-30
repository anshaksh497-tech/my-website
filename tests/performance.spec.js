const { test, expect } = require('@playwright/test');

const placeholderSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500">
  <rect width="100%" height="100%" fill="#e5e7eb"/>
</svg>`;

async function stubExternalContent(page) {
    await page.route('https://via.placeholder.com/**', route =>
        route.fulfill({
            status: 200,
            contentType: 'image/svg+xml',
            body: placeholderSvg
        })
    );

    await page.route('https://maps.google.com/**', route =>
        route.fulfill({
            status: 200,
            contentType: 'text/html',
            body: '<!doctype html><html lang="en"><body></body></html>'
        })
    );
}

test('Homepage meets basic browser performance budgets', async ({ page }) => {
    await stubExternalContent(page);

    const response = await page.goto('/', { waitUntil: 'load' });
    expect(response && response.ok()).toBeTruthy();

    const metrics = await page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0];
        const fcp = performance.getEntriesByName('first-contentful-paint')[0];

        return {
            ttfbMs: Math.round(
                navigation.responseStart - navigation.requestStart
            ),
            domContentLoadedMs: Math.round(
                navigation.domContentLoadedEventEnd
            ),
            firstContentfulPaintMs: fcp
                ? Math.round(fcp.startTime)
                : null,
            documentBytes: navigation.encodedBodySize
        };
    });

    console.log('Homepage performance metrics:', JSON.stringify(metrics, null, 2));

    expect(metrics.ttfbMs).toBeLessThan(1500);
    expect(metrics.domContentLoadedMs).toBeLessThan(3000);
    expect(metrics.firstContentfulPaintMs).not.toBeNull();
    expect(metrics.firstContentfulPaintMs).toBeLessThan(3000);
    expect(metrics.documentBytes).toBeGreaterThan(0);
    expect(metrics.documentBytes).toBeLessThan(150 * 1024);
});