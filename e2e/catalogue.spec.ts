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

test('reste sur le livre choisi pendant que la note s’enregistre', async ({ page }) => {
  let repondre = () => {};
  const attente = new Promise<void>((ok) => (repondre = ok));
  await page.route('**/api/livres/*/note', async (route) => {
    await attente;
    await route.continue();
  });
  await page.goto('/');
  await page.getByRole('button', { name: '4 étoiles sur 5' }).click();
  await page.getByRole('button', { name: 'Livre suivant' }).click();
  await expect(livreChoisi(page)).toHaveText('Astérix le Gaulois');

  const recharge = page.waitForResponse('**/api/livres?*');
  repondre();
  await (await recharge).finished();
  await page.evaluate(() => new Promise((ok) => setTimeout(ok, 100))); // laisser la liste se redessiner
  await expect(livreChoisi(page)).toHaveText('Astérix le Gaulois');
});

test('corrige la recherche au milieu du mot, puis revient en arrière', async ({ page }) => {
  await page.goto('/');
  const champ = page.getByRole('searchbox', { name: 'Titre ou auteur' });
  await champ.fill('gernal');
  for (let i = 0; i < 3; i++) await champ.press('ArrowLeft');
  await champ.pressSequentially('mi');
  await expect(champ).toHaveValue('germinal');
  await expect(livreChoisi(page)).toHaveText('Germinal');

  await page.getByRole('button', { name: 'Romans' }).click();
  await champ.fill('');
  await page.goBack();
  await expect(champ).toHaveValue('germinal');
});

test('laisse Alt+Gauche au navigateur', async ({ page }) => {
  await page.goto('/compte');
  await page.getByRole('link', { name: 'Catalogue' }).click();
  await page.getByRole('button', { name: /^Arsène Lupin/ }).and(page.locator('[aria-current]')).focus();
  await page.keyboard.press('Alt+ArrowLeft');
  await expect(livreChoisi(page)).toHaveText('Arsène Lupin, gentleman-cambrioleur');
});

test('l’étagère ne suit pas la souris si on a relâché en dehors', async ({ page }) => {
  await page.goto('/');
  await expect(livreChoisi(page)).toHaveText('Arsène Lupin, gentleman-cambrioleur');
  const cadre = (await page.getByRole('group', { name: /^Livres trouvés/ }).boundingBox())!;
  const bas = cadre.y + cadre.height;
  await page.mouse.move(600, bas - 4);
  await page.mouse.down();
  await page.mouse.move(600, bas + 60);
  await page.mouse.up();
  await page.mouse.move(600, bas - 60);
  await page.mouse.move(300, bas - 60, { steps: 10 });
  await expect(livreChoisi(page)).toHaveText('Arsène Lupin, gentleman-cambrioleur');
});

test('garde la dernière note quand on change vite d’avis', async ({ page }) => {
  let premiere = true;
  await page.route('**/api/livres/*/note', async (route) => {
    if (premiere) {
      premiere = false;
      await new Promise((ok) => setTimeout(ok, 400));
    }
    await route.continue();
  });
  await page.goto('/?q=une vie');
  await page.getByRole('button', { name: '4 étoiles sur 5' }).click();
  await page.getByRole('button', { name: '2 étoiles sur 5' }).click();
  await page.waitForTimeout(800); // laisser arriver la première, en retard
  await expect(page.getByText('2 sur 5, 1 avis, dont le vôtre : 2')).toBeVisible();
  await page.reload();
  await expect(page.getByText('2 sur 5, 1 avis, dont le vôtre : 2')).toBeVisible();
});

test('trie et choisit une médiathèque', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Trier par').selectOption('Plus récents');
  await expect(livreChoisi(page)).toHaveText('L’Arabe du futur');
  await page.getByLabel('Médiathèque', { exact: true }).selectOption('La Halle');
  await expect(page).toHaveURL(/tri=recent&mediatheque=halle/);
  await expect(page.getByRole('region', { name: 'Livre choisi' })).toContainText('à la médiathèque La Halle');
});

test('le menu du compte rend la main au clavier sur la nouvelle page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Compte de Léa' }).press('Enter');
  await page.getByRole('link', { name: 'Mon compte' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Mon compte' })).toBeVisible();
  await expect(page.getByRole('main')).toBeFocused();
});
