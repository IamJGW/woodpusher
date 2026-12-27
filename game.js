// The rules around the board: runs, stops, strength, rewards, puzzles, timber, the log. No page code here, so tests can play whole runs.
(function (root) {
  'use strict';
  const E = root.WP_ENGINE, { from, to, promo, flag, WORTH, LET } = E;
  const TYPE = { P: 1, N: 2, B: 3, R: 4, Q: 5, K: 6 };
  const MAX_STRENGTH = 3;                                 // every piece starts at 1 and grows by upgrades. Every capture costs 1, a fair trade too; at 0 it is gone.
  const LIMIT = 50, LIMIT_DUNGEON = 60;                   // your moves before a fight is a draw
  // Area 1. Five rows of three places, then the dungeon. Every row holds one easy fight, one hard fight and one puzzle bench, so a fork is always a real choice.
  // An entry is [id, enemy, skill for a learner's start, skill for a player's start]. Tuned with test/tune.js.
  const AREAS = { 1: {
    rows: 5,
    easy: [[['fence', 'PPP', 0, 1], ['hens', 'PPPP', 0, 1]], [['stile', 'PPPP', 0, 1], ['colt', 'NPP', 0, 2]], [['colt2', 'NPPP', 1, 2], ['ferret', 'BPPP', 1, 2]], [['pair', 'NBPP', 1, 2], ['orchard', 'BPPPP', 1, 3]], [['pair2', 'NBPPP', 1, 3], ['cart', 'RPPP', 1, 3]]],
    hard: [[['colt3', 'NPPP', 1, 2], ['ram', 'BPPP', 1, 2]], [['yoke', 'NBPPP', 1, 3], ['mill', 'RPPP', 1, 3]], [['twins', 'NNPPPP', 2, 4], ['mill2', 'RNPPP', 2, 4]], [['forge', 'RBPPPP', 3, 4], ['twins2', 'NNBPPPP', 3, 4]], [['gate', 'RNBPPPP', 3, 4], ['ox', 'RRPPPPP', 3, 4]]],
    dungeon: [['keeper1', 'RBNPPPPP', 2, 3], ['keeper2', 'RRBNNPPPPPP', 4, 4]] } };
  const PAY = { easy: { str: 1, cards: ['minor', 'P', 'habit'] }, hard: { str: 1, cards: ['N', 'B', 'R'] }, puzzle: { str: 2, cards: ['habit', 'P'] }, dungeon: { str: 1, cards: ['N', 'B', 'R'] } };
  // Habits are helpers with a few uses for the run. The player spends one on a turn of their choice. A card, the Learner's start and the Workshop each give USES more.
  const HABITS = ['danger', 'loose', 'takeback'], USES = 3;
  // A chess set never holds more of a kind than a real one. A piece lost for good frees its place.
  const FULL = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, countOf = (run, t) => run.army.filter(p => p.t === t).length, room = (run, t) => countOf(run, t) < FULL[t];

  // Between runs: timber buys things in the Workshop, and nothing else is needed.
  // An item is taken into a run by naming it in newRun's kit, once for each copy. max = how many can be bought, more = what each further copy adds to the price.
  // Everything bought comes along, up to a whole chess set and no more. Without a kit a run is the bare starting set.
  const ITEMS = { pawn: { cost: 10, max: 8, more: 3, piece: 'P' }, bishop: { cost: 35, max: 2, more: 15, piece: 'B' }, knight: { cost: 35, max: 2, more: 15, piece: 'N' }, rook: { cost: 70, piece: 'R' }, queen: { cost: 110, piece: 'Q' }, band: { cost: 50 }, habit: { cost: 20 } };
  // Marks are accomplishments. Each is earned once, over any number of runs: [how many times, the timber it pays].
  const MARKS = { promote: [1, 3], whole: [1, 3], castle: [1, 3], swift: [1, 3], plain: [1, 3], bench: [1, 3], bishop: [3, 5], fork: [3, 5], trade: [5, 5], mate: [3, 5], sound: [3, 5], hard: [5, 5], keeper: [1, 5], clear: [1, 10] }, SWIFT = 12;
  const TIMBER = { place: 1, game: 3, clear: 5, sound: 1 };
  const costOf = (k, have) => ITEMS[k].cost + (ITEMS[k].more || 0) * (have || 0), maxOf = k => ITEMS[k].max || 1;

  // random numbers live in the run, so a reloaded page continues with the same ones
  function rnd(run) { const r = E.rng(run.rng)(); run.rng = (run.rng * 1664525 + 1013904223) >>> 0; return r; }
  const int = (run, n) => Math.floor(rnd(run) * n);
  function shuffle(run, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(run, i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function newRun(o) {
    const run = { n: o.n || 1, road: o.road || 1, seed: o.seed >>> 0, rng: (o.seed ^ 0x9E3779B9) >>> 0, area: o.area || 1, stop: 0, at: null, path: [], map: null, phase: 'map', army: [], nextId: 1, habits: [], uses: {}, fight: null, puzzle: null, reward: null,
      seenPuzzles: (o.seenPuzzles || []).slice(), log: { rules: 5, area: o.area || 1, n: o.n || 1, road: o.road || 1, seed: o.seed >>> 0, from: o.from || '', start: o.now || 0, stops: [] } };
    if ((o.kit || []).includes('band')) run.brass = true;      // every piece of this run starts at strength 2
    for (const t of run.road === 1 ? ['R', 'P', 'P'] : ['R']) addPiece(run, t);
    if (run.road === 1) addHabit(run, 'takeback');
    const kit = o.kit || [];
    for (const k of kit) { const I = ITEMS[k]; if (I && I.piece) addPiece(run, I.piece); }
    if (kit.includes('habit')) addHabit(run, 'danger');
    if (kit.length) run.log.kit = kit.slice();
    run.map = makeMap(run); return run;
  }
  const addHabit = (run, k) => { if (!run.habits.includes(k)) run.habits.push(k); run.uses[k] = (run.uses[k] || 0) + USES; };
  function addPiece(run, t) { if (!room(run, t)) return null; const p = { id: run.nextId++, t, s: run.brass ? 2 : 1 }; run.army.push(p); return p; }
  const canGrow = run => run.army.filter(p => p.s < MAX_STRENGTH);
  const grow = p => { if (p.s >= MAX_STRENGTH) return false; p.s++; return true; };

  // ---- the map: places[row][lane] = { id, row, lane, kind, enc, pay, next: [lanes in the next row] } ----
  const PATTERNS = [[[0, 1], [1, 2], [2]], [[0], [0, 1], [1, 2]], [[0, 1], [1], [1, 2]], [[0, 1], [1, 2], [2]], [[0], [0, 1, 2], [2]]];   // never crossing
  function makeMap(run) {
    const A = AREAS[run.area], places = []; let before = null, pat = -1;
    for (let r = 0; r < A.rows; r++) {
      let kinds; do kinds = shuffle(run, ['easy', 'hard', 'puzzle']); while (before && kinds.some((k, i) => k === 'puzzle' && before[i] === k)); before = kinds;
      let q; do q = int(run, PATTERNS.length); while (q === pat); pat = q;
      const minor = int(run, 2) ? 'N' : 'B';
      places.push(kinds.map((kind, lane) => ({ id: r * 3 + lane + 1, row: r + 1, lane, kind, enc: kind === 'puzzle' ? 0 : int(run, A[kind][r].length), minor, next: r < A.rows - 1 ? PATTERNS[q][lane].slice() : [] })));
    }
    return places;
  }
  const placeAt = (run, id) => run.map[Math.floor((id - 1) / 3)][(id - 1) % 3];
  const rowsOf = run => AREAS[run.area].rows;
  const gamesOf = run => AREAS[run.area].dungeon.length;
  // the places you may walk to now. Past the last row there is only the dungeon, id 0.
  function options(run) { if (run.phase !== 'map') return []; if (!run.stop) return run.map[0].slice(); if (run.stop >= rowsOf(run)) return [{ id: 0, kind: 'dungeon', row: rowsOf(run) + 1 }]; return placeAt(run, run.at).next.map(l => run.map[run.stop][l]); }
  function go(run, id) {
    if (!options(run).some(p => p.id === id)) return false;
    run.stop++; run.at = id; if (id) run.path.push(id); run.phase = 'road'; return true;
  }
  // what waits at a place: { kind, enc, enemy, skill, limit, str, cards }
  function infoOf(run, p, game) {
    const A = AREAS[run.area], pay = PAY[p.kind], e = p.kind === 'puzzle' ? null : p.kind === 'dungeon' ? A.dungeon[game || 0] : A[p.kind][p.row - 1][p.enc];
    return { kind: p.kind, enc: e ? e[0] : 'bench', enemy: e ? e[1] : '', skill: e ? e[1 + run.road] : 0, limit: p.kind === 'dungeon' ? LIMIT_DUNGEON : LIMIT, str: pay.str, cards: cardsAt(run, pay.cards.map(c => c === 'minor' ? p.minor || 'N' : c)) };
  }
  // The cards a place offers, as things stand now. A kind you hold all of makes way: for the other light piece, then a pawn, then one more strength.
  // Between the dungeon games a full pair of rooks makes way for the queen instead, once: 1 queen is the limit.
  function cardsAt(run, want) {
    const out = [], strong = want.includes('R'), add = c => { if (c && !out.includes(c)) out.push(c); return !!c; }, can = t => room(run, t) && !out.includes(t) && !want.includes(t);
    for (const c of want) {
      if (c === 'habit' || room(run, c)) { add(c); continue; }
      add((c === 'N' || c === 'B') && !strong && can(c === 'N' ? 'B' : 'N') ? (c === 'N' ? 'B' : 'N') : c === 'R' && inDungeon(run) && can('Q') ? 'Q' : can('P') ? 'P' : 'strength');
    }
    return strong ? out.sort((x, y) => 'NBRQPs'.indexOf(x[0]) - 'NBRQPs'.indexOf(y[0])) : out;
  }
  const inDungeon = run => run.stop > rowsOf(run);
  const gameNo = run => run.stop - rowsOf(run);             // 1 for the first dungeon game
  const stopInfo = run => inDungeon(run) ? infoOf(run, { kind: 'dungeon' }, gameNo(run) - 1) : infoOf(run, placeAt(run, run.at));
  const skillOf = run => stopInfo(run).skill;

  // ---- setting up a fight: home squares, no free capture and no mate in one for either side ----
  const HOME = { R: [0, 7], N: [1, 6], B: [2, 5], Q: [3] };
  // The first tries ask for home squares and a start that is fair to both. A big army facing a small one often has no such start, so later tries only make sure that nothing of yours is in danger.
  function setup(run, enemy) {
    for (let tr = 0; tr < 400; tr++) {
      const b = new Int8Array(64), ids = {}, loose = tr > 30, one = tr > 60, any = tr > 250;
      const side = (c, list) => {
        const row = c > 0 ? [0, 8, 16] : [56, 48, 40]; b[row[0] + 4] = 6 * c;
        const home = {}; for (const k in HOME) home[k] = shuffle(run, HOME[k]); const files = shuffle(run, [0, 1, 2, 3, 4, 5, 6, 7]), third = shuffle(run, files); let pi = 0;
        const put = (it, q) => { b[q] = TYPE[it.t] * c; if (it.id) ids[q] = it.id; }, free = r => files.map(f => r + f).filter(q => !b[q]);
        for (const it of list) if (it.t === 'P') { const q = pi < 8 ? row[1] + files[pi] : row[2] + third[pi - 8]; pi++; put(it, q); }
        for (const it of list) if (it.t !== 'P') {
          let q = -1; if (!loose) for (const f of home[it.t]) if (!b[row[0] + f]) { q = row[0] + f; break; }
          if (q < 0) { const l = free(row[0]); q = l.length ? l[int(run, l.length)] : (free(row[2]).concat(free(row[1])))[0]; }     // a full back row: the rest stand in front of the pawns
          put(it, q);
        }
      };
      side(1, run.army); side(-1, enemy.split('').map(t => ({ t })));
      let cr = 0; if (b[7] === 4) cr |= 1; if (b[0] === 4) cr |= 2; if (b[63] === -4) cr |= 4; if (b[56] === -4) cr |= 8;
      const p = { b, stm: 1, cr, ep: -1, half: 0, full: 1, wk: 4, bk: 60 };
      if (fairStart(p, one ? [-1] : [1, -1], any)) return { fen: E.toFen(p), ids, tries: tr + 1 };
    }
    throw new Error('no fair start for ' + run.army.map(p => p.t).join('') + ' against ' + enemy);
  }
  function fairStart(p, sides, plain) {
    sides = sides || [1, -1];
    if (E.inCheck(p, 1) || E.inCheck(p, -1)) return false;
    for (const s of [1, -1]) {
      const q = E.clone(p); q.stm = s; const l = E.moves(q); if (!l.length) return false;
      for (const m of l) {
        const r = E.after(q, m); if (!E.moves(r).length) return false;
        if (!sides.includes(s)) continue; const v = Math.abs(q.b[to(m)]);
        if (v && (WORTH[v] > WORTH[Math.abs(q.b[from(m)])] && q.b[from(m)] * s !== 6 || !E.moves(r, true).some(x => to(x) === to(m)))) return false;
      }
    }
    // ... and no opening trick that wins a knight or more by force, such as a rook check along the back row with their rook behind the king
    if (!plain) for (const s of sides) { const q = E.clone(p); q.stm = s; if (E.best(q, 3, { rout: true, q: true, qd: 4 }).v - E.evaluate(q) * s > 230) return false; }
    return true;
  }

  function startFight(run, now) {
    run.notes = null;
    const info = stopInfo(run), s = setup(run, info.enemy), again = run.log.stops.filter(x => x.stop === run.stop).length;
    run.phase = 'fight';
    run.fight = { start: s.fen, fen: s.fen, ids: s.ids, prom: {}, lost: [], caps: [0], mv: 0, line: [], reps: { [E.key(E.fromFen(s.fen))]: 1 }, limit: info.limit, on: {}, prev: null, over: null, last: null, tally: { promote: 0, fork: 0, bishop: 0, castle: 0 }, aid: false, t: now || 0 };
    run.log.stops.push({ stop: run.stop, kind: info.kind, enc: info.enc, try: again + 1, army: run.army.map(p => p.t + p.s).join(' '), habits: run.habits.join(' '), fen: s.fen, moves: [], secs: [], res: '' });
  }
  const pos = run => E.fromFen(run.fight.fen);
  const curLog = run => run.log.stops[run.log.stops.length - 1];

  // One move for either side. Returns what happened, for the page to show.
  function move(run, u, now) {
    const F = run.fight, p = E.fromFen(F.fen), m = E.parse(p, u); if (!m || F.over) return null;
    const mine = p.stm > 0, f = from(m), t = to(m), fl = flag(m), L = curLog(run);
    if (mine) { F.prev = JSON.stringify({ fen: F.fen, ids: F.ids, prom: F.prom, lost: F.lost, caps: F.caps, mv: F.mv, line: F.line, reps: F.reps, last: F.last, tally: F.tally }); L.secs.push(Math.max(0, Math.round(((now || 0) - F.t) / 1000))); }
    const ev = { u, mine, from: f, to: t, piece: LET[Math.abs(p.b[f])], cap: null, castle: null, ep: fl === E.FLAG_EP, promo: promo(m) ? LET[promo(m)] : null, check: false, fair: null, over: null };
    const cs = ev.ep ? t - 8 * p.stm : t, cv = p.b[cs];
    if (fl === E.FLAG_CASTLE) ev.castle = t > f ? { from: t + 1, to: t - 1 } : { from: t - 2, to: t + 1 };
    if (mine) { F.mv++; F.caps[F.mv] = cv ? WORTH[-cv] : 0; }
    if (cv && fl !== E.FLAG_CASTLE) {
      ev.cap = { sq: cs, t: LET[Math.abs(cv)], id: F.ids[cs] || 0 };
      if (!mine) { const l = { id: F.ids[cs], v: WORTH[cv], mv: F.mv, t: LET[cv] }; F.lost.push(l); if (F.caps[F.mv] >= l.v) ev.fair = l.id; }
    }
    if (mine) { const l = F.lost[F.lost.length - 1]; if (l && cv && l.mv === F.mv - 1 && F.caps[F.mv] >= l.v && !(F.caps[l.mv] >= l.v)) ev.fair = l.id; }   // you took back full value
    if (cv) delete F.ids[cs];
    if (mine) { const id = F.ids[f]; delete F.ids[f]; if (id) { F.ids[t] = id; if (promo(m)) F.prom[id] = LET[promo(m)]; } if (ev.castle) { const r = F.ids[ev.castle.from]; delete F.ids[ev.castle.from]; if (r) F.ids[ev.castle.to] = r; } }
    E.make(p, m); F.fen = E.toFen(p); F.line.push(u); F.last = [f, t]; F.t = now || 0; L.moves.push(u);
    if (mine && F.tally) {
      const T = F.tally; if (ev.promo) T.promote++; if (ev.castle) T.castle = 1; if (ev.cap && ev.piece === 'B') T.bishop++;
      if (ev.piece === 'N' && forks(p, t)) { T.fork++; ev.fork = true; }
    }
    const k = E.key(p); F.reps[k] = (F.reps[k] || 0) + 1;
    ev.check = E.inCheck(p, p.stm);
    let o = E.result(p);
    if (!o && F.reps[k] >= 3) o = { r: 'D', how: 'repetition' };
    if (!o && mine && F.mv >= F.limit) o = { r: 'D', how: 'limit' };
    if (o) { F.over = o; ev.over = o; settle(run, now); }
    return ev;
  }
  // A knight fork: from here the knight attacks two or more of king, queen, rook or an unguarded bishop or knight, and cannot simply be taken.
  function forks(p, s) {
    if (E.moves(p, true).some(m => to(m) === s)) return false; let n = 0;
    for (const [x, y] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) { const f = (s & 7) + x, r = (s >> 3) + y; if (f < 0 || f > 7 || r < 0 || r > 7) continue; const q = r * 8 + f, v = -p.b[q]; if (v === 6 || v === 5 || v === 4 || ((v === 2 || v === 3) && !E.attackers(p, q, -1).length)) n++; }
    return n > 1;
  }
  // ---- habits: each has uses for the whole run. Danger tint and Loose piece mark show until you have moved; Take back undoes your last move. ----
  const usesOf = (run, k) => (run.uses && run.uses[k]) || 0;
  const myTurn = run => { const F = run.fight; return !!F && !F.over && pos(run).stm > 0; };
  const isOn = (run, k) => { const F = run.fight; return !!(F && F.on && F.on[k] === F.mv && myTurn(run)); };
  const looseNow = run => { const p = pos(run), o = []; for (let s = 0; s < 64; s++) if (p.b[s] > 0 && p.b[s] !== E.K && !E.attackers(p, s, 1).length) o.push(s); return o; };
  // Why a use cannot be spent now, or '' if it can. A use that would show nothing is never spent.
  function noUse(run, k) {
    const F = run.fight; if (!myTurn(run)) return 'wait'; if (isOn(run, k)) return 'on'; if (!usesOf(run, k)) return 'none';
    if (k === 'takeback' && !F.prev) return 'early'; if (k === 'loose' && !looseNow(run).length) return 'nothing'; return '';
  }
  function spend(run, k) {
    if (noUse(run, k)) return false; const F = run.fight, L = curLog(run), at = F.mv; run.uses[k]--;
    if (k === 'takeback') { Object.assign(F, JSON.parse(F.prev)); F.prev = null; L.moves.push('back'); } else (F.on = F.on || {})[k] = F.mv;
    F.aid = true; (L.used = L.used || []).push(k + ' ' + at); return true;
  }
  const canTakeBack = run => !noUse(run, 'takeback');
  const takeBack = run => spend(run, 'takeback');

  // After a fight: every piece that was captured loses 1 strength, a fair trade included. Promoted pawns earn 1. Fair trades are still counted, for their Mark.
  function settle(run, now) {
    const F = run.fight, L = curLog(run), notes = []; let trades = 0;
    for (const l of F.lost) {
      const p = run.army.find(x => x.id === l.id); if (!p) continue;
      if (F.caps[l.mv] >= l.v || F.caps[l.mv + 1] >= l.v) trades++;
      p.s--; notes.push(p.s > 0 ? { k: 'weaker', id: p.id, t: p.t, left: p.s } : { k: 'gone', id: p.id, t: p.t });
    }
    for (const id in F.prom) { const p = run.army.find(x => x.id === +id); if (p && !F.lost.some(l => l.id === p.id)) notes.push({ k: grow(p) ? 'promotedBack' : 'promotedFull', id: p.id, t: 'P', left: p.s }); }
    run.army = run.army.filter(p => p.s > 0);
    F.notes = notes; Object.assign(L, { res: F.over.r, how: F.over.how, mv: F.mv, lost: F.lost.length, weaker: notes.filter(n => n.k === 'weaker').length, gone: notes.filter(n => n.k === 'gone').length });
    if (F.over.r === 'W' && F.tally) L.marks = { promote: F.tally.promote, fork: F.tally.fork, bishop: F.tally.bishop ? 1 : 0, castle: F.tally.castle || 0, trade: trades, plain: F.aid ? 0 : 1 };
    if (F.over.r === 'L') end(run, 'lost', now);
  }
  // What a run has earned so far, read from its log. earned() is one place or dungeon game; timberOf() is the whole run.
  const earned = s => s && s.res === 'W' ? TIMBER.place + (s.kind === 'dungeon' ? TIMBER.game : 0) : 0;
  function timberOf(log) { let t = 0; for (const s of log.stops) t += earned(s); return t + (log.ended === 'cleared' ? TIMBER.clear : 0) + (log.lesson && log.lesson.ok ? TIMBER.sound : 0); }
  // The same, line by line, for the page: [kind, how many, timber]
  function timberLines(log) {
    const w = log.stops.filter(s => s.res === 'W'), a = w.filter(s => s.kind !== 'dungeon').length, d = w.length - a, l = [];
    if (a) l.push(['place', a, a * TIMBER.place]); if (d) l.push(['game', d, d * (TIMBER.place + TIMBER.game)]); if (log.ended === 'cleared') l.push(['clear', 1, TIMBER.clear]); if (log.lesson && log.lesson.ok) l.push(['sound', 1, TIMBER.sound]); return l;
  }
  function marksOf(log) {
    const m = {}, add = (k, n) => { if (n) m[k] = (m[k] || 0) + n; };
    for (const s of log.stops) {
      if (s.res !== 'W') continue; if (s.kind === 'puzzle') { if (s.boards && s.boards.length === 3 && s.boards.every(b => b.ok)) add('bench', 1); continue; }
      for (const k in s.marks || {}) add(k, s.marks[k]);
      if (s.how === 'mate') add('mate', 1); if (s.lost === 0) add('whole', 1); if (s.mv <= SWIFT) add('swift', 1); if (s.kind === 'hard') add('hard', 1); if (s.kind === 'dungeon') add('keeper', 1);
    }
    if (log.ended === 'cleared') add('clear', 1); if (log.lesson && log.lesson.ok) add('sound', 1); return m;
  }
  // Marks completed by this log, given the counts from before it
  const marksWon = (was, log) => { const m = marksOf(log); return Object.keys(MARKS).filter(k => m[k] && (was[k] || 0) < MARKS[k][0] && (was[k] || 0) + m[k] >= MARKS[k][0]); };
  function end(run, how, now) { run.done = how; run.log.end = now || 0; run.log.ended = how; run.log.at = run.stop; }

  // Leave a finished fight: on to the reward, the next stop, the boss again, or the end.
  function leaveFight(run, now) {
    const F = run.fight, boss = inDungeon(run);
    if (!F || !F.over) return;
    if (F.over.r === 'L') { run.phase = 'loss'; return; }
    run.notes = F.notes; run.notesFrom = F.over.r; run.fight = null;
    if (F.over.r === 'D') { if (boss) run.phase = 'road'; else nextStop(run, now); return; }
    if (boss && gameNo(run) === gamesOf(run)) { end(run, 'cleared', now); run.phase = 'cleared'; return; }
    offer(run);
  }
  function nextStop(run) { if (inDungeon(run)) { run.stop++; run.phase = 'road'; } else run.phase = 'map'; run.reward = null; run.puzzle = null; }

  // ---- rewards: first one strength on a piece of your choice, then one card ----
  function offer(run) {
    const info = stopInfo(run), cards = info.cards.map(c => c === 'habit' ? 'habit:' + HABITS[int(run, HABITS.length)] : c);
    run.reward = { cards, str: info.str, of: info.str }; toReward(run);
  }
  // an offer made under older rules may hold a piece there is no room for
  function tidyOffer(run) { const R = run.reward; if (!R || !R.cards || !R.cards.some(c => c.length === 1 && !room(run, c))) return; const h = R.cards.find(c => c.startsWith('habit:')); R.cards = cardsAt(run, R.cards.map(c => c.startsWith('habit:') ? 'habit' : c)).map(c => c === 'habit' ? h : c); }
  function toReward(run) { const R = run.reward; if (!canGrow(run).length) R.cards = R.cards.filter(c => c !== 'strength'); if (!R.cards.length && !R.extra) R.cards = ['habit:' + HABITS[int(run, HABITS.length)]]; if (R.str > 0 && canGrow(run).length) run.phase = 'grow'; else if (R.cards.length) run.phase = 'reward'; else { run.notes = null; nextStop(run); } }
  function growPiece(run, id) {
    const p = run.phase === 'grow' && run.army.find(x => x.id === id); if (!p || !grow(p)) return false;
    const L = curLog(run); (L.grew = L.grew || []).push(p.t + p.s); run.notes = null; run.reward.str--; toReward(run); return true;
  }
  function takeReward(run, card) {
    if (run.phase !== 'reward' || !run.reward || !run.reward.cards.includes(card)) return false;
    if (card === 'strength') { curLog(run).reward = card; run.notes = null; run.reward = { cards: [], str: 1, of: 1, extra: true }; toReward(run); return true; }   // one more strength, on a piece of your choice
    if (card.startsWith('habit:')) addHabit(run, card.slice(6));
    else if (!addPiece(run, card)) return false;
    curLog(run).reward = card; run.notes = null; nextStop(run); return true;
  }

  // ---- puzzle stop: 3 boards, 2 tries each, 2 to pass ----
  function startPuzzle(run, now) {
    run.notes = null;
    const all = root.WP_PUZZLES.stop2.map(p => p.id), first = run.seenPuzzles.length === 0;
    let pool = all.filter(i => !run.seenPuzzles.includes(i));
    if (pool.length < 3) { run.seenPuzzles = run.seenPuzzles.slice(-3).filter(i => !pool.includes(i)); pool = all.filter(i => !run.seenPuzzles.includes(i)); }
    if (first) pool = pool.slice(0, 4);                   // the easiest ones on the first visit
    const ids = shuffle(run, pool).slice(0, 3).sort((a, b) => all.indexOf(a) - all.indexOf(b));
    run.seenPuzzles = run.seenPuzzles.concat(ids);
    run.phase = 'puzzle'; run.puzzle = { ids, i: 0, tries: 0, ok: [], shown: false, t: now || 0 };
    run.log.stops.push({ stop: run.stop, kind: 'puzzle', enc: 'bench', boards: [], res: '' });
  }
  const puzzleNow = run => root.WP_PUZZLES.stop2.find(p => p.id === run.puzzle.ids[run.puzzle.i]);
  const sameAnswer = (a, b) => a.slice(0, 4) === b.slice(0, 4) && (a[4] || '') === (b[4] || '');
  function tryPuzzle(run, u, now) {
    const Z = run.puzzle, z = puzzleNow(run); if (Z.shown) return null;
    Z.tries++; Z.moves = (Z.moves || []).concat(u);
    const right = sameAnswer(u, z.solution);
    if (right || Z.tries >= 2) { Z.shown = true; Z.ok.push(right); curLog(run).boards.push({ id: z.id, moves: Z.moves, ok: right, secs: Math.max(0, Math.round(((now || 0) - Z.t) / 1000)) }); }
    return { right, more: !Z.shown };
  }
  function nextPuzzle(run, now) {
    const Z = run.puzzle; if (!Z.shown) return;
    if (Z.i < 2) { Z.i++; Z.tries = 0; Z.shown = false; Z.moves = []; Z.t = now || 0; return; }
    const n = Z.ok.filter(Boolean).length; curLog(run).res = n >= 2 ? 'W' : 'L'; Z.solved = n; run.phase = 'puzzleEnd';
  }
  function leavePuzzle(run, id) {                         // passed: reward. Failed: the chosen piece loses 1 strength, unless it is the last one.
    if (run.puzzle.solved >= 2) { offer(run); return { passed: true }; }
    if (run.army.length < 2) { nextStop(run); return { passed: false, spared: true }; }
    const p = run.army.find(x => x.id === id); if (!p) return null;
    p.s--; const gone = p.s <= 0; if (gone) run.army = run.army.filter(x => x !== p);
    curLog(run).cost = p.t; nextStop(run); return { passed: false, t: p.t, left: p.s, gone };
  }

  root.WP_GAME = { ITEMS, MARKS, TIMBER, LIMIT, LIMIT_DUNGEON, costOf, maxOf, earned, timberOf, timberLines, marksOf, marksWon, AREAS, PAY, HABITS, USES, FULL, countOf, room, cardsAt, tidyOffer, usesOf, isOn, looseNow, noUse, spend, MAX_STRENGTH, newRun, setup, fairStart, startFight, startPuzzle, move, takeBack, canTakeBack, leaveFight, offer, growPiece, takeReward, addPiece, addHabit, canGrow, grow, puzzleNow, tryPuzzle, nextPuzzle, leavePuzzle, makeMap, placeAt, rowsOf, gamesOf, options, go, infoOf, inDungeon, gameNo, stopInfo, skillOf, pos, end, rnd, sameAnswer };
})(typeof self !== 'undefined' ? self : globalThis);
