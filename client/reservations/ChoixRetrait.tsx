import { usePortail } from '../lib/portail';

/** Choix de la médiathèque où récupérer le livre ; celle de l'usager est signalée. */
export function ChoixRetrait({ valeur, onChange }: { valeur: string; onChange: (id: string) => void }) {
  const { compte, mediatheques } = usePortail();
  return (
    <>
      <label htmlFor="retrait">Où voulez-vous le retirer ?</label>
      <select id="retrait" value={valeur} onChange={(e) => onChange(e.target.value)}>
        {mediatheques.map((m) => (
          <option key={m.id} value={m.id}>
            {m.nom}
            {m.id === compte.mediatheque.id ? ' (près de chez vous)' : ''}
          </option>
        ))}
      </select>
    </>
  );
}
