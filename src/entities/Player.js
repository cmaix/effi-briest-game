/**
 * Player — Effis Spielfigur.
 *
 * Erstellt einen Physics-Sprite, richtet WASD-Steuerung ein und
 * lässt die Kamera der Figur folgen.
 */
export class Player {
  /**
   * @param {Phaser.Scene} scene
   * @param {number}       x  — Startposition
   * @param {number}       y
   */
  constructor(scene, x, y) {
    this._scene = scene;
    this._speed = 160;

    // Arcade-Physics-Sprite (Textur aus BootScene)
    this.sprite = scene.physics.add.sprite(x, y, 'player');
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setDepth(10);

    // Kamera folgt Effi mit leichtem Lag-Faktor (0.1 = weich)
    scene.cameras.main.startFollow(this.sprite, true, 0.1, 0.1);

    // WASD-Tasten registrieren
    this._keys = scene.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      down:  Phaser.Input.Keyboard.KeyCodes.S,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });
  }

  /**
   * Bewegungslogik — muss in scene.update() aufgerufen werden.
   * @param {boolean} blocked — true wenn Dialog offen (Bewegung einfrieren)
   */
  update(blocked = false) {
    this.sprite.body.setVelocity(0);
    if (blocked) return;

    const { up, down, left, right } = this._keys;
    const tc = window.touchControls?.state ?? {};
    let vx = 0, vy = 0;

    if (left.isDown  || tc.left)  vx = -this._speed;
    if (right.isDown || tc.right) vx =  this._speed;
    if (up.isDown    || tc.up)    vy = -this._speed;
    if (down.isDown  || tc.down)  vy =  this._speed;

    // Diagonalbewegung normalisieren (Pythagoras: √2 ≈ 1.414)
    if (vx !== 0 && vy !== 0) { vx *= 0.707; vy *= 0.707; }

    this.sprite.body.setVelocity(vx, vy);
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
}
