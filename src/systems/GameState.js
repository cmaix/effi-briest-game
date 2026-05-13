/**
 * GameState — Globaler Spielfortschritt.
 *
 * Speichert Flags (gesehene Ereignisse, getroffene Entscheidungen) und
 * ermöglicht konditionale Dialoge und gesperrte Weltübergänge.
 *
 * JSON-Integration:
 *   node.sets          → Flags die gesetzt werden, wenn ein Knoten angezeigt wird
 *   choice.sets        → Flags die gesetzt werden, wenn eine Wahl getroffen wird
 *   npc.startNodeAfter → Array von { requires: [...], node: "..." }
 *   npc.startNodeIfStatus → Array von { stat: "angst", min: 70, node: "..." }
 *   exit.requires      → Array von Flags, die alle gesetzt sein müssen
 *   exit.blockedHint   → Text wenn Ausgang gesperrt ist
 */
export class GameState {
  constructor() {
    this._flags = new Set();
  }

  set(flag)         { this._flags.add(flag); }
  has(flag)         { return this._flags.has(flag); }
  hasAll(flags = []) { return flags.every(f => this._flags.has(f)); }

  /** Debug-Ausgabe aller gesetzten Flags. */
  dump() { return [...this._flags].join(', ') || '(keine)'; }
}
