import { useEffect, useState } from 'react';

// Client de l'API (server/). En dev, Vite redirige /api vers le port 3001.

const DELAI = 15_000; // ms ; au-delà, mieux vaut le dire que laisser attendre

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  let data;
  try {
    const signal = AbortSignal.any([AbortSignal.timeout(DELAI), ...(init?.signal ? [init.signal] : [])]);
    res = await fetch(path, { ...init, signal, headers: { 'Content-Type': 'application/json', ...init?.headers } });
    data = await res.json(); // si le serveur est arrêté, le proxy Vite répond une erreur sans JSON
  } catch {
    throw new Error('Serveur injoignable.');
  }
  if (!res.ok) throw new Error(data.error ?? `Erreur ${res.status}`);
  return data as T;
}

/** Charge une ressource GET. Les données précédentes restent pendant l'attente, mais pas si la nouvelle adresse échoue. */
export function useApi<T>(path: string) {
  const [recu, setRecu] = useState<{ path: string; data: T } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const requete = new AbortController(); // une réponse en retard ne doit pas remplacer la suivante
    api<T>(path, { signal: requete.signal })
      .then((data) => {
        if (requete.signal.aborted) return;
        setRecu({ path, data });
        setError(null);
      })
      .catch((e: Error) => {
        if (requete.signal.aborted) return;
        setRecu((r) => (r?.path === path ? r : null)); // ne pas présenter l'ancien résultat comme le nouveau
        setError(e.message);
      });
    return () => requete.abort();
  }, [path, version]);

  return { data: recu && recu.data, error, reload: () => setVersion((v) => v + 1) };
}

/** Lance une action (réserver, noter…) et suit son état : en cours, ou refusée par le serveur. */
export function useAction() {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function lancer(action: () => Promise<void>) {
    setEnCours(true);
    setErreur(null);
    try {
      await action();
    } catch (err) {
      setErreur((err as Error).message);
    }
    setEnCours(false);
  }

  return { lancer, enCours, erreur };
}
