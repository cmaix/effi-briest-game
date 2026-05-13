/**
 * MusicManager — Prozedurale Hintergrundmusik per Welt, dynamisch angepasst an Effis Status.
 *
 * Jedes Welt-Theme hat eine eigene Tonleiter, ein Melodiemuster und Grundtempo.
 * Der Web-Audio-Sequencer (100ms-Lookahead) plant Noten exakt auf ctx.currentTime,
 * um Timing-Drift zu vermeiden.
 *
 * Status-Reaktion:
 *   angst  hoch  → Tempo verlangsamt, Filter dunkler, dissonante Halbton-Geister
 *   freude hoch  → Filter heller, Tempo leicht erhöht, mehr Obertöne
 *   freude tief  → Melodie spärlicher, sehr gedämpft
 */
export class MusicManager {
  constructor() {
    this._ctx          = null;
    this._theme        = null;
    this._pendingTheme = null;
    this._playing      = false;
    this._nodes        = [];        // nur persistente Pad-Nodes
    this._seqTimer     = null;
    this._nextTime     = 0;
    this._step         = 0;
    this._angst        = 0;
    this._freude       = 50;
    this._master       = null;
    this._padFilt      = null;
    this._padGain      = null;

    // Tonleiter-Frequenzen, Muster und Parameter pro Welt
    this._themes = {

      // ── Titelbildschirm: D-Dur Salonwalzer, Wilhelminische Ära 1890er ────
      title: {
        scale:    [293.66, 369.99, 440.00, 493.88, 587.33], // D F# A B D5
        padHz:    36.71,   // D1 — warmer Bassdron
        bpm:      88,
        wave:     'triangle',
        gainBase: 0.082,
        filt:     1900,
        pat: [ 2,-1, 4,-1, 3,-1, 2,-1,  1,-1, 3,-1, 1,-1, 0,-1,
               2,-1, 4,-1, 2,-1,-1,-1,  3,-1, 2,-1, 1,-1, 0,-1,
               4,-1, 3,-1, 2,-1, 1,-1,  0,-1, 2,-1, 1,-1,-1,-1 ],
      },

      // ── Hohen-Cremmen: C-Dur-Pentatonik, heiter, pastoral ───────────────
      cremmen: {
        scale:    [261.63, 329.63, 392.00, 440.00, 523.25], // C E G A C5
        padHz:    65.41,   // C2
        bpm:      108,
        wave:     'triangle',
        gainBase: 0.10,
        filt:     1600,
        pat: [ 2, 4,-1, 3, 2, 4, 1,-1,  0, 2, 4,-1, 3, 4, 2,-1,
               2, 4, 3,-1, 4, 2, 1,-1,  0, 2, 3,-1, 2, 1, 0,-1 ],
      },

      // ── Kessin: a-Moll, langsam, unheimlich, Spannung ───────────────────
      kessin: {
        scale:    [220.00, 246.94, 293.66, 329.63, 369.99], // A B D E F#
        padHz:    55.00,   // A1
        bpm:      62,
        wave:     'sine',
        gainBase: 0.075,
        filt:     750,
        pat: [ 0,-1,-1, 2,-1,-1, 1,-1,  -1, 3,-1,-1, 2,-1,-1,-1,
               0,-1,-1,-1, 4,-1, 1,-1,  -1,-1, 2,-1,-1, 0,-1,-1 ],
      },

      // ── Berlin: d-Moll, formell, Salon, glänzender Schein ───────────────
      berlin: {
        scale:    [293.66, 349.23, 392.00, 440.00, 523.25], // D F G A C
        padHz:    73.42,   // D2
        bpm:      78,
        wave:     'triangle',
        gainBase: 0.085,
        filt:     1100,
        pat: [ 2, 1, 0,-1, 3, 2, 1,-1,  4,-1, 2, 1, 0,-1, 3,-1,
               2, 3,-1, 4, 2, 1,-1, 0,  3, 2,-1, 4,-1, 2, 1,-1 ],
      },

      // ── Exil: e-Moll, sehr langsam, karg, trostlos ──────────────────────
      exil: {
        scale:    [164.81, 185.00, 220.00, 246.94, 277.18], // E F# A B C#
        padHz:    41.20,   // E1
        bpm:      44,
        wave:     'sine',
        gainBase: 0.055,
        filt:     520,
        pat: [ 0,-1,-1,-1,-1,-1, 2,-1,  -1,-1,-1,-1, 1,-1,-1,-1,
              -1,-1, 3,-1,-1,-1,-1,-1,   0,-1,-1,-1, 2,-1,-1,-1 ],
      },
    };

    // Audio erst nach erster User-Interaktion (Browser Autoplay-Policy)
    const init = () => {
      if (this._ctx) return;
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._ctx.resume();
      this._master = this._ctx.createGain();
      this._master.gain.value = 0.9;
      this._master.connect(this._ctx.destination);
      if (this._pendingTheme) {
        const t = this._pendingTheme; this._pendingTheme = null;
        this._apply(t);
      }
    };
    document.addEventListener('keydown',    init, { once: true });
    document.addEventListener('pointerdown', init, { once: true });
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  /** Wechselt das Welt-Theme. */
  setTheme(theme) {
    if (theme === this._theme && this._playing) return;
    this._stopAll();
    this._theme = theme;
    if (this._ctx?.state === 'running') this._apply(theme);
    else this._pendingTheme = theme;
  }

  /** Wird von StatusManager aufgerufen wenn sich Werte ändern. */
  updateStatus(angst, freude) {
    const da = Math.abs(angst  - this._angst);
    const df = Math.abs(freude - this._freude);
    this._angst  = angst;
    this._freude = freude;
    if ((da > 4 || df > 4) && this._padFilt) this._updatePad();
  }

  // ── Internes ───────────────────────────────────────────────────────────────

  _apply(theme) {
    const cfg = this._themes[theme];
    if (!cfg || !this._ctx) return;
    this._playing   = true;
    this._step      = 0;
    this._nextTime  = this._ctx.currentTime + 0.6;
    this._startPad(cfg);
    this._pump(cfg);
  }

  _startPad(cfg) {
    // Zwei leicht verstimmte Sinus-Oszillatoren als warmer Bassdrone
    [0, 0.8].forEach((detune, i) => {
      const osc  = this._ctx.createOscillator();
      osc.type   = 'sine';
      osc.frequency.value = cfg.padHz;
      osc.detune.value    = detune;

      const filt = this._ctx.createBiquadFilter();
      filt.type  = 'lowpass';
      filt.frequency.value = 160;

      const g = this._ctx.createGain();
      g.gain.setValueAtTime(0, this._ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.055, this._ctx.currentTime + 5);

      osc.connect(filt); filt.connect(g); g.connect(this._master);
      osc.start();
      this._nodes.push(osc, filt, g);

      if (i === 0) { this._padFilt = filt; this._padGain = g; }
    });
  }

  /** Haupt-Pump-Schleife: plant Noten ~100ms im Voraus. */
  _pump(cfg) {
    if (!this._playing) return;
    const AHEAD = 0.12;

    while (this._nextTime < this._ctx.currentTime + AHEAD) {
      const dur = this._stepDur(cfg);
      const idx = cfg.pat[this._step % cfg.pat.length];
      if (idx >= 0 && idx < cfg.scale.length) {
        // Gelegentlich eine Oktave höher spielen (alle 16 Schritte)
        const octave = (this._step % 16 >= 13) ? 2 : 1;
        this._playNote(cfg.scale[idx] * octave, dur, cfg);
      }
      this._step++;
      this._nextTime += dur;
    }

    this._seqTimer = setTimeout(() => this._pump(cfg), 40);
  }

  _playNote(freq, dur, cfg) {
    if (!this._ctx || !this._playing) return;
    const t = this._nextTime; // geplanter Zeitpunkt

    // Hauptoszillator
    const osc  = this._ctx.createOscillator();
    osc.type   = cfg.wave;
    osc.frequency.value = freq;

    // Leichtes Vibrato (triangle = expressiver Klang)
    if (cfg.wave === 'triangle') {
      const lfo  = this._ctx.createOscillator();
      lfo.type   = 'sine';
      lfo.frequency.value = 5.2;
      const lg   = this._ctx.createGain();
      lg.gain.value = freq * 0.006;
      lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(t); lfo.stop(t + dur);
    }

    // Tiefpassfilter — heller bei Freude, dunkler bei Angst
    const filt = this._ctx.createBiquadFilter();
    filt.type  = 'lowpass';
    const cutoff = cfg.filt
      + (this._freude - 50) * 7
      - (this._angst  - 30) * 6;
    filt.frequency.value = Math.max(280, Math.min(4000, cutoff));
    filt.Q.value         = this._angst > 70 ? 2.8 : 0.8;

    // Lautstärke-Hüllkurve (ADSR vereinfacht)
    const g    = this._ctx.createGain();
    const vol  = Math.max(0.01, Math.min(0.16,
      cfg.gainBase
      + (this._freude - 50) * 0.0006
      - (this._angst  - 50) * 0.0004
    ));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.04);
    g.gain.setValueAtTime(vol * 0.65, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.92);

    osc.connect(filt); filt.connect(g); g.connect(this._master);
    osc.start(t);
    osc.stop(t + dur);

    // Dissonanter Halbton-Geist bei hoher Angst
    if (this._angst > 68) {
      const ghost  = this._ctx.createOscillator();
      ghost.type   = 'sine';
      ghost.frequency.value = freq * 1.0595; // +1 Halbton
      const gg     = this._ctx.createGain();
      const a      = (this._angst - 68) / 100;
      gg.gain.setValueAtTime(0, t);
      gg.gain.linearRampToValueAtTime(vol * 0.28 * a, t + 0.07);
      gg.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.85);
      ghost.connect(gg); gg.connect(this._master);
      ghost.start(t); ghost.stop(t + dur);
    }

