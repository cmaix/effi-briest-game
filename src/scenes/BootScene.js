/**
 * BootScene — Initialisierung.
 *
 * Aufgaben:
 *   1. Alle JSON-Daten via Phaser-Loader laden und cachen.
 *   2. Alle Spieltexturen programmatisch erzeugen (kein externes Bild nötig).
 *   3. Manager mit geladenen Daten befüllen.
 *   4. Erste Spielszene starten.
 *
 * Textur-Namensschema:
 *   npc_*          — Spielfiguren (chibi RPG-Stil mit Outline + Augen)
 *   item_*         — Gegenstände
 *   tile_<theme>_ground / _floor / _wall  — Kacheln
 *   deco_*         — Dekorationen (Bäume, Büsche, etc.)
 */
export class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }); }

  preload() {
    this.load.json('world-config',   '/data/world-config.json');
    this.load.json('dialogues',      '/data/dialogues.json');
    this.load.json('quests',         '/data/quests.json');
    this.load.json('diary-entries',  '/data/diary-entries.json');
    this.load.json('endings',        '/data/endings.json');
    this.load.json('transitions',    '/data/transitions.json');
  }

  create() {
    window.dialogManager.setData(this.cache.json.get('dialogues'));
    window.questManager.setData(this.cache.json.get('quests'));
    window.diaryManager.setData(this.cache.json.get('diary-entries'));
    window.transitionManager.setData(this.cache.json.get('transitions'));

    this._makeCharacterTextures();
    this._makeItemTextures();
    this._makeTileTextures();
    this._makeDecorationTextures();

    this.scene.start('TitleScene');
  }

  // ── Figuren (chibi RPG-Stil) ─────────────────────────────────────────────

  _makeCharacterTextures() {
    const OL = 0x160c04; // globale Outline-Farbe

    // ── Effi (Spieler) — auburn, rose Kleid ──────────────────────────────
    this._makeTexture('player', 20, 28, (g) => {
      // Haar
      g.fillStyle(0x7a3010); g.fillRect(3, 0, 14, 5);
      // Kopf Outline + Gesicht
      g.fillStyle(OL);        g.fillRect(3, 3, 14, 12);
      g.fillStyle(0xf0c890);  g.fillRect(4, 4, 12, 10);
      // Seitliches Haar
      g.fillStyle(0x7a3010);  g.fillRect(3, 4, 2, 6); g.fillRect(15, 4, 2, 6);
      // Augen
      g.fillStyle(0x3a2010);  g.fillRect(6, 9, 2, 2); g.fillRect(12, 9, 2, 2);
      // Kleid Outline + Oberteil
      g.fillStyle(OL);        g.fillRect(2, 15, 16, 8);
      g.fillStyle(0xd4607a);  g.fillRect(3, 16, 14, 6);
      // Kragen
      g.fillStyle(0xf8e8e8);  g.fillRect(8, 16, 4, 3);
      // Rock (breiter)
      g.fillStyle(OL);        g.fillRect(1, 22, 18, 4);
      g.fillStyle(0xe87898);  g.fillRect(2, 23, 16, 3);
      // Schuhe
      g.fillStyle(0x201408);  g.fillRect(3, 26, 5, 2); g.fillRect(12, 26, 5, 2);
    });

    // ── Herr von Briest — silber, würdevolle Jacke ───────────────────────
    this._makeTexture('npc_briest', 22, 30, (g) => {
      g.fillStyle(0xa0989a); g.fillRect(3, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(3, 3, 16, 13);
      g.fillStyle(0xf0d0a0); g.fillRect(4, 4, 14, 11);
      g.fillStyle(0xa0989a); g.fillRect(3, 4, 2, 7); g.fillRect(17, 4, 2, 7);
      // Augen (blau)
      g.fillStyle(0x3040a0); g.fillRect(7, 10, 2, 2); g.fillRect(13, 10, 2, 2);
      // Schnurrbart
      g.fillStyle(0x706870); g.fillRect(7, 13, 8, 2);
      // Jacke
      g.fillStyle(OL);       g.fillRect(2, 16, 18, 10);
      g.fillStyle(0x6080b0); g.fillRect(3, 17, 16, 8);
      // Krawatte
      g.fillStyle(0xc0a830); g.fillRect(9, 17, 4, 6);
      // Hosen + Schuhe
      g.fillStyle(0x405878); g.fillRect(4, 25, 6, 3); g.fillRect(12, 25, 6, 3);
      g.fillStyle(0x201810); g.fillRect(3, 27, 7, 3); g.fillRect(12, 27, 7, 3);
    });

    // ── Frau von Briest — dunkelgrün, streng ─────────────────────────────
    this._makeTexture('npc_luise', 20, 30, (g) => {
      g.fillStyle(0x3a2808); g.fillRect(2, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(2, 3, 16, 12);
      g.fillStyle(0xecc89a); g.fillRect(3, 4, 14, 10);
      g.fillStyle(0x3a2808); g.fillRect(2, 4, 2, 6); g.fillRect(16, 4, 2, 6);
      g.fillStyle(0x402010); g.fillRect(6, 9, 2, 2); g.fillRect(12, 9, 2, 2);
      // Kleid
      g.fillStyle(OL);       g.fillRect(1, 15, 18, 10);
      g.fillStyle(0x3a6050); g.fillRect(2, 16, 16, 8);
      // Brosche
      g.fillStyle(0xd0a030); g.fillRect(9, 17, 3, 2);
      // Rock + Schuhe
      g.fillStyle(OL);       g.fillRect(1, 23, 18, 4);
      g.fillStyle(0x2a5040); g.fillRect(2, 24, 16, 3);
      g.fillStyle(0x201408); g.fillRect(3, 26, 5, 4); g.fillRect(12, 26, 5, 4);
    });

    // ── Baron von Innstetten — anthrazit, Uniform, Orden ─────────────────
    this._makeTexture('npc_innstetten', 22, 30, (g) => {
      g.fillStyle(0x201818); g.fillRect(3, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(3, 3, 16, 13);
      g.fillStyle(0xe8c898); g.fillRect(4, 4, 14, 11);
      g.fillStyle(0x201818); g.fillRect(3, 4, 2, 7); g.fillRect(17, 4, 2, 7);
      g.fillStyle(0x302010); g.fillRect(7, 10, 2, 2); g.fillRect(13, 10, 2, 2);
      // Uniform
      g.fillStyle(OL);       g.fillRect(2, 16, 18, 10);
      g.fillStyle(0x303848); g.fillRect(3, 17, 16, 8);
      // Orden + Epaulette
      g.fillStyle(0xc4a830); g.fillRect(4, 18, 4, 2); g.fillRect(5, 20, 2, 2);
      g.fillStyle(0xffd060); g.fillRect(15, 17, 4, 2);
      // Hosen + Schuhe
      g.fillStyle(0x1c2230); g.fillRect(4, 25, 6, 3); g.fillRect(12, 25, 6, 3);
      g.fillStyle(0x100c18); g.fillRect(3, 27, 7, 3); g.fillRect(12, 27, 7, 3);
    });

    // ── Major von Crampas — dunkelrot, militärisch ────────────────────────
    this._makeTexture('npc_crampas', 22, 30, (g) => {
      g.fillStyle(0x301010); g.fillRect(3, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(3, 3, 16, 13);
      g.fillStyle(0xecb890); g.fillRect(4, 4, 14, 11);
      g.fillStyle(0x301010); g.fillRect(3, 4, 2, 7); g.fillRect(17, 4, 2, 7);
      g.fillStyle(0x3a1010); g.fillRect(7, 10, 2, 2); g.fillRect(13, 10, 2, 2);
      // Schnurrbart
      g.fillStyle(0x201010); g.fillRect(7, 13, 8, 2);
      // Uniform
      g.fillStyle(OL);       g.fillRect(2, 16, 18, 10);
      g.fillStyle(0x902030); g.fillRect(3, 17, 16, 8);
      // Epauletten
      g.fillStyle(0xffd060); g.fillRect(3, 17, 4, 2); g.fillRect(15, 17, 4, 2);
      // Hosen + Stiefel
      g.fillStyle(0x701820); g.fillRect(4, 25, 6, 3); g.fillRect(12, 25, 6, 3);
      g.fillStyle(0x180808); g.fillRect(3, 27, 7, 3); g.fillRect(12, 27, 7, 3);
    });

    // ── Alonzo Gieshübler — orange, rund, freundlich ─────────────────────
    this._makeTexture('npc_gieshuebler', 22, 28, (g) => {
      g.fillStyle(0x603010); g.fillRect(2, 0, 18, 5); // breiterer Kopf
      g.fillStyle(OL);       g.fillRect(2, 3, 18, 12);
      g.fillStyle(0xf0d0a0); g.fillRect(3, 4, 16, 10);
      g.fillStyle(0x603010); g.fillRect(2, 4, 2, 6); g.fillRect(18, 4, 2, 6);
      g.fillStyle(0x403010); g.fillRect(7, 9, 2, 2); g.fillRect(14, 9, 2, 2);
      // Jacke
      g.fillStyle(OL);       g.fillRect(1, 15, 20, 10);
      g.fillStyle(0xd08030); g.fillRect(2, 16, 18, 8);
      g.fillStyle(0xf8f0d0); g.fillRect(10, 16, 3, 5); // Hemd
      // Hosen + Schuhe
      g.fillStyle(0xb06820); g.fillRect(3, 24, 7, 2); g.fillRect(12, 24, 7, 2);
      g.fillStyle(0x201408); g.fillRect(2, 25, 8, 3); g.fillRect(12, 25, 8, 3);
    });

    // ── Johanna — grau, Schürze ───────────────────────────────────────────
    this._makeTexture('npc_johanna', 20, 28, (g) => {
      g.fillStyle(0x2a1808); g.fillRect(2, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(2, 3, 16, 12);
      g.fillStyle(0xe8d0b0); g.fillRect(3, 4, 14, 10);
      g.fillStyle(0x2a1808); g.fillRect(2, 4, 2, 6); g.fillRect(16, 4, 2, 6);
      g.fillStyle(0x302010); g.fillRect(6, 9, 2, 2); g.fillRect(12, 9, 2, 2);
      // Kleid
      g.fillStyle(OL);       g.fillRect(1, 15, 18, 10);
      g.fillStyle(0x606070); g.fillRect(2, 16, 16, 8);
      // Weiße Schürze
      g.fillStyle(0xe8e8e8); g.fillRect(6, 16, 8, 8);
      g.fillStyle(0xd0d0d0); g.fillRect(7, 17, 6, 6);
      // Schuhe
      g.fillStyle(0x201808); g.fillRect(3, 24, 5, 4); g.fillRect(12, 24, 5, 4);
    });

    // ── Rollo (Hund) — schwarz, treuer Begleiter ──────────────────────────
    this._makeTexture('npc_rollo', 30, 18, (g) => {
      g.fillStyle(OL);       g.fillEllipse(15, 13, 30, 14);
      g.fillStyle(0x1a1008); g.fillEllipse(15, 13, 28, 12); // Körper
      g.fillStyle(OL);       g.fillEllipse(25, 8, 13, 11);
      g.fillStyle(0x2a1a0a); g.fillEllipse(25, 8, 11, 9); // Kopf
      // Auge
      g.fillStyle(0x806040); g.fillRect(27, 6, 2, 2);
      // Schwanz
      g.fillStyle(0x4a3020); g.fillRect(1, 11, 4, 3);
      // Beine angedeutet
      g.fillStyle(0x1a0e04);
      g.fillRect(5, 15, 3, 3); g.fillRect(10, 15, 3, 3);
      g.fillRect(17, 15, 3, 3); g.fillRect(22, 15, 3, 3);
    });

    // ── Kruse (Kutscher) — braun, Hut ────────────────────────────────────
    this._makeTexture('npc_kruse', 20, 28, (g) => {
      // Hut
      g.fillStyle(0x0e0808); g.fillRect(1, 0, 18, 6);
      g.fillStyle(OL);       g.fillRect(2, 4, 16, 12);
      g.fillStyle(0xd8b888); g.fillRect(3, 5, 14, 10);
      g.fillStyle(0x0e0808); g.fillRect(2, 5, 2, 6); g.fillRect(16, 5, 2, 6);
      g.fillStyle(0x302010); g.fillRect(6, 10, 2, 2); g.fillRect(12, 10, 2, 2);
      // Mantel
      g.fillStyle(OL);       g.fillRect(1, 16, 18, 10);
      g.fillStyle(0x5a4030); g.fillRect(2, 17, 16, 8);
      g.fillStyle(0x3a2818); g.fillRect(2, 17, 3, 8); // Revers
      // Schuhe
      g.fillStyle(0x100808); g.fillRect(3, 25, 5, 3); g.fillRect(12, 25, 5, 3);
    });

    // ── Marietta Tripelli — pink, theatralisch ────────────────────────────
    this._makeTexture('npc_tripelli', 20, 28, (g) => {
      g.fillStyle(0xf8c890); g.fillRect(2, 0, 16, 5); // hellblond
      g.fillStyle(OL);       g.fillRect(2, 3, 16, 12);
      g.fillStyle(0xf8d8b0); g.fillRect(3, 4, 14, 10);
      g.fillStyle(0xf8c890); g.fillRect(2, 4, 2, 6); g.fillRect(16, 4, 2, 6);
      g.fillStyle(0x402030); g.fillRect(6, 9, 2, 2); g.fillRect(12, 9, 2, 2);
      // Kleid
      g.fillStyle(OL);       g.fillRect(1, 15, 18, 10);
      g.fillStyle(0xe040a0); g.fillRect(2, 16, 16, 8);
      g.fillStyle(0xf060b0); g.fillRect(4, 17, 3, 3); g.fillRect(13, 17, 3, 3); // Verzierung
      // Rock + Schuhe
      g.fillStyle(OL);       g.fillRect(1, 23, 18, 3);
      g.fillStyle(0xb02080); g.fillRect(2, 24, 16, 2);
      g.fillStyle(0x201010); g.fillRect(3, 25, 5, 3); g.fillRect(12, 25, 5, 3);
    });

    // ── Kessiner Honoratioren — dunkelblau, steif ─────────────────────────
    this._makeTexture('npc_honoratior', 22, 30, (g) => {
      g.fillStyle(0x100c08); g.fillRect(3, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(3, 3, 16, 13);
      g.fillStyle(0xe8d0a8); g.fillRect(4, 4, 14, 11);
      g.fillStyle(0x100c08); g.fillRect(3, 4, 2, 7); g.fillRect(17, 4, 2, 7);
      g.fillStyle(0x201808); g.fillRect(7, 10, 2, 2); g.fillRect(13, 10, 2, 2);
      // Frack
      g.fillStyle(OL);       g.fillRect(2, 16, 18, 10);
      g.fillStyle(0x1a2840); g.fillRect(3, 17, 16, 8);
      g.fillStyle(0xf0f0e8); g.fillRect(9, 17, 4, 6); // weißes Hemd
      // Hosen + Schuhe
      g.fillStyle(0x0e1828); g.fillRect(4, 25, 6, 3); g.fillRect(12, 25, 6, 3);
      g.fillStyle(0x080810); g.fillRect(3, 27, 7, 3); g.fillRect(12, 27, 7, 3);
    });

    // ── Geheimrat Wüllersdorf — graubraun, nachdenklich ───────────────────
    this._makeTexture('npc_wuellerdorf', 22, 30, (g) => {
      g.fillStyle(0x484040); g.fillRect(3, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(3, 3, 16, 13);
      g.fillStyle(0xe0c898); g.fillRect(4, 4, 14, 11);
      g.fillStyle(0x484040); g.fillRect(3, 4, 2, 7); g.fillRect(17, 4, 2, 7);
      g.fillStyle(0x302820); g.fillRect(7, 10, 2, 2); g.fillRect(13, 10, 2, 2);
      // Brille angedeutet
      g.fillStyle(0x806848); g.fillRect(6, 10, 4, 3); g.fillRect(12, 10, 4, 3);
      // Jacke
      g.fillStyle(OL);       g.fillRect(2, 16, 18, 10);
      g.fillStyle(0x586068); g.fillRect(3, 17, 16, 8);
      g.fillStyle(0xd0c8b8); g.fillRect(9, 17, 4, 5); // Hemd
      // Hosen + Schuhe
      g.fillStyle(0x404848); g.fillRect(4, 25, 6, 3); g.fillRect(12, 25, 6, 3);
      g.fillStyle(0x181818); g.fillRect(3, 27, 7, 3); g.fillRect(12, 27, 7, 3);
    });

    // ── Roswitha — orange, herzlich ───────────────────────────────────────
    this._makeTexture('npc_roswitha', 20, 28, (g) => {
      g.fillStyle(0x603818); g.fillRect(2, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(2, 3, 16, 12);
      g.fillStyle(0xf0c890); g.fillRect(3, 4, 14, 10);
      g.fillStyle(0x603818); g.fillRect(2, 4, 2, 6); g.fillRect(16, 4, 2, 6);
      g.fillStyle(0x3a2010); g.fillRect(6, 9, 2, 2); g.fillRect(12, 9, 2, 2);
      // Kleid
      g.fillStyle(OL);       g.fillRect(1, 15, 18, 10);
      g.fillStyle(0xc07030); g.fillRect(2, 16, 16, 8);
      // Schürze
      g.fillStyle(0xf0e8d8); g.fillRect(6, 16, 8, 8);
      // Rock + Schuhe
      g.fillStyle(OL);       g.fillRect(1, 23, 18, 3);
      g.fillStyle(0xa06020); g.fillRect(2, 24, 16, 2);
      g.fillStyle(0x201008); g.fillRect(3, 25, 5, 3); g.fillRect(12, 25, 5, 3);
    });

    // ── Dr. Rummschüttel — weißer Kittel ─────────────────────────────────
    this._makeTexture('npc_arzt', 22, 30, (g) => {
      g.fillStyle(0x585050); g.fillRect(3, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(3, 3, 16, 13);
      g.fillStyle(0xf0d8b0); g.fillRect(4, 4, 14, 11);
      g.fillStyle(0x585050); g.fillRect(3, 4, 2, 7); g.fillRect(17, 4, 2, 7);
      g.fillStyle(0x302010); g.fillRect(7, 10, 2, 2); g.fillRect(13, 10, 2, 2);
      // Weißer Kittel
      g.fillStyle(OL);       g.fillRect(2, 16, 18, 10);
      g.fillStyle(0xe8e8e8); g.fillRect(3, 17, 16, 8);
      g.fillStyle(0xd0d0d8); g.fillRect(3, 17, 3, 8); g.fillRect(16, 17, 3, 8); // Revers
      // Rotes Kreuz
      g.fillStyle(0xc02020); g.fillRect(10, 19, 2, 4); g.fillRect(9, 20, 4, 2);
      // Hosen + Schuhe
      g.fillStyle(0x282828); g.fillRect(4, 25, 6, 3); g.fillRect(12, 25, 6, 3);
      g.fillStyle(0x100c08); g.fillRect(3, 27, 7, 3); g.fillRect(12, 27, 7, 3);
    });

    // ── Ministerialrätin Zwicker — violett, mondän ────────────────────────
    this._makeTexture('npc_zwicker', 20, 28, (g) => {
      g.fillStyle(0xf8d080); g.fillRect(2, 0, 16, 5); // blond
      g.fillStyle(OL);       g.fillRect(2, 3, 16, 12);
      g.fillStyle(0xf0c8a0); g.fillRect(3, 4, 14, 10);
      g.fillStyle(0xf8d080); g.fillRect(2, 4, 2, 6); g.fillRect(16, 4, 2, 6);
      g.fillStyle(0x3a2810); g.fillRect(6, 9, 2, 2); g.fillRect(12, 9, 2, 2);
      // Kleid
      g.fillStyle(OL);       g.fillRect(1, 15, 18, 10);
      g.fillStyle(0x804898); g.fillRect(2, 16, 16, 8);
      // Schmuck
      g.fillStyle(0xf8d060); g.fillRect(6, 17, 8, 2);
      // Rock + Schuhe
      g.fillStyle(OL);       g.fillRect(1, 23, 18, 3);
      g.fillStyle(0x603070); g.fillRect(2, 24, 16, 2);
      g.fillStyle(0x180c10); g.fillRect(3, 25, 5, 3); g.fillRect(12, 25, 5, 3);
    });

    // ── Jugendfreundinnen (pastell) ───────────────────────────────────────
    this._makeTexture('npc_freundin', 18, 24, (g) => {
      g.fillStyle(0xf0a0b8); g.fillRect(2, 0, 14, 4);
      g.fillStyle(OL);       g.fillRect(2, 3, 14, 10);
      g.fillStyle(0xf8d8e8); g.fillRect(3, 4, 12, 8);
      g.fillStyle(0xf0a0b8); g.fillRect(2, 4, 2, 5); g.fillRect(14, 4, 2, 5);
      g.fillStyle(0x3a2020); g.fillRect(5, 8, 2, 2); g.fillRect(11, 8, 2, 2);
      g.fillStyle(OL);       g.fillRect(1, 13, 16, 8);
      g.fillStyle(0xe888a8); g.fillRect(2, 14, 14, 6);
      g.fillStyle(0xd07898); g.fillRect(1, 19, 16, 3);
      g.fillStyle(0x180c0c); g.fillRect(2, 21, 5, 3); g.fillRect(11, 21, 5, 3);
    });
    this._makeTexture('npc_freundin2', 18, 24, (g) => {
      g.fillStyle(0xb8a820); g.fillRect(2, 0, 14, 4);
      g.fillStyle(OL);       g.fillRect(2, 3, 14, 10);
      g.fillStyle(0xf0e8c8); g.fillRect(3, 4, 12, 8);
      g.fillStyle(0xb8a820); g.fillRect(2, 4, 2, 5); g.fillRect(14, 4, 2, 5);
      g.fillStyle(0x302810); g.fillRect(5, 8, 2, 2); g.fillRect(11, 8, 2, 2);
      g.fillStyle(OL);       g.fillRect(1, 13, 16, 8);
      g.fillStyle(0xa8c870); g.fillRect(2, 14, 14, 6);
      g.fillStyle(0x88a858); g.fillRect(1, 19, 16, 3);
      g.fillStyle(0x101408); g.fillRect(2, 21, 5, 3); g.fillRect(11, 21, 5, 3);
    });
    this._makeTexture('npc_freundin3', 18, 24, (g) => {
      g.fillStyle(0xa06818); g.fillRect(2, 0, 14, 4);
      g.fillStyle(OL);       g.fillRect(2, 3, 14, 10);
      g.fillStyle(0xf8e0d0); g.fillRect(3, 4, 12, 8);
      g.fillStyle(0xa06818); g.fillRect(2, 4, 2, 5); g.fillRect(14, 4, 2, 5);
      g.fillStyle(0x3a2010); g.fillRect(5, 8, 2, 2); g.fillRect(11, 8, 2, 2);
      g.fillStyle(OL);       g.fillRect(1, 13, 16, 8);
      g.fillStyle(0xf0a870); g.fillRect(2, 14, 14, 6);
      g.fillStyle(0xd08858); g.fillRect(1, 19, 16, 3);
      g.fillStyle(0x180c08); g.fillRect(2, 21, 5, 3); g.fillRect(11, 21, 5, 3);
    });

    // ── Annie (kleines Kind) — hellblau ───────────────────────────────────
    this._makeTexture('npc_annie', 16, 22, (g) => {
      g.fillStyle(0xd4a030); g.fillRect(2, 0, 12, 4);
      g.fillStyle(OL);       g.fillRect(2, 3, 12, 9);
      g.fillStyle(0xf0d8b0); g.fillRect(3, 4, 10, 7);
      g.fillStyle(0xd4a030); g.fillRect(2, 4, 2, 4); g.fillRect(12, 4, 2, 4);
      g.fillStyle(0x3a2810); g.fillRect(5, 8, 2, 2); g.fillRect(9, 8, 2, 2);
      g.fillStyle(OL);       g.fillRect(1, 12, 14, 7);
      g.fillStyle(0x9090c0); g.fillRect(2, 13, 12, 5);
      g.fillStyle(0xf0f0ff); g.fillRect(5, 13, 5, 3); // Kragen
      g.fillStyle(0x6070a0); g.fillRect(2, 17, 5, 3); g.fillRect(9, 17, 5, 3);
      g.fillStyle(0x181020); g.fillRect(1, 19, 6, 3); g.fillRect(9, 19, 6, 3);
    });

    // ── Pastor Niemeyer — schwarz, Beffchen ───────────────────────────────
    this._makeTexture('npc_niemeyer', 22, 30, (g) => {
      g.fillStyle(0x080808); g.fillRect(3, 0, 16, 5);
      g.fillStyle(OL);       g.fillRect(3, 3, 16, 13);
      g.fillStyle(0xf0d8a8); g.fillRect(4, 4, 14, 11);
      g.fillStyle(0x080808); g.fillRect(3, 4, 2, 7); g.fillRect(17, 4, 2, 7);
      g.fillStyle(0x201810); g.fillRect(7, 10, 2, 2); g.fillRect(13, 10, 2, 2);
      // Talar
      g.fillStyle(OL);       g.fillRect(2, 16, 18, 10);
      g.fillStyle(0x181818); g.fillRect(3, 17, 16, 8);
      // Beffchen (weißes Halstuch)
      g.fillStyle(0xf0f0f0); g.fillRect(7, 16, 8, 5);
      g.fillStyle(0xe0e0e0); g.fillRect(8, 19, 6, 2);
      // Hosen + Schuhe
      g.fillStyle(0x101010); g.fillRect(4, 25, 6, 3); g.fillRect(12, 25, 6, 3);
      g.fillStyle(0x060606); g.fillRect(3, 27, 7, 3); g.fillRect(12, 27, 7, 3);
    });
  }

  // ── Gegenstände / Dingsymbole ────────────────────────────────────────────

  _makeItemTextures() {
    // Heliotrop (blaue Raute)
    this._makeTexture('item_heliotrop', 18, 18, (g) => {
      g.fillStyle(0x2060c0);
      g.fillTriangle(9, 0, 18, 9, 9, 18);
      g.fillTriangle(9, 0, 0, 9, 9, 18);
      g.fillStyle(0x60a8f0); g.fillCircle(9, 9, 3);
    });

    // Sonnenuhr (goldenes Achteck)
    this._makeTexture('item_sonnenuhr', 18, 18, (g) => {
      g.fillStyle(0xc8960a); g.fillRect(4, 0, 10, 18); g.fillRect(0, 4, 18, 10);
      g.fillStyle(0xf0c030); g.fillRect(5, 5, 8, 8);
      g.fillStyle(0x200800); g.fillRect(8, 2, 2, 14); // Zeiger
    });

    // Naturobj. (grüner Tannenzapfen / Blatt)
    this._makeTexture('item_natur', 14, 16, (g) => {
      g.fillStyle(0x2a6018); g.fillEllipse(7, 8, 12, 14);
      g.fillStyle(0x3a8028); g.fillEllipse(7, 6, 8, 10);
    });

    // Rote Seidenampel
    this._makeTexture('item_ampel', 14, 18, (g) => {
      g.fillStyle(0xc81818); g.fillEllipse(7, 12, 12, 12);
      g.fillStyle(0xe83030); g.fillEllipse(7, 10, 8, 8);
      g.fillStyle(0x606060); g.fillRect(6, 0, 2, 6);
    });

    // Chinesisches Bild
    this._makeTexture('item_chinese', 14, 16, (g) => {
      g.fillStyle(0xb08040); g.fillRect(0, 0, 14, 16);
      g.fillStyle(0xe8d090); g.fillRect(2, 2, 10, 12);
      g.fillStyle(0x604820); g.fillCircle(7, 8, 3);
    });

    // Haifisch
    this._makeTexture('item_haifisch', 20, 12, (g) => {
      g.fillStyle(0x304870); g.fillEllipse(10, 8, 18, 8);
      g.fillStyle(0x203858); g.fillTriangle(10, 0, 14, 6, 6, 6);
    });

    // Krokodil
    this._makeTexture('item_krokodil', 22, 10, (g) => {
      g.fillStyle(0x2a5020); g.fillEllipse(11, 6, 20, 8);
      g.fillStyle(0x1a3818); g.fillRect(18, 4, 4, 3);
      g.fillStyle(0x3a6030); g.fillRect(0, 3, 4, 4);
    });

    // Schlitten
    this._makeTexture('item_schlitten', 22, 14, (g) => {
      g.fillStyle(0x7a4818); g.fillRect(2, 2, 18, 8);
      g.fillStyle(0xb0b0c0); g.fillRect(0, 9, 22, 3);
      g.fillStyle(0xc8c8d8); g.fillRect(4, 9, 2, 4); g.fillRect(16, 9, 2, 4);
    });

    // Schreibpult
    this._makeTexture('item_schreibpult', 20, 16, (g) => {
      g.fillStyle(0x8a5818); g.fillRect(0, 4, 20, 12);
      g.fillStyle(0xc89030); g.fillRect(6, 6, 8, 5);
      g.fillStyle(0xffd060); g.fillRect(8, 10, 4, 2);
    });

    // Duellpistolen
    this._makeTexture('item_pistolen', 20, 10, (g) => {
      g.fillStyle(0x281808); g.fillRect(0, 1, 18, 4); g.fillRect(0, 6, 18, 4);
      g.fillStyle(0x484030); g.fillRect(16, 0, 4, 5); g.fillRect(16, 5, 4, 5);
    });

    // Brief
    this._makeTexture('item_brief', 16, 14, (g) => {
      g.fillStyle(0xf0e8c8); g.fillRect(0, 0, 16, 14);
      g.fillStyle(0xc8a860); g.fillRect(0, 0, 16, 1); g.fillRect(0, 13, 16, 1);
      g.fillRect(0, 0, 1, 14); g.fillRect(15, 0, 1, 14);
      g.fillStyle(0xb09050);
      g.fillTriangle(0, 0, 8, 7, 16, 0);
    });
  }

  // ── Kacheln (4 Welt-Themen) ──────────────────────────────────────────────

  _makeTileTextures() {
    this._makeTileSet('cremmen', 0x4a7c3f, 0xd4b896, 0x8b7050);
    this._makeTileSet('kessin',  0x2a4030, 0x4a4238, 0x2e2820);
    this._makeTileSet('berlin',  0x707068, 0xc8b898, 0x6a5040);
    this._makeTileSet('exil',    0x9a8060, 0xd8c8a0, 0x7a6050);
  }

  _makeTileSet(theme, groundColor, floorColor, wallColor) {
    const dc = Phaser.Display.Color;

    // ── Ground ──
    this._makeTexture(`tile_${theme}_ground`, 32, 32, (g) => {
      g.fillStyle(groundColor); g.fillRect(0, 0, 32, 32);
      // Hellere Flecken
      g.fillStyle(dc.IntegerToColor(groundColor).brighten(10).color);
      g.fillRect(4, 4, 6, 5); g.fillRect(22, 14, 5, 4); g.fillRect(8, 22, 7, 5);
      // Dunklere Flecken
      g.fillStyle(dc.IntegerToColor(groundColor).darken(12).color);
      g.fillRect(16, 2, 5, 5); g.fillRect(2, 18, 4, 6); g.fillRect(24, 24, 6, 5);
      // Grastuften / Bodentextur (1×3-Linien)
      g.fillStyle(dc.IntegerToColor(groundColor).darken(20).color);
      g.fillRect(10, 10, 1, 3); g.fillRect(20, 6, 1, 3);
      g.fillRect(6, 26, 1, 3); g.fillRect(26, 18, 1, 3); g.fillRect(28, 10, 1, 3);
    });

    // ── Floor (Holzdiele) ──
    this._makeTexture(`tile_${theme}_floor`, 32, 32, (g) => {
      g.fillStyle(floorColor); g.fillRect(0, 0, 32, 32);
      // Dielen-Trennlinien (horizontal)
      g.fillStyle(dc.IntegerToColor(floorColor).darken(14).color);
      g.fillRect(0, 8, 32, 1); g.fillRect(0, 16, 32, 1); g.fillRect(0, 24, 32, 1);
      // Vertikale Stöße (versetzt pro Reihe)
      g.fillStyle(dc.IntegerToColor(floorColor).darken(10).color);
      g.fillRect(16, 0, 1, 8);  g.fillRect(8, 8, 1, 8);
      g.fillRect(24, 16, 1, 8); g.fillRect(12, 24, 1, 8);
      // Holzmaserung
      g.fillStyle(dc.IntegerToColor(floorColor).darken(6).color);
      g.fillRect(2, 3, 12, 1); g.fillRect(18, 11, 8, 1);
      g.fillRect(4, 20, 10, 1); g.fillRect(18, 28, 10, 1);
    });

    // ── Wall (Steinblöcke) ──
    this._makeTexture(`tile_${theme}_wall`, 32, 32, (g) => {
      g.fillStyle(wallColor); g.fillRect(0, 0, 32, 32);
      // Mörtel-Fugen (dunkel)
      g.fillStyle(dc.IntegerToColor(wallColor).darken(22).color);
      // Horizontal
      g.fillRect(0, 10, 32, 2); g.fillRect(0, 22, 32, 2);
      // Vertikal Reihe 1 (y 0–10)
      g.fillRect(15, 0, 2, 10);
      // Vertikal Reihe 2 (y 12–22, versetzt)
      g.fillRect(7, 12, 2, 10); g.fillRect(23, 12, 2, 10);
      // Vertikal Reihe 3 (y 24–32)
      g.fillRect(15, 24, 2, 8);
      // Stein-Highlights (obere Kante jedes Blocks, leicht heller)
      g.fillStyle(dc.IntegerToColor(wallColor).brighten(12).color);
      g.fillRect(0, 0, 15, 1); g.fillRect(17, 0, 15, 1);
      g.fillRect(0, 12, 7, 1); g.fillRect(9, 12, 14, 1); g.fillRect(25, 12, 7, 1);
      g.fillRect(0, 24, 15, 1); g.fillRect(17, 24, 15, 1);
    });
  }

  // ── Dekorationen (Bäume, Büsche, etc.) ──────────────────────────────────

  _makeDecorationTextures() {
    // ── Baum (hell, Hohen-Cremmen / Berlin) ──────────────────────────────
    this._makeTexture('deco_tree', 32, 48, (g) => {
      // Stamm
      g.fillStyle(0x3a1a08); g.fillRect(12, 30, 8, 18);
      g.fillStyle(0x5a3010); g.fillRect(13, 31, 6, 16);
      // Krone (3 Schichten)
      g.fillStyle(0x1e5010); g.fillCircle(16, 22, 16);
      g.fillStyle(0x2e7020); g.fillCircle(16, 20, 13);
      g.fillStyle(0x3e8830); g.fillCircle(16, 17, 10);
      g.fillStyle(0x4ea040); g.fillCircle(14, 13, 6);
    });

    // ── Baum (dunkel, Kessin) ─────────────────────────────────────────────
    this._makeTexture('deco_tree_k', 28, 44, (g) => {
      g.fillStyle(0x1a0e04); g.fillRect(11, 27, 6, 17);
      g.fillStyle(0x281408); g.fillRect(12, 28, 4, 15);
      g.fillStyle(0x101a10); g.fillCircle(14, 18, 13);
      g.fillStyle(0x182018); g.fillCircle(14, 16, 10);
      g.fillStyle(0x202818); g.fillCircle(12, 12, 6);
    });

    // ── Baum (kahl, Exil) ────────────────────────────────────────────────
    this._makeTexture('deco_tree_e', 24, 40, (g) => {
      // Stamm
      g.fillStyle(0x3a2010); g.fillRect(10, 18, 4, 22);
      g.fillStyle(0x4a3020); g.fillRect(11, 19, 2, 20);
      // Äste (kahl, spärlich)
      g.fillStyle(0x3a2010);
      g.fillRect(4, 14, 8, 2); g.fillRect(12, 10, 8, 2);
      g.fillRect(6, 8, 2, 8);  g.fillRect(16, 6, 2, 6);
      g.fillRect(2, 12, 4, 2); g.fillRect(18, 14, 4, 2);
      // Mini-Blättchen angedeutet
      g.fillStyle(0x2a4020);
      g.fillRect(3, 10, 3, 3); g.fillRect(19, 8, 3, 3); g.fillRect(6, 6, 3, 3);
    });

    // ── Busch ─────────────────────────────────────────────────────────────
    this._makeTexture('deco_bush', 22, 16, (g) => {
      g.fillStyle(0x1a4808); g.fillRect(3, 12, 16, 4); // Schattenbasis
      g.fillStyle(0x2a6018); g.fillEllipse(11, 10, 20, 13);
      g.fillStyle(0x3a7828); g.fillEllipse(11, 8, 16, 11);
      g.fillStyle(0x4a8838); g.fillEllipse(9, 6, 11, 8);
    });

    // ── Blume ─────────────────────────────────────────────────────────────
    this._makeTexture('deco_flower', 10, 16, (g) => {
      // Stiel + Blatt
      g.fillStyle(0x3a7020); g.fillRect(4, 8, 2, 8);
      g.fillStyle(0x4a8030); g.fillEllipse(2, 11, 6, 4); g.fillEllipse(8, 11, 6, 4);
      // Blütenblätter
      g.fillStyle(0xe84060);
      g.fillCircle(5, 5, 4);
      g.fillStyle(0xf08090); g.fillCircle(4, 4, 2);
      // Mitte
      g.fillStyle(0xf8d030); g.fillRect(3, 3, 3, 3);
    });

    // ── Laterne ───────────────────────────────────────────────────────────
    this._makeTexture('deco_lamp', 10, 36, (g) => {
      // Lampenkopf
      g.fillStyle(0x303030); g.fillRect(0, 0, 8, 8);
      g.fillStyle(0xf8e880); g.fillRect(1, 1, 6, 5);
      g.fillStyle(0xfff8d0); g.fillRect(2, 1, 3, 3);
      // Ausleger
      g.fillStyle(0x303030); g.fillRect(0, 6, 5, 2);
      // Mast
      g.fillStyle(0x383838); g.fillRect(3, 7, 2, 26);
      // Sockel
      g.fillStyle(0x404040); g.fillRect(1, 32, 8, 4);
    });

    // ── Stein / Fels ──────────────────────────────────────────────────────
    this._makeTexture('deco_rock', 20, 14, (g) => {
      g.fillStyle(0x383838); g.fillEllipse(10, 9, 20, 12);
      g.fillStyle(0x525252); g.fillEllipse(8, 7, 13, 8);
      g.fillStyle(0x686868); g.fillEllipse(7, 5, 8, 5);
      g.fillStyle(0x252525); g.fillRect(3, 12, 14, 2);
    });

    // ── Großer Fels (für mehr Variation) ─────────────────────────────────
    this._makeTexture('deco_rock_l', 28, 18, (g) => {
      g.fillStyle(0x303030); g.fillEllipse(14, 12, 28, 16);
      g.fillStyle(0x484848); g.fillEllipse(12, 10, 18, 11);
      g.fillStyle(0x606060); g.fillEllipse(10, 7, 10, 7);
      g.fillStyle(0x202020); g.fillRect(4, 16, 20, 2);
    });

    // ── Holzzaun (Hohen-Cremmen Garten) ──────────────────────────────────
    this._makeTexture('deco_fence', 32, 20, (g) => {
      // Querbalken
      g.fillStyle(0x8a6030); g.fillRect(0, 6, 32, 3); g.fillRect(0, 13, 32, 3);
      // Pfosten
      g.fillStyle(0x6a4820);
      g.fillRect(0, 0, 4, 20); g.fillRect(14, 0, 4, 20); g.fillRect(28, 0, 4, 20);
      // Highlights
      g.fillStyle(0xa07840);
      g.fillRect(1, 1, 2, 18); g.fillRect(15, 1, 2, 18); g.fillRect(29, 1, 2, 18);
    });

    // ── Brunnen (Hohen-Cremmen Garten) ───────────────────────────────────
    this._makeTexture('deco_well', 28, 24, (g) => {
      g.fillStyle(0x706050); g.fillEllipse(14, 18, 26, 10); // Brunnenkranz
      g.fillStyle(0x585040); g.fillEllipse(14, 18, 20, 6);  // Wasser innen
      g.fillStyle(0x3a6880); g.fillEllipse(14, 18, 14, 4);  // Wasser blau
      g.fillStyle(0x4a3818); g.fillRect(12, 4, 4, 14);      // Balken
      g.fillStyle(0x3a2808); g.fillRect(6, 4, 16, 3);       // Querbalken
      g.fillStyle(0x8a6828); g.fillRect(10, 1, 8, 4);       // Dachgiebel
    });

    // ── Bank / Gartenbank (Berlin) ────────────────────────────────────────
    this._makeTexture('deco_bench', 28, 16, (g) => {
      g.fillStyle(0x6a4020); g.fillRect(2, 6, 24, 4);   // Sitzfläche
      g.fillStyle(0x8a5830); g.fillRect(3, 7, 22, 2);   // Highlight
      g.fillStyle(0x2a1808); g.fillRect(2, 6, 1, 4); g.fillRect(25, 6, 1, 4); // Beine oben
      g.fillStyle(0x3a2010); g.fillRect(2, 10, 4, 6); g.fillRect(22, 10, 4, 6); // Beine unten
      g.fillStyle(0x5a3818); g.fillRect(2, 2, 24, 3);   // Rückenlehne
    });

    // ── Teich / Gartenteich (Hohen-Cremmen) ──────────────────────────────
    this._makeTexture('deco_pond', 56, 28, (g) => {
      g.fillStyle(0x1a3848); g.fillEllipse(28, 16, 54, 24); // dunkel außen
      g.fillStyle(0x286080); g.fillEllipse(28, 16, 46, 19); // Wasser
      g.fillStyle(0x3880a0); g.fillEllipse(28, 14, 36, 14); // hell Mitte
      g.fillStyle(0x60a8c8); g.fillEllipse(24, 12, 18, 8);  // Spiegelung
      g.fillStyle(0x2a6018); g.fillEllipse(6, 20, 10, 6);   // Seerose links
      g.fillStyle(0x3a7828); g.fillEllipse(46, 22, 8, 5);   // Seerose rechts
    });

    // ── Grabstein / Wegstein (Exil) ───────────────────────────────────────
    this._makeTexture('deco_stone', 14, 20, (g) => {
      g.fillStyle(0x5a5050); g.fillRect(2, 6, 10, 14);
      g.fillStyle(0x6a6060); g.fillEllipse(7, 6, 10, 10); // Bogen oben
      g.fillStyle(0x484040); g.fillRect(5, 8, 1, 8); g.fillRect(2, 12, 10, 1); // Kreuz
      g.fillStyle(0x383030); g.fillRect(1, 18, 12, 2); // Basis
    });
  }

  // ── Hilfsfunktion ────────────────────────────────────────────────────────

  _makeTexture(key, w, h, drawFn) {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    drawFn(g);
    g.generateTexture(key, w, h);
    g.destroy();
  }
}
