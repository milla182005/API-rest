import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serve } from '@hono/node-server';
import { createServer } from 'vite';
import { expect, it } from 'vitest';
import { composer } from '../../composition';
import reglage from '../../../vite.config';
import { creerJournal } from '../journal/journal';

// Les tests e2e se passent de Vite : celui-ci vérifie que « npm start » laisse le site écrire, et lui seul.
it('avec le vrai réglage de Vite, le site peut réserver mais pas un autre site', async () => {
  const api = serve({ fetch: composer(creerJournal({ niveau: 'silent' })).fetch, hostname: '127.0.0.1', port: 0 });
  await new Promise((pret) => api.once('listening', pret));
  const target = `http://127.0.0.1:${(api.address() as AddressInfo).port}`;
  const proxy = reglage.server!.proxy!['/api']; // le vrai réglage, seule la destination change
  const vite = await createServer({
    configFile: 'vite.config.ts',
    logLevel: 'silent',
    cacheDir: join(tmpdir(), 'portail-vite-test'),
    optimizeDeps: { noDiscovery: true },
    server: {
      host: '127.0.0.1',
      port: 5900,
      strictPort: false,
      hmr: false,
      watch: null,
      proxy: { '/api': typeof proxy === 'string' ? target : { ...proxy, target } },
    },
  });
  try {
    await vite.listen();
    const site = `http://127.0.0.1:${(vite.httpServer!.address() as AddressInfo).port}`;
    const reserver = async (origine: string) =>
      (
        await fetch(`${site}/api/reservations`, {
          method: 'POST',
          headers: { Origin: origine, 'Content-Type': 'application/json' },
          body: JSON.stringify({ livreId: 'l6', retraitId: 'gare' }),
        })
      ).status;
    expect(await reserver('https://mechant.example')).toBe(403);
    expect(await reserver(site)).toBe(201);
  } finally {
    await vite.close();
    api.close();
  }
});
