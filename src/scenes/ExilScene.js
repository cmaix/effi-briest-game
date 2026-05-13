import { BaseWorldScene } from './BaseWorldScene.js';

/**
 * Welt 4 — Die Kurorte / Das Exil.
 * Atmosphäre: Krankenzimmer, einsame Promenaden, Reue und Ausgeschlossenheit.
 * Der Ausgang führt zurück nach Hohen-Cremmen — der Kreis schließt sich.
 */
export class ExilScene extends BaseWorldScene {
  constructor() {
    super({ key: 'ExilScene' }, 'exil');
  }
}
