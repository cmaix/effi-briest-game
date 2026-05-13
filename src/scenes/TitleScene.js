export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
    this.selectedDifficulty = 'mittel';
    this.difficultyButtons = [];
    this.difficultyDescText = null;
    this.startButton = null;
    this.startButtonBg = null;
  }

  create() {
    const W = 800;
    const H = 600;

    // ── Background ───────────────────────────────────────────────────────────
    this.add.rectangle(W / 2, H / 2, W, H, 0x0d0b14);

    // ── Pixel Starfield (deterministic, no Math.random) ──────────────────────
    for (let i = 0; i < 60; i++) {
      const sx = (i * 137 + 50) % W;
      const sy = (i * 97 + 30) % H;
      this.add.rectangle(sx, sy, 1, 1, 0xffffff);
    }

    // ── Vertical border lines ────────────────────────────────────────────────
    this.add.rectangle(20, H / 2, 2, H, 0xf0d060);
    this.add.rectangle(780, H / 2, 2, H, 0xf0d060);

    // ── Corner decorations (4×4 pixel L-shapes, inset 15px) ─────────────────
    this._drawCornerL(15, 15, 'tl');
    this._drawCornerL(W - 15, 15, 'tr');
    this._drawCornerL(15, H - 15, 'bl');
    this._drawCornerL(W - 15, H - 15, 'br');

    // ── Pixel Effi sprite (left of title) ────────────────────────────────────
    // head: 4×4 at (340, 68), body: 6×8 at (339, 72)
    this.add.rectangle(340 + 2, 68 + 2, 4, 4, 0xf0d060);   // head (centered)
    this.add.rectangle(339 + 3, 72 + 4, 6, 8, 0xf0d060);   // body (centered)

    // ── Title ────────────────────────────────────────────────────────────────
    this.add.text(400, 90, 'EFFI BRIEST', {
      fontSize: '52px',
      fontFamily: 'monospace',
      color: '#f0d060',
    }).setOrigin(0.5);

    // ── Subtitle ─────────────────────────────────────────────────────────────
    this.add.text(400, 140, 'Ein literarisches Rollenspiel · Theodor Fontane 1894', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#d4c49a',
    }).setOrigin(0.5);

    // ── Decorative separator line ─────────────────────────────────────────────
    this.add.rectangle(400, 162, 500, 1, 0xf0d060);

    // ── Controls box ─────────────────────────────────────────────────────────
    const boxX = 400;
    const boxY = 235;
    const boxW = 560;
    const boxH = 100;
    const controlsBg = this.add.rectangle(boxX, boxY, boxW, boxH, 0x1a1530);
    controlsBg.setAlpha(0.8);

    const controlLines = [
      'WASD / ↑↓←→   Effi bewegen',
      '[ E ]            Sprechen · Untersuchen · Eintreten',
      '[ T ]            Tagebuch öffnen / schließen',
      'Statusleisten  Angst · Ansehen · Lebensfreude',
    ];
    const lineStartY = 185 + 10;
    controlLines.forEach((line, idx) => {
      this.add.text(120, lineStartY + idx * 22, line, {
        fontSize: '13px',
        fontFamily: 'monospace',
        color: '#c8b888',
      });
    });

    // ── Difficulty label ──────────────────────────────────────────────────────
    this.add.text(400, 310, 'SCHWIERIGKEITSGRAD', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#f0d060',
    }).setOrigin(0.5);

    // ── Difficulty buttons ────────────────────────────────────────────────────
    const difficulties = [
      { key: 'leicht', label: 'Leicht', x: 185, baseColor: 0x2a6030 },
      { key: 'mittel', label: 'Mittel', x: 400, baseColor: 0x4a4018 },
      { key: 'schwer', label: 'Schwer', x: 615, baseColor: 0x5a1818 },
    ];

    this.difficultyButtons = [];

    difficulties.forEach((diff) => {
      const isSelected = diff.key === this.selectedDifficulty;

      const btnBg = this.add.rectangle(diff.x, 345, 160, 42, diff.baseColor);
      btnBg.setStrokeStyle(2, isSelected ? 0xf0d060 : 0x806830);

      const btnText = this.add.text(diff.x, 345, diff.label, {
        fontSize: '15px',
        fontFamily: 'monospace',
        color: isSelected ? '#f0d060' : '#a09060',
      }).setOrigin(0.5);

      const hitArea = this.add.rectangle(diff.x, 345, 160, 42, 0x000000, 0);
      hitArea.setInteractive({ useHandCursor: true });

      hitArea.on('pointerover', () => {
        if (this.selectedDifficulty !== diff.key) {
          btnBg.setFillStyle(Phaser.Display.Color.IntegerToColor(diff.baseColor).brighten(20).color);
        }
      });

      hitArea.on('pointerout', () => {
        if (this.selectedDifficulty !== diff.key) {
          btnBg.setFillStyle(diff.baseColor);
        }
      });

      hitArea.on('pointerdown', () => {
        this._selectDifficulty(diff.key);
      });

      this.difficultyButtons.push({ key: diff.key, bg: btnBg, text: btnText, baseColor: diff.baseColor });
    });

    // ── Difficulty description ────────────────────────────────────────────────
    this.difficultyDescText = this.add.text(400, 398, this._getDifficultyDesc('mittel'), {
      fontSize: '13px',
      fontFamily: 'monospace',
      fontStyle: 'italic',
      color: '#d4c49a',
    }).setOrigin(0.5);

    // ── Start button ──────────────────────────────────────────────────────────
    this.startButtonBg = this.add.rectangle(400, 440, 260, 46, 0x3a2a08);
    this.startButtonBg.setStrokeStyle(2, 0xf0d060);

    this.startButton = this.add.text(400, 440, '▶  SPIEL STARTEN  ◀', {
      fontSize: '17px',
      fontFamily: 'monospace',
      color: '#f0d060',
    }).setOrigin(0.5);

    const startHit = this.add.rectangle(400, 440, 260, 46, 0x000000, 0);
    startHit.setInteractive({ useHandCursor: true });

    startHit.on('pointerover', () => {
      this.startButtonBg.setFillStyle(0x5a4010);
    });

    startHit.on('pointerout', () => {
      this.startButtonBg.setFillStyle(0x3a2a08);
    });

    startHit.on('pointerdown', () => {
      this._startGame();
    });

    // ── Enter key ─────────────────────────────────────────────────────────────
    this.input.keyboard.on('keydown-ENTER', () => {
      this._startGame();
    });

    // ── Footer ────────────────────────────────────────────────────────────────
    this.add.text(400, 545, 'Entwickelt für den Deutschleistungskurs · Fontane-Gymnasium', {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: '#706860',
    }).setOrigin(0.5);
  }

  // ── Private helpers ─────────────────────────────────────────────────────────

  _drawCornerL(cx, cy, corner) {
    const len = 12;
    const t = 2;
    const color = 0xf0d060;

    // Determine directions based on corner
    const dx = (corner === 'tl' || corner === 'bl') ? 1 : -1;
    const dy = (corner === 'tl' || corner === 'tr') ? 1 : -1;

    // Horizontal arm
    this.add.rectangle(cx + dx * (len / 2 - t / 2), cy, len, t, color);
    // Vertical arm (shares corner pixel, offset to avoid double-draw)
    this.add.rectangle(cx, cy + dy * (len / 2 - t / 2), t, len, color);
  }

  _getDifficultyDesc(key) {
    const descs = {
      leicht: 'Statuswerte reagieren sanfter — ideal für den Einstieg',
      mittel: 'Originalgetreu — so wie Fontane es beschrieb',
      schwer: 'Jede Entscheidung wiegt schwer — für Kenner des Romans',
    };
    return descs[key] || '';
  }

  _selectDifficulty(key) {
    this.selectedDifficulty = key;

    this.difficultyButtons.forEach((btn) => {
      const selected = btn.key === key;
      btn.bg.setFillStyle(btn.baseColor);
      btn.bg.setStrokeStyle(2, selected ? 0xf0d060 : 0x806830);
      btn.text.setColor(selected ? '#f0d060' : '#a09060');
    });

    this.difficultyDescText.setText(this._getDifficultyDesc(key));
  }

  _startGame() {
    window.gameDifficulty = this.selectedDifficulty;
    this.scene.start('HohenCremmenScene');
  }
}
