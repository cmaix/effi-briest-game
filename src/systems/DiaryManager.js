/**
 * DiaryManager — Effis Tagebuch
 *
 * Zeigt literarische Tagebucheinträge an, sobald die entsprechenden
 * GameState-Flags gesetzt sind. Öffnen / Schließen über Taste [T].
 *
 * Einträge werden in diary-entries.json verwaltet — kein Programmierwissen nötig.
 */
export class DiaryManager {
  constructor() {
    this._entries   = [];
    this._overlayEl = null;
    this._contentEl = null;
    this._isOpen    = false;
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  /** Eintrags-Daten aus Phaser-Cache einspeisen (aufgerufen von BootScene). */
  setData(data) {
    this._entries = data?.entries ?? [];
  }

  get isOpen() { return this._isOpen; }

  toggle() {
    this._isOpen ? this.close() : this.open();
  }

  open() {
    this._ensureElements();
    this._render();
    this._overlayEl.classList.remove('hidden');
    this._isOpen = true;
  }

  close() {
    this._overlayEl?.classList.add('hidden');
    this._isOpen = false;
  }

  // ── Internes ───────────────────────────────────────────────────────────────

  _ensureElements() {
    if (this._overlayEl) return;
    this._overlayEl = document.getElementById('ui-diary');
    this._contentEl = document.getElementById('diary-content');
    document.getElementById('diary-close')
      ?.addEventListener('click', () => this.close());
  }

  _render() {
    if (!this._contentEl) return;
    const gs = window.gameState;
    if (!gs) return;

    // Alle Einträge deren Flag gesetzt ist, chronologisch sortiert
    const available = this._entries
      .filter(e => gs.has(e.flag))
      .sort((a, b) => a.order - b.order);

    if (available.length === 0) {
      this._contentEl.innerHTML =
        '<p class="diary-empty">Noch keine Einträge. Erkunde die Welt und sprich mit den Menschen.</p>';
      return;
    }

    // Neuester Eintrag oben (reverse)
    const html = [...available].reverse().map((e, i) => `
      <div class="diary-entry${i === 0 ? ' diary-entry--new' : ''}">
        <div class="diary-meta">
          <span class="diary-date">${e.date}</span>
        </div>
        <div class="diary-entry-title">${e.title}</div>
        <p class="diary-text">${e.text}</p>
      </div>
    `).join('<div class="diary-divider"></div>');

    this._contentEl.innerHTML = html;
  }
}
