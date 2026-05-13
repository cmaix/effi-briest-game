/**
 * Inventory — Effis Inventar (gesammelte Dingsymbole).
 *
 * Collectible-Items werden aus der Spielwelt entfernt und hier gespeichert.
 * Das UI-Panel erscheint automatisch sobald das erste Item aufgenommen wird.
 *
 * Erweiterung: getAll() liefert alle Items — nutzbar für konditionale Dialoge
 * (z.B. "hat_heliotrop" als GameState-Flag nach dem Aufsammeln).
 */
export class Inventory {
  constructor() {
    this._items = new Map(); // id → { id, name }
    this._panelEl = null;
    this._listEl  = null;
  }

  add(id, name) {
    if (this._items.has(id)) return;
    this._items.set(id, { id, name });
    window.gameState?.set(`hat_${id}`); // automatisches Flag für Dialoge
    this._render();
  }

  has(id)   { return this._items.has(id); }
  getAll()  { return [...this._items.values()]; }
  get size(){ return this._items.size; }

  _render() {
    if (!this._panelEl) {
      this._panelEl = document.getElementById('ui-inventory');
      this._listEl  = document.getElementById('ui-inventory-items');
    }
    if (!this._listEl) return;

    this._listEl.innerHTML = '';
    for (const { name } of this._items.values()) {
      const chip = document.createElement('div');
      chip.className   = 'inv-chip';
      chip.textContent = name;
      this._listEl.appendChild(chip);
    }
    this._panelEl.classList.toggle('hidden', this._items.size === 0);
  }
}
