/**
 * StatusManager
 *
 * Verwaltet Effis drei Kernzustände und aktualisiert das HTML-UI synchron.
 * Alle Statuswerte liegen im Bereich [0, 100].
 *
 * Statuswerte:
 *   angst    — Angst / Mentale Instabilität  (0 = ruhig,    100 = Zusammenbruch)
 *   ansehen  — Gesellschaftliches Ansehen    (0 = geächtet, 100 = makellos)
 *   freude   — Lebensfreude / Trost          (0 = Verzweiflung, 100 = Glück)
 *
 * Erweiterung für Inventar-Items:
 *   Neue Statuswerte einfach in this._stats ergänzen und ein passenden
 *   Bar-/Val-Element in index.html hinzufügen — der Rest läuft automatisch.
 */
export class StatusManager {
  constructor() {
    this._stats = {
      angst:   0,
      ansehen: 50,
      freude:  50,
    };

    this._render(); // Initialzustand ins DOM schreiben
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  /** Gibt den aktuellen Wert eines Status zurück. */
  get(key) {
    return this._stats[key] ?? 0;
  }

  /**
   * Wendet ein Effekt-Objekt aus dem JSON auf alle angegebenen Statuswerte an.
   * @param {Record<string, number>} effects  z. B. { angst: 15, freude: -10 }
   */
  applyEffects(effects) {
    const f = window.gameDifficulty === 'leicht' ? 0.6
            : window.gameDifficulty === 'schwer' ? 1.5 : 1.0;
    for (const [key, delta] of Object.entries(effects)) {
      if (key in this._stats) {
        this._stats[key] = Math.max(0, Math.min(100, this._stats[key] + Math.round(delta * f)));
      }
    }
    this._render();
    this._checkNarrativeTriggers();
    window.musicManager?.updateStatus(this._stats.angst, this._stats.freude);
  }

  /** Setzt einen Statuswert absolut (z. B. beim Szenen-Reset). */
  set(key, value) {
    if (key in this._stats) {
      this._stats[key] = Math.max(0, Math.min(100, value));
      this._render();
    }
  }

  // ── Internes ───────────────────────────────────────────────────────────────

  /** Schreibt alle aktuellen Werte als Balkenbreite + Zahl ins DOM und aktualisiert die Vignette. */
  _render() {
    for (const [key, value] of Object.entries(this._stats)) {
      const barEl = document.getElementById(`bar-${key}`);
      const valEl = document.getElementById(`val-${key}`);
      if (barEl) barEl.style.width = `${value}%`;
      if (valEl) valEl.textContent = value;
    }
    // Angst-Vignette: 0 → unsichtbar, 100 → starke Abdunklung
    const vig = document.getElementById('vignette');
    if (vig) vig.style.opacity = (this._stats.angst / 100 * 0.82).toFixed(3);
  }

  /**
   * Prüft narrative Grenzwerte und loggt Warnungen.
   * Hier können später Szenen-Übergänge, Game-Over-Screens oder
   * Kapitel-Enden ausgelöst werden.
   */
  _checkNarrativeTriggers() {
    if (window.pendingEnding) return; // bereits ausgelöst
    if (this._stats.angst >= 100) {
      window.pendingEnding = 'nervenzusammenbruch';
    } else if (this._stats.ansehen <= 0) {
      window.pendingEnding = 'aechtung';
    } else if (this._stats.freude <= 0) {
      window.pendingEnding = 'resignation';
    }
  }
}
