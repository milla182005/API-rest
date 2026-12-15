import { noteValide } from '../domain/note';
import type { Catalogue, DepotNotes } from './ports';

export type ResultatNote = { ok: true } | { ok: false; raison: 'note-invalide' | 'livre-inconnu' };

/** Un usager a une seule note par livre : noter à nouveau remplace la précédente. */
export class NoterLivre {
  constructor(
    private readonly notes: DepotNotes,
    private readonly catalogue: Catalogue,
  ) {}

  async executer(demande: { usagerId: string; documentId: string; etoiles: number }): Promise<ResultatNote> {
    const { usagerId, documentId, etoiles } = demande;
    if (!noteValide(etoiles)) return { ok: false, raison: 'note-invalide' };
    if (!(await this.catalogue.trouverLivre(documentId))) return { ok: false, raison: 'livre-inconnu' };

    await this.notes.enregistrer({ usagerId, documentId, etoiles });
    return { ok: true };
  }
}
