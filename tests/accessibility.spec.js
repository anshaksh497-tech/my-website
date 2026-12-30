const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');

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

const viewports = [
    { name: 'desktop', width: 1365, height: 900 },
    { name: 'mobile', width: 390, height: 844 }
];

for (const viewport of viewports) {
    test(`WCAG 2.1 A/AA accessibility scan - ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize({
            width: viewport.width,
            height: viewport.height
        });

        await stubExternalContent(page);
        await page.goto('/');

        const results = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze();

        const details = results.violations.map(violation => ({
            id: violation.id,
            impact: violation.impact,
            description: violation.description,
            help: violation.help,
            nodes: violation.nodes.map(node => ({
                target: node.target,
                summary: node.failureSummary
            }))
        }));

        console.log(
            `Accessibility results (${viewport.name}):`,
            JSON.stringify(details, null, 2)
        );

        expect(
            results.violations,
            `Accessibility violations (${viewport.name}): ${JSON.stringify(details, null, 2)}`
        ).toEqual([]);
    });
}