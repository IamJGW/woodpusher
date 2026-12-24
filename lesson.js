// The loss lesson: finds the move that cost the most and says only what was checked on the board.
// Every claim below is tested with legal moves on the real position before it is offered; when none holds, the claim is `plain`.
(function (root) {
  'use strict';
  const E = root.WP_ENGINE, { from, to, promo, flag, sqName, LET, VAL } = E;
  const DEPTH = 4, NEAR = 60;
  const opts = { rout: true, q: true, qd: 6 };
  const clip = v => v > 50000 ? 1500 : v < -50000 ? -1500 : Math.max(-1200, Math.min(1200, v));
  const T = c => LET[Math.abs(c)];

  // How much did move `u` give up against the best move there? Values are clipped, so a won or lost position can't swing twice.
  function measure(fen, u, depth) {
    const p = E.fromFen(fen), m = E.parse(p, u), d = depth || DEPTH;
    const b = E.best(p, d, opts), v = b.m === m ? b.v : E.valueOf(p, m, d, opts);
    const played = clip(v), best = Math.max(clip(b.v), played);
    return { best, played, drop: best - played, bestMove: E.uci(b.m) };
  }

  const isMate = (p, m) => { const q = E.after(p, m); return E.inCheck(q, q.stm) && !E.moves(q).length; };
  const mates = p => E.moves(p).filter(m => isMate(p, m));
  // Side to move can force mate in exactly two: a move after which every answer allows mate in one (and no answer ends the fight otherwise).
  function forcesMate2(p) {
    for (const m of E.moves(p)) {
      const q = E.after(p, m); if (E.result(q)) continue; const l = E.moves(q); let all = true;
      for (const a of l) { const r = E.after(q, a); if (E.result(r) || !mates(r).length) { all = false; break; } }
      if (all) return m;
    }
    return 0;
  }
  // A capture on its own square (not en passant) that the other side has no legal way to take back.
  const canRetake = (p, m) => { const q = E.after(p, m), t = to(m); return E.moves(q, true).some(x => to(x) === t); };
  const captures = p => E.moves(p, true).filter(m => p.b[to(m)] && (!promo(m) || promo(m) === E.Q));

  function explain(fen, u, given) {
    const p = E.fromFen(fen), m = E.parse(p, u), f = from(m), t = to(m), me = given || measure(fen, u);
    const q = E.after(p, m), piece = T(p.b[f]);
    const out = (claim, s, extra) => Object.assign({ claim, slots: s || {}, move: u, drop: me.drop }, extra);
    const go = (x) => [sqName(from(x)), sqName(to(x))];
    const need = Math.max(80, Math.min(me.drop * 0.45, 290));   // the thing named must account for a good part of the drop; a lost piece always does
    const base = { piece, to: sqName(t) };

    // 1. A win in one was there.
    const mine = mates(p);
    if (mine.length && !isMate(p, m)) return out('missed_mate');
    if (E.army(p, -1) === 1) { const x = captures(p).find(c => E.army(E.after(p, c), -1) === 0); if (x && x !== m) return out('missed_rout', { piece: T(p.b[from(x)]), victim: T(p.b[to(x)]), vsq: sqName(to(x)) }); }
    if (E.result(q)) return out('plain');

    // 2. Mate against us.
    const mt = mates(q);
    if (mt.length) return out('allows_mate1', Object.assign({ attacker: T(q.b[from(mt[0])]), fsq: sqName(to(mt[0])) }, base), { enemy: go(mt[0]) });
    const m2 = forcesMate2(q);
    if (m2) return out('allows_mate2', base, { enemy: go(m2) });

    // 3. Something of ours could be won. Only enemy moves that are about their best count.
    const replies = E.moves(q).map(x => ({ x, v: clip(E.valueOf(q, x, DEPTH - 1, opts)) }));
    const top = Math.max(...replies.map(r => r.v)), good = replies.filter(r => r.v >= top - NEAR && (!promo(r.x) || promo(r.x) === E.Q)).map(r => r.x);
    const one = E.army(q, 1) === 1, still = -E.evaluate(q);
    let pn = null; if (!E.inCheck(p, 1)) { pn = E.clone(p); pn.stm = -1; pn.ep = -1; }   // the same board if the enemy had been to move already
    const list = [], add = (prio, gain, o) => { if (gain >= need) list.push([prio, -gain, o]); };
    for (const x of good) {
      const a = from(x), v = to(x), c = q.b[v];
      if (c > 0) {
        const last = one, free = last || !canRetake(q, x), took = p.b[t] < 0 ? VAL[-p.b[t]] : 0, worth = last ? 5000 : VAL[c];
        const s = { attacker: T(q.b[a]), asq: sqName(a), victim: T(c), vsq: sqName(v) }, ex = { enemy: go(x), last };
        if (v === t) {
          const w = Object.assign({ attacker: s.attacker, asq: s.asq }, base);
          if (last && stillGuarded(q, x)) add(1, worth, out('hung_last', w, ex));
          else if (free) add(1, worth - took, out('hung_moved', w, ex));
          else if (q.b[a] !== -E.K && VAL[-q.b[a]] < VAL[c]) add(4, worth - VAL[-q.b[a]] - took, out('hung_moved_trade', w, ex));
        } else if (free && !(flag(m) === E.FLAG_CASTLE)) {
          if (last && stillGuarded(q, x)) { add(3, worth, out('exposed_last', s, ex)); continue; }
          const was = pn && p.b[v] === c && p.b[a] === q.b[a] ? E.moves(pn, true).find(y => from(y) === a && to(y) === v) : 0;
          const line = lineBetween(a, v);
          if (was && !canRetake(pn, was)) add(3, worth, out('left_hanging', s, ex));
          else if (was && E.moves(E.after(pn, was), true).some(y => from(y) === f && to(y) === v)) add(2, worth, out('unguarded', Object.assign({ piece }, s), ex));
          else if (!was && line && line.includes(f) && p.b[a] === q.b[a] && line.every(z => z === f || !p.b[z]) && !line.includes(t) && slides(q.b[a], a, v)) add(2, worth, out('opened_line', Object.assign({ piece }, s), ex));
          else add(6, worth, out('exposed', s, ex));
        }
      } else if (!c) {
        const r = E.after(q, x), k = -r.b[v];
        const quiet = r.stm > 0;
        if (promo(x)) { if (quiet && !E.moves(r, true).some(y => to(y) === v)) add(5, 700, out('allows_promotion', { qsq: sqName(v) }, { enemy: go(x) })); continue; }
        // fork: the piece that just moved attacks two things, each of them winnable
        const hit = []; for (let i = 0; i < 64; i++) if (r.b[i] > 0 && r.b[i] !== E.P && E.attackers(r, i, -1).includes(v)) hit.push(i);
        const win = hit.filter(i => r.b[i] !== E.K && (VAL[r.b[i]] > VAL[k] + 100 || !guarded(r, i))).sort((i, j) => VAL[r.b[j]] - VAL[r.b[i]]);
        const valV = replies.find(y => y.x === x).v;
        if (E.moves(r, true).some(y => to(y) === v) || valV < still + 150) continue;
        const name = i => T(r.b[i]);
        if (r.b[r.wk] === E.K && hit.includes(r.wk) && win.length) add(4, VAL[r.b[win[0]]], out('fork_king', { attacker: LET[k], fsq: sqName(v), b: name(win[0]) }, { enemy: go(x), hits: [sqName(r.wk), sqName(win[0])] }));
        else if (win.length > 1) add(4, VAL[r.b[win[1]]], out('fork', { attacker: LET[k], fsq: sqName(v), a: name(win[0]), b: name(win[1]) }, { enemy: go(x), hits: [sqName(win[0]), sqName(win[1])] }));
      }
    }
    // a pawn nothing can stop, or a piece that is lost whatever we answer (skewers, pins, trapped pieces)
    if (!list.length) {
      for (let i = 8; i < 40; i++) if (q.b[i] === -E.P && runsHome(q, i, 3)) { add(7, 700, out('pawn_runs', { asq: sqName(i) }, { enemy: [sqName(i), sqName(i & 7)] })); break; }
      for (const x of good) {
        if (list.length || q.b[to(x)] || replies.find(y => y.x === x).v < still + 150) continue; const r = E.after(q, x);
        let hit = -1; for (let i = 0; i < 64; i++) if (r.b[i] > 0 && r.b[i] !== E.K && (hit < 0 || r.b[i] > r.b[hit]) && doomed(r, i)) hit = i;
        if (hit >= 0) add(8, VAL[r.b[hit]], out('wins_by_force', { victim: T(r.b[hit]), vsq: sqName(hit) }, { enemy: go(x) }));
      }
    }
    list.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (list.length) return list[0][2];

    // 4. Something of theirs was there for free.
    for (const x of captures(p)) {
      if (x === m) continue; const v = to(x), gain = VAL[-p.b[v]]; if (gain < need || canRetake(p, x)) continue;
      if (clip(E.valueOf(p, x, DEPTH, opts)) >= me.best - NEAR) return out('missed_free', { piece: T(p.b[from(x)]), victim: T(p.b[v]), vsq: sqName(v) });
    }
    // 5. A move that wins one of their pieces whatever they answer.
    for (const x of E.moves(p)) {
      if (x === m || p.b[to(x)] || promo(x)) continue; const r = E.after(p, x); let hit = -1;
      for (let i = 0; i < 64; i++) if (r.b[i] < 0 && VAL[-r.b[i]] >= need && r.b[i] !== -E.K && (hit < 0 || r.b[i] < r.b[hit]) && doomed(r, i)) hit = i;
      if (hit >= 0 && clip(E.valueOf(p, x, DEPTH, opts)) >= me.best - NEAR) return out('missed_win', { victim: T(r.b[hit]), vsq: sqName(hit) });
    }
    return out('plain');
  }
  // r: the owner of the piece on square i is to move. True when every answer leaves it takeable for nothing (or by something cheaper).
  function doomed(r, i) {
    const l = E.moves(r); if (!l.length) return false; const own = r.stm, kind = Math.abs(r.b[i]);
    for (const y of l) {
      const w = E.after(r, y), at = from(y) === i ? to(y) : i; if (E.result(w)) return false;
      if (flag(y) === E.FLAG_CASTLE || Math.abs(w.b[at]) !== kind) return false;
      if (!E.moves(w, true).some(z => to(z) === at && (E.army(w, own) === 1 || !canRetake(w, z)))) return false;
    }
    return true;
  }
  // The enemy pawn on i, enemy to move: can it walk in and stay a queen, whatever we do?
  function runsHome(q, i, n) {
    for (const x of E.moves(q)) {
      if (from(x) !== i || q.b[to(x)] || (promo(x) && promo(x) !== E.Q)) continue; const r = E.after(q, x); if (E.result(r)) continue;
      if (promo(x)) { if (!E.moves(r, true).some(y => to(y) === to(x))) return true; continue; }
      if (n < 1) continue; let all = true;
      for (const y of E.moves(r)) { const w = E.after(r, y); if (E.result(w) || w.b[to(x)] !== -E.P || !runsHome(w, to(x), n - 1)) { all = false; break; } }
      if (all) return true;
    }
    return false;
  }
  // With the last piece gone the fight is over, so "nothing could take back" would be wrong when the king stood next to it.
  function stillGuarded(q, x) { const r = E.after(q, x); return E.moves(r, true).some(y => to(y) === to(x)); }
  function guarded(r, i) { return E.attackers(r, i, 1).length > 0; }
  function lineBetween(a, b) {
    for (const ray of E.RAY[a]) { const i = ray.indexOf(b); if (i >= 0) return ray.slice(0, i); } return null;
  }
  function slides(c, a, b) { const t = Math.abs(c), d = E.RAY[a].findIndex(r => r.includes(b)); return d >= 0 && (t === E.Q || (t === E.R && d < 4) || (t === E.B && d > 3)); }

  // All of the player's moves in a lost fight -> the one to look at. `cache` may hold measures made while the fight was on.
  function turningPoint(start, line, cache) {
    let p = E.fromFen(start); const all = []; cache = cache || {};
    for (const u of line) {
      const fen = E.toFen(p), m = E.parse(p, u);
      if (p.stm > 0 && E.moves(p).length > 1) all.push(Object.assign({ fen, u, i: all.length }, cache[fen + u] || measure(fen, u)));
      E.make(p, m);
    }
    const most = Math.max(0, ...all.map(a => a.drop));
    if (most < 80) return null;                     // no single move stands out: say so instead of picking one
    // Among moves that cost about the same, take one we can explain, the earliest first. `plain` is kept for the true worst.
    const close = all.filter(a => a.drop >= most * 0.85).sort((a, b) => a.i - b.i);
    for (const a of close) { const x = explain(a.fen, a.u, a); if (x.claim !== 'plain') return Object.assign(x, { fen: a.fen, best: a.best, bestMove: a.bestMove, n: a.i + 1 }); }
    const a = all.find(z => z.drop === most);
    return Object.assign(explain(a.fen, a.u, a), { fen: a.fen, best: a.best, bestMove: a.bestMove, n: a.i + 1 });
  }
  // The replay: is this move sound?
  function judge(fen, u) {
    const a = measure(fen, u); const ok = a.drop <= 70;
    return { ok, best: a.best, bestMove: a.bestMove, why: ok ? null : explain(fen, u, a) };
  }
  root.WP_LESSON = { measure, explain, turningPoint, judge, mates, clip };
})(typeof self !== 'undefined' ? self : globalThis);
