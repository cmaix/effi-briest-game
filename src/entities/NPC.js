/**
 * NPC — Nicht-spielbare Figur mit Interaktionszone und Namens-Label.
 *
 * Jeder NPC referenziert einen Eintrag in dialogues.json via dialogueId.
 * Die Proximity-Prüfung läuft in der Szene (update-Loop), nicht hier.
 *
 * Wandern: startWander(radius) aktiviert sanfte zufällige Bewegung via Tweens.
 */
export class NPC {
  /**
   * @param {Phaser.Scene} scene
   * @param {number}       x
   * @param {number}       y
   * @param {string}       textureKey  — Schlüssel einer Textur aus BootScene
   * @param {string}       dialogueId  — Schlüssel unter dialogues.json → npcs
   * @param {string}       label       — Angezeigter Name über dem Sprite
   */
  constructor(scene, x, y, textureKey, dialogueId, label) {
    this._scene              = scene;
    this.dialogueId          = dialogueId;
    this._interactionRadius  = 70;
    this._originX            = x;
    this._originY            = y;

    // Static-Sprite (kein Velocity) — für Wandern per setPosition + refreshBody
    this.sprite = scene.physics.add.staticSprite(x, y, textureKey);
    this.sprite.setDepth(9);

    // Schwebender Name-Tag
    this._label = scene.add
      .text(x, y - 22, label, {
        fontSize:        '10px',
        fontFamily:      'Georgia, serif',
        color:           '#f0e6cc',
        backgroundColor: 'rgba(0,0,0,0.65)',
        padding:         { x: 4, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(15);
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  /**
   * Startet sanfte Wanderbewegung innerhalb eines Radius um die Startposition.
   * @param {number} radius  — Maximale Distanz in Pixeln (default 38)
   */
  startWander(radius = 38) {
    this._wanderRadius = radius;
    // leicht zufälliger Start-Delay damit NPCs nicht synchron laufen
    this._scene.time.delayedCall(Math.random() * 1800, () => this._doWander());
  }

  /**
   * Gibt zurück ob sich der Spieler in Interaktionsreichweite befindet.
   * @param {number} px  — Spieler-X
   * @param {number} py  — Spieler-Y
   */
  isPlayerNearby(px, py) {
    const dx = px - this.sprite.x;
    const dy = py - this.sprite.y;
    return dx * dx + dy * dy < this._interactionRadius ** 2;
  }

  // ── Internes ───────────────────────────────────────────────────────────────

  _doWander() {
    // Guard: Szene bereits heruntergefahren
    if (!this.sprite?.active || !this._scene?.sys?.isActive()) return;

    const angle = Math.random() * Math.PI * 2;
    const dist  = Math.random() * this._wanderRadius;
    const tx    = this._originX + Math.cos(angle) * dist;
    const ty    = this._originY + Math.sin(angle) * dist;
    const dur   = 1800 + Math.random() * 2200;

    this._scene.tweens.add({
      targets:  this.sprite,
      x:        tx,
      y:        ty,
      duration: dur,
      ease:     'Sine.easeInOut',
      onUpdate: () => {
        if (!this.sprite?.active) return;
        this.sprite.refreshBody();
        this._label.setPosition(this.sprite.x, this.sprite.y - 22);
      },
      onComplete: () => {
        if (!this.sprite?.active || !this._scene?.sys?.isActive()) return;
        const pause = 800 + Math.random() * 1800;
        this._scene.time.delayedCall(pause, () => this._doWander());
      },
    });
  }
}
