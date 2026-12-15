import { expect, test } from './site';

test('propose de réessayer quand le serveur ne répond pas', async ({ page }) => {
  await page.route('**/api/livres?*', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Serveur injoignable.');

  await page.unroute('**/api/livres?*');
  await page.getByRole('button', { name: 'Réessayer' }).click();
  await expect(page.getByText('24 livres')).toBeVisible();
});

test.describe('plantage', () => {
  test.use({ plantageAttendu: true });

  test('le site qui plante prévient l’usager et laisse une trace sur le serveur', async ({ page, journal }) => {
    await page.route('**/api/moi', (route) => route.fulfill({ json: { prenom: null } })); // réponse inattendue
    await page.goto('/compte');
    await expect(page.getByRole('heading', { name: 'Un problème est survenu' })).toBeVisible();
    await expect.poll(() => journal.join('\n')).toMatch(/ERROR plantage du site .*page=\/compte/);
  });
});

test('une adresse inconnue ramène au catalogue', async ({ page }) => {
  await page.goto('/nimporte-quoi');
  await page.getByRole('link', { name: 'Revenir au catalogue' }).click();
  await expect(page.getByText('24 livres')).toBeVisible();
});
