import { Player }           from '../entities/Player.js';
import { NPC }              from '../entities/NPC.js';
import { InteractableItem } from '../entities/InteractableItem.js';
import { ExitZone }         from '../entities/ExitZone.js';

/**
 * BaseWorldScene — Generische Welt-Szene, datengetrieben durch world-config.json.
 *
 * Subklassen definieren nur noch Szenen-Key und world-config-Schlüssel:
 *
 *   export class KessinScene extends BaseWorldScene {
 *     constructor() { super({ key: 'KessinScene' }, 'kessin'); }
 *   }
 *
 * Neue Welten: JSON-Eintrag in world-config.json + leere Subklasse = fertig.
 *
 * Tiling-Themes: Jede Welt hat einen 'tileTheme'-Schlüssel im JSON.
 *   BootScene erzeugt Texturen nach dem Muster: tile_<theme>_ground / _floor / _wall.
 */
export class BaseWorldScene extends Phaser.Scene {
  /**
   * @param {Phaser.Types.Scenes.SettingsConfig} phaserConfig
   * @param {string} worldKey  — Schlüssel unter world-config.json → worlds
   */
  constructor(phaserConfig, worldKey) {
    super(phaserConfig);
    this._worldKey = worldKey;
  }

  // ── Phaser-Lifecycle ───────────────────────────────────────────────────────

  preload() {
    // JSON einmalig laden — Phaser cached automatisch
    if (!this.cache.json.exists('world-config')) {
      this.load.json('world-config', '/data/world-config.json');
    }
    if (!this.cache.json.exists('dialogues')) {
      this.load.json('dialogues', '/data/dialogues.json');
    }
  }

  create() {
    this._statusManager = window.statusManager;
    this._dialogManager = window.dialogManager;

    // Dialogue-Daten aus Phaser-Cache in Manager laden (kein erneuter Fetch)
    if (!this._dialogManager.hasData()) {
      this._dialogManager.setData(this.cache.json.get('dialogues'));
    }

    const cfg = this.cache.json.get('world-config').worlds[this._worldKey];
    if (!cfg) {
      console.error(`[BaseWorldScene] Keine Konfiguration für Welt "${this._worldKey}".`);
      return;
    }
    this._cfg = cfg;

    // Welt aufbauen
    const [w, h] = cfg.worldSize;
    this.physics.world.setBounds(0, 0, w, h);
    this.cameras.main.setBounds(0, 0, w, h);

    this._buildTiles(cfg);
    this._player = new Player(this, ...cfg.playerStart);

    this._npcs      = this._spawnNPCs(cfg.npcs       ?? []);
    this._items     = this._spawnItems(cfg.items      ?? []);
    this._exitZones = this._spawnExits(cfg.exits      ?? []);

    // Kollision: Effi kann nicht durch NPCs laufen
    for (const npc of this._npcs) {
      this.physics.add.collider(this._player.sprite, npc.sprite);
    }

    // Alle Interaktionsziele flach zusammenführen
    this._interactables = [...this._npcs, ...this._items, ...this._exitZones];

    // Atmosphäre + Musik für diese Welt
    window.atmosphereManager.setTheme(cfg.tileTheme);
    window.musicManager?.setTheme(cfg.tileTheme);

    // Dekorationen (Bäume, Büsche, etc.)
    this._spawnDecorations(cfg.decorations ?? []);

    // Input
    this._keyE       = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this._keyT       = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.T);
    this._hintEl     = document.getElementById('ui-interaction-hint');
    this._hintTextEl = document.getElementById('hint-text');

    // Sanftes Einblenden beim Szenenstart
    this.cameras.main.fadeIn(400, 0, 0, 0);

    // Verhindert Doppel-Trigger während Übergangs-Overlays aktiv sind
    this._transitioning = false;

    // Quest-Panel auf aktuelle Welt schalten
    window.questManager.setWorld(this._worldKey);

    // Welt-Titel (fest an Canvas, nicht an Kamera)
    this.add.text(w / 2, 20, cfg.name, {
      fontSize: '15px', fontFamily: 'Georgia, serif',
      color: '#f0e6cc', backgroundColor: 'rgba(0,0,0,0.55)',
      padding: { x: 10, y: 4 },
    }).setOrigin(0.5, 0).setDepth(20).setScrollFactor(0);

