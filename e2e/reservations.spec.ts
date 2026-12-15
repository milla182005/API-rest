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
