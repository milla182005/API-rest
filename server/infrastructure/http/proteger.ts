import type { MiddlewareHandler } from 'hono';

/** Tant que l'API tourne sur cet ordinateur. Au déploiement, mettre ici le nom de domaine du site. */
const HOTES = ['localhost', '127.0.0.1'];

/**
 * Refuse ce qui vient d'un autre site : sans ça, une page piégée pourrait réserver à la place de l'usager.
 * L'hôte est vérifié aussi, car un nom de domaine étranger peut être redirigé vers cet ordinateur.
 */
export const proteger: MiddlewareHandler = async (c, next) => {
  const { host, hostname } = new URL(c.req.url);
  const origine = c.req.header('Origin'); // envoyée par les navigateurs pour toute écriture
  const memeSite = origine === undefined || (URL.canParse(origine) && new URL(origine).host === host);
  if (!HOTES.includes(hostname) || !memeSite) return c.json({ error: 'Demande refusée : elle vient d’un autre site.' }, 403);
  await next();
};
