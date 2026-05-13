/**
 * InteractableItem — Untersuchbare / aufsammelbare Dingsymbole.
 *
 * collectible: true → Item verschwindet nach Interaktion aus der Welt
 *                      und landet im Inventar.
 */
export class InteractableItem {
  /**
   * @param {boolean} collectible  — Aus world-config.json
   */
  constructor(scene, x, y, textureKey, itemId, label, collectible = false) {
    this.itemId       = itemId;
    this._labelName   = label;
    this._collectible = collectible;
    this._interactionRadius = 60;

    this.sprite = scene.add.image(x, y, textureKey).setDepth(8);

    scene.tweens.add({ targets: this.sprite, y: y - 6, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: this.sprite, alpha: 0.65, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this._labelText = scene.add.text(x, y - 20, label, {
      fontSize: '10px', fontFamily: 'Georgia, serif',
      color: '#a8d8ff', backgroundColor: 'rgba(0,0,0,0.65)',
      padding: { x: 3, y: 2 },
    }).setOrigin(0.5, 1).setDepth(15);
  }

  /** Versteckt Sprite + Label nach dem Aufsammeln. */
  collect() {
    this.sprite.setVisible(false).setActive(false);
    this._labelText.setVisible(false);
  }

  isPlayerNearby(px, py) {
    const dx = px - this.sprite.x;
    const dy = py - this.sprite.y;
    return dx * dx + dy * dy < this._interactionRadius ** 2;
  }
}
