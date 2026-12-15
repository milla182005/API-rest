import type { Page } from '@playwright/test';
import { expect, ouvrirMenu, test } from './site';

const fenetre = (page: Page) => page.getByRole('dialog');

test('réserve deux exemplaires, change le lieu, puis annule', async ({ page }) => {
  await page.goto('/?q=germinal');
  await page.getByRole('button', { name: 'Réserver Germinal' }).click();
  await fenetre(page).getByRole('button', { name: 'Un de plus' }).click();
  await fenetre(page).getByRole('button', { name: 'Réserver' }).click();
  await expect(page.getByText('2 exemplaires de « Germinal » sont réservés.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Vous en avez réservé 2' })).toBeVisible();

  await ouvrirMenu(page, 'Mes réservations');
  await expect(page.getByText('5 sur 5').first()).toBeVisible();

  await page.getByRole('button', { name: 'Changer le lieu de retrait de Germinal' }).click();
  await fenetre(page).getByLabel('Où voulez-vous le retirer ?').selectOption('Quartier Gare');
  await fenetre(page).getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('« Germinal » : retrait à Quartier Gare.')).toBeVisible();

  await page.getByRole('button', { name: 'Annuler la réservation de Germinal' }).click();
  await fenetre(page).getByRole('button', { name: 'Annuler la réservation' }).click();
  await expect(page.getByRole('heading', { name: 'Germinal' })).toHaveCount(0);
  await expect(page.getByText('Vous pouvez encore faire 1 réservation.')).toBeVisible();
});

test('refuse la sixième réservation en expliquant pourquoi', async ({ page, journal }) => {
  for (const titre of ['Germinal', 'Ravage']) {
    await page.goto(`/?q=${titre}`);
    await page.getByRole('button', { name: `Réserver ${titre}` }).click();
    await fenetre(page).getByRole('button', { name: 'Réserver' }).click();
    if (titre === 'Germinal') await expect(page.getByText('« Germinal » est réservé.')).toBeVisible();
  }
  await expect(fenetre(page).getByRole('alert')).toHaveText(/déjà 5 réservations actives/);
  expect(journal.join('\n')).toMatch(/INFO {2}réservation : refus .*raison=limite-atteinte/);
  expect(journal.join('\n')).toMatch(/INFO {2}POST \/api\/reservations .*statut=409/);
});

test('le QR code permet de retirer les livres au guichet, une seule fois', async ({ page }) => {
  await page.goto('/reservations');
  await page.getByRole('button', { name: /^QR code de retrait/ }).first().click();
  await expect(fenetre(page).getByRole('img', { name: /^QR code/ })).toBeVisible();
  const code = await fenetre(page).getByText(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/).innerText();

  await page.goto('/');
  await page.getByRole('link', { name: 'Espace bibliothécaire' }).click();
  await page.getByLabel('Code de retrait').fill(code.toLowerCase());
  await page.getByRole('button', { name: 'Chercher' }).click();
  await page.getByRole('button', { name: 'Confirmer le retrait' }).click();
  await expect(page.getByText('Livres remis. Ce code ne peut plus servir.')).toBeVisible();

  await page.reload();
  await expect(page.getByText('Livres remis. Ce code ne peut plus servir.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Confirmer le retrait' })).toHaveCount(0);
});

test('deux retraits de suite sont confirmés chacun leur tour', async ({ page, request, baseURL }) => {
  const { reservations } = await (await request.get(`${baseURL}/api/moi`)).json();
  const confirmer = async (code: string) => {
    await page.getByLabel('Code de retrait').fill(code);
    await page.getByRole('button', { name: 'Chercher' }).click();
    await page.getByRole('button', { name: 'Confirmer le retrait' }).click();
    await expect(page.getByText('Livres remis.')).toBeVisible();
  };
  await page.goto('/guichet');
  await confirmer(reservations[0].codeRetrait);
  const premier = await page.getByText('Retrait confirmé.').elementHandle();
  await confirmer(reservations[1].codeRetrait);

  await expect(page.getByText('Retrait confirmé.')).toBeVisible();
  expect(await premier!.evaluate((el) => el.isConnected)).toBe(false); // nouveau message, donc annoncé de nouveau
});

test('après un refus, la fenêtre montre le stock restant', async ({ page, request, baseURL }) => {
  const germinal = async () => (await (await request.get(`${baseURL}/api/livres?q=germinal`)).json())[0];
  await page.goto('/?q=germinal');
  await page.getByRole('button', { name: 'Réserver Germinal' }).click();
  const { id, disponibles } = await germinal();
  for (let i = 1; i < disponibles; i++) await fenetre(page).getByRole('button', { name: 'Un de plus' }).click();

  // Un exemplaire part pendant que la fenêtre est ouverte, sans prendre la dernière place de Léa
  const { reservations } = await (await request.get(`${baseURL}/api/moi`)).json();
  await request.delete(`${baseURL}/api/reservations/${reservations[0].id}`);
  await request.post(`${baseURL}/api/reservations`, { data: { livreId: id, retraitId: 'gare', quantite: 1 } });

  await fenetre(page).getByRole('button', { name: 'Réserver' }).click();
  await expect(fenetre(page).getByRole('alert')).toContainText('Il ne reste que');
  await expect(fenetre(page).getByRole('status')).toHaveText(String(disponibles - 1));
});
