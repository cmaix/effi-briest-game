/**
 * TransitionManager — Zeigt Brief- oder Zeitungs-Overlays vor Weltübergängen.
 *
 * Nutzung:
 *   window.transitionManager.show('KessinScene', () => doFadeOut());
 *
 * Hat die Ziel-Szene keinen Eintrag in transitions.json, wird der Callback
 * sofort aufgerufen.
 */
export class TransitionManager {
  constructor() {
    this._data     = null;
    this._overlay  = null;
    this._callback = null;
    this._timeout  = null;
  }

  // ── Setup ──────────────────────────────────────────────────────────────────

  setData(data) {
    this._data = data;
  }

  hasData() {
    return this._data !== null;
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  /**
   * Zeigt den Übergangs-Brief/Zeitungsartikel für targetScene.
   * Gibt es keinen Eintrag, wird onClose sofort aufgerufen.
   * @param {string}   targetScene
   * @param {Function} onClose      — wird nach Schließen / Tastendruck aufgerufen
   */
  show(targetScene, onClose) {
    const entry = this._data?.transitions?.find(t => t.trigger === targetScene);
    if (!entry) {
      onClose?.();
      return;
    }

    this._callback = onClose;
    this._render(entry);
  }

  // ── Intern ─────────────────────────────────────────────────────────────────

  _render(entry) {
    this._ensureOverlay();

    const el = this._overlay;
    el.innerHTML = '';

    // Typ-Badge
    const badge = document.createElement('div');
    badge.className = `transition-badge transition-badge--${entry.type}`;
    badge.textContent = entry.type === 'brief' ? '✉ Brief' : '📰 Zeitung';
    el.appendChild(badge);

    // Metazeile
    const meta = document.createElement('div');
    meta.className = 'transition-meta';
    if (entry.from) {
      const fromSpan = document.createElement('span');
      fromSpan.textContent = entry.type === 'brief'
        ? `Von: ${entry.from}  ·  An: ${entry.to}`
        : entry.from;
      meta.appendChild(fromSpan);
    }
    const dateSpan = document.createElement('span');
    dateSpan.className = 'transition-date';
    dateSpan.textContent = entry.date;
    meta.appendChild(dateSpan);
    el.appendChild(meta);

    // Titel
    const title = document.createElement('h2');
    title.className = 'transition-title';
    title.textContent = entry.title;
    el.appendChild(title);

    // Trennlinie
    const hr = document.createElement('div');
    hr.className = 'transition-rule';
    el.appendChild(hr);

    // Brieftext (Zeilenumbrüche erhalten)
    const body = document.createElement('div');
    body.className = 'transition-body';
    entry.text.split('\n').forEach(line => {
      const p = document.createElement('p');
      p.textContent = line;
      body.appendChild(p);
    });
    el.appendChild(body);

    // Fontane-Zitat
    if (entry.quote?.text) {
      const quote = document.createElement('blockquote');
      quote.className = 'transition-quote';
      quote.innerHTML = `„${entry.quote.text}"<cite>${entry.quote.source ?? ''}</cite>`;
      el.appendChild(quote);
    }

    // Weiter-Button
    const btn = document.createElement('button');
    btn.className = 'transition-continue';
    btn.textContent = '[E] Weiter →';
    btn.addEventListener('click', () => this._close(), { once: true });
    el.appendChild(btn);

    // Keyboard-Listener (E oder Enter oder Space) — kein { once:true },
    // damit Bewegungstasten den Listener nicht vorzeitig entfernen
    this._keyHandler = (e) => {
      if (['KeyE', 'Enter', 'Space'].includes(e.code)) {
        window.removeEventListener('keydown', this._keyHandler);
        this._close();
      }
    };
    window.addEventListener('keydown', this._keyHandler);

    // Einblenden
    const wrapper = document.getElementById('ui-transition');
    wrapper.classList.remove('hidden');
    wrapper.classList.add('transition-visible');
  }

  _close() {
    clearTimeout(this._timeout);
    window.removeEventListener('keydown', this._keyHandler);

    const wrapper = document.getElementById('ui-transition');
    wrapper.classList.add('transition-fade-out');

    setTimeout(() => {
      wrapper.classList.add('hidden');
      wrapper.classList.remove('transition-visible', 'transition-fade-out');
      this._callback?.();
      this._callback = null;
    }, 600);
  }

  _ensureOverlay() {
    if (!this._overlay) {
      this._overlay = document.getElementById('transition-inner');
    }
  }
}