    // Subtitle
    this.add.text(w / 2, 46, cfg.subtitle, {
      fontSize: '10px', fontFamily: 'Georgia, serif',
      color: '#c4a25a', backgroundColor: 'rgba(0,0,0,0.45)',
      padding: { x: 8, y: 3 },
    }).setOrigin(0.5, 0).setDepth(20).setScrollFactor(0);
  }

  update() {
    // Narrative Endszene auslösen wenn Status kritisch
    if (window.pendingEnding && !this._transitioning) {
      this._transitioning = true;
      const type = window.pendingEnding;
      window.pendingEnding = null;
      this.cameras.main.once(
        Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
        () => this.scene.start('EndScene', { type })
      );
      this.cameras.main.fadeOut(800, 0, 0, 0);
      return;
    }

    // Quest-Panel jedes Frame günstig aktualisieren (nur DOM-Update wenn nötig)
    window.questManager.update();

    const dialogActive = this._dialogManager.isActive;
    const diaryOpen    = window.diaryManager.isOpen;

    // T — Tagebuch öffnen / schließen (Tastatur oder Touch)
    const touchT = window.touchControls?.consumeT() ?? false;
    if (!dialogActive && (Phaser.Input.Keyboard.JustDown(this._keyT) || touchT)) {
      window.diaryManager.toggle();
    }

    const uiBlocked = dialogActive || diaryOpen;
    this._player.update(uiBlocked);
    window.touchControls?.setVisible(!uiBlocked);

    if (uiBlocked) {
      this._hintEl.classList.add('hidden');
      return;
    }

    // ── Proximity-Check ──────────────────────────────────────────────────
    let nearest = null;
    for (const obj of this._interactables) {
      if (obj.isPlayerNearby(this._player.x, this._player.y)) {
        nearest = obj;
        break;
      }
    }

    if (nearest) {
      this._hintEl.classList.remove('hidden');
      if (nearest.targetScene) {
        const blocked = nearest._requires && !window.gameState.hasAll(nearest._requires);
        this._hintTextEl.textContent = blocked ? `🔒 ${nearest._blockedHint}` : `[E] ${nearest.label}`;
      } else if (nearest.itemId) {
        this._hintTextEl.textContent = '[E] Untersuchen';
      } else {
        this._hintTextEl.textContent = '[E] Sprechen';
      }
    } else {
      this._hintEl.classList.add('hidden');
    }

    // ── Interaktion ──────────────────────────────────────────────────────
    const touchE = window.touchControls?.consumeE() ?? false;
    if (nearest && (Phaser.Input.Keyboard.JustDown(this._keyE) || touchE) && !this._transitioning) {
      const closeHint = () => this._hintEl.classList.add('hidden');

      if (nearest.targetScene) {
        if (nearest._requires && !window.gameState.hasAll(nearest._requires)) return;
        this._transitioning = true;
        closeHint();
        const target = nearest.targetScene;
        const doFade = () => {
          this.cameras.main.once(
            Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
            () => this.scene.start(target)
          );
          this.cameras.main.fadeOut(400, 0, 0, 0);
        };
        const doTransition = () => {
          window.transitionManager.show(target, doFade);
        };
        window.worldStatsManager.show(this._worldKey, doTransition);
      } else if (nearest.dialogueId) {
        this._dialogManager.startNpcDialogue(nearest.dialogueId, closeHint);
      } else if (nearest.itemId) {
        this._dialogManager.startItemDialogue(nearest.itemId, () => {
          closeHint();
          if (nearest._collectible && !window.inventory.has(nearest.itemId)) {
            window.inventory.add(nearest.itemId, nearest._labelName);
            nearest.collect();
            this._interactables = this._interactables.filter(i => i !== nearest);
          }
        });
      }
    }
  }

  // ── Welt-Aufbau ───────────────────────────────────────────────────────────

  /** Zeichnet Außen- und Innenbereich-Kacheln basierend auf tileTheme + rooms[]. */
  _buildTiles(cfg) {
    const theme = cfg.tileTheme ?? 'cremmen';
    const [w, h] = cfg.worldSize;

    // Boden flächendeckend
    for (let tx = 0; tx < w; tx += 32) {
      for (let ty = 0; ty < h; ty += 32) {
        this.add.image(tx + 16, ty + 16, `tile_${theme}_ground`).setDepth(0);
      }
    }

    // Räume (Boden + Wände)
    for (const room of cfg.rooms ?? []) {
      this._buildRoom(theme, room.x, room.y, room.w, room.h);
    }
  }

  _buildRoom(theme, sx, sy, w, h) {
    for (let tx = sx; tx < sx + w; tx += 32) {
      for (let ty = sy; ty < sy + h; ty += 32) {
        const isEdge = tx === sx || tx >= sx + w - 32 || ty === sy || ty >= sy + h - 32;
        this.add.image(tx + 16, ty + 16, isEdge ? `tile_${theme}_wall` : `tile_${theme}_floor`).setDepth(1);
      }
    }
  }

  // ── Entitäten aus JSON-Config erzeugen ────────────────────────────────────

  _spawnNPCs(list) {
    return list.map(({ id, x, y, texture, label, wanders }) => {
      const npc = new NPC(this, x, y, texture, id, label);
      if (wanders) npc.startWander();
      return npc;
    });
  }

  _spawnItems(list) {
    return list.map(({ id, x, y, texture, label, collectible }) =>
      new InteractableItem(this, x, y, texture, id, label, collectible ?? false)
    );
  }

  _spawnDecorations(list) {
    for (const { texture, x, y, depth = 3, scale = 1 } of list) {
      this.add.image(x, y, texture).setDepth(depth).setScale(scale);
    }
  }

  _spawnExits(list) {
    return list.map(({ x, y, targetScene, label, requires, blockedHint }) =>
      new ExitZone(this, x, y, targetScene, label, requires ?? [], blockedHint ?? 'Bedingung nicht erfüllt')
    );
  }
}
