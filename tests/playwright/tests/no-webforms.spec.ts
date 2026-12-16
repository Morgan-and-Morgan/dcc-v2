import { test, expect } from '../fixtures/base';

/**
 * WEM-7484: the DCC site must ship zero webforms. These landing pages used to
 * render a webform (SSD: start_your_application, SSI: step_1_disability_benefit_evalua).
 */
const PAGES = [
  { name: 'SSD landing', path: '/social-security-disability/' },
  { name: 'SSI qualify landing', path: '/ssi/qualify-for-disability/' },
];

for (const { name, path } of PAGES) {
  test.describe(`No webforms: ${name}`, () => {
    test('renders without any webform markup', async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('.webform-submission-form')).toHaveCount(0);
      await expect(page.locator('form[id^="webform-submission-"]')).toHaveCount(0);
      expect(await page.content()).not.toContain('webform-submission-form');
    });

    test('shows the banner call-out and no copy pointing at a form', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.dcc-general--banner-block').first()).toBeVisible();
      const text = (await page.locator('body').innerText()).toLowerCase();
      expect(text).not.toContain('start your application');
      expect(text).not.toMatch(/form (above|below)/);
    });
  });
}
