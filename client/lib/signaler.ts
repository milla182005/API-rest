/** Envoie un plantage au journal du serveur. N'échoue jamais : on est déjà en train de gérer une erreur. */
export function signaler(erreur: unknown) {
  const { message, stack } = erreur instanceof Error ? erreur : { message: String(erreur), stack: undefined };
  // Au guichet, l'adresse contient un code de retrait : on ne garde que le début
  const page = `/${window.location.pathname.split('/')[1]}`;
  fetch('/api/erreurs-site', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: message.slice(0, 300) || 'Erreur sans message', page, pile: stack?.slice(0, 2000) }),
    keepalive: true,
  }).catch(() => {});
}
