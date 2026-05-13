/**
 * WorldStatsManager — Auswertung beim Weltübergang
 *
 * Zeigt beim Verlassen einer Welt eine kurze Zusammenfassung:
 * erledigte Aufgaben, Statuswerte, gesammelte Items.
 * Verschwindet nach Klick auf "Weiter" oder nach 6 Sekunden automatisch.
 */
export class WorldStatsManager {
  constructor() {
    this._overlayEl = null;
    this._onClose   = null;
    this._timeout   = null;
  }

  /**
   * @param {string}   worldKey   — aktuelle Welt (z. B. 'hohen_cremmen')
   * @param {Function} onClose    — Callback wenn der Spieler weitermacht
   */
  show(worldKey, onClose) {
    this._ensureElements();
    this._onClose = onClose;
    clearTimeout(this._timeout);

    const questData  = window.questManager?._quests ?? [];
    const quest      = questData.find(q => q.world === worldKey);
    const sm         = window.statusManager;

    // Aufgaben
    let tasksHtml = '';
    if (quest) {
      const tasks = quest.tasks ?? [];
      const done  = tasks.filter(t => this._taskDone(t)).length;
      tasksHtml = `
        <div class="wstat-section">
          <div class="wstat-label">${quest.title}</div>
          <div class="wstat-tasks">
            ${tasks.map(t => {
              const ok = this._taskDone(t);
              return `<div class="wstat-task${ok ? ' done' : ''}">${ok ? '✓' : '○'} ${t.label}</div>`;
            }).join('')}
          </div>
          <div class="wstat-summary">${done} / ${tasks.length} Aufgaben erledigt</div>
        </div>`;
    }

    // Statuswerte
    const angst   = sm?.get('angst')   ?? 0;
    const ansehen = sm?.get('ansehen') ?? 50;
    const freude  = sm?.get('freude')  ?? 50;

    const statsHtml = `
      <div class="wstat-section">
        <div class="wstat-label">Effis Zustand</div>
        <div class="wstat-bars">
          <div class="wstat-bar-row">
            <span>Angst</span>
            <div class="wstat-bar-bg"><div class="wstat-bar-fill bar-angst"   style="width:${angst}%"></div></div>
            <span>${angst}</span>
          </div>
          <div class="wstat-bar-row">
            <span>Ansehen</span>
            <div class="wstat-bar-bg"><div class="wstat-bar-fill bar-ansehen" style="width:${ansehen}%"></div></div>
            <span>${ansehen}</span>
          </div>
          <div class="wstat-bar-row">
            <span>Freude</span>
            <div class="wstat-bar-bg"><div class="wstat-bar-fill bar-freude"  style="width:${freude}%"></div></div>
            <span>${freude}</span>
          </div>
        </div>
      </div>`;

    // Inventar
    const items = window.inventory?._items ?? new Map();
    const invHtml = items.size > 0 ? `
      <div class="wstat-section">
        <div class="wstat-label">Effis Gepäck</div>
        <div class="wstat-inv">${[...items.values()].map(i => `<span class="inv-chip">${i.name}</span>`).join('')}</div>
      </div>` : '';

    document.getElementById('wstat-body').innerHTML = tasksHtml + statsHtml + invHtml;
    this._overlayEl.classList.remove('hidden');

    // Kurze Verzögerung bevor Keyboard-Listener registriert wird,
    // damit der E-Tastendruck vom Exit nicht sofort schließt
    setTimeout(() => this._addKeyListener(), 300);

    // Auto-close nach 8 s
    this._timeout = setTimeout(() => this._close(), 8000);
  }

  // ── Internes ───────────────────────────────────────────────────────────────

  _ensureElements() {
    if (this._overlayEl) return;
    this._overlayEl = document.getElementById('ui-worldstats');
    document.getElementById('wstat-continue')
      ?.addEventListener('click', () => this._close());
  }

  _addKeyListener() {
    this._keyHandler = (e) => {
      if (['KeyE', 'Enter', 'Space'].includes(e.code)) {
        window.removeEventListener('keydown', this._keyHandler);
        this._close();
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  _removeKeyListener() {
    if (this._keyHandler) {
      window.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
  }

  _close() {
    clearTimeout(this._timeout);
    this._removeKeyListener();
    this._overlayEl?.classList.add('hidden');
    this._onClose?.();
    this._onClose = null;
  }

  _taskDone(task) {
    const gs = window.gameState;
    if (!gs) return false;
    if (task.flag)     return gs.has(task.flag);
    if (task.flag_any) return task.flag_any.some(f => gs.has(f));
    if (task.flag_all) return task.flag_all.every(f => gs.has(f));
    return false;
  }
}
