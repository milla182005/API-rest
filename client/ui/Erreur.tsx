/** Message d'erreur, annoncé aux lecteurs d'écran. */
export function Erreur({ message, onReessayer }: { message: string; onReessayer?: () => void }) {
  return (
    <p className="refus" role="alert">
      {message}
      {onReessayer && (
        <>
          {' '}
          <button type="button" className="discret" onClick={onReessayer}>
            Réessayer
          </button>
        </>
      )}
    </p>
  );
}
