// The board on screen: squares, pieces, marks, taps and drags, and the capture effects. It knows chess squares, not game rules.
(function (root) {
  'use strict';
  const A = root.WP_ART, E = root.WP_ENGINE, LET = ' PNBRQK';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  class Board {
    constructor(el, o) {
      this.el = el; this.o = o || {}; this.pc = new Map(); this.token = 0;
      let h = '';
      for (let r = 7; r >= 0; r--) for (let x = 0; x < 8; x++) h += '<div class="sq ' + ((r + x) % 2 ? 'l' : 'd') + '" data-s="' + (r * 8 + x) + '">' + (x === 0 ? '<i class="co r">' + (r + 1) + '</i>' : '') + (r === 0 ? '<i class="co f">' + 'abcdefgh'[x] + '</i>' : '') + '</div>';
      el.classList.add('board'); el.innerHTML = h + '<div class="pieces"></div>'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Chess board');
      this.layer = el.querySelector('.pieces'); this.sq = []; el.querySelectorAll('.sq').forEach(q => { this.sq[+q.dataset.s] = q; });
      if (this.o.tap) this.listen();
    }
    listen() {
      const el = this.el; let d = null;
      const at = e => { const b = el.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * 8), y = 7 - Math.floor((e.clientY - b.top) / b.height * 8); return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : y * 8 + x; };
      el.addEventListener('pointerdown', e => { if (d || e.button > 0) return; const s = at(e); if (s < 0) return; d = { s, x: e.clientX, y: e.clientY, id: e.pointerId, drag: false, was: this.o.selected ? this.o.selected() : -1 }; this.o.tap(s, 'down', d.was); });
      const move = e => {
        if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y, p = this.pc.get(d.s);
        if (!d.drag) { if (Math.hypot(dx, dy) < 14 || !p || !(this.o.canDrag && this.o.canDrag(d.s))) return; d.drag = true; p.classList.add('lift'); p.style.transition = 'none'; }
        const u = el.clientWidth / 8; p.style.transform = 'translate(' + ((d.s & 7) * u + dx) + 'px,' + ((7 - (d.s >> 3)) * u + dy - u * .35) + 'px)';
      };
      const up = e => {
        if (!d || e.pointerId !== d.id) return; const k = d; d = null;
        if (!k.drag) { if (e.type !== 'pointercancel') this.o.tap(k.s, 'up', k.was); return; }
        const p = this.pc.get(k.s), s = e.type === 'pointercancel' ? -1 : at(e);
        if (p) { p.style.transform = ''; p.classList.remove('lift'); void p.offsetWidth; p.style.transition = ''; }
        if (s >= 0 && s !== k.s) this.o.drop(k.s, s);
      };
      root.addEventListener('pointermove', move, { passive: true }); root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
      this.close = () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerup', up); root.removeEventListener('pointercancel', up); };
      el.addEventListener('touchmove', e => { if (d && d.drag) e.preventDefault(); }, { passive: false });
    }
    look(c, s) { const t = LET[Math.abs(c)], side = c > 0 ? 'w' : 'b'; return A.piece(t, side, side === 'w' && this.o.strength ? this.o.strength(s) : {}); }
    put(s, c) {
      const p = document.createElement('div'); p.className = 'pc ' + (c > 0 ? 'w' : 'b'); p.innerHTML = this.look(c, s); p.dataset.c = c; this.place(p, s); this.layer.appendChild(p); this.pc.set(s, p); return p;
    }
    place(p, s) { p.style.setProperty('--c', s & 7); p.style.setProperty('--r', 7 - (s >> 3)); }
    // Show a position at once. Cuts any running effect short.
    set(pos) {
      this.token++; this.layer.innerHTML = ''; this.pc.clear(); this.el.classList.remove('fx-quiet'); this.el.querySelectorAll('.banner').forEach(b => b.remove());
      for (let s = 0; s < 64; s++) if (pos.b[s]) this.put(s, pos.b[s]);
    }
    marks(m) {                                               // { cls: [squares] }
      const on = {}; for (const k in m) for (const s of m[k]) if (s >= 0) (on[s] = on[s] || []).push(k);
      for (let s = 0; s < 64; s++) { const q = this.sq[s], want = 'sq ' + (((s >> 3) + (s & 7)) % 2 ? 'l' : 'd') + (on[s] ? ' ' + on[s].join(' ') : ''); if (q.className !== want) q.className = want; }
    }
    loose(list) { this.pc.forEach((p, s) => p.classList.toggle('loose', list.includes(s))); }
    arrows(a) { this.el.querySelectorAll('.arrow').forEach(x => x.remove()); (a || []).forEach(z => this.el.insertAdjacentHTML('beforeend', A.arrow(z[0], z[1]))); }
    add(html, s) { this.layer.insertAdjacentHTML('beforeend', html); const e = this.layer.lastElementChild; this.place(e, s); return e; }
    // Play one move. ev comes from WP_GAME.move; `pos` is the board after it.
    async play(ev, pos, how) {
      how = how || {}; const tk = this.token, p = this.pc.get(ev.from), gone = () => tk !== this.token; if (!p) { this.set(pos); return; }
      const v = ev.cap ? this.pc.get(ev.cap.sq) : null; this.pc.delete(ev.from); if (ev.cap) this.pc.delete(ev.cap.sq); this.pc.set(ev.to, p);
      p.className = p.className.split(' ')[0] + ' ' + p.className.split(' ')[1] + ' lift'; this.place(p, ev.to);
      if (ev.castle) { const r = this.pc.get(ev.castle.from); if (r) { this.pc.delete(ev.castle.from); this.pc.set(ev.castle.to, r); this.place(r, ev.castle.to); } }
      await wait(165); if (gone()) return;
      if (ev.promo) p.innerHTML = this.look(pos.b[ev.to], ev.to);
      if (v) {
        if (ev.mine) {
          v.classList.add('fx-taken'); p.classList.add('fx-strike'); const c = this.add(A.chips(how.big ? 14 : 8, 'b'), ev.cap.sq); if (how.big) c.classList.add('big');
          setTimeout(() => { v.remove(); c.remove(); }, how.big ? 700 : 420); await wait(how.big ? 420 : 260);
        } else {
          p.classList.add('fx-hit'); const y = (this.el.clientHeight / 8) * ((ev.cap.sq >> 3) + 1) + 70, x = this.el.clientWidth * .86 - (ev.cap.sq & 7) * this.el.clientWidth / 8;
          v.style.setProperty('--ty', y + 'px'); v.style.setProperty('--tx', x + 'px');
          if (ev.fair) { v.classList.add('fx-relief'); const r = this.add(A.ring(), ev.cap.sq); setTimeout(() => { v.remove(); r.remove(); }, 540); await wait(520); }
          else { const h = this.o.strength ? this.o.strength(ev.cap.sq, ev.cap.id) : {}, band = h.strength > 1; v.innerHTML = band ? A.snap(ev.cap.t, 'w', h) : A.split(ev.cap.t, 'w', {}); v.classList.add(band ? 'fx-snapoff' : 'fx-split'); setTimeout(() => v.remove(), 960); await wait(900); }
        }
      } else p.classList.add('fx-land');
      if (gone()) return; await wait(60); if (gone()) return; p.classList.remove('lift');
    }
    fx(s, cls, i) { const p = this.pc.get(s); if (p) { if (i != null) p.style.setProperty('--i', i); p.classList.add(cls); } }
    banner(title, sub, at) { const d = document.createElement('div'); d.className = 'banner fx-rise ' + (at || ''); const h = document.createElement('h2'), p = document.createElement('p'); h.textContent = title; p.className = 'sub'; p.textContent = sub; d.append(h, p); this.el.append(d); }
  }
  // A small still board for the idea cards.
  function mini(el, idea) { const b = new Board(el, {}); b.set(E.fromFen(idea.fen)); const m = {}; for (const k of idea.marks || []) (m[{ dot: 'dot', danger: 'danger', target: 'goal' }[k.kind]] = m[{ dot: 'dot', danger: 'danger', target: 'goal' }[k.kind]] || []).push(E.sqNum(k.sq)); for (const s of m.goal || []) if (b.pc.has(s)) (m.has = m.has || []).push(s); b.marks(m); b.arrows(idea.arrows); return b; }
  root.WP_BOARD = { Board, mini, wait };
})(typeof self !== 'undefined' ? self : globalThis);
