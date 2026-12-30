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
    dungeon: [['keeper1', 'RBNPPPPP', 2, 3], ['keeper2', 'RRBNNPPPPPP', 4, 4]] },
  // Area 2, the Coppice. A run gets here with what an Old Barn win left it: on foot at once, or later from the saved chess set. Nothing is mended or refilled on the way in.
  // paths 'slant': every path steps sideways, the sides to the middle and the middle to a side. Take that one word out and the paths are drawn as in area 1.
  // either: a win pays strength or a card, never both. Enemy queens stand at green, stray and rim, before the Sawpit's own.
  2: {
    rows: 5, paths: 'slant', either: true, puzzles: 'coppice', timber: { place: 2, game: 5, clear: 10, care: 1 },
    pay: { easy: { str: 1, cards: ['B', 'P', 'habit'] }, hard: { str: 2, cards: ['N', 'B', 'R'] }, puzzle: { str: 2, cards: ['habit', 'P'] }, dungeon: { str: 2, cards: ['N', 'B', 'R'] } },
    easy: [[['hazel', 'BBPPP', 2, 3]], [['ride', 'RBPPPP', 2, 3]], [['bodger', 'NBBPPPP', 2, 3]], [['deer', 'RBNPPPPP', 3, 3]], [['stray', 'QBPPP', 2, 3]]],
    hard: [[['hurdle', 'BBNPPPP', 3, 4]], [['cord', 'RBBPPPPP', 3, 4]], [['clamp', 'RRBBPPPP', 3, 4]], [['green', 'QBBPPPPP', 3, 4]], [['rim', 'QRBNPPPPPP', 4, 4]]],
    dungeon: [['sawyer1', 'QRBBNPPPPPP', 3, 3], ['sawyer2', 'QRRBNPPPPPP', 3, 3]] } };     // a queen in both games, and a lighter second one: that helps a strong chess set and leaves a weak one where it was (Dec 28)
  // The five levels. Only the opponents change: a chess set, its strength, timber and Marks are the same on all of them. 3 is medium, the opponents as they always were.
  // skill: how an opponent of skill 0 to 4 in the tables above plays on this level. Tuned with simulation/levels-dec28, each level with a tester rated near it.
  const LEVELS = {
    1: { rating: 500, skill: [{ slip: .50, d: 1 }, { slip: .50, d: 1 }, { slip: .35, d: 1 }, { slip: .38, d: 2 }, { slip: .25, d: 2 }] },
    2: { rating: 750, skill: [{ slip: .50, d: 1 }, { slip: .35, d: 1 }, { slip: .25, d: 2 }, { slip: .25, d: 2 }, { slip: .15, d: 2, q: true }] },
    3: { rating: 1100, skill: null },
    4: { rating: 1500, needs: 3, skill: [{ slip: .12, d: 2 }, { slip: .08, d: 2, q: true }, { slip: .05, d: 3, q: true }, { slip: .09, d: 4, q: true }, { slip: 0, d: 4, q: true }] },
    5: { rating: 1900, needs: 4, skill: [{ slip: .08, d: 2, q: true }, { slip: .05, d: 3, q: true }, { slip: .01, d: 4, q: true }, { slip: .03, d: 4, q: true }, { slip: 0, d: 4, q: true }] } }, MEDIUM = 3;
  const levelOf = x => LEVELS[x && x.level] ? x.level : MEDIUM;     // a run or a log from before there were levels was medium
  // medals: { area: { level: when } }. Beating an area on medium opens hard in that area, and hard opens very hard. To open a level everywhere at once, look through every area here instead.
  const levelOpen = (medals, area, n) => { const need = LEVELS[n].needs; return !need || !!(medals && medals[area] && medals[area][need]); };
  const bestOpen = (medals, area, n) => { while (n > 1 && !levelOpen(medals, area, n)) n--; return n; };
  // a saved chess set plays on the level it was won on and on easier ones (Justin's choice, Dec 30). A set saved before there were levels was won on medium.
  const setPlays = (set, n) => n <= levelOf(set);
  const PAY = { easy: { str: 1, cards: ['minor', 'P', 'habit'] }, hard: { str: 1, cards: ['N', 'B', 'R'] }, puzzle: { str: 2, cards: ['habit', 'P'] }, dungeon: { str: 1, cards: ['N', 'B', 'R'] } };
  // Habits are helpers with a few uses for the run. The player spends one on a turn of their choice. A card, the Learner's start and the Workshop each give USES more.
  const HABITS = ['danger', 'loose', 'takeback'], USES = 3;
  // A chess set never holds more of a kind than a real one. A piece lost for good frees its place.
  const FULL = { P: 8, N: 2, B: 2, R: 2, Q: 1 }, countOf = (run, t) => run.army.filter(p => p.t === t).length, room = (run, t) => countOf(run, t) < FULL[t];

  // Between runs: timber buys things in the Workshop, and nothing else is needed.
  // An item is taken into a run by naming it in newRun's kit, once for each copy. max = how many can be bought, more = what each further copy adds to the price.
  // Everything bought comes along, up to a whole chess set and no more. Without a kit a run is the bare starting set.
  const ITEMS = { pawn: { cost: 10, max: 8, more: 3, piece: 'P' }, bishop: { cost: 35, max: 2, more: 15, piece: 'B' }, knight: { cost: 35, max: 2, more: 15, piece: 'N' }, rook: { cost: 70, piece: 'R' }, queen: { cost: 110, piece: 'Q' }, band: { cost: 50 }, brass2: { cost: 120 }, habit: { cost: 20 } };
  // Marks are accomplishments. Each is earned once, over any number of runs: [how many times, the timber it pays].
  const MARKS = { promote: [1, 3], whole: [1, 3], castle: [1, 3], swift: [1, 3], plain: [1, 3], bench: [1, 3], bishop: [3, 5], fork: [3, 5], trade: [5, 5], mate: [3, 5], sound: [3, 5], hard: [5, 5], keeper: [1, 5], clear: [1, 10], pin: [3, 5], queen: [1, 5], pit: [1, 5], through: [1, 10] }, SWIFT = 12;
  const TIMBER = { place: 1, game: 3, clear: 5, sound: 1 };
  // what an area pays: a place, that much more for a dungeon game, for clearing it, and for a fight won with no piece of yours taken
  const woodOf = area => Object.assign({}, TIMBER, { care: 0 }, (AREAS[area] || {}).timber);
  const costOf = (k, have) => ITEMS[k].cost + (ITEMS[k].more || 0) * (have || 0), maxOf = k => ITEMS[k].max || 1;

  // random numbers live in the run, so a reloaded page continues with the same ones
  function rnd(run) { const r = E.rng(run.rng)(); run.rng = (run.rng * 1664525 + 1013904223) >>> 0; return r; }
  const int = (run, n) => Math.floor(rnd(run) * n);
  function shuffle(run, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(run, i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function newRun(o) {
    const run = { n: o.n || 1, level: levelOf(o), road: o.road || 1, seed: o.seed >>> 0, rng: (o.seed ^ 0x9E3779B9) >>> 0, area: o.area || 1, stop: 0, at: null, path: [], map: null, phase: 'map', army: [], nextId: 1, habits: [], uses: {}, fight: null, puzzle: null, reward: null,
      seenPuzzles: (o.seenPuzzles || []).slice(), log: { rules: 7, level: levelOf(o), area: o.area || 1, n: o.n || 1, road: o.road || 1, seed: o.seed >>> 0, from: o.from || '', start: o.now || 0, stops: [] } };
    if (o.set) join(run, o.set, o.from); else {
      if ((o.kit || []).includes('band')) run.brass = true;      // every piece of this run starts at strength 2
      for (const t of run.road === 1 ? ['R', 'P', 'P'] : ['R']) addPiece(run, t);
      if (run.road === 1) addHabit(run, 'takeback');
      const kit = o.kit || [];
      for (const k of kit) { const I = ITEMS[k]; if (I && I.piece) addPiece(run, I.piece); }
      if (kit.includes('habit')) addHabit(run, 'danger');
      if (kit.includes('brass2')) for (const p of run.army) if (p.t !== 'P') p.s = MAX_STRENGTH;    // the pieces it starts with. A card joins as before
      if (kit.length) run.log.kit = kit.slice();
    }
    run.map = makeMap(run); return run;
  }

  // ---- a chess set that came through the Old Barn: { army: ['R2', 'P1'], habits, uses, brass, road }. It can start the next area as often as the player likes. ----
  const byWorth = (x, y) => 'QRBNP'.indexOf(x[0]) - 'QRBNP'.indexOf(y[0]) || y[1] - x[1];
  const setOf = run => ({ army: run.army.map(p => p.t + p.s).sort(byWorth), habits: run.habits.slice(), uses: Object.assign({}, run.uses), brass: !!run.brass, road: run.road, level: levelOf(run), n: run.n });
  function join(run, set, from) {
    run.road = run.log.road = set.road; if (set.brass) run.brass = true;
    for (const x of set.army.slice().sort(byWorth)) { const p = addPiece(run, x[0]); if (p) p.s = Math.min(MAX_STRENGTH, +x[1]); }
    run.habits = (set.habits || []).slice(); run.uses = Object.assign({}, set.uses); run.log.set = run.army.map(p => p.t + p.s).join(' '); run.log.entry = from === 'walk' ? 'walk' : 'saved';
  }
  const strengthIn = set => set.army.reduce((n, x) => n + +x[1], 0);
  const powerOf = set => set.army.reduce((n, x) => n + WORTH[TYPE[x[0]]] * (1 + +x[1]) / 2, 0);     // only to tell which of a player's past wins left the most
  // The chess set an earlier Old Barn win left, read back from its log: the last game is played through again and its losses are taken off. Which of two like pieces was lost is not on the log, so one that fits the count of pieces weakened and gone is used.
  function setFromLog(log) {
    const L = log && log.ended === 'cleared' && (log.area || 1) === 1 && log.stops && log.stops[log.stops.length - 1]; if (!L || L.kind !== 'dungeon' || L.res !== 'W' || !L.army || !L.fen) return null;
    const line = []; for (const u of L.moves) if (u === 'back') line.splice(-2); else line.push(u);
    const p = E.fromFen(L.fen), took = [], pro = new Set(); let up = 0;
    for (const u of line) {
      const m = E.parse(p, u); if (!m) return null; const f = from(m), t = to(m), mine = p.stm > 0, s = flag(m) === E.FLAG_EP ? t - 8 * p.stm : t;
      if (!mine && p.b[s] > 0) { took.push(pro.has(s) ? 'P' : LET[p.b[s]]); pro.delete(s); }
      if (mine) { const was = pro.delete(f); if (was || promo(m)) pro.add(t); } E.make(p, m);
    }
    up = pro.size; const list = L.army.split(' ').map(x => ({ t: x[0], s: +x[1] })), gone = L.gone == null ? -1 : L.gone, weak = L.weaker == null ? -1 : L.weaker; let best = null;
    (function pick(i, g, w) {                              // every way to spread the losses, until one fits the counts on the log
      if (best) return; if (i === took.length) { if (gone < 0 || (g === gone && w === weak)) best = list.map(x => ({ t: x.t, s: x.s, hit: x.hit })); return; }
      const tried = new Set(); for (const x of list) if (x.t === took[i] && !x.hit && !tried.has(x.s)) {
        tried.add(x.s); x.hit = 1; x.s--; pick(i + 1, g + (x.s ? 0 : 1), w + (x.s ? 1 : 0)); x.s++;
        if (gone >= 0 && gone + weak < took.length) pick(i + 1, g, w); x.hit = 0;       // older rules let a fair trade off
      }
    })(0, 0, 0);
    if (!best) return null;
    for (const x of best.filter(x => x.t === 'P' && !x.hit).sort((x, y) => x.s - y.s).slice(0, up)) x.s = Math.min(MAX_STRENGTH, x.s + 1);
    const uses = {}, add = (k, n) => { uses[k] = (uses[k] || 0) + n; }, kit = log.kit || []; if ((log.road || 1) === 1) add('takeback', USES); if (kit.includes('habit')) add('danger', USES);
    for (const s of log.stops) { if (/^habit:/.test(s.reward || '')) add(s.reward.slice(6), USES); for (const u of s.used || []) add(u.split(' ')[0], -1); }
    const habits = (L.habits || '').split(' ').filter(Boolean), out = {}; for (const k of habits) out[k] = uses[k] == null ? USES : Math.max(0, uses[k]);
    const n = {}, army = best.filter(x => x.s > 0).map(x => x.t + x.s).sort(byWorth).filter(x => (n[x[0]] = (n[x[0]] || 0) + 1) <= FULL[x[0]]);
    return army.length ? { army, habits, uses: out, brass: kit.includes('band'), road: log.road || 1, level: levelOf(log), n: log.n } : null;
  }
  const addHabit = (run, k) => { if (!run.habits.includes(k)) run.habits.push(k); run.uses[k] = (run.uses[k] || 0) + USES; };
  function addPiece(run, t) { if (!room(run, t)) return null; const p = { id: run.nextId++, t, s: run.brass ? 2 : 1 }; run.army.push(p); return p; }
  const canGrow = run => run.army.filter(p => p.s < MAX_STRENGTH);
  const grow = p => { if (p.s >= MAX_STRENGTH) return false; p.s++; return true; };

  // ---- the map: places[row][lane] = { id, row, lane, kind, enc, pay, next: [lanes in the next row] } ----
  const PATTERNS = [[[0, 1], [1, 2], [2]], [[0], [0, 1], [1, 2]], [[0, 1], [1], [1, 2]], [[0, 1], [1, 2], [2]], [[0], [0, 1, 2], [2]]];   // never crossing
  function makeMap(run) {
    const A = AREAS[run.area]; for (;;) { const places = draw(run, A); if (A.paths !== 'slant' || places[0].some(p => gentle(places, p))) return places; }
  }
  const SLANT = [[1], [0, 2], [1]];
  const gentle = (M, p) => p.kind !== 'hard' && (p.row === M.length || p.next.some(l => gentle(M, M[p.row][l])));      // a way on from here with no hard fight
  function draw(run, A) {
    const places = [], slant = A.paths === 'slant'; let before = null, pat = -1;
    for (let r = 0; r < A.rows; r++) {
      let kinds; do kinds = shuffle(run, ['easy', 'hard', 'puzzle']); while (before && kinds.some((k, i) => k === 'puzzle' && before[i] === k)); before = kinds;
      let q; do q = int(run, PATTERNS.length); while (q === pat); pat = q;
      const minor = int(run, 2) ? 'N' : 'B', ways = slant ? SLANT : PATTERNS[q];
      places.push(kinds.map((kind, lane) => ({ id: r * 3 + lane + 1, row: r + 1, lane, kind, enc: kind === 'puzzle' ? 0 : int(run, A[kind][r].length), minor, next: r < A.rows - 1 ? ways[lane].slice() : [] })));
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
    const A = AREAS[run.area], pay = (A.pay || PAY)[p.kind], hand = LEVELS[levelOf(run)].skill, e = p.kind === 'puzzle' ? null : p.kind === 'dungeon' ? A.dungeon[game || 0] : A[p.kind][p.row - 1][p.enc];
    return { kind: p.kind, enc: e ? e[0] : 'bench', enemy: e ? e[1] : '', skill: e ? hand ? hand[e[1 + run.road]] : e[1 + run.road] : 0, limit: p.kind === 'dungeon' ? LIMIT_DUNGEON : LIMIT, str: pay.str, either: !!A.either, cards: cardsAt(run, pay.cards.map(c => c === 'minor' ? p.minor || 'N' : c)).filter(c => !A.either || c !== 'strength') };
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
    run.fight = { start: s.fen, fen: s.fen, ids: s.ids, prom: {}, lost: [], caps: [0], mv: 0, line: [], reps: { [E.key(E.fromFen(s.fen))]: 1 }, limit: info.limit, on: {}, prev: null, over: null, last: null, tally: { promote: 0, fork: 0, bishop: 0, castle: 0, pin: 0, queen: 0 }, aid: false, t: now || 0 };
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
    const pinned = mine && cv && cv !== -E.K && !E.inCheck(p, -1) && (() => { const q = E.clone(p); q.b[cs] = 0; return E.inCheck(q, -1); })();     // it could not step off the line to its own king
    if (cv) delete F.ids[cs];
    if (mine) { const id = F.ids[f]; delete F.ids[f]; if (id) { F.ids[t] = id; if (promo(m)) F.prom[id] = LET[promo(m)]; } if (ev.castle) { const r = F.ids[ev.castle.from]; delete F.ids[ev.castle.from]; if (r) F.ids[ev.castle.to] = r; } }
    E.make(p, m); F.fen = E.toFen(p); F.line.push(u); F.last = [f, t]; F.t = now || 0; L.moves.push(u);
    if (mine && F.tally) {
      const T = F.tally; if (ev.promo) T.promote++; if (ev.castle) T.castle = 1; if (ev.cap && ev.piece === 'B') T.bishop++; if (pinned) T.pin = (T.pin || 0) + 1; if (ev.cap && ev.cap.t === 'Q') T.queen = (T.queen || 0) + 1;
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
    if (F.over.r === 'W' && F.tally) L.marks = { promote: F.tally.promote, fork: F.tally.fork, bishop: F.tally.bishop ? 1 : 0, castle: F.tally.castle || 0, trade: trades, plain: F.aid ? 0 : 1, pin: F.tally.pin || 0, queen: F.tally.queen || 0 };
    if (F.over.r === 'L') end(run, 'lost', now);
  }
  // What a run has earned so far, read from its log. earned() is one place or dungeon game; timberOf() is the whole run.
  const careOf = (s, area) => s.kind !== 'puzzle' && s.lost === 0 ? woodOf(area).care : 0;
  const earned = (s, area) => { if (!s || s.res !== 'W') return 0; const T = woodOf(area || 1); return T.place + (s.kind === 'dungeon' ? T.game : 0) + careOf(s, area || 1); };
  function timberOf(log) { const T = woodOf(log.area || 1); let t = 0; for (const s of log.stops) t += earned(s, log.area); return t + (log.ended === 'cleared' ? T.clear : 0) + (log.lesson && log.lesson.ok ? T.sound : 0); }
  // The same, line by line, for the page: [kind, how many, timber]
  function timberLines(log) {
    const T = woodOf(log.area || 1), w = log.stops.filter(s => s.res === 'W'), a = w.filter(s => s.kind !== 'dungeon').length, d = w.length - a, c = w.filter(s => careOf(s, log.area || 1)).length, l = [];
    if (a) l.push(['place', a, a * T.place]); if (d) l.push(['game', d, d * (T.place + T.game)]); if (c) l.push(['care', c, c * T.care]); if (log.ended === 'cleared') l.push(['clear', 1, T.clear]); if (log.lesson && log.lesson.ok) l.push(['sound', 1, T.sound]); return l;
  }
  function marksOf(log) {
    const m = {}, add = (k, n) => { if (n) m[k] = (m[k] || 0) + n; };
    for (const s of log.stops) {
      if (s.res !== 'W') continue; if (s.kind === 'puzzle') { if (s.boards && s.boards.length === 3 && s.boards.every(b => b.ok)) add('bench', 1); continue; }
      for (const k in s.marks || {}) add(k, s.marks[k]);
      if (s.how === 'mate') add('mate', 1); if (s.lost === 0) add('whole', 1); if (s.mv <= SWIFT) add('swift', 1); if (s.kind === 'hard') add('hard', 1); if (s.kind === 'dungeon') add(log.area === 2 ? 'pit' : 'keeper', 1);
    }
    if (log.ended === 'cleared') { if (log.area !== 2) add('clear', 1); else if (log.entry === 'walk') add('through', 1); } if (log.lesson && log.lesson.ok) add('sound', 1); return m;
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
    run.reward = info.either ? { cards: ['strength'].concat(cards), str: 0, of: 0, give: info.str, either: true } : { cards, str: info.str, of: info.str }; toReward(run);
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
    if (card === 'strength') { curLog(run).reward = card; run.notes = null; const n = run.reward.give || 1; run.reward = { cards: [], str: n, of: n, extra: true, either: run.reward.either }; toReward(run); return true; }   // strength, on pieces of your choice
    if (card.startsWith('habit:')) addHabit(run, card.slice(6));
    else if (!addPiece(run, card)) return false;
    curLog(run).reward = card; run.notes = null; nextStop(run); return true;
  }

  // ---- puzzle stop: 3 boards, 2 tries each, 2 to pass ----
  function startPuzzle(run, now) {
    run.notes = null;
    const all = root.WP_PUZZLES[AREAS[run.area].puzzles || 'stop2'].map(p => p.id), mine = run.seenPuzzles.filter(i => all.includes(i)), first = mine.length === 0;
    let pool = all.filter(i => !mine.includes(i));
    if (pool.length < 3) { const last = mine.slice(-3).filter(i => !pool.includes(i)); run.seenPuzzles = run.seenPuzzles.filter(i => !all.includes(i)).concat(last); pool = all.filter(i => !last.includes(i)); }
    if (first) pool = pool.slice(0, 4);                   // the easiest ones on the first visit
    const ids = shuffle(run, pool).slice(0, 3).sort((a, b) => all.indexOf(a) - all.indexOf(b));
    run.seenPuzzles = run.seenPuzzles.concat(ids);
    run.phase = 'puzzle'; run.puzzle = { ids, i: 0, tries: 0, ok: [], shown: false, t: now || 0 };
    run.log.stops.push({ stop: run.stop, kind: 'puzzle', enc: 'bench', boards: [], res: '' });
  }
  const puzzleNow = run => root.WP_PUZZLES.stop2.concat(root.WP_PUZZLES.coppice).find(p => p.id === run.puzzle.ids[run.puzzle.i]);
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

  root.WP_GAME = { LEVELS, MEDIUM, levelOf, levelOpen, bestOpen, setPlays, ITEMS, MARKS, TIMBER, woodOf, setOf, setFromLog, strengthIn, powerOf, LIMIT, LIMIT_DUNGEON, costOf, maxOf, earned, timberOf, timberLines, marksOf, marksWon, AREAS, PAY, HABITS, USES, FULL, countOf, room, cardsAt, tidyOffer, usesOf, isOn, looseNow, noUse, spend, MAX_STRENGTH, newRun, setup, fairStart, startFight, startPuzzle, move, takeBack, canTakeBack, leaveFight, offer, growPiece, takeReward, addPiece, addHabit, canGrow, grow, puzzleNow, tryPuzzle, nextPuzzle, leavePuzzle, makeMap, placeAt, rowsOf, gamesOf, options, go, infoOf, inDungeon, gameNo, stopInfo, skillOf, pos, end, rnd, sameAnswer };
})(typeof self !== 'undefined' ? self : globalThis);
