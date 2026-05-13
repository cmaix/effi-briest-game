/**
 * ExitZone — Szenen-Ausgang (Portal / Übergang zur nächsten Welt).
 *
 * Visuell: ein pulsierendes goldenes Rechteck mit Pfeilsymbol.
 * Mechanisch: Proximity-Check wie NPC/Item, aber löst `scene.start()` aus.
 */
export class ExitZone {
  /**
   * @param {Phaser.Scene} scene
   * @param {number}       x
   * @param {number}       y
   * @param {string}       targetScene  — Phaser-Szenen-Key des Ziels
   * @param {string}       label        — Anzeigetext ("→ Nach Kessin")
   */
  /**
   * @param {string[]}      requires     — Flags die alle gesetzt sein müssen (optional)
   * @param {string}        blockedHint  — Text wenn gesperrt
   */
  constructor(scene, x, y, targetScene, label, requires = [], blockedHint = 'Bedingung nicht erfüllt') {
    this.targetScene        = targetScene;
    this.label              = label;
    this._requires          = requires.length ? requires : null;
    this._blockedHint       = blockedHint;
    this._interactionRadius = 65;

    // Pulsierendes Portal-Rechteck
    const rect = scene.add.rectangle(x, y, 44, 44, 0xffd060, 0.25).setDepth(5);
    const border = scene.add.rectangle(x, y, 44, 44).setDepth(6);
    border.setStrokeStyle(2, 0xffd060, 0.9);

    scene.tweens.add({ targets: rect,   alpha: 0.55,   duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: border, alpha: 0.4, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 200 });

    // Pfeil-Symbol
    scene.add.text(x, y, '▶', {
      fontSize: '18px', color: '#ffd060', alpha: 0.9,
    }).setOrigin(0.5).setDepth(7);

    // Beschriftung
    scene.add.text(x, y - 34, label, {
      fontSize:        '10px',
      fontFamily:      'Georgia, serif',
      color:           '#ffd060',
      backgroundColor: 'rgba(0,0,0,0.7)',
      padding:         { x: 5, y: 3 },
    }).setOrigin(0.5, 1).setDepth(15);

    // Position für Proximity-Check speichern
    this._x = x;
    this._y = y;
  }

  isPlayerNearby(px, py) {
    const dx = px - this._x;
    const dy = py - this._y;
    return dx * dx + dy * dy < this._interactionRadius ** 2;
  }
}