    // Harmonischer Oberton bei hoher Freude
    if (this._freude > 72) {
      const harm  = this._ctx.createOscillator();
      harm.type   = 'sine';
      harm.frequency.value = freq * 2; // Oktave
      const hg    = this._ctx.createGain();
      const f     = (this._freude - 72) / 80;
      hg.gain.setValueAtTime(0, t);
      hg.gain.linearRampToValueAtTime(vol * 0.18 * f, t + 0.03);
      hg.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.7);
      harm.connect(hg); hg.connect(this._master);
      harm.start(t); harm.stop(t + dur);
    }
  }

  /** Achtelnoten-Dauer in Sekunden, Tempo dynamisch durch Status beeinflusst. */
  _stepDur(cfg) {
    const factor = 1
      + (this._angst  > 55 ? (this._angst  - 55) / 180 : 0)
      - (this._freude > 68 ? (this._freude - 68) / 360 : 0);
    return (60 / (cfg.bpm / factor)) * 0.5;
  }

  /** Passt Pad-Filter und -Lautstärke live an Status an. */
  _updatePad() {
    const fc = Math.max(50, 145 - this._angst * 0.75);
    this._padFilt.frequency.setTargetAtTime(fc, this._ctx.currentTime, 1.5);
    const pg = Math.max(0.01, 0.04 + this._freude * 0.0003 - this._angst * 0.0002);
    this._padGain.gain.setTargetAtTime(pg, this._ctx.currentTime, 1.5);
  }

  _stopAll() {
    this._playing = false;
    clearTimeout(this._seqTimer);
    this._seqTimer = null;
    this._nodes.forEach(n => { try { n.stop?.(); n.disconnect?.(); } catch (_) {} });
    this._nodes  = [];
    this._padFilt = null;
    this._padGain = null;
  }
}
