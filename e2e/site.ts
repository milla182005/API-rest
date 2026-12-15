import type { AddressInfo } from 'node:net';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { test as base, expect, type Page } from '@playwright/test';
import { Hono } from 'hono';
import { composer } from '../server/composition';
import { creerJournal } from '../server/infrastructure/journal/journal';

type Outils = {
  /** Ce que le serveur a écrit pendant le test. Joint au rapport si le test échoue. */
  journal: string[];
  baseURL: string;
  /** Le test échoue si le site plante, sauf s'il le provoque : `test.use({ plantageAttendu: true })`. */
  plantageAttendu: boolean;
};

/** Chaque test a son serveur, sur un port libre, avec les données de départ : aucun n'influence les autres. */
export const test = base.extend<Outils>({
  plantageAttendu: [false, { option: true }],

  journal: async ({}, use, info) => {
    const lignes: string[] = [];
    await use(lignes);
    if (info.status !== info.expectedStatus) await info.attach('journal du serveur', { body: lignes.join('\n') });
  },

  baseURL: async ({ journal }, use) => {
    const api = composer(creerJournal({ niveau: 'debug', ecrire: (l) => journal.push(l) }));
    const site = new Hono();
    site.use(serveStatic({ root: 'dist' }));
    site.get('*', serveStatic({ path: 'dist/index.html' })); // les adresses gérées par React Router

    const fetch = (req: Request) => (new URL(req.url).pathname.startsWith('/api/') ? api : site).fetch(req);
    const serveur = serve({ fetch, hostname: '127.0.0.1', port: 0 });
    await new Promise((pret) => serveur.once('listening', pret));
    await use(`http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
    await new Promise((ferme) => serveur.close(ferme));
  },

  page: async ({ page, plantageAttendu }, use) => {
    const plantages: string[] = [];
    page.on('pageerror', (e) => plantages.push(e.message));
    await use(page);
    if (!plantageAttendu) expect(plantages).toEqual([]);
  },
});

export { expect };

/** Titre du livre ouvert au milieu de l'étagère. */
export const livreChoisi = (page: Page) => page.getByRole('region', { name: 'Livre choisi' }).getByRole('heading');

export async function chercher(page: Page, texte: string) {
  await page.getByRole('searchbox', { name: 'Titre ou auteur' }).fill(texte);
}

export async function ouvrirMenu(page: Page, lien: 'Mon compte' | 'Mes réservations') {
  await page.getByRole('button', { name: 'Compte de Léa' }).click();
  await page.getByRole('link', { name: lien }).click();
}
