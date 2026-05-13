/**
 * AtmosphereManager — Prozedurale Ambient-Sounds per Welt-Theme.
 *
 * Verwendet die Web Audio API (kein externes Asset nötig).
 * Audio startet beim ersten Tastendruck (Browser Autoplay-Policy).
 *
 * Themes und ihre Klangcharaktere:
 *   cremmen — sanfter Wind, hell, Vogelgezwitscher-Rauschen
 *   kessin  — dunkler Wind, tiefer Basston (Unruhe)
 *   berlin  — urbanes Summen, mittleres Rauschen
 *   exil    — fast Stille, sehr tiefes leises Rumoren
 */
export class AtmosphereManager {
  constructor() {
    this._ctx          = null;
    this._nodes        = [];   // aktive AudioNodes zum Stoppen
    this._pendingTheme = null;
    this._currentTheme = null;

    // Themes: [noiseGain, filterFreq, toneFreq|null, toneGain]
    this._themes = {
      cremmen: { noise: 0.035, filter: 600,  tone: null, toneGain: 0 },
      kessin:  { noise: 0.07,  filter: 220,  tone: 42,   toneGain: 0.025 },
      berlin:  { noise: 0.05,  filter: 900,  tone: 80,   toneGain: 0.012 },
      exil:    { noise: 0.018, filter: 140,  tone: 28,   toneGain: 0.015 },
    };

    // Audio erst nach erster User-Interaktion starten (Autoplay-Regel)
    const resume = () => {
      document.removeEventListener('keydown', resume);
      document.removeEventListener('pointerdown', resume);
      if (this._pendingTheme) this._apply(this._pendingTheme);
    };
    document.addEventListener('keydown',    resume, { once: true });
    document.addEventListener('pointerdown', resume, { once: true });
  }

  /** Welt-Theme wechseln (wird von BaseWorldScene.create() aufgerufen). */
  setTheme(theme) {
    if (theme === this._currentTheme) return;
    this._currentTheme = theme;
    if (this._ctx?.state === 'running') {
      this._stopAll();
      this._apply(theme);
    } else {
      this._pendingTheme = theme;
    }
  }

  // ── Internes ─────────────────────────────────────────────────────────────

  _apply(theme) {
    const cfg = this._themes[theme];
    if (!cfg) return;
    if (!this._ctx) this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this._ctx.state === 'suspended') { this._ctx.resume(); }

    this._stopAll();
    this._nodes.push(...this._startNoise(cfg.noise, cfg.filter));
    if (cfg.tone) this._nodes.push(...this._startTone(cfg.tone, cfg.toneGain));
  }

  /** Brown noise: sanftes Tiefpassrauschen als Wind-Basis. */
  _startNoise(gain, filterFreq) {
    const sr  = this._ctx.sampleRate;
    const buf = this._ctx.createBuffer(1, sr * 3, sr);
    const d   = buf.getChannelData(0);
    let last  = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      d[i]  = (last + 0.02 * w) / 1.02;
      last  = d[i];
      d[i] *= 3.5;
    }
    const src    = this._ctx.createBufferSource();
    src.buffer   = buf;
    src.loop     = true;
    const filter = this._ctx.createBiquadFilter();
    filter.type  = 'lowpass';
    filter.frequency.value = filterFreq;
    const g      = this._ctx.createGain();
    g.gain.value = gain;
    src.connect(filter); filter.connect(g); g.connect(this._ctx.destination);
    src.start();
    return [src, filter, g];
  }

  /** Tiefer Sinuston für Unheimlichkeit (Kessin / Exil). */
  _startTone(freq, gain) {
    const osc      = this._ctx.createOscillator();
    osc.type       = 'sine';
    osc.frequency.value = freq;
    const g        = this._ctx.createGain();
    g.gain.value   = 0;
    // Sanftes Einfaden
    g.gain.linearRampToValueAtTime(gain, this._ctx.currentTime + 3);
    osc.connect(g); g.connect(this._ctx.destination);
    osc.start();
    return [osc, g];
  }

  _stopAll() {
    for (const n of this._nodes) {
      try { n.stop?.(); n.disconnect?.(); } catch (_) {}
    }
    this._nodes = [];
  }
}
