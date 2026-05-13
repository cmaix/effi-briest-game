/**
 * DialogManager
 *
 * Lädt /data/dialogues.json, rendert Dialogbäume im HTML-Overlay und
 * verarbeitet Spielerentscheidungen inkl. Statuseffekten.
 *
 * ┌─ JSON-Schema (vereinfacht für Schüler) ────────────────────────────────┐
 * │ npcs.<id>.nodes.<nodeId>                                                │
 * │   text:    string          — Was der NPC sagt                          │
 * │   choices: [{                                                           │
 * │     text:    string        — Effis Antwort                             │
 * │     effects: { angst?: n, ansehen?: n, freude?: n }  — Statusänderung │
 * │     next:    string|null   — ID des nächsten Knotens, null = Ende      │
 * │   }]                                                                    │
 * └────────────────────────────────────────────────────────────────────────┘
 */
export class DialogManager {
  /**
   * @param {import('./StatusManager.js').StatusManager} statusManager
   */
  constructor(statusManager) {
    this._status = statusManager;
    this._data   = null;        // gecachtes JSON, einmalig geladen
    this._onCloseCallback = null;

    // DOM-Referenzen einmalig cachen
    this._uiDialog  = document.getElementById('ui-dialog');
    this._elSpeaker = document.getElementById('dialog-speaker');
    this._elText    = document.getElementById('dialog-text');
    this._elChoices = document.getElementById('dialog-choices');
  }

  // ── Öffentliche API ────────────────────────────────────────────────────────

  /**
   * Setzt die Dialogdaten direkt (aus Phaser-Cache, via BootScene).
   * Wenn diese Methode aufgerufen wird, entfällt der fetch()-Fallback.
   * @param {Object} data  — Geparstes dialogues.json
   */
  setData(data) {
    this._data = data;
    console.log('[DialogManager] Daten gesetzt. NPCs:', Object.keys(data.npcs ?? {}));
  }

  /** Gibt zurück ob Daten bereits geladen sind. */
  hasData() {
    return this._data !== null;
  }

  /**
   * Lädt dialogues.json via fetch — Fallback falls setData() nicht aufgerufen wurde.
   * Idempotent — mehrfache Aufrufe sind sicher.
   */
  async loadData() {
    if (this._data) return;
    const res = await fetch('/data/dialogues.json');
    if (!res.ok) throw new Error(`[DialogManager] dialogues.json nicht geladen (HTTP ${res.status}).`);
    this._data = await res.json();
    console.log('[DialogManager] Geladen. NPCs:', Object.keys(this._data.npcs ?? {}));
  }

  /**
   * Startet einen NPC-Dialogbaum.
   * @param {string}        npcId    — Schlüssel unter dialogues.json → npcs
   * @param {Function|null} onClose  — Callback wenn Dialog endet
   */
  async startNpcDialogue(npcId, onClose = null) {
    await this.loadData();
    const npc = this._data?.npcs?.[npcId];
    if (!npc) {
      console.error(`[DialogManager] NPC "${npcId}" nicht in dialogues.json gefunden.`);
      return;
    }
    this._onCloseCallback = onClose;
    this._showNode(npc, this._selectStartNode(npc));
  }

  /**
   * Startet eine Item-Interaktion (einfacher Monolog ohne Verzweigung).
   * @param {string}        itemId
   * @param {Function|null} onClose
   */
  async startItemDialogue(itemId, onClose = null) {
    await this.loadData();
    const item = this._data?.items?.[itemId];
    if (!item) {
      console.error(`[DialogManager] Item "${itemId}" nicht in dialogues.json gefunden.`);
      return;
    }
    this._onCloseCallback = onClose;
    if (item.onInteract.quote) window.quoteManager?.show(item.onInteract.quote);
    this._elSpeaker.textContent = item.name;
    this._elText.textContent    = item.onInteract.text;
    this._renderChoices(
      [{ text: '[Fortfahren]', next: null, effects: item.onInteract.effects ?? {}, sets: item.onInteract.sets ?? [] }],
      null
    );
    this._uiDialog.classList.remove('hidden');
  }

  /** Gibt an ob gerade ein Dialog angezeigt wird. */
  get isActive() {
    return !this._uiDialog.classList.contains('hidden');
  }

  // ── Internes ───────────────────────────────────────────────────────────────

  /**
   * Wählt den Startknoten eines NPCs basierend auf GameState + Statuswerten.
   * Reihenfolge: statusbasiert → flagbasiert → Standard.
   */
  _selectStartNode(npc) {
    const gs = window.gameState;
    const sm = window.statusManager;
    for (const c of npc.startNodeIfStatus ?? []) {
      if (sm.get(c.stat) >= c.min) return c.node;
    }
    for (const c of npc.startNodeAfter ?? []) {
      if (gs.hasAll(c.requires)) return c.node;
    }
    return npc.startNode;
  }

  /** Rendert einen Dialogknoten und setzt dessen Flags. */
  _showNode(npc, nodeId) {
    const node = npc.nodes?.[nodeId];
    if (!node) {
      console.error(`[DialogManager] Knoten "${nodeId}" bei NPC "${npc.name}" nicht gefunden.`);
      this._close();
      return;
    }
    for (const f of node.sets ?? []) window.gameState.set(f);
    if (node.quote) window.quoteManager?.show(node.quote);
    this._elSpeaker.textContent = npc.name;
    this._elText.textContent    = node.text;
    this._renderChoices(node.choices ?? [], npc);
    this._uiDialog.classList.remove('hidden');
  }

  /**
   * Erzeugt die Antwort-Buttons dynamisch aus dem choices-Array.
   * @param {Array}       choices
   * @param {Object|null} npc     — null bei Item-Dialogen
   */
  _renderChoices(choices, npc) {
    this._elChoices.innerHTML = '';
    for (const choice of choices) {
      const btn = document.createElement('button');
      btn.className   = 'dialog-choice-btn';
      btn.textContent = choice.text;
      // { once: true } verhindert Doppel-Klicks
      btn.addEventListener('click', () => this._onChoiceSelected(choice, npc), { once: true });
      this._elChoices.appendChild(btn);
    }
  }

  /** Verarbeitet eine Spielerwahl: Flags + Effekte → nächster Knoten oder Ende. */
  _onChoiceSelected(choice, npc) {
    for (const f of choice.sets ?? []) window.gameState.set(f);
    if (choice.effects && Object.keys(choice.effects).length > 0) {
      this._status.applyEffects(choice.effects);
    }

    const next = choice.next;
    if (!next || next === 'END') {
      this._close();
    } else if (npc) {
      this._showNode(npc, next);
    } else {
      this._close();
    }
  }

  /** Blendet die Dialog-UI aus und feuert den onClose-Callback. */
  _close() {
    this._uiDialog.classList.add('hidden');
    this._elChoices.innerHTML = '';
    if (this._onCloseCallback) {
      this._onCloseCallback();
      this._onCloseCallback = null;
    }
  }
}
