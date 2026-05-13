/**
 * QuestManager
 *
 * Zeigt weltspezifische Aufgaben im #ui-quests-Panel an.
 * Aufgaben werden als erledigt markiert, sobald das zugehörige GameState-Flag gesetzt ist.
 *
 * Erweiterung: Neue Quests einfach in quests.json ergänzen — kein Code nötig.
 */
export class QuestManager {
  constructor() {
    this._quests      = [];
    this._currentWorld = null;
    this._lastHash    = '';
    this._panelEl     = null;
    this._listEl      = null;
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  /** Daten aus Phaser-Cache einspeisen (aufgerufen von BootScene). */
  setData(data) {
    this._quests = data?.quests ?? [];
  }

  /** Welt wechseln — neu rendern. */
  setWorld(worldKey) {
    this._currentWorld = worldKey;
    this._lastHash = '';   // erzwingt sofortiges Re-Render
    this._render();
  }

  /**
   * Wird jeden Frame aufgerufen. Rendert nur neu wenn sich etwas geändert hat.
   * Sehr günstig: nur ein String-Vergleich pro Frame wenn nichts offen ist.
   */
  update() {
    const hash = this._computeHash();
    if (hash !== this._lastHash) {
      this._lastHash = hash;
      this._render();
    }
  }

  // ── Internes ───────────────────────────────────────────────────────────────

  _ensureElements() {
    if (!this._panelEl) {
      this._panelEl = document.getElementById('ui-quests');
      this._listEl  = document.getElementById('ui-quests-list');
    }
  }

  _worldQuests() {
    return this._quests.filter(q => q.world === this._currentWorld);
  }

  _taskDone(task) {
    const gs = window.gameState;
    if (!gs) return false;
    if (task.flag)     return gs.has(task.flag);
    if (task.flag_any) return task.flag_any.some(f => gs.has(f));
    if (task.flag_all) return task.flag_all.every(f => gs.has(f));
    return false;
  }

  _computeHash() {
    return this._worldQuests()
      .flatMap(q => q.tasks)
      .map(t => this._taskDone(t) ? '1' : '0')
      .join('');
  }

  _render() {
    this._ensureElements();
    if (!this._panelEl) return;

    const quests = this._worldQuests();
    if (quests.length === 0) {
      this._panelEl.classList.add('hidden');
      return;
    }

    this._panelEl.classList.remove('hidden');
    this._listEl.innerHTML = '';

    for (const quest of quests) {
      const tasks     = quest.tasks ?? [];
      const doneCount = tasks.filter(t => this._taskDone(t)).length;
      const allDone   = doneCount === tasks.length;

      const qEl = document.createElement('div');
      qEl.className = `quest-item${allDone ? ' quest-complete' : ''}`;

      const titleEl = document.createElement('div');
      titleEl.className   = 'quest-title';
      titleEl.textContent = allDone ? `✓ ${quest.title}` : quest.title;
      qEl.appendChild(titleEl);

      if (quest.subtitle) {
        const subEl = document.createElement('div');
        subEl.className   = 'quest-subtitle';
        subEl.textContent = quest.subtitle;
        qEl.appendChild(subEl);
      }

      for (const task of tasks) {
        const done    = this._taskDone(task);
        const taskEl  = document.createElement('div');
        taskEl.className   = `quest-task${done ? ' done' : ''}`;
        taskEl.textContent = `${done ? '✓' : '○'} ${task.label}`;
        qEl.appendChild(taskEl);
      }

      this._listEl.appendChild(qEl);
    }
  }
}
