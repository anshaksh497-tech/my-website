const { test, expect } = require('@playwright/test');

const placeholderSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500">
  <rect width="100%" height="100%" fill="#e5e7eb"/>
</svg>`;

async function preparePage(page, width, height) {
    await page.setViewportSize({ width, height });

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

    await page.goto('/');
    await page.evaluate(() => document.fonts.ready.then(() => true));
}

test('Homepage desktop screenshot @visual', async ({ page }) => {
    await preparePage(page, 1365, 900);

    await expect(page).toHaveScreenshot('homepage-desktop.png', {
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
        mask: [page.locator('iframe')]
    });
});

test('Homepage mobile screenshot @visual', async ({ page }) => {
    await preparePage(page, 390, 844);

    await expect(page).toHaveScreenshot('homepage-mobile.png', {
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
        mask: [page.locator('iframe')]
    });
});