/**
 * QuoteManager — Fontane-Zitate-Overlay
 *
 * Zeigt ein kurzes Literaturzitat als überblendetes Overlay an,
 * ausgelöst durch NPC-Dialoge oder Item-Interaktionen.
 * Das Zitat wird automatisch nach 4,5 Sekunden ausgeblendet.
 *
 * Zitate werden als "quote"-Feld direkt in dialogues.json gepflegt.
 */
export class QuoteManager {
  constructor() {
    this._overlayEl = null;
    this._textEl    = null;
    this._sourceEl  = null;
    this._timeout   = null;
    this._active    = false;
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  show(quote) {
    if (!quote?.text) return;
    this._ensureElements();

    // Laufenden Timer abbrechen, neues Zitat sofort zeigen
    clearTimeout(this._timeout);
    this._overlayEl.classList.remove('quote-fade-out');
    this._overlayEl.classList.remove('hidden');

    this._textEl.textContent   = `„${quote.text}"`;
    this._sourceEl.textContent = quote.source ? `— ${quote.source}` : '';

    this._active = true;

    // Nach 4500ms ausblenden
    this._timeout = setTimeout(() => this._hide(), 4500);
  }

  // ── Internes ───────────────────────────────────────────────────────────────

  _ensureElements() {
    if (this._overlayEl) return;
    this._overlayEl = document.getElementById('ui-quote');
    this._textEl    = document.getElementById('quote-text');
    this._sourceEl  = document.getElementById('quote-source');
  }

  _hide() {
    if (!this._overlayEl) return;
    this._overlayEl.classList.add('quote-fade-out');
    // nach Animation ausblenden
    setTimeout(() => {
      this._overlayEl?.classList.add('hidden');
      this._overlayEl?.classList.remove('quote-fade-out');
      this._active = false;
    }, 900);
  }
}
