/**
 * TouchControls — Virtuelle Steuerung für Touchscreens (iPad / Smartphone).
 *
 * Erzeugt ein HTML-Overlay mit D-Pad (↑↓←→) und Aktionstasten (E, T).
 * Spieler.js und BaseWorldScene lesen window.touchInput parallel zur Tastatur.
 *
 * Wird automatisch ausgeblendet wenn kein Touchscreen erkannt wird.
 */
export class TouchControls {
  constructor() {
    this.state = { up: false, down: false, left: false, right: false };
    this._ePending = false;
    this._tPending = false;
    this._el = null;

    // Nur anzeigen wenn Touchscreen vorhanden
    this._hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    this._create();
  }

  // ── Öffentliche API (von BaseWorldScene.update() aufgerufen) ──────────────

  /** Gibt true zurück wenn E gerade getippt wurde (einmalig). */
  consumeE() { const v = this._ePending; this._ePending = false; return v; }

  /** Gibt true zurück wenn T gerade getippt wurde (einmalig). */
  consumeT() { const v = this._tPending; this._tPending = false; return v; }

  /** Steuerungs-Overlay ein-/ausblenden (z. B. während Dialog). */
  setVisible(visible) {
    if (this._el) this._el.style.opacity = visible ? '1' : '0';
  }

  // ── Aufbau ────────────────────────────────────────────────────────────────

  _create() {
    const el = document.createElement('div');
    el.id = 'touch-controls';
    el.innerHTML = `
      <div id="tc-dpad">
        <div class="tc-btn tc-up"    data-dir="up">▲</div>
        <div class="tc-row-mid">
          <div class="tc-btn tc-left"  data-dir="left">◀</div>
          <div class="tc-center"></div>
          <div class="tc-btn tc-right" data-dir="right">▶</div>
        </div>
        <div class="tc-btn tc-down"  data-dir="down">▼</div>
      </div>
      <div id="tc-actions">
        <div class="tc-action-btn tc-t" id="tc-btn-t">T<span>Tagebuch</span></div>
        <div class="tc-action-btn tc-e" id="tc-btn-e">E<span>Aktion</span></div>
      </div>
    `;
    document.body.appendChild(el);
    this._el = el;

    // D-Pad: Richtungstasten
    el.querySelectorAll('.tc-btn[data-dir]').forEach(btn => {
      const dir = btn.dataset.dir;
      btn.addEventListener('touchstart', e => { e.preventDefault(); this.state[dir] = true;  }, { passive: false });
      btn.addEventListener('touchend',   e => { e.preventDefault(); this.state[dir] = false; }, { passive: false });
      btn.addEventListener('touchcancel',e => { e.preventDefault(); this.state[dir] = false; }, { passive: false });
      // Maus-Fallback für Desktop-Tests
      btn.addEventListener('mousedown', () => this.state[dir] = true);
      btn.addEventListener('mouseup',   () => this.state[dir] = false);
      btn.addEventListener('mouseleave',() => this.state[dir] = false);
    });

    // Aktionstasten E und T
    const btnE = el.querySelector('#tc-btn-e');
    const btnT = el.querySelector('#tc-btn-t');

    btnE.addEventListener('touchstart', e => { e.preventDefault(); this._ePending = true; btnE.classList.add('pressed'); }, { passive: false });
    btnE.addEventListener('touchend',   e => { e.preventDefault(); btnE.classList.remove('pressed'); }, { passive: false });
    btnE.addEventListener('mousedown',  () => { this._ePending = true; btnE.classList.add('pressed'); });
    btnE.addEventListener('mouseup',    () => btnE.classList.remove('pressed'));

    btnT.addEventListener('touchstart', e => { e.preventDefault(); this._tPending = true; btnT.classList.add('pressed'); }, { passive: false });
    btnT.addEventListener('touchend',   e => { e.preventDefault(); btnT.classList.remove('pressed'); }, { passive: false });
    btnT.addEventListener('mousedown',  () => { this._tPending = true; btnT.classList.add('pressed'); });
    btnT.addEventListener('mouseup',    () => btnT.classList.remove('pressed'));

    // Auf Desktop ausblenden (nur auf Touch-Geräten sichtbar)
    if (!this._hasTouch) el.classList.add('tc-hidden');
  }
}
