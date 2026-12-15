import type { Catalogue } from './ports';

/** Les médiathèques du réseau, où l'on peut chercher et retirer un livre. */
export class ListerMediatheques {
  constructor(private readonly catalogue: Catalogue) {}

  executer() {
    return this.catalogue.listerMediatheques();
  }
}
