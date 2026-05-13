import { BaseWorldScene } from './BaseWorldScene.js';

/**
 * Welt 3 — Berlin.
 * Atmosphäre: Großstädtisch, oberflächlich prachtvoll. Der schöne Schein, das Kartenhaus.
 * Das Schreibpult mit dem Geheimfach ist das zentrale Trigger-Objekt dieser Welt.
 */
export class BerlinScene extends BaseWorldScene {
  constructor() {
    super({ key: 'BerlinScene' }, 'berlin');
  }
}
