import { BaseWorldScene } from './BaseWorldScene.js';

/**
 * Welt 1 — Gut Hohen-Cremmen.
 * Alle Inhalte (NPCs, Items, Exits, Kacheln) werden aus world-config.json geladen.
 * Diese Datei muss nicht editiert werden, um Figuren oder Objekte hinzuzufügen.
 */
export class HohenCremmenScene extends BaseWorldScene {
  constructor() {
    super({ key: 'HohenCremmenScene' }, 'hohen_cremmen');
  }
}
