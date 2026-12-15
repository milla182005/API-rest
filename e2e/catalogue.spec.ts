import { chercher, expect, livreChoisi, test } from './site';

test('cherche, filtre, puis revient en arrière avec le navigateur', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('24 livres')).toBeVisible();

  await page.getByRole('button', { name: 'Policier' }).click();
  await expect(page.getByText('3 livres')).toBeVisible();
  await chercher(page, 'simenon');
  await expect(livreChoisi(page)).toHaveText('Le Chien jaune');
  await expect(page).toHaveURL(/categorie=Policier&q=simenon/);

  await page.goBack();
  await expect(page.getByText('24 livres')).toBeVisible();

  await chercher(page, 'zzzz');
  await page.getByRole('button', { name: 'Effacer les filtres' }).click();
  await expect(page.getByText('24 livres')).toBeVisible();
});

test('parcourt l’étagère aux flèches, au clavier et en la tirant', async ({ page }) => {
  await page.goto('/');
  await expect(livreChoisi(page)).toHaveText('Arsène Lupin, gentleman-cambrioleur');

  await page.getByRole('button', { name: 'Livre suivant' }).click();
  await expect(livreChoisi(page)).toHaveText('Astérix le Gaulois');
  await page.getByRole('button', { name: 'Livre précédent' }).click();
  await page.getByRole('button', { name: 'Livre précédent' }).click();
  await expect(livreChoisi(page)).toHaveText('Vingt mille lieues sous les mers'); // l'étagère boucle

  await page.getByRole('button', { name: /^Vingt mille lieues/ }).and(page.locator('[aria-current]')).focus();
  await page.keyboard.press('ArrowRight');
  await expect(livreChoisi(page)).toHaveText('Arsène Lupin, gentleman-cambrioleur');

  await page.mouse.move(900, 400);
  await page.mouse.down();
  await page.mouse.move(600, 400, { steps: 10 });
  await page.mouse.up();
  await expect(livreChoisi(page)).not.toHaveText('Arsène Lupin, gentleman-cambrioleur');
});

test('note un livre, puis change d’avis', async ({ page }) => {
  await page.goto('/?q=une vie');
  await expect(page.getByText('Pas encore d’avis')).toBeVisible();

  await page.getByRole('button', { name: '4 étoiles sur 5' }).click();
  await expect(page.getByText('4 sur 5, 1 avis, dont le vôtre : 4')).toBeVisible();
  await page.getByRole('button', { name: '2 étoiles sur 5' }).click();
  await expect(page.getByText('2 sur 5, 1 avis, dont le vôtre : 2')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: '2 étoiles sur 5' })).toHaveAttribute('aria-pressed', 'true');
});
