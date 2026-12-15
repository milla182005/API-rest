import { useEffect, useState } from 'react';

// Client de l'API (server/). En dev, Vite redirige /api vers le port 3001.

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } });
  } catch {
    throw new Error('Serveur injoignable.');
  }
  // Si le serveur est arrêté, le proxy Vite répond une erreur sans JSON
  if (!res.headers.get('content-type')?.includes('json')) throw new Error('Serveur injoignable.');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Erreur ${res.status}`);
  return data as T;
}

/** Charge une ressource GET ; garde les données précédentes pendant un rechargement. */
export function useApi<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const requete = new AbortController(); // une réponse en retard ne doit pas remplacer la suivante
    api<T>(path, { signal: requete.signal })
      .then((d) => {
        if (requete.signal.aborted) return;
        setData(d);
        setError(null);
      })
      .catch((e: Error) => !requete.signal.aborted && setError(e.message));
    return () => requete.abort();
  }, [path, version]);

  return { data, error, reload: () => setVersion((v) => v + 1) };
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
