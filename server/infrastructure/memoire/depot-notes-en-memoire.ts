import type { Avis } from '../../../shared/types';
import type { DepotNotes, Note } from '../../application/ports';

export class DepotNotesEnMemoire implements DepotNotes {
  /** livre → usager → étoiles */
  private readonly notes = new Map<string, Map<string, number>>();

  constructor(initiales: Note[] = []) {
    initiales.forEach((note) => this.ranger(note));
  }

  async enregistrer(note: Note) {
    this.ranger(note);
  }

  async resumer(documentIds: string[], usagerId: string) {
    const avis = new Map<string, Avis>();
    for (const id of documentIds) {
      const notes = this.notes.get(id);
      if (!notes) continue;
      const total = [...notes.values()].reduce((somme, etoiles) => somme + etoiles, 0);
      avis.set(id, { moyenne: total / notes.size, nombre: notes.size, maNote: notes.get(usagerId) ?? null });
    }
    return avis;
  }

  private ranger({ usagerId, documentId, etoiles }: Note) {
    const notes = this.notes.get(documentId) ?? new Map<string, number>();
    this.notes.set(documentId, notes.set(usagerId, etoiles));
  }
}
