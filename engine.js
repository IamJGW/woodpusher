// Woodpusher engine: full chess rules, a small search, enemy skills. Our own code, no libraries.
// Works in the page, in a Web Worker and in Node. Squares: 0 = a1 ... 7 = h1 ... 63 = h8. White (the player) is positive.
(function (root) {
  'use strict';
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const LET = ' PNBRQK';
  const VAL = [0, 100, 300, 320, 500, 900, 0];   // search values, same as the plan's simulation
  const WORTH = [0, 1, 3, 3, 5, 9, 0];           // what the player is told
  const FLAG_EP = 1, FLAG_CASTLE = 2, FLAG_DOUBLE = 3;
  // move = from | to<<6 | promo<<12 | flag<<15
  const mk = (f, t, p, fl) => f | (t << 6) | ((p || 0) << 12) | ((fl || 0) << 15);
  const from = m => m & 63, to = m => (m >> 6) & 63, promo = m => (m >> 12) & 7, flag = m => (m >> 15) & 3;

  // ---- tables ----
  const KN = [], KG = [], RAY = [];
  for (let s = 0; s < 64; s++) {
    const x = s & 7, y = s >> 3, put = (list) => list.map(d => [x + d[0], y + d[1]]).filter(q => q[0] >= 0 && q[0] < 8 && q[1] >= 0 && q[1] < 8).map(q => q[1] * 8 + q[0]);
    KN.push(put([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]));
    KG.push(put([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]));
    RAY.push([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(d => {   // 0..3 straight, 4..7 diagonal
      const o = []; let a = x + d[0], b = y + d[1];
      while (a >= 0 && a < 8 && b >= 0 && b < 8) { o.push(b * 8 + a); a += d[0]; b += d[1]; }
      return o;
    }));
  }
  const sqName = s => 'abcdefgh'[s & 7] + ((s >> 3) + 1);
  const sqNum = n => (n.charCodeAt(0) - 97) + (n.charCodeAt(1) - 49) * 8;

  // ---- position ----
  // castling bits: 1 White short, 2 White long, 4 Black short, 8 Black long
  function fromFen(fen) {
    const a = fen.trim().split(/\s+/), b = new Int8Array(64), rows = a[0].split('/');
    for (let r = 0; r < 8; r++) { let x = 0; for (const c of rows[r]) { if (c >= '1' && c <= '8') x += +c; else { const t = LET.indexOf(c.toUpperCase()); b[(7 - r) * 8 + x++] = c === c.toUpperCase() ? t : -t; } } }
    let cr = 0; for (const c of a[2] || '-') cr |= { K: 1, Q: 2, k: 4, q: 8 }[c] || 0;
    const p = { b, stm: a[1] === 'b' ? -1 : 1, cr, ep: a[3] && a[3] !== '-' ? sqNum(a[3]) : -1, half: +(a[4] || 0), full: +(a[5] || 1), wk: b.indexOf(K), bk: b.indexOf(-K) };
    return p;
  }
  function toFen(p) {
    let o = '';
    for (let y = 7; y >= 0; y--) { let e = 0; for (let x = 0; x < 8; x++) { const c = p.b[y * 8 + x]; if (!c) e++; else { if (e) { o += e; e = 0; } o += c > 0 ? LET[c] : LET[-c].toLowerCase(); } } if (e) o += e; if (y) o += '/'; }
    const c = (p.cr & 1 ? 'K' : '') + (p.cr & 2 ? 'Q' : '') + (p.cr & 4 ? 'k' : '') + (p.cr & 8 ? 'q' : '');
    return o + (p.stm > 0 ? ' w ' : ' b ') + (c || '-') + ' ' + (p.ep >= 0 ? sqName(p.ep) : '-') + ' ' + p.half + ' ' + p.full;
  }
  const clone = p => ({ b: p.b.slice(), stm: p.stm, cr: p.cr, ep: p.ep, half: p.half, full: p.full, wk: p.wk, bk: p.bk });

  function attacked(p, s, by) {               // is square s attacked by side `by`
    const b = p.b;
    for (const q of KN[s]) if (b[q] === by * N) return true;
    for (const q of KG[s]) if (b[q] === by * K) return true;
    const x = s & 7, py = (s >> 3) - by;
    if (py >= 0 && py < 8) { if (x > 0 && b[py * 8 + x - 1] === by * P) return true; if (x < 7 && b[py * 8 + x + 1] === by * P) return true; }
    const ray = RAY[s];
    for (let d = 0; d < 8; d++) { const line = ray[d]; for (let i = 0; i < line.length; i++) { const c = b[line[i]]; if (c) { if (c === by * Q || c === by * (d < 4 ? R : B)) return true; break; } } }
    return false;
  }
  // every square from which side `by` attacks s
  function attackers(p, s, by) {
    const b = p.b, o = [];
    for (const q of KN[s]) if (b[q] === by * N) o.push(q);
    for (const q of KG[s]) if (b[q] === by * K) o.push(q);
    const x = s & 7, py = (s >> 3) - by;
    if (py >= 0 && py < 8) { if (x > 0 && b[py * 8 + x - 1] === by * P) o.push(py * 8 + x - 1); if (x < 7 && b[py * 8 + x + 1] === by * P) o.push(py * 8 + x + 1); }
    for (let d = 0; d < 8; d++) for (const q of RAY[s][d]) { const c = b[q]; if (c) { if (c === by * Q || c === by * (d < 4 ? R : B)) o.push(q); break; } }
    return o;
  }
  const inCheck = (p, side) => attacked(p, side > 0 ? p.wk : p.bk, -side);

  const CRMASK = new Uint8Array(64).fill(15); CRMASK[0] = 13; CRMASK[7] = 14; CRMASK[4] = 12; CRMASK[56] = 7; CRMASK[63] = 11; CRMASK[60] = 3;
  function make(p, m) {                        // changes p, returns what undo needs
    const f = from(m), t = to(m), pr = promo(m), fl = flag(m), b = p.b, c = b[f], side = p.stm;
    const u = { m, cap: b[t], cr: p.cr, ep: p.ep, half: p.half };
    b[t] = pr ? side * pr : c; b[f] = 0;
    if (fl === FLAG_EP) { b[t - 8 * side] = 0; u.cap = -side * P; }
    else if (fl === FLAG_CASTLE) { if (t > f) { b[t - 1] = b[t + 1]; b[t + 1] = 0; } else { b[t + 1] = b[t - 2]; b[t - 2] = 0; } }
    if (c === K) p.wk = t; else if (c === -K) p.bk = t;
    p.cr &= CRMASK[f] & CRMASK[t];
    p.ep = fl === FLAG_DOUBLE ? f + 8 * side : -1;
    p.half = (u.cap || c === P || c === -P) ? 0 : p.half + 1;
    if (side < 0) p.full++;
    p.stm = -side;
    return u;
  }
  function undo(p, u) {
    const m = u.m, f = from(m), t = to(m), fl = flag(m), b = p.b, side = -p.stm;
    p.stm = side; if (side < 0) p.full--;
    b[f] = promo(m) ? side * P : b[t]; b[t] = u.cap;
    if (fl === FLAG_EP) { b[t] = 0; b[t - 8 * side] = u.cap; }
    else if (fl === FLAG_CASTLE) { if (t > f) { b[t + 1] = b[t - 1]; b[t - 1] = 0; } else { b[t - 2] = b[t + 1]; b[t + 1] = 0; } }
    if (b[f] === K) p.wk = f; else if (b[f] === -K) p.bk = f;
    p.cr = u.cr; p.ep = u.ep; p.half = u.half;
  }
  const after = (p, m) => { const q = clone(p); make(q, m); return q; };

  function pseudo(p, capsOnly) {
    const o = [], b = p.b, c = p.stm;
    for (let i = 0; i < 64; i++) {
      const v = b[i]; if (!v || (v > 0) !== (c > 0)) continue; const t = v * c;
      if (t === P) {
        const y = i >> 3, x = i & 7, last = c > 0 ? 7 : 0, one = i + 8 * c, y1 = y + c;
        if (y1 < 0 || y1 > 7) continue;
        if (!b[one]) {
          if (y1 === last) { o.push(mk(i, one, Q)); o.push(mk(i, one, R)); o.push(mk(i, one, B)); o.push(mk(i, one, N)); }
          else if (!capsOnly) { o.push(mk(i, one)); if (y === (c > 0 ? 1 : 6) && !b[one + 8 * c]) o.push(mk(i, one + 8 * c, 0, FLAG_DOUBLE)); }
        }
        for (const dx of [-1, 1]) {
          if (x + dx < 0 || x + dx > 7) continue; const q = one + dx, w = b[q];
          if (w * c < 0) { if (y1 === last) { o.push(mk(i, q, Q)); o.push(mk(i, q, R)); o.push(mk(i, q, B)); o.push(mk(i, q, N)); } else o.push(mk(i, q)); }
          else if (q === p.ep && !w) o.push(mk(i, q, 0, FLAG_EP));
        }
      } else if (t === N || t === K) {
        for (const q of (t === N ? KN : KG)[i]) { const w = b[q] * c; if (w < 0 || (w === 0 && !capsOnly)) o.push(mk(i, q)); }
        if (t === K && !capsOnly && p.cr) {
          const h = c > 0 ? 0 : 56, s = c > 0 ? 1 : 4, l = c > 0 ? 2 : 8;
          if (i === h + 4 && (p.cr & (s | l)) && !attacked(p, i, -c)) {
            if ((p.cr & s) && b[h + 7] === c * R && !b[h + 5] && !b[h + 6] && !attacked(p, h + 5, -c)) o.push(mk(i, h + 6, 0, FLAG_CASTLE));
            if ((p.cr & l) && b[h] === c * R && !b[h + 1] && !b[h + 2] && !b[h + 3] && !attacked(p, h + 3, -c)) o.push(mk(i, h + 2, 0, FLAG_CASTLE));
          }
        }
      } else {
        for (let d = t === B ? 4 : 0, e = t === R ? 4 : 8; d < e; d++) for (const q of RAY[i][d]) { const w = b[q] * c; if (w > 0) break; if (w < 0) { o.push(mk(i, q)); break; } if (!capsOnly) o.push(mk(i, q)); }
      }
    }
    return o;
  }
  function moves(p, capsOnly) {                // legal moves
    const o = [], c = p.stm;
    for (const m of pseudo(p, capsOnly)) { const u = make(p, m); if (!attacked(p, c > 0 ? p.wk : p.bk, -c)) o.push(m); undo(p, u); }
    return o;
  }
  function perft(p, d) { const l = moves(p); if (d <= 1) return d < 1 ? 1 : l.length; let n = 0; for (const m of l) { const u = make(p, m); n += perft(p, d - 1); undo(p, u); } return n; }

  const uci = m => sqName(from(m)) + sqName(to(m)) + (promo(m) ? LET[promo(m)].toLowerCase() : '');
  const parse = (p, s) => { for (const m of moves(p)) if (uci(m) === s) return m; return 0; };
  // same position for the repetition rule: board, side, castling, and en passant only when it can really be taken
  function key(p) { let e = -1; if (p.ep >= 0 && moves(p).some(m => flag(m) === FLAG_EP)) e = p.ep; return toFen(p).split(' ').slice(0, 3).join(' ') + ' ' + e; }
  function army(p, side) { let n = 0; for (let i = 0; i < 64; i++) { const v = p.b[i] * side; if (v > 0 && v !== K) n++; } return n; }

  // Is the fight over? `mateOnly` switches the rout off (later bosses).
  // A capture that takes the last piece decides the fight before stalemate is looked at; checkmate comes first.
  function result(p, mateOnly) {
    const none = moves(p).length === 0, chk = inCheck(p, p.stm);
    if (none && chk) return { r: p.stm > 0 ? 'L' : 'W', how: 'mate' };
    if (army(p, 1) === 0) return { r: 'L', how: 'rout' };
    if (!mateOnly && army(p, -1) === 0) return { r: 'W', how: 'rout' };
    if (none) return { r: 'D', how: 'stalemate' };
    return null;
  }

  // ---- search ----
  const MATE = 100000, ROUT = 90000;
  const CEN = new Float64Array(64); for (let i = 0; i < 64; i++) CEN[i] = (3.5 - Math.max(Math.abs((i & 7) - 3.5), Math.abs((i >> 3) - 3.5))) * 6;
  let nodes = 0, W = 0, BL = 0;                 // W, BL: material seen by the last evaluate()
  function evaluate(p) {                        // from White's side
    const b = p.b; let e = 0; W = 0; BL = 0;
    for (let i = 0; i < 64; i++) {
      const c = b[i]; if (!c) continue;
      if (c > 0) { W += VAL[c]; if (c === P) { const a = (i >> 3) - 1; e += 100 + a * a * 3; } else if (c !== K) e += VAL[c] + CEN[i]; }
      else { const t = -c; BL += VAL[t]; if (t === P) { const a = 6 - (i >> 3); e -= 100 + a * a * 3; } else if (t !== K) e -= VAL[t] + CEN[i]; }
    }
    if (BL === 0 && W >= 500) e += drive(p.bk, p.wk);
    if (W === 0 && BL >= 500) e -= drive(p.wk, p.bk);
    return e;
  }
  function drive(lose, win) {
    const lx = Math.abs((lose & 7) - 3.5), ly = Math.abs((lose >> 3) - 3.5), d = Math.max(Math.abs((lose & 7) - (win & 7)), Math.abs((lose >> 3) - (win >> 3)));
    return (lx + ly) * 12 + (7 - d) * 8;
  }
  function order(p, l) {
    const b = p.b, s = l.map(m => { const v = Math.abs(b[to(m)]); return (v ? VAL[v] * 8 - VAL[Math.abs(b[from(m)])] + 1000 : 0) + (promo(m) === Q ? 7000 : promo(m) ? -50 : 0); });
    return l.map((m, i) => i).sort((x, y) => s[y] - s[x]).map(i => l[i]);
  }
  function count(p, side) { const b = p.b; for (let i = 0; i < 64; i++) { const v = b[i] * side; if (v > 0 && v !== K) return 1; } return 0; }
  // Quiet moves that worked elsewhere in the same search are tried earlier. That changes how fast an answer comes, never which one.
  const HIST = new Int32Array(4096), KILL = new Int32Array(64);
  const newSearch = () => { HIST.fill(0); KILL.fill(0); };
  const safe = (p, side) => !attacked(p, side > 0 ? p.wk : p.bk, -side);       // the side that just moved has not left its king in check
  function sorted(p, l, ply) {
    const b = p.b, n = l.length, s = new Array(n), k = KILL[ply & 63];
    for (let i = 0; i < n; i++) { const m = l[i], v = Math.abs(b[to(m)]), h = v ? VAL[v] * 8 - VAL[Math.abs(b[from(m)])] + 1000000 : m === k ? 900000 : Math.min(800000, HIST[m & 4095]); s[i] = h + (promo(m) === Q ? 700000 : promo(m) ? -1 : 0); }
    for (let i = 1; i < n; i++) { const x = s[i], m = l[i]; let j = i - 1; while (j >= 0 && s[j] < x) { s[j + 1] = s[j]; l[j + 1] = l[j]; j--; } s[j + 1] = x; l[j + 1] = m; }
    return l;
  }
  function stuck(p) { const c = p.stm; for (const m of pseudo(p)) { const u = make(p, m), ok = safe(p, c); undo(p, u); if (ok) return false; } return true; }      // no legal move
  function quiet(p, a, z, d, o) {
    nodes++;
    if (o.rout) { if (!count(p, -1)) return (ROUT - 50) * p.stm; } if (!count(p, 1)) return -(ROUT - 50) * p.stm;
    let e = evaluate(p) * p.stm; if (e >= z) return e; if (e > a) a = e; if (d === 0) return a; const c = p.stm;
    for (const m of sorted(p, pseudo(p, true), 63)) { if (promo(m) && promo(m) !== Q) continue; const u = make(p, m); if (!safe(p, c)) { undo(p, u); continue; } const v = -quiet(p, -z, -a, d - 1, o); undo(p, u); if (v > a) a = v; if (a >= z) break; }
    return a;
  }
  function alphabeta(p, d, a, z, ply, o) {
    nodes++;
    if (o.rout && !count(p, -1)) { if (!(p.stm < 0 && inCheck(p, -1) && stuck(p))) return (ROUT - ply) * p.stm; }
    if (!count(p, 1)) { if (!(p.stm > 0 && inCheck(p, 1) && stuck(p))) return -(ROUT - ply) * p.stm; }
    if (d <= 0) return stuck(p) ? inCheck(p, p.stm) ? -(MATE - ply) : 0 : o.q ? quiet(p, a, z, o.qd || 4, o) : evaluate(p) * p.stm;
    const c = p.stm; let some = false;
    for (const m of sorted(p, pseudo(p), ply)) {
      const u = make(p, m); if (!safe(p, c)) { undo(p, u); continue; } some = true;
      const v = -alphabeta(p, d - 1, -z, -a, ply + 1, o); undo(p, u); if (v > a) a = v;
      if (a >= z) { if (!u.cap) { KILL[ply & 63] = m; HIST[m & 4095] += d * d; } break; }
    }
    return some ? a : inCheck(p, c) ? -(MATE - ply) : 0;
  }
  const valueOf = (p, m, d, o) => { newSearch(); const u = make(p, m); const v = -alphabeta(p, d - 1, -1e9, 1e9, 1, o); undo(p, u); return v; };   // for the side to move
  function best(p, d, o, rnd) {
    newSearch();
    let l = moves(p); if (rnd) for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = l[i]; l[i] = l[j]; l[j] = t; }
    l = order(p, l); let a = -1e9, bm = 0;
    for (const m of l) { const u = make(p, m); const v = -alphabeta(p, d - 1, -1e9, -a, 1, o); undo(p, u); if (v > a || !bm) { a = v; bm = m; } }
    return { m: bm, v: a };
  }

  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ladder.json skill scale. slip = chance of a random move.
  const SKILL = [
    { slip: .50, d: 1, q: false }, { slip: .25, d: 1, q: false }, { slip: .12, d: 2, q: false },
    { slip: .08, d: 2, q: true }, { slip: .05, d: 3, q: true }, { slip: .01, d: 4, q: true }, { slip: 0, d: 5, q: true }];
  function pick(p, skill, seed, mateOnly) {
    const k = typeof skill === 'number' ? SKILL[skill] : skill, r = rng(seed);
    let l = moves(p).filter(m => !promo(m) || promo(m) === Q); if (!l.length) return 0;
    if (r() < k.slip) return l[Math.floor(r() * l.length)];
    return best(p, k.d, { rout: !mateOnly, q: k.q }, r).m;
  }

  root.WP_ENGINE = { P, N, B, R, Q, K, LET, VAL, WORTH, FLAG_EP, FLAG_CASTLE, FLAG_DOUBLE, RAY, KN, KG, mk, from, to, promo, flag, sqName, sqNum, fromFen, toFen, clone, attacked, attackers, inCheck, make, undo, after, pseudo,
    moves, perft, uci, parse, key, army, result, evaluate, alphabeta, valueOf, best, rng, SKILL, pick, MATE, ROUT, nodes: () => nodes };
})(typeof self !== 'undefined' ? self : globalThis);
