/**
 * EndScene — Narrative Endszene
 *
 * Wird ausgelöst wenn ein kritischer Statuswert erreicht wird:
 *   angst >= 100  → nervenzusammenbruch
 *   ansehen <= 0  → aechtung
 *   freude  <= 0  → resignation
 *
 * Texte kommen aus endings.json — kein Programmierwissen nötig zum Bearbeiten.
 */
export class EndScene extends Phaser.Scene {
  constructor() { super({ key: 'EndScene' }); }

  init(data) {
    this._endingType = data?.type ?? 'resignation';
  }

  create() {
    const W = 800, H = 600;

    // Alle HTML-UI-Elemente ausblenden
    ['ui-quests', 'ui-inventory', 'ui-diary', 'ui-status',
     'ui-interaction-hint', 'ui-dialog'].forEach(id => {
      document.getElementById(id)?.classList.add('hidden');
    });

    const endings = this.cache.json.get('endings');
    const e = endings?.[this._endingType] ?? endings?.['resignation'];

    this.cameras.main.setBackgroundColor('#000000');

    // Trigger-Label (klein, goldfarben oben)
    this.add.text(W / 2, 60, e.triggerLabel ?? '', {
      fontSize: '10px', fontFamily: 'Georgia, serif',
      color: '#7a6030', letterSpacing: 2,
    }).setOrigin(0.5).setDepth(10);

    // Horizontale Linie (als langer Strich simuliert)
    this.add.text(W / 2, 82, '───────────────────────────────────', {
      fontSize: '10px', color: '#3a2e18',
    }).setOrigin(0.5).setDepth(10);

    // Titel
    this.add.text(W / 2, 115, e.title, {
      fontSize: '28px', fontFamily: 'Georgia, serif',
      color: '#c4a25a', fontStyle: 'normal',
    }).setOrigin(0.5).setDepth(10);

    // Haupttext (mehrzeilig)
    this.add.text(W / 2, 270, e.text, {
      fontSize: '13px', fontFamily: 'Georgia, serif',
      color: '#d0c4a0', align: 'center',
      wordWrap: { width: 560 },
      lineSpacing: 7,
    }).setOrigin(0.5).setDepth(10);

    // Zitat
    if (e.quote) {
      this.add.text(W / 2, 430, `„${e.quote}"`, {
        fontSize: '12px', fontFamily: 'Georgia, serif',
        color: '#8a7040', align: 'center', fontStyle: 'italic',
        wordWrap: { width: 500 },
      }).setOrigin(0.5).setDepth(10);

      this.add.text(W / 2, 462, `— ${e.quoteSource}`, {
        fontSize: '10px', fontFamily: 'Georgia, serif',
        color: '#5a4820', align: 'center',
      }).setOrigin(0.5).setDepth(10);
    }

    // Trennlinie
    this.add.text(W / 2, 498, '───────────────────────────────────', {
      fontSize: '10px', color: '#3a2e18',
    }).setOrigin(0.5).setDepth(10);

    // Neu-starten-Button
    const btn = this.add.text(W / 2, 535, '[ Neu beginnen ]', {
      fontSize: '13px', fontFamily: 'Georgia, serif', color: '#a08040',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(10);

    btn.on('pointerover', () => btn.setStyle({ color: '#e8d5a3' }));
    btn.on('pointerout',  () => btn.setStyle({ color: '#a08040' }));
    btn.on('pointerdown', () => window.location.reload());

    // Einblend-Animation
    this.cameras.main.fadeIn(1400, 0, 0, 0);
  }
}
