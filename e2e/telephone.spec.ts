import { expect, test } from './site';

test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

for (const adresse of ['/', '/reservations', '/compte', '/guichet']) {
  test(`${adresse} tient dans la largeur d’un téléphone`, async ({ page }) => {
    await page.goto(adresse);
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });
}
