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

test('au guichet, le même code peut être redemandé après une panne', async ({ page }) => {
  await page.route('**/api/retraits/*', (route) => route.abort());
  await page.goto('/guichet');
  const chercher = async () => {
    await page.getByLabel('Code de retrait').fill('ABCD-EFGH');
    await page.getByRole('button', { name: 'Chercher' }).click();
  };
  await chercher();
  await expect(page.getByRole('alert')).toContainText('Serveur injoignable.');
  await expect(page.getByRole('button', { name: 'Réessayer' })).toBeVisible();

  await page.unroute('**/api/retraits/*');
  await chercher();
  await expect(page.getByRole('alert')).toContainText('Aucune réservation ne correspond à ce code.');
});

test('un filtre en panne ne présente pas l’ancienne liste comme son résultat', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('24 livres')).toBeVisible();
  await page.route('**/api/livres?*', (route) => route.abort());
  await page.getByRole('button', { name: 'Policier' }).click();
  await expect(page.getByRole('alert')).toContainText('Serveur injoignable.');
  await expect(page.getByText('24 livres')).toHaveCount(0);
});

test('une fenêtre attend la réponse, montre le refus, puis remet la page à jour', async ({ page, request, baseURL }) => {
  await page.goto('/reservations');
  await expect(page.getByText('4 sur 5').first()).toBeVisible();
  const [{ codeRetrait, livre }] = (await (await request.get(`${baseURL}/api/moi`)).json()).reservations;
  await request.post(`${baseURL}/api/retraits/${codeRetrait}`); // le guichet remet les livres entre-temps

  let repondre = () => {};
  const attente = new Promise<void>((ok) => (repondre = ok));
  await page.route('**/api/reservations/*', async (route) => {
    await attente;
    await route.continue();
  });
  const fenetre = page.getByRole('dialog');
  await page.getByRole('button', { name: `Annuler la réservation de ${livre.titre}` }).click();
  await fenetre.getByRole('button', { name: 'Annuler la réservation' }).click();
  await expect(fenetre.getByRole('button', { name: 'Fermer' })).toBeDisabled();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
  await expect(fenetre).toBeVisible();

  repondre();
  await expect(fenetre.getByRole('alert')).toHaveText("Cette réservation n'est plus active.");
  await fenetre.getByRole('button', { name: 'Fermer' }).click();
  await expect(page.getByText('3 sur 5').first()).toBeVisible();
});

test('au guichet, une saisie sans code est expliquée', async ({ page }) => {
  await page.goto('/guichet');
  await page.getByLabel('Code de retrait').fill('---');
  await page.getByRole('button', { name: 'Chercher' }).click();
  await expect(page.getByRole('alert')).toContainText('Aucun code lisible.');
});
