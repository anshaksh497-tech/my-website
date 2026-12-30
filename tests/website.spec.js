const { test, expect } = require('@playwright/test');
const { mkdir } = require('node:fs/promises');
const { resolve } = require('node:path');

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test('homepage loads with correct title and main heading', async ({ page }) => {
    await expect(page).toHaveTitle(
        'Jagannath Patil | Properties & LIC Services'
    );
    await expect(page.getByRole('heading', { level: 1 }))
        .toHaveText('Trusted Property Dealer & LIC Advisor');
});

test('all main navigation targets exist and work', async ({ page }) => {
    const sections = ['home', 'properties', 'lic', 'about', 'contact'];

    await expect(page.locator('nav a[href^="#"]')).toHaveCount(5);

    for (const section of sections) {
        const link = page.locator(`nav a[href="#${section}"]`);

        await expect(link).toBeVisible();
        await link.click();
        await expect(page).toHaveURL(new RegExp(`#${section}$`));
        await expect(page.locator(`#${section}`)).toBeVisible();
    }
});

test('hero buttons navigate to the correct sections', async ({ page }) => {
    await page.locator('.hero a[href="#properties"]').click();
    await expect(page).toHaveURL(/#properties$/);

    await page.locator('.hero a[href="#contact"]').click();
    await expect(page).toHaveURL(/#contact$/);
});

test('WhatsApp links have valid destination format', async ({ page }) => {
    const links = page.locator('a[href^="https://wa.me/"]');

    await expect(links).toHaveCount(2);

    for (const link of await links.all()) {
        await expect(link).toHaveAttribute(
            'href',
            /^https:\/\/wa\.me\/\d+$/
        );
    }
});

test('images and map have accessibility metadata', async ({ page }) => {
    const image = page.locator('img');
    const map = page.locator('iframe');

    await expect(image).toHaveCount(1);
    await expect(image).toHaveAttribute('alt', /\S+/);

    await expect(map).toHaveCount(1);
    await expect(map).toHaveAttribute('title', /\S+/);
    await expect(map).toHaveAttribute('src', /^https:\/\//);
});

test('contact form controls are visible', async ({ page }) => {
    const form = page.locator('#contact form');

    await expect(form).toBeVisible();
    await expect(form.getByPlaceholder('Your Name')).toBeVisible();
    await expect(form.getByPlaceholder('Mobile Number')).toBeVisible();
    await expect(form.getByPlaceholder('Your Requirement')).toBeVisible();
    await expect(form.locator('button[type="submit"]')).toBeVisible();
});

test('desktop layout has no horizontal overflow and screenshot is saved', async ({ page }) => {
    await page.setViewportSize({ width: 1365, height: 900 });

    const screenshot = resolve('artifacts/screenshots/desktop.png');
    await mkdir(resolve('artifacts/screenshots'), { recursive: true });
    await page.screenshot({ path: screenshot, fullPage: true });

    const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth
    }));

    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

test('mobile layout has no horizontal overflow and screenshot is saved', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const screenshot = resolve('artifacts/screenshots/mobile.png');
    await mkdir(resolve('artifacts/screenshots'), { recursive: true });
    await page.screenshot({ path: screenshot, fullPage: true });

    const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth
    }));

    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});