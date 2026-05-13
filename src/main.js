import Phaser from 'phaser';
import { BootScene }          from './scenes/BootScene.js';
import { TitleScene }         from './scenes/TitleScene.js';
import { HohenCremmenScene }  from './scenes/HohenCremmenScene.js';
import { KessinScene }        from './scenes/KessinScene.js';
import { BerlinScene }        from './scenes/BerlinScene.js';
import { ExilScene }          from './scenes/ExilScene.js';
import { EndScene }           from './scenes/EndScene.js';
import { StatusManager }      from './systems/StatusManager.js';
import { DialogManager }      from './systems/DialogManager.js';
import { GameState }          from './systems/GameState.js';
import { Inventory }          from './systems/Inventory.js';
import { AtmosphereManager }  from './systems/AtmosphereManager.js';
import { QuestManager }       from './systems/QuestManager.js';
import { DiaryManager }       from './systems/DiaryManager.js';
import { QuoteManager }       from './systems/QuoteManager.js';
import { WorldStatsManager }  from './systems/WorldStatsManager.js';
import { TransitionManager }  from './systems/TransitionManager.js';
import { MusicManager }       from './systems/MusicManager.js';
import { TouchControls }     from './systems/TouchControls.js';

// ── Globale Manager ───────────────────────────────────────────────────────────
const statusManager     = new StatusManager();
const dialogManager     = new DialogManager(statusManager);
const gameState         = new GameState();
const inventory         = new Inventory();
const atmosphereManager = new AtmosphereManager();
const questManager      = new QuestManager();
const diaryManager      = new DiaryManager();
const quoteManager      = new QuoteManager();
const worldStatsManager  = new WorldStatsManager();
const transitionManager  = new TransitionManager();
const musicManager       = new MusicManager();
const touchControls      = new TouchControls();

window.statusManager     = statusManager;
window.dialogManager     = dialogManager;
window.gameState         = gameState;
window.inventory         = inventory;
window.atmosphereManager = atmosphereManager;
window.questManager      = questManager;
window.diaryManager      = diaryManager;
window.quoteManager      = quoteManager;
window.worldStatsManager = worldStatsManager;
window.transitionManager = transitionManager;
window.musicManager      = musicManager;
window.touchControls     = touchControls;

// ── Phaser-Konfiguration ──────────────────────────────────────────────────────
const config = {
  type:            Phaser.AUTO,
  width:           800,
  height:          600,
  parent:          'game-canvas',
  backgroundColor: '#2d5a27',
  physics: {
    default: 'arcade',
    arcade: { debug: false, gravity: { y: 0 } },
  },
  // Reihenfolge: BootScene → HohenCremmen → weitere Szenen werden per key gestartet
  scene: [BootScene, TitleScene, HohenCremmenScene, KessinScene, BerlinScene, ExilScene, EndScene],
};

new Phaser.Game(config);
