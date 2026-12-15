export function Erreur({ message, onReessayer }: { message: string; onReessayer: () => void }) {
  return (
    <p className="refus" role="alert">
      {message}{' '}
      <button type="button" className="discret" onClick={onReessayer}>
        Réessayer
      </button>
    </p>
  );
}
