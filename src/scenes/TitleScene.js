export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
    this.selectedDifficulty = 'mittel';
    this.difficultyButtons = [];
    this.difficultyDescText = null;
    this._startBtnG = null;
    this._startBtnText = null;
  }

  create() {
    const W = 800, H = 600;

    // Status-Panel auf dem Titelbildschirm ausblenden
    document.getElementById('ui-status').classList.add('hidden');

    // Titelmusik starten (Salonwalzer, Epoche 1890er)
    window.musicManager?.setTheme('title');

    // ── Hintergrund ──────────────────────────────────────────────────────────
    this.add.rectangle(W / 2, H / 2, W, H, 0x0e0b07);

    // Warme Kerzenlicht-Atmosphäre (Punkte in Ambertönen, deterministisch)
    for (let i = 0; i < 55; i++) {
      const sx = (i * 137 + 50) % W;
      const sy = (i * 97 + 30) % H;
      const r = this.add.rectangle(sx, sy, i % 9 === 0 ? 2 : 1, i % 9 === 0 ? 2 : 1, 0xd4a860);
      r.setAlpha(0.12 + (i % 5) * 0.04);
    }

    // ── Ornamentaler Doppelrahmen ─────────────────────────────────────────────
    const frame = this.add.graphics();
    frame.lineStyle(2, 0xc49030, 0.85);
    frame.strokeRect(12, 12, W - 24, H - 24);
    frame.lineStyle(1, 0x7a5c20, 0.45);
    frame.strokeRect(19, 19, W - 38, H - 38);

    [
      [12, 12], [W - 12, 12], [12, H - 12], [W - 12, H - 12],
    ].forEach(([cx, cy]) => this._drawCornerOrnament(frame, cx, cy));

    // ── Titel ─────────────────────────────────────────────────────────────────
    this._drawDivider(64);

    this.add.text(W / 2, 98, 'EFFI BRIEST', {
      fontSize: '54px',
      fontFamily: 'Georgia, "Times New Roman", serif',
      color: '#e8d080',
      stroke: '#261604',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(W / 2, 150, 'Ein literarisches Rollenspiel  ·  Theodor Fontane  ·  1894', {
      fontSize: '13px',
      fontFamily: 'Georgia, serif',
      fontStyle: 'italic',
      color: '#9a7e48',
    }).setOrigin(0.5);

    this._drawDivider(168);

    // ── Steuerung (Pergament-Stil) ────────────────────────────────────────────
    const boxG = this.add.graphics();
    boxG.fillStyle(0x181208, 0.88);
    boxG.fillRect(106, 184, 588, 100);
    boxG.lineStyle(1, 0x6a5020, 0.65);
    boxG.strokeRect(106, 184, 588, 100);
    boxG.lineStyle(1, 0x382408, 0.35);
    boxG.strokeRect(111, 189, 578, 90);

    const ctrls = [
      ['WASD / ↑↓←→', 'Effi bewegen'],
      ['[ E ]',         'Sprechen · Untersuchen · Eintreten'],
      ['[ T ]',         'Tagebuch öffnen / schließen'],
      ['Statusleisten', 'Angst · Ansehen · Lebensfreude'],
    ];
    ctrls.forEach(([key, desc], i) => {
      this.add.text(126, 196 + i * 21, key, {
        fontSize: '12px', fontFamily: 'monospace', color: '#c49030',
      });
      this.add.text(278, 196 + i * 21, desc, {
        fontSize: '12px', fontFamily: 'Georgia, serif', color: '#c0a870',
      });
    });

    // ── Schwierigkeitsgrad ────────────────────────────────────────────────────
    this._drawDivider(293);

    this.add.text(W / 2, 307, 'S C H W I E R I G K E I T S G R A D', {
      fontSize: '11px',
      fontFamily: 'Georgia, serif',
      color: '#7a6030',
    }).setOrigin(0.5);

    const diffs = [
      { key: 'leicht', label: 'Leicht', x: 185, fill: 0x1a3818, stroke: 0x3e7238 },
      { key: 'mittel', label: 'Mittel', x: 400, fill: 0x241c08, stroke: 0xc49030 },
      { key: 'schwer', label: 'Schwer', x: 615, fill: 0x360e0e, stroke: 0x883828 },
    ];

    this.difficultyButtons = [];
    diffs.forEach(diff => {
      const sel = diff.key === this.selectedDifficulty;
      const bg = this.add.graphics();
      this._paintDiffBtn(bg, diff.x, 348, sel, diff);

      const lbl = this.add.text(diff.x, 348, diff.label, {
        fontSize: '14px',
        fontFamily: 'Georgia, serif',
        color: sel ? '#e8d080' : '#6a5028',
      }).setOrigin(0.5);

      const hit = this.add.rectangle(diff.x, 348, 160, 38, 0, 0).setInteractive({ useHandCursor: true });
      hit.on('pointerover', () => { if (this.selectedDifficulty !== diff.key) lbl.setColor('#b09050'); });
      hit.on('pointerout',  () => { if (this.selectedDifficulty !== diff.key) lbl.setColor('#6a5028'); });
      hit.on('pointerdown', () => this._selectDifficulty(diff.key));

      this.difficultyButtons.push({ ...diff, bg, lbl });
    });

    this.difficultyDescText = this.add.text(W / 2, 385, this._getDifficultyDesc('mittel'), {
      fontSize: '12px', fontFamily: 'Georgia, serif', fontStyle: 'italic',
      color: '#7a6030',
    }).setOrigin(0.5);

    // ── Start-Knopf ───────────────────────────────────────────────────────────
    this._drawDivider(406);

    this._startBtnG = this.add.graphics();
    this._paintStartBtn(false);

    this._startBtnText = this.add.text(W / 2, 448, '▶   SPIEL STARTEN   ◀', {
      fontSize: '16px', fontFamily: 'Georgia, serif', color: '#e8d080',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: this._startBtnText, alpha: 0.65,
      duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    const startHit = this.add.rectangle(W / 2, 448, 278, 44, 0, 0).setInteractive({ useHandCursor: true });
    startHit.on('pointerover', () => {
      this._startBtnG.clear(); this._paintStartBtn(true);
      this.tweens.killTweensOf(this._startBtnText);
      this._startBtnText.setAlpha(1);
    });
    startHit.on('pointerout', () => {
      this._startBtnG.clear(); this._paintStartBtn(false);
      this.tweens.add({
        targets: this._startBtnText, alpha: 0.65,
        duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    });
    startHit.on('pointerdown', () => this._startGame());

    this.input.keyboard.on('keydown-ENTER', () => this._startGame());

    // ── Einblenden ────────────────────────────────────────────────────────────
    this.cameras.main.fadeIn(900, 14, 11, 7);
  }

  // ── Hilfsmethoden ────────────────────────────────────────────────────────────

  _drawCornerOrnament(g, cx, cy) {
    g.lineStyle(1, 0xc49030, 0.85);
    g.lineBetween(cx - 13, cy, cx + 13, cy);
    g.lineBetween(cx, cy - 13, cx, cy + 13);
    g.fillStyle(0xc49030, 1);
    g.fillTriangle(cx, cy - 7, cx - 5, cy, cx, cy + 7);
    g.fillTriangle(cx, cy - 7, cx + 5, cy, cx, cy + 7);
  }

  _drawDivider(y) {
    const g = this.add.graphics();
    g.lineStyle(1, 0x7a5c20, 0.5);
    g.lineBetween(50, y, 352, y);
    g.lineBetween(448, y, 750, y);
    g.fillStyle(0xc49030, 0.9);
    g.fillTriangle(400, y - 7, 391, y, 400, y + 7);
    g.fillTriangle(400, y - 7, 409, y, 400, y + 7);
    g.fillCircle(363, y, 2.5);
    g.fillCircle(437, y, 2.5);
  }

  _paintDiffBtn(g, cx, cy, selected, diff) {
    g.fillStyle(diff.fill, 1);
    g.fillRect(cx - 80, cy - 19, 160, 38);
    g.lineStyle(selected ? 2 : 1, diff.stroke, selected ? 1 : 0.5);
    g.strokeRect(cx - 80, cy - 19, 160, 38);
    if (selected) {
      g.lineStyle(1, diff.stroke, 0.3);
      g.strokeRect(cx - 75, cy - 14, 150, 28);
    }
  }

  _paintStartBtn(hovered) {
    const cx = 400, cy = 448;
    this._startBtnG.fillStyle(hovered ? 0x2c1e06 : 0x18120404, 1);
    this._startBtnG.fillRect(cx - 139, cy - 22, 278, 44);
    this._startBtnG.lineStyle(2, 0xc49030, hovered ? 1 : 0.72);
    this._startBtnG.strokeRect(cx - 139, cy - 22, 278, 44);
    this._startBtnG.lineStyle(1, 0x7a5c20, 0.32);
    this._startBtnG.strokeRect(cx - 134, cy - 17, 268, 34);
  }

  _getDifficultyDesc(key) {
    return {
      leicht: 'Statuswerte reagieren sanfter — ideal für den Einstieg',
      mittel: 'Die ausgewogene Erfahrung für alle Spieler',
      schwer: 'Jede Entscheidung wiegt schwer — für Kenner des Romans',
    }[key] ?? '';
  }

  _selectDifficulty(key) {
    this.selectedDifficulty = key;
    this.difficultyButtons.forEach(btn => {
      const sel = btn.key === key;
      btn.bg.clear();
      this._paintDiffBtn(btn.bg, btn.x, 348, sel, btn);
      btn.lbl.setColor(sel ? '#e8d080' : '#6a5028');
    });
    this.difficultyDescText.setText(this._getDifficultyDesc(key));
  }

  _startGame() {
    document.getElementById('ui-status').classList.remove('hidden');
    window.gameDifficulty = this.selectedDifficulty;
    this.cameras.main.fadeOut(700, 14, 11, 7);
    this.cameras.main.once(
      Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
      () => this.scene.start('HohenCremmenScene')
    );
  }
}
