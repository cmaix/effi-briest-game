import { BaseWorldScene } from './BaseWorldScene.js';

/**
 * Welt 2 — Kessin in Pommern.
 * Atmosphäre: Dunkel, fremd, steif. Das Haus des Landrats, die Dünen, der Strand.
 * Alle Inhalte werden aus world-config.json geladen.
 */
export class KessinScene extends BaseWorldScene {
  constructor() {
    super({ key: 'KessinScene' }, 'kessin');
  }

  create() {
    super.create();
    window.gameState.set('arrived_kessin');
  }
}
