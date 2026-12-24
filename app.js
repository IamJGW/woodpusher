// Woodpusher: the screens and what happens when you tap. Rules are in game.js, thinking in engine.js and lesson.js, words in words.js.
(function () {
  'use strict';
  const E = WP_ENGINE, G = WP_GAME, A = WP_ART, W = WP_WORDS, U = W.ui, LS = W.lesson, { Board, mini, wait } = WP_BOARD;
  const root = document.getElementById('app'), now = () => Date.now();
  const fill = (t, s) => t.replace(/\{(\w+)\}/g, (_, k) => s && s[k] != null ? s[k] : '');
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const name = t => W.pieces[t] || '';
  const $ = (s, r) => (r || root).querySelector(s), $$ = (s, r) => [...(r || root).querySelectorAll(s)];
  const btn = (id, text, cls) => '<button class="btn ' + (cls || '') + '" data-a="' + id + '">' + esc(text) + '</button>';

  // ---- state. Everything needed to carry on is in S, saved after every change. ----
  const fresh = () => ({ v: 2, rev: 0, screen: 'title', prof: { knows: false, pro: 0, proDone: false, test: null, road2: false, road: 1, runs: 0, best: 0, seen: {}, cleared: {}, tint: true, loose: true, puzzles: [] }, run: null, logs: [], opens: [] });
  let S = fresh(), stamp = 0, touched = false, B = null;       // stamp changes with every screen, so late answers are dropped
  const save = soon => { touched = true; WP_STORE.save(S, soon); };

  // ---- thinking, in a worker where there is one ----
  const think = (() => {
    let w = null, n = 0; const open = new Map();
    const here = d => new Promise(r => setTimeout(() => r(WP_JOB(d)), 20));
    const drop = () => { if (w) { w.terminate(); w = null; } open.forEach((o, id) => { open.delete(id); here(o.d).then(o.r); }); };
    try { w = new Worker('worker.js'); w.onmessage = e => { const o = open.get(e.data.id); if (!o) return; open.delete(e.data.id); clearTimeout(o.t); if (e.data.err) { console.error(e.data.err); here(o.d).then(o.r); } else o.r(e.data.ok); }; w.onerror = e => { console.warn('worker off', e.message || ''); drop(); }; } catch (e) { w = null; }
    const ask = (op, a) => { const d = Object.assign({ op, id: ++n }, a); if (!w) return here(d); return new Promise(r => { const o = { d, r, t: setTimeout(drop, op === 'lesson' ? 30000 : 8000) }; open.set(d.id, o); w.postMessage(d); }); };
    ask.worker = () => !!w; return ask;
  })();

  // ---- small pieces of html ----
  const says = (p, left) => esc(fill(U.strengthOf, { piece: name(p.t), left: left == null ? p.s : left, max: G.MAX_STRENGTH }));
  const unit = (p, cls, o) => '<div class="unit' + (cls ? ' ' + cls : '') + '" data-id="' + p.id + '" role="img" aria-label="' + says(p) + '">' + A.piece(p.t, 'w', Object.assign({ strength: p.s }, o)) + A.pips(p.s, G.MAX_STRENGTH) + '</div>';
  const strip = done => '<div class="stripbox">' + WP_MAP.strip(modelOf(S.run, done)) + '</div>';
  const bar = done => '<header class="bar">' + strip(done) + '<button class="iconbtn" data-a="menu">' + esc(U.menu) + '</button></header>';
  const placeText = (area, stop) => { const n = G.AREAS[area].rows; return stop > n ? fill(U.placeDungeon, { name: W.areas[area].dungeonAt, i: stop - n }) : fill(U.placeRow, { i: stop, n }); };
  const wordsAt = info => info.kind === 'dungeon' ? W.foes[info.enc] : W.places[info.enc];
  // the run as the map picture needs it: which places are walked, open now, still ahead, or shut
  function modelOf(run, done) {
    const rows = G.rowsOf(run), open = new Set(G.options(run).map(p => p.id)), reach = new Set(), inD = G.inDungeon(run);
    let front = run.stop === 0 ? run.map[0].map(p => p.id) : run.stop > rows ? [] : [run.at];
    for (let r = Math.max(0, run.stop - 1); r < rows && front.length; r++) { const nx = []; for (const id of front) { reach.add(id); for (const l of G.placeAt(run, id).next) { const q = run.map[r + 1][l].id; if (!nx.includes(q)) nx.push(q); } } front = nx; }
    const here = run.path[run.path.length - 1];
    return { area: run.area, path: run.path.slice(), rows: run.map.map(row => row.map(p => ({ id: p.id, kind: p.kind, next: p.next, label: U[p.kind + 'Name'] + ': ' + W.places[G.infoOf(run, p).enc].name,
      state: run.path.includes(p.id) ? (p.id === here && !inD ? 'now' : 'done') : open.has(p.id) ? 'open' : reach.has(p.id) ? 'ahead' : 'shut' }))),
      dungeon: { id: 0, state: inD ? 'now' : open.has(0) ? 'open' : 'ahead', games: G.gamesOf(run), won: inD ? G.gameNo(run) - (done ? 0 : 1) : 0, label: U.dungeonName + ': ' + W.areas[run.area].dungeon } };
  }
  const noteText = n => fill({ weaker: U.weaker, gone: U.gone, fair: U.fairTrade, won: U.keptWhole, promotedBack: U.promotedBack, promotedFull: U.promotedFull }[n.k], { piece: name(n.t), left: n.left });
  const NUM = ['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  function listOf(army) {                                     // 'NBPPP' -> 'A knight, a bishop and three pawns.'
    const c = [...'QRBNP'].map(t => [t, army.split(t).length - 1]).filter(x => x[1]).map(([t, n]) => NUM[n] + ' ' + name(t) + (n > 1 ? 's' : ''));
    const s = c.length > 1 ? c.slice(0, -1).join(', ') + ' and ' + c[c.length - 1] : c[0]; return s[0].toUpperCase() + s.slice(1) + '.';
  }
  function show(cls, html) { stamp++; if (B && B.close) B.close(); B = null; root.innerHTML = '<main class="screen ' + cls + ' fx-in">' + html + '</main>'; return stamp; }
  function say(text, kind) { const m = $('.msg'); if (!m) return; m.className = 'msg ' + (kind || 'turn'); m.firstElementChild.textContent = text; }
  const once = k => { if (S.prof.seen[k]) return false; S.prof.seen[k] = 1; return true; };
  const army = extra => '<div class="army">' + S.run.army.map(p => unit(p, extra ? extra(p) : '')).join('') + '</div>';
  const savedLine = () => ({ account: U.saveAccount, device: U.saveDevice, none: U.saveNone })[WP_STORE.mode()];

  // ---- a sheet over the screen ----
  function sheet(html, acts) {
    closeSheet(); const m = $('.screen'); m.insertAdjacentHTML('beforeend', '<div class="scrim" data-a="shut"></div><div class="sheet fx-sheet" role="dialog" aria-modal="true">' + html + '</div>'); sheet.acts = acts || {}; sheet.at = now();
  }
  function closeSheet() { $$('.scrim,.sheet').forEach(x => x.remove()); sheet.acts = null; }

  let acts = {};
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || !root.contains(b) || b.disabled) return; const id = b.dataset.a;
    if (sheet.acts && now() - sheet.at < 300) return;          // the tap that opened a sheet must not also press it
    if (id === 'shut') { if (!sheet.acts || !sheet.acts.stay) closeSheet(); return; }
    if (sheet.acts && b.closest('.sheet')) { const f = sheet.acts[id]; if (f) f(b); return; }
    if (id === 'menu') return menu(); if (acts[id]) acts[id](b);
  });

  // ================= front page =================
  function title() {
    S.screen = 'title'; const p = S.prof, first = !p.runs && !p.proDone && !p.knows, on = S.run && !S.run.done;
    const stats = p.runs ? '<div class="stats"><span class="label">' + esc(fill(U.runNo, { n: p.runs })) + '</span>' + (p.best ? '<span class="label">' + esc(p.cleared[1] ? U.clearedTitle : fill(U.best, { place: placeText(1, p.best) })) + '</span>' : '') + '</div>' : '';
    show('title', '<claude-share class="share"></claude-share><div class="heroart">' + A.hero + '</div><div class="head"><h1 class="wordmark">' + esc(U.title) + '</h1><p class="tagline">' + esc(p.runs && canInstall() ? U.install : U.tagline) + '</p>' + stats + '</div><div class="foot">' +
      (on ? btn('go', U.continueRun) : first ? btn('new', p.pro ? U.continueRun : U.newToChess) + btn('know', U.knowChess, 'wood') : btn('start', U.startRun)) +
      '<div class="links"><button class="link" data-a="rules">' + esc(U.rulesTitle) + '</button><button class="link" data-a="world">' + esc(U.world) + '</button><button class="link" data-a="log">' + esc(U.copyLog) + '</button></div></div>');
    acts = { world: () => world(), go: resume, new: () => { S.screen = 'prologue'; save(); prologue(); }, know: testIntro, start: () => p.road2 ? pickRoad('title') : begin(p.road, 'title'), rules, log: copyLog };
    if (p.notice) sheet('<h2>' + esc(U.rulesChangedTitle) + '</h2><p class="sub">' + esc(changed(p.notice)) + '</p><div class="foot flat">' + btn('ok', U.gotIt) + '</div>', { stay: 1, ok: () => { delete p.notice; save(); closeSheet(); } });
  }
  const changed = n => U.rulesChanged.split(/(?<=\.) /).filter(s => (n.closed || !/unfinished/.test(s)) && (n.road2 || !/player's set/.test(s))).join(' ');
  const canInstall = () => { try { return window.self === window.top && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document; } catch (e) { return false; } };
  function pickRoad(from) {
    sheet('<h2>' + esc(U.chooseStart) + '</h2><div class="foot flat">' + [1, 2].map(r => '<button class="pick slim" data-a="r' + r + '"><span class="art">' + A.piece(r === 1 ? 'P' : 'R', 'w') + '</span><span><span class="h3">' + esc(U[r === 1 ? 'startLearner' : 'startPlayer']) + '</span><p class="sub">' + esc(U[r === 1 ? 'startLearnerLine' : 'startPlayerLine']) + '</p></span></button>').join('') + '</div>', { r1: () => begin(1, from), r2: () => begin(2, from) });
  }
  function begin(r, from) {
    fileRun(); const p = S.prof, last = S.run && S.run.log.end; p.runs++; p.road = r;
    S.run = G.newRun({ n: p.runs, road: r, seed: (Math.random() * 4294967296) >>> 0, seenPuzzles: p.puzzles, from, now: now() });
    if (last) S.run.log.gap = Math.round((now() - last) / 1000);  // seconds between the last run's end and this start
    S.screen = 'run';
    save(); resume();
  }
  function fileRun() { if (S.run && !S.run.filed) { if (!S.run.done) G.end(S.run, 'left', now()); S.run.filed = true; S.logs.push(S.run.log); if (S.logs.length > 200) S.logs.shift(); WP_STORE.saveLog(S.run.log); } }

  function resume() {
    const r = S.run; if (!r) return title(); S.screen = 'run'; S.prof.best = Math.max(S.prof.best, r.stop);
    if (r.phase === 'fight') return fight(); if (r.phase === 'puzzle') return puzzle(); if (r.phase === 'puzzleEnd') return puzzleEnd();
    if (r.phase === 'grow') return strengthen(); if (r.phase === 'reward') return reward(); if (r.phase === 'loss') return loss(); if (r.phase === 'cleared') return cleared(); if (r.phase === 'map') return map(); return G.inDungeon(r) ? gate() : stop();
  }

  // ================= menu, rules, log =================
  function menu() {
    const on = S.run && !S.run.done && S.screen === 'run';
    sheet('<h2>' + esc(U.menu) + '</h2><p class="sub">' + esc(savedLine()) + '</p><div class="foot flat">' + btn('rules', U.rulesTitle, 'quiet') + btn('log', U.copyLog, 'quiet') + (S.screen !== 'prologue' ? btn('pro', U.prologueAgain, 'quiet') : '') + (on ? btn('leave', U.abandon, 'quiet') : '') + btn('home', U.toTitle, 'quiet') + btn('shut', U.close) + '</div>',
      { rules, log: copyLog, home: () => { S.screen = 'title'; save(); title(); }, pro: () => { S.prof.pro = 0; S.prof.back = S.screen === 'run'; S.screen = 'prologue'; save(); prologue(); },
        leave: () => sheet('<h2>' + esc(U.abandonSure) + '</h2><div class="foot flat">' + btn('yes', U.abandon) + btn('shut', U.back, 'quiet') + '</div>', { yes: () => { G.end(S.run, 'left', now()); fileRun(); S.run = null; S.screen = 'title'; save(true); title(); } }) });
  }
  function rules() { sheet('<h2>' + esc(U.rulesTitle) + '</h2><ul class="rules">' + U.rules.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul><div class="foot flat">' + btn('shut', U.gotIt) + '</div>', {}); }
  function logText() {
    const all = S.logs.concat(S.run && !S.run.filed ? [S.run.log] : []), d = t => t ? new Date(t).toISOString().slice(0, 16).replace('T', ' ') : '-';
    const head = all.map(l => 'run ' + l.n + ' set ' + (l.road === 2 ? 'player' : 'learner') + ' | began ' + d(l.start) + ' from ' + (l.from || '-') + (l.gap != null ? ' ' + l.gap + 's after the last run' : '') + ' | ' + (l.ended || 'still on') + (l.at ? ' at place ' + l.at : '') + ' | cleared ' + cleared3(l) + (l.lesson ? ' | lesson: ' + l.lesson.claim + ', replay ' + (l.lesson.tries.length ? (l.lesson.ok ? 'found' : 'not found') : 'skipped') : ''));
    return 'Woodpusher log, version 3\nopened: ' + S.opens.map(d).join(', ') + '\n' + head.join('\n') + '\n\n' + JSON.stringify(all);
  }
  const cleared3 = l => l.stops.filter(s => s.res === 'W' || (s.res === 'D' && s.kind !== 'dungeon')).map(s => s.stop).filter((x, i, a) => a.indexOf(x) === i).join(',') || 'none';
  async function copyLog() {
    const t = logText(); let ok = false; const tk = stamp;
    try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { ok = false; } if (tk !== stamp) return;
    sheet('<h2>' + esc(ok ? U.copied : U.copyFailed) + '</h2><p class="sub">' + esc(ok ? U.logLine : U.logByHand) + '</p><textarea id="logtext" class="logbox" readonly></textarea><div class="foot flat">' + (ok ? '' : btn('again', U.copyLog, 'quiet')) + btn('shut', U.close) + '</div>', { again: copyLog });
    $('.logbox').value = t;
  }

  // ================= a board you can move on. Used by fights, puzzles, the first lessons and the replay. =================
  // o: pos() the position, move(uci) called with a legal move, live() may the player move now, base() marks always shown, legal() own move list, idle(), hint
  function handle(el, o) {
    let sel = -1, legal = []; const b = new Board(el, { strength: o.strength, selected: () => sel, canDrag: s => o.live() && o.pos().b[s] > 0, tap, drop });
    const list = () => o.legal ? o.legal() : E.moves(o.pos());
    function paint() { const m = o.base ? o.base() : {}; if (sel >= 0) { m.sel = [sel]; const p = o.pos(); m.dot = legal.filter(x => !p.b[E.to(x)] && E.flag(x) !== E.FLAG_EP).map(E.to); m.ring = legal.filter(x => p.b[E.to(x)] || E.flag(x) === E.FLAG_EP).map(E.to); } b.marks(m); b.loose(o.loose ? o.loose() : []); }
    function pickUp(s) { sel = s; legal = list().filter(m => E.from(m) === s); const p = o.pos(), t = E.LET[p.b[s]]; if (!legal.length) { o.say(E.inCheck(p, 1) || E.pseudo(p).some(m => E.from(m) === s) ? U.cantMoveCheck : U.cantMoveBlocked, 'warn'); } else if (o.hints !== false) o.say(legal.some(m => E.flag(m) === E.FLAG_CASTLE) ? W.pieceHint.castle : W.pieceHint[t], 'turn'); paint(); }
    function clear(quiet) { sel = -1; legal = []; paint(); if (!quiet && o.idle) o.idle(); }
    function tap(s, when, was) {
      if (!o.live()) return; const p = o.pos(), c = p.b[s];
      if (when === 'down') { if (c > 0 && s !== sel) pickUp(s); return; }
      if (c > 0) { if (s === was) clear(); return; }
      if (sel < 0) { if (c < 0) o.say(W.pieceHint[E.LET[-c]], 'turn'); return; } go(sel, s);
    }
    function drop(a, s) { if (!o.live()) return; if (sel !== a) pickUp(a); if (o.pos().b[s] > 0) return; go(a, s); }
    function go(a, s) {
      const ms = legal.filter(m => E.to(m) === s);
      if (!ms.length) { if (E.pseudo(o.pos()).some(m => E.from(m) === a && E.to(m) === s)) o.say(U.cantMoveCheck, 'warn'); else clear(); return; }
      if (ms.length > 1 && E.promo(ms[0])) return sheet('<h2>' + esc(U.pickPromotion) + '</h2><div class="promos">' + ['Q', 'R', 'B', 'N'].map(t => '<button class="promo" data-a="p' + t + '"><span class="art">' + A.piece(t, 'w') + '</span>' + esc(name(t)) + '</button>').join('') + '</div>',
        Object.fromEntries(['Q', 'R', 'B', 'N'].map(t => ['p' + t, () => { closeSheet(); send(ms.find(m => E.LET[E.promo(m)] === t)); }])));
      send(ms[0]);
    }
    function send(m) { sel = -1; legal = []; b.marks(o.base ? o.base() : {}); o.move(E.uci(m)); }
    B = b; return { b, paint, clear, drop: () => { sel = -1; legal = []; } };
  }
  // what a plain move does to the picture, for boards outside a fight
  function eventOf(p, m) { const f = E.from(m), t = E.to(m), ep = E.flag(m) === E.FLAG_EP, cs = ep ? t - 8 * p.stm : t; return { from: f, to: t, mine: p.stm > 0, cap: p.b[cs] && E.flag(m) !== E.FLAG_CASTLE ? { sq: cs, t: E.LET[Math.abs(p.b[cs])] } : null, castle: E.flag(m) === E.FLAG_CASTLE ? (t > f ? { from: t + 1, to: t - 1 } : { from: t - 2, to: t + 1 }) : null, promo: E.promo(m) ? E.LET[E.promo(m)] : null }; }

  // ================= first lessons =================
  function prologue() {
    S.screen = 'prologue'; const all = W.prologue, i = Math.min(S.prof.pro, all.length - 1), z = all[i]; let p = E.fromFen(z.fen), busy = false, done = false;
    const tk = show('prologue', '<header class="bar"><span class="label">' + esc(fill(U.prologueN, { i: i + 1, n: all.length })) + '</span><button class="iconbtn" data-a="menu">' + esc(U.menu) + '</button></header><div class="board"></div><div class="card talk"><p class="say" aria-live="polite">' + esc(z.text) + '</p></div><div class="grow"></div><div class="foot">' + btn('next', i < all.length - 1 ? U.next : S.prof.back ? U.continueRun : U.firstFight, 'off') + '<div class="links"><button class="link" data-a="again">' + esc(U.startOver) + '</button><button class="link" data-a="skip">' + esc(U.skip) + '</button></div></div>');
    const g = z.goal, goalSq = g.type === 'reach' ? E.sqNum(g.sq) : -1, talk = (t, k) => { const s = $('.say'); s.textContent = t; s.className = 'say ' + (k || ''); };
    const legal = () => E.moves(p).filter(m => Math.abs(p.b[E.to(m)]) !== E.K);
    const base = () => { const m = {}; if (goalSq >= 0 && !done) { m.goal = [goalSq]; if (p.b[goalSq]) m.has = [goalSq]; } const c = E.inCheck(p, 1) ? p.wk : E.inCheck(p, -1) ? p.bk : -1; if (c >= 0) m.check = [c]; return m; };
    const h = handle($('.board'), { pos: () => p, live: () => !busy && !done, base, legal, hints: false, say: t => talk(t, 'warn'), idle: () => talk(z.text), move: async u => {
      busy = true; const m = legal().find(x => E.uci(x) === u), before = p, q = E.after(p, m), ev = eventOf(p, m); q.stm = 1; q.ep = -1; p = q; talk(z.text); await h.b.play(ev, p); if (tk !== stamp) return;
      const chk = E.inCheck(p, -1); let ok = false; const bl = E.clone(p); bl.stm = -1;
      if (g.type === 'reach') ok = p.b[goalSq] === E.LET.indexOf(g.piece); else if (g.type === 'captureAll') ok = E.army(p, -1) === 0; else if (g.type === 'check') ok = chk; else if (g.type === 'escape') ok = !E.inCheck(p, 1); else ok = chk && !E.moves(bl).length;
      if (ok) { done = true; h.paint(); if (g.type === 'mate') h.b.fx(p.bk, 'fx-topple'); talk(z.done, 'good'); const b = $('[data-a=next]'); b.classList.remove('off'); b.classList.add('fx-beckon'); if (i === all.length - 1) { S.prof.proDone = true; save(); } return; }
      if (g.type === 'mate') { h.paint(); await wait(500); if (tk !== stamp) return; p = before; h.b.set(p); talk(U.notYet, 'warn'); }
      busy = false; h.paint();
    } });
    h.b.set(p); h.paint();
    const end = () => { S.prof.proDone = true; if (S.prof.back && S.run) { S.prof.back = false; save(); resume(); } else begin(1, 'prologue'); };
    acts = { next: () => { if (i < all.length - 1) { S.prof.pro = i + 1; save(); prologue(); } else end(); }, again: prologue, skip: end };
  }

  // ================= five boards for people who know the moves =================
  function testIntro() {
    show('title', '<div class="heroart">' + A.hero + '</div><div class="head"><h2>' + esc(U.startPlayer) + '</h2><p class="tagline">' + esc(U.testIntro) + '</p></div><div class="foot">' + btn('go', U.testStart) + btn('road1', U.startLearner, 'wood') + '<div class="links"><button class="link" data-a="back">' + esc(U.back) + '</button></div></div>');
    acts = { go: () => { S.prof.test = { i: 0, ok: [] }; S.screen = 'test'; save(); test(); }, road1: () => { S.prof.knows = true; begin(1, 'title'); }, back: title };
  }
  function test() {
    S.screen = 'test'; const T = S.prof.test, all = WP_PUZZLES.placement;
    if (!T) return title();
    if (T.i >= all.length) {
      const n = T.ok.filter(Boolean).length, pass = n >= 4; S.prof.knows = true; if (pass) S.prof.road2 = true; S.prof.testDone = { n, moves: T.moves }; save();
      show('title', '<div class="heroart">' + A.hero + '</div><div class="head"><h2>' + esc(pass ? U.startPlayer : U.startLearner) + '</h2><p class="tagline">' + esc(fill(pass ? U.testPass : U.testFail, { n })) + '</p></div><div class="foot">' + btn('go', U.startRun) + '</div>');
      acts = { go: () => { S.prof.test = null; begin(pass ? 2 : 1, 'test'); } }; return;
    }
    quiz(all[T.i], { head: fill(U.testN, { i: T.i + 1 }), tries: 1, answer: (u, ok) => { T.ok.push(ok); (T.moves = T.moves || []).push(all[T.i].id + ':' + u); T.shown = true; save(); }, next: () => { T.i++; T.shown = false; save(); test(); }, shown: T.shown, right: T.ok[T.i] });
  }

  // one puzzle board, for the test and for stop 2
  function quiz(z, o) {
    const p0 = E.fromFen(z.fen), sol = E.parse(p0, z.solution), end = E.after(p0, sol); let p = p0, busy = false, shut = !!o.shown;
    const tk = show('quiz', (o.bar || '<header class="bar"><span class="label">' + esc(o.head) + '</span><button class="iconbtn" data-a="menu">' + esc(U.menu) + '</button></header>') + '<div class="board"></div><div class="card talk"><p class="lead">' + esc(o.head) + '</p><p class="say" aria-live="polite"></p></div><div class="grow"></div><div class="foot">' + btn('next', U.next, 'off') + '</div>');
    const talk = (lead, t, k) => { $('.lead').textContent = lead; const s = $('.say'); s.textContent = t; s.className = 'say ' + (k || ''); };
    const ask = () => o.used ? talk(U.puzzleWrongFirst, z.nudge) : talk(o.head, z.ask);
    const base = () => { const m = {}, c = E.inCheck(p, 1) ? p.wk : E.inCheck(p, -1) ? p.bk : -1; if (c >= 0) m.check = [c]; if (p === end) m.last = [E.from(sol), E.to(sol)]; return m; };
    const finish = right => { shut = true; p = end; talk(right ? U.puzzleRight : o.tries === 1 ? U.testWrong : U.puzzleWrongSecond, z.why, right ? 'good' : 'warn'); h.paint(); if (!E.moves(end).length && E.inCheck(end, -1)) h.b.fx(end.bk, 'fx-topple'); $('[data-a=next]').classList.remove('off'); };
    const h = handle($('.board'), { pos: () => p, live: () => !busy && !shut, base, hints: false, say: t => talk(o.head, t, 'warn'), idle: ask, move: async u => {
      busy = true; const m = E.parse(p, u), right = G.sameAnswer(u, z.solution), q = E.after(p, m); o.answer(u, right);
      await h.b.play(eventOf(p, m), q); if (tk !== stamp) return;
      if (right) { busy = false; return finish(true); }
      p = q; h.paint(); await wait(520); if (tk !== stamp) return; p = p0; h.b.set(p0);
      o.used = (o.used || 0) + 1; if (o.used < o.tries) { ask(); busy = false; h.paint(); return; }
      talk(o.tries === 1 ? U.testWrong : U.puzzleWrongSecond, ''); h.paint(); await wait(450); if (tk !== stamp) return; await h.b.play(eventOf(p0, sol), end); if (tk !== stamp) return; busy = false; finish(false);
    } });
    h.b.set(shut ? end : p0); if (shut) finish(o.right); else { ask(); h.paint(); }
    acts = { next: o.next };
  }

  // ================= the map =================
  function map() {
    const r = S.run, area = W.areas[r.area], opts = G.options(r), first = !r.stop; let pick = -1;
    show('mapview', bar() + '<p class="maphint">' + esc(first ? U.mapHintFirst : opts[0].kind === 'dungeon' ? U.mapHintKeep : U.mapHint) + '</p><div class="map">' + WP_MAP.draw(modelOf(r)) + '</div><section class="placecard none" aria-live="polite"></section>');
    const card = (cls, html, go) => { const c = $('.placecard'); c.className = 'placecard ' + cls; void c.offsetWidth; c.classList.add('fx-card'); c.innerHTML = '<div class="what">' + html + '</div>' + (go ? '<button class="btn" data-a="walk">' + esc(U.walkHere) + '</button>' : ''); };
    const lineOf = p => { const i = G.infoOf(r, p); return p.kind === 'dungeon' ? fill(U.dungeonWaits, { n: cap(NUM[G.gamesOf(r)]) }) : fill(W.places[i.enc].line, { list: i.enemy ? listOf(i.enemy) : '' }); };
    const nameOf = p => p.kind === 'dungeon' ? area.dungeon : W.places[G.infoOf(r, p).enc].name, tok = k => k === 'dungeon' ? 'keep' : k;
    function look(id) {
      const p = id ? G.placeAt(r, id) : { id: 0, kind: 'dungeon', row: G.rowsOf(r) + 1 }, can = opts.some(o => o.id === id), st = can ? '' : modelOf(r)[id ? 'rows' : 'dungeon'], k = tok(p.kind); pick = can ? id : -1;
      const state = can ? '' : id ? st[p.row - 1][p.lane].state : st.state, row = '<p class="kindrow">' + WP_MAP.token(k) + (p.kind === 'puzzle' ? '' : '<span class="kind">' + esc(U[p.kind + 'Name']) + '</span>') + '<b class="name">' + esc(nameOf(p)) + '</b></p>';
      const pays = fill({ easy: U.payEasy, hard: U.payHard, puzzle: U.payPuzzle, dungeon: U.payDungeon }[p.kind], { minor: name(p.minor || 'N') });
      card(k, row + '<p class="waits">' + esc(lineOf(p)) + '</p><p class="pays' + (can ? '' : ' plain') + '">' + esc(can ? pays : state === 'ahead' ? U.placeAhead + ' ' + pays : state === 'shut' ? U.placeShut : U.placeDone) + '</p>', can);
      $$('.map .place').forEach(b => b.classList.toggle('aim', +b.dataset.id === id));
    }
    acts = { place: b => look(+b.dataset.id), walk: () => { if (pick < 0 || !G.go(r, pick)) return; save(); enter(); } };
    const news = (r.costNote ? [r.costNote] : []).concat(r.notes ? (r.notesFrom === 'D' ? [U.drawPass] : []).concat(r.notes.map(noteText)) : []);
    if (first || opts[0].kind !== 'dungeon') card('none', '<b class="name">' + esc(area.name) + '</b><p class="waits">' + esc(first ? area.intro : area.line) + '</p>'); else look(0);
    if (news.length) sheet('<div class="news">' + news.map(t => '<p>' + esc(t) + '</p>').join('') + '</div><div class="foot flat">' + btn('ok', U.gotIt) + '</div>', { stay: 1, ok: () => { r.notes = null; r.costNote = null; save(); closeSheet(); } });
  }
  const cap = t => t[0].toUpperCase() + t.slice(1);
  // Arriving at a place. Its teaching card shows the first time that idea comes up; after that you go straight to the board.
  function enter() {
    const r = S.run; if (G.inDungeon(r)) return resume(); const key = W.ideaOf[G.stopInfo(r).enc]; if (S.prof.seen['idea:' + key]) return start(); resume();
  }
  function start() { const r = S.run; r.costNote = null; if (G.stopInfo(r).kind === 'puzzle') { G.startPuzzle(r, now()); S.prof.puzzles = r.seenPuzzles; } else G.startFight(r, now()); S.prof.seen['idea:' + W.ideaOf[G.stopInfo(r).enc]] = 1; save(); resume(); }
  const ideaCard = idea => '<div class="card idea"><div class="mini-board"></div><div><h3>' + esc(idea.title) + '</h3><p class="sub">' + esc(idea.text) + '</p></div></div>';

  // ================= a place on the map, before the board =================
  function stop() {
    const r = S.run, info = G.stopInfo(r), puz = info.kind === 'puzzle', idea = W.ideas[W.ideaOf[info.enc]], at = W.places[info.enc];
    show('stopview', bar() + '<div class="pad head"><h2>' + esc(at.name) + '</h2><p class="sub">' + esc(puz ? U.puzzleIntro : fill(at.line, { list: listOf(info.enemy) })) + '</p></div>' + ideaCard(idea) + '<div class="grow"></div><p class="label yours">' + esc(U.army) + '</p>' + army() + '<div class="foot">' + btn('go', puz ? U.boards : U.fight) + '</div>');
    mini($('.mini-board'), idea); acts = { go: start };
  }
  // ================= the dungeon door, before each full game =================
  function gate() {
    const r = S.run, info = G.stopInfo(r), foe = W.foes[info.enc], idea = W.ideas[W.ideaOf[info.enc]], drawn = r.notesFrom === 'D' && r.notes;
    show('gateview', bar() + '<div class="gatepic">' + WP_MAP.dungeon() + '</div><div class="who"><div class="face">' + WP_MAP.foe(info.enc) + '</div><div class="names"><span class="label">' + esc(fill(U.dungeonGame, { i: G.gameNo(r), n: G.gamesOf(r) })) + '</span><h2>' + esc(foe.name) + '</h2><p class="sub">' + esc(foe.title) + '</p></div></div><div class="card says fx-say">' + esc(drawn ? U.drawBoss : fill(foe.before, { list: listOf(info.enemy) })) + '</div>' + (drawn && r.notes.length ? '<div class="card dark notes">' + r.notes.map(n => '<p>' + esc(noteText(n)) + '</p>').join('') + '</div>' : ideaCard(idea)) + '<div class="grow"></div><p class="label yours">' + esc(U.army) + '</p>' + army() + '<div class="foot">' + btn('go', U.gameStart) + '</div>');
    if ($('.mini-board')) mini($('.mini-board'), idea); acts = { go: start };
  }
  // ================= the world: areas cleared, open and still to come =================
  function world(opened) {
    S.screen = 'title'; const p = S.prof, done = p.cleared[1];
    const one = (n, cls, pic, tag, title, text, more) => '<article class="areacard ' + cls + '"><div class="pic">' + WP_MAP.thumb(pic) + '</div><div class="body"><div class="toprow"><span class="label">' + esc(fill(U.areaN, { n })) + '</span>' + (tag ? '<span class="tag">' + esc(tag) + '</span>' : '') + '</div>' + (title ? '<h3>' + esc(title) + '</h3>' : '') + '<p class="sub">' + esc(text) + '</p>' + (more || '') + '</div></article>';
    show('world', '<header class="bar"><h2>' + esc(U.world) + '</h2><button class="iconbtn" data-a="close">' + esc(U.close) + '</button></header><p class="maphint">' + esc(U.worldLine) + '</p><div class="areas">' + one(1, '', 1, done ? U.areaCleared : '', W.areas[1].name, done ? W.areas[1].cleared : W.areas[1].line, btn('walk1', S.run && !S.run.done ? U.continueRun : U.areaHere)) + (done ? one(2, 'sketch' + (opened ? ' fx-open' : ''), 2, U.areaSketch, W.areas[2].name, W.areas[2].line, '<p class="soon">' + esc(W.areas[2].soon) + '</p>') : one(2, 'shut', 'shut', '', '', W.areas.later)) + one(3, 'shut', 'shut', '', '', W.areas.later) + '</div>');
    acts = { close: () => title(), walk1: () => S.run && !S.run.done ? resume() : p.road2 ? pickRoad('world') : begin(1, 'world') };
  }

  // ================= a fight =================
  function fight() {
    const r = S.run, F = r.fight, info = G.stopInfo(r), foes = info.enemy.split('').sort((a, b) => 'QRBNP'.indexOf(a) - 'QRBNP'.indexOf(b)); let busy = false;
    const has = k => r.habits.includes(k);
    const tk = show('fight', bar() + '<div class="foe"><span class="label"></span><span class="tray"></span><span class="count"></span></div><div class="board"></div><p class="msg turn" aria-live="polite"><span></span></p><div class="army"></div><footer class="acts"></footer>');
    const pos = () => G.pos(r), strengthAt = (s, id) => { const p = r.army.find(x => x.id === (id || F.ids[s])); return p ? { strength: p.s } : {}; };
    const base = () => {
      const p = pos(), m = {}; if (F.last) m.last = F.last.slice(); if (E.inCheck(p, p.stm)) m.check = [p.stm > 0 ? p.wk : p.bk];
      if (has('danger') && S.prof.tint && !F.over) { m.danger = []; for (let s = 0; s < 64; s++) if (E.attacked(p, s, -1)) m.danger.push(s); } return m;
    };
    const loose = () => { if (!has('loose') || !S.prof.loose || F.over) return []; const p = pos(), o = []; for (let s = 0; s < 64; s++) if (p.b[s] > 0 && p.b[s] !== E.K && !E.attackers(p, s, 1).length) o.push(s); return o; };
    const h = handle($('.board'), { pos, strength: strengthAt, base, loose, live: () => !busy && !F.over && pos().stm > 0, say, idle, move: player });
    const pays = l => !(F.caps[l.mv] >= l.v || F.caps[l.mv + 1] >= l.v);
    function side() {
      const left = []; const p = pos(); for (let s = 0; s < 64; s++) if (p.b[s] < 0 && p.b[s] !== -E.K) left.push(E.LET[-p.b[s]]); left.sort((a, b) => 'QRBNP'.indexOf(a) - 'QRBNP'.indexOf(b));
      $('.foe .label').textContent = fill(U.enemyLeft, { n: left.length }); $('.foe .tray').innerHTML = left.map(t => '<span class="mini">' + A.piece(t, 'b') + '</span>').join('');
      const n = F.limit - F.mv, c = $('.count'); c.textContent = fill(U.movesLeft, { n }); c.classList.toggle('low', n <= 10);
      const out = F.lost.map(l => l.id), on = r.army.filter(x => !out.includes(x.id)), off = F.lost.map(l => { const x = r.army.find(z => z.id === l.id); return x && Object.assign({}, x, { s: Math.max(0, x.s - (F.over ? 0 : pays(l) ? 1 : 0)) }); }).filter(Boolean);
      $('.army').style.setProperty('--u', Math.min(38, Math.floor((Math.min(430, innerWidth) - 26 - (off.length ? 32 : 0)) / r.army.length - 2)) + 'px');   // one row, however big the army
      $('.army').innerHTML = on.map(x => unit(x)).join('') + (off.length ? '<div class="outbox"><span class="label">' + esc(U.sitsOut) + '</span>' + off.map(x => unit(x, x.s ? 'out' : 'out gone')).join('') + '</div>' : '');
      if (F.over && F.over.r !== 'L') { $('.acts').innerHTML = btn('on', F.over.r === 'W' ? (G.inDungeon(r) && G.gameNo(r) === G.gamesOf(r) ? U.onward : U.toReward) : info.kind === 'dungeon' ? U.tryAgain : U.onward); return; }
      $('.acts').innerHTML = (has('danger') ? '<button class="habit' + (S.prof.tint ? ' on' : '') + '" data-a="tint" aria-pressed="' + S.prof.tint + '">' + A.emblem('danger') + esc(U.dangerTint) + '</button>' : '') + (has('loose') ? '<button class="habit' + (S.prof.loose ? ' on' : '') + '" data-a="loose" aria-pressed="' + S.prof.loose + '">' + A.emblem('loose') + esc(U.looseMark) + '</button>' : '') +
        (has('takeback') ? '<button class="btn wood' + (G.canTakeBack(r) ? '' : ' off') + '" data-a="undo"><span class="em">' + A.emblem('takeback') + '</span>' + esc(U.takeBack) + '</button>' : '');
    }
    function idle() { if (F.over) return; const p = pos(); if (p.stm < 0) say(U.enemyThinking, 'wait'); else if (E.inCheck(p, 1)) say(U.inCheck, 'warn'); else say(U.yourTurn, 'turn'); }

    async function player(u) {
      busy = true; const before = F.fen, ev = G.move(r, u, now()); if (!ev) { busy = false; return; } save(); await after(ev); if (tk !== stamp) return; if (F.over) return;
      enemy(ev);
      think('measure', { fen: before, move: u }).then(a => { if (r.fight === F) (F.cache = F.cache || {})[before + u] = a; });   // read each move while the player thinks, so a loss needs no wait
    }
    async function enemy(prev) {
      busy = true; if (!(prev && (prev.fair || prev.told))) say(U.enemyThinking, 'wait'); side(); const t = now(), seed = (E.rng(r.rng)() * 4294967296) >>> 0;
      const u = await think('enemy', { fen: F.fen, skill: G.skillOf(r), seed }); await wait(Math.max(0, (prev && (prev.fair || prev.told) ? 1100 : 420) - (now() - t))); if (tk !== stamp) return;
      G.rnd(r); const ev = G.move(r, u, now()); save(); await after(ev); if (tk !== stamp || F.over) return; busy = false; side(); h.paint();
    }
    async function after(ev) {
      const p = pos(), hit = ev.cap && !ev.mine; if (!hit) side(); h.b.marks({ last: [ev.from, ev.to] }); h.b.loose([]); await h.b.play(ev, p, { big: ev.over && ev.over.how === 'rout' && ev.mine }); if (tk !== stamp) return;
      if (hit) { side(); const u = $('.outbox .unit:last-child'); const x = r.army.find(z => z.id === ev.cap.id); if (u && x && !ev.fair && !F.over && x.s > 1) { u.outerHTML = unit(Object.assign({}, x, { s: x.s - 1 }), 'out fx-snap', { lost: true }); } }   // the band flies off when the piece has landed in the tray
      if (ev.over) return finish();
      h.paint(); if (ev.check) h.b.fx(p.stm > 0 ? p.wk : p.bk, 'fx-flinch');
      // one line about what just happened; the rarest news first
      let t = null, k = 'turn'; const you = ev.mine;
      if (ev.castle && once(you ? 'castled' : 'castledEnemy')) t = you ? U.castled : U.castledEnemy;
      else if (ev.ep && once(you ? 'enPassantYou' : 'enPassantEnemy')) t = you ? U.enPassantYou : U.enPassantEnemy;
      else if (ev.promo && (!you || once('promotedYou'))) t = you ? U.promotedYou : U.promotedEnemy;
      else if (ev.fair) { const l = F.lost.find(x => x.id === ev.fair); t = fill(U.fairTrade, { piece: name(l.t) }); k = 'good'; }
      else if (ev.cap && !you) { const x = r.army.find(z => z.id === ev.cap.id); if (x && x.s === 1) t = U.capturedGone; else if (x && once('capturedStrong')) t = U.capturedFirst; k = 'warn'; }
      if (!you && ev.check) { t = U.inCheck; k = 'warn'; }
      if (t) { say(t, k); ev.told = true; } else idle();
    }
    async function finish() {
      const p = pos(), o = F.over; busy = true; h.paint();
      if (o.r === 'W') {
        save(true); side();
        if (o.how === 'mate') { h.b.fx(p.bk, 'fx-topple'); let i = 0; for (let s = 0; s < 64; s++) if (p.b[s] > 0) h.b.fx(s, 'fx-hop', i++); } else h.b.fx(p.bk, 'fx-bow');
        { const t = o.how === 'mate' ? U.winMate : U.winRout; h.b.banner(o.how === 'mate' ? U.winTitleMate : U.winTitleRout, info.kind === 'dungeon' ? W.foes[info.enc].win : t.slice(t.indexOf('. ') + 2), (p.bk >> 3) >= 4 ? 'low' : 'high'); } say(o.how === 'mate' ? U.winMate : U.winRout, 'good'); $('.msg').classList.add('quiet');
      } else if (o.r === 'D') { save(true); side(); const t = { stalemate: U.drawStalemate, repetition: U.drawRepetition, limit: fill(U.drawLimit, { n: F.limit }) }[o.how]; h.b.banner(U.drawTitle, t); say(info.kind === 'dungeon' ? U.drawBoss : U.drawPass, 'turn'); }
      else {
        r.phase = 'loss'; r.lost = { how: o.how }; save(true); side(); h.b.fx(p.wk, 'fx-fall'); h.b.el.classList.add('fx-quiet'); say(o.how === 'mate' ? U.lossMate : U.lossRout, 'warn'); readBack(); await wait(1400); if (tk === stamp) loss(true);
      }
    }
    acts = {
      on: () => { G.leaveFight(r, now()); save(); resume(); },
      tint: () => { S.prof.tint = !S.prof.tint; save(); side(); h.paint(); if (S.prof.tint) say(U.dangerTintLine, 'turn'); }, loose: () => { S.prof.loose = !S.prof.loose; save(); side(); h.paint(); if (S.prof.loose) say(U.looseMarkLine, 'turn'); },
      undo: () => { if (busy || !G.takeBack(r)) return; F.t = now(); save(); h.drop(); h.b.set(pos()); h.paint(); side(); say(U.takeBackUsed, 'turn'); }
    };
    h.b.set(pos()); side(); h.paint(); idle();
    if (F.over) { if (F.over.r === 'L') { r.phase = 'loss'; loss(); } else finish(); } else if (pos().stm < 0) enemy();
  }

  // ================= puzzle stop =================
  function puzzle() {
    const r = S.run, Z = r.puzzle, z = G.puzzleNow(r), head = fill(U.puzzleN, { i: Z.i + 1 });
    quiz(z, { bar: bar(), head, tries: 2, used: Z.shown ? 0 : Z.tries, shown: Z.shown, right: Z.ok[Z.i], answer: u => { G.tryPuzzle(r, u, now()); save(); }, next: () => { G.nextPuzzle(r, now()); save(); resume(); } });
  }
  function puzzleEnd() {
    const r = S.run, n = r.puzzle.solved, pass = n >= 2; let id = 0;
    if (pass) { r.puzzleLine = fill(U.puzzlePassed, { n }); G.leavePuzzle(r); save(); return resume(); }
    if (r.army.length < 2) { r.costNote = fill(U.puzzleNoCost, { n }); G.leavePuzzle(r); save(); return resume(); }
    show('reward pay', bar() + '<div class="pad head"><h2>' + esc(fill(U.puzzleFailed, { n })) + '</h2><p class="sub">' + esc(U.puzzleCostPick) + '</p></div><div class="big army choose">' + r.army.map(p => pickable(p)).join('') + '</div><div class="foot">' + btn('ok', U.takeIt, 'off') + '</div>');
    acts = { u: b => { id = +b.dataset.id; $$('.pickunit').forEach(x => x.classList.toggle('aim', x === b)); $('[data-a=ok]').classList.remove('off'); },
      ok: async () => { const p = r.army.find(x => x.id === id); if (!p) return; acts = {}; const u = $('.pickunit.aim .unit'); u.outerHTML = p.s > 1 ? unit(Object.assign({}, p, { s: p.s - 1 }), 'fx-snap', { lost: true }) : unit(p, 'fx-gone'); const o = G.leavePuzzle(r, id); r.costNote = o.gone ? fill(U.puzzleGone, { piece: name(o.t) }) : fill(U.puzzleWeaker, { piece: name(o.t), left: o.left }); save(); const tk = stamp; await wait(700); if (tk === stamp) resume(); } };
  }
  const pickable = (p, cls) => '<button class="pickunit' + (cls || '') + '" data-a="u" data-id="' + p.id + '" aria-label="' + says(p) + '">' + unit(p) + '</button>';

  // ================= rewards =================
  const newsOf = r => (r.puzzleLine ? [r.puzzleLine] : []).concat((r.notes || []).map(noteText));
  const newsCard = l => l.length ? '<div class="card dark notes">' + l.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' : '';
  // step 1: one strength on a piece of your choice. The first tap shows it, the button makes it so.
  function strengthen() {
    const r = S.run, max = G.MAX_STRENGTH; let id = 0;
    show('reward strengthen', bar(true) + '<div class="pad head"><h2>' + esc(U.growTitle) + '</h2>' + (r.reward.of > 1 ? '<span class="label">' + esc(fill(U.growCount, { i: r.reward.of - r.reward.str + 1, n: r.reward.of })) + '</span>' : '') + '<p class="sub">' + esc(U.growLine) + '</p></div>' + newsCard(newsOf(r)) + '<div class="army big' + (r.army.length > 6 ? ' many' : '') + '">' + r.army.map(p => pickable(p, p.s >= max ? ' full' : '')).join('') + '</div><p class="which" aria-live="polite"></p><div class="foot">' + btn('ok', U.growButton, 'off') + '</div>');
    const which = t => { $('.which').textContent = t; }, find = i => r.army.find(x => x.id === i), draw = (i, up) => { const p = find(i), u = p && $('.pickunit[data-id="' + i + '"] .unit'); if (u) u.outerHTML = unit(up ? Object.assign({}, p, { s: p.s + 1 }) : p, up ? 'fx-band' : ''); };
    acts = {
      u: b => { const p = find(+b.dataset.id); if (p.s >= max) return which(U.growFull); if (p.id === id) return; draw(id); id = p.id; draw(id, true); $$('.pickunit').forEach(x => x.classList.toggle('aim', x === b)); which(fill(U.growTo, { piece: name(p.t), left: p.s + 1 })); $('[data-a=ok]').classList.remove('off'); },
      ok: async () => { const p = find(id); if (!p || !G.growPiece(r, id)) return; acts = {}; r.puzzleLine = null; save(); which(fill(U.grew, { piece: name(p.t), left: p.s })); $('[data-a=ok]').classList.add('off'); const tk = stamp; await wait(600); if (tk === stamp) resume(); }
    };
  }
  // step 2: one card
  function reward() {
    const r = S.run, cards = r.reward.cards; let card = null; const lines = newsOf(r);
    const face = c => c.startsWith('habit:') ? [c.slice(6), W.habits[c.slice(6)].name, W.habits[c.slice(6)].line] : [c, U.addPiece[c], U.addPieceLine[c]];
    show('reward', bar(true) + '<div class="pad head"><h2>' + esc(U.rewardTitle) + '</h2>' + (lines.length ? '' : '<p class="sub">' + esc(U.rewardPick) + '</p>') + '</div>' + newsCard(lines) + '<div class="picks grow">' + cards.map(c => { const f = face(c); return '<button class="pick" data-a="card" data-c="' + c + '" aria-pressed="false"><span class="art">' + A.reward(f[0]) + '</span><span><span class="h3">' + esc(f[1]) + '</span><p class="sub">' + esc(f[2]) + '</p></span></button>'; }).join('') + '</div><div class="pad"><span class="label which">' + esc(U.army) + '</span></div><div class="army">' + r.army.map(p => pickable(p)).join('') + '</div><div class="foot">' + btn('ok', U.takeIt, 'off') + '</div>');
    acts = {
      card: b => { card = b.dataset.c; $('.picks').classList.add('chosen'); $$('.pick').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); $('.which').textContent = U.army; $('[data-a=ok]').classList.remove('off'); },
      u: b => { const p = r.army.find(x => x.id === +b.dataset.id); $('.which').textContent = fill(U.strengthOf, { piece: name(p.t), left: p.s, max: G.MAX_STRENGTH }); },
      ok: async () => {
        const c = card; if (!c || !G.takeReward(r, c)) return; acts = {}; r.puzzleLine = null; save(); const tk = stamp;
        if (c.length === 1) { $('.army').insertAdjacentHTML('beforeend', unit(r.army[r.army.length - 1], 'fx-join')); await wait(550); } if (tk === stamp) resume();
      }
    };
  }

  // ================= the loss and its lesson =================
  function readBack() { const r = S.run, F = r.fight; if (r.lesson !== undefined) return Promise.resolve(); if (r.reading) return r.reading; const c = F.cache; const j = think('lesson', { start: F.start, line: F.line, cache: c }).then(x => { r.lesson = x || null; delete F.cache; Object.defineProperty(r, 'reading', { value: null, configurable: true, enumerable: false }); r.log.lesson = x ? { n: x.n, claim: x.claim, move: x.move, fen: x.fen, tries: [], ok: false } : { claim: 'none', tries: [], ok: false }; if (S.run === r) save(); }); Object.defineProperty(r, 'reading', { value: j, configurable: true, enumerable: false }); return j; }
  function claimText(x) { const s = {}; for (const k in x.slots) s[k] = /^(piece|attacker|victim|a|b)$/.test(k) ? name(x.slots[k]) : x.slots[k]; if (x.claim === 'fork' && x.slots.a === x.slots.b) s.b = 'other ' + s.b; return fill(LS.claims[x.claim], s) + (x.last ? ' ' + LS.claims.last_piece : ''); }
  function moveText(fen, u) { const p = E.fromFen(fen), m = E.parse(p, u), t = E.to(m), v = p.b[t]; return E.flag(m) === E.FLAG_CASTLE ? LS.moveCastle : fill(v ? LS.moveTakes : LS.moveTo, { piece: name(E.LET[p.b[E.from(m)]]), to: E.sqName(t), victim: v ? name(E.LET[-v]) : '' }); }
  async function loss(rise) {
    const r = S.run, F = r.fight, info = G.stopInfo(r), boss = info.kind === 'dungeon', lost = S.logs.filter(l => l.ended === 'lost').length; r.phase = 'loss';
    if (boss && r.road === 1 && !S.prof.road2) { S.prof.road2 = true; r.opened = true; save(); }
    const more = r.opened ? U.startPlayerOpen : boss ? W.foes[info.enc].name + ': ' + W.foes[info.enc].lose : lost < 2 ? cap(placeText(r.area, r.stop)) + '. ' + U.lossFirst : fill(U.lossStop, { place: placeText(r.area, r.stop) }), sub = more;
    const tk = show('loss' + (rise ? ' rise' : ''), '<div class="head"><h2>' + esc(U.lostTitle) + '</h2><p class="sub">' + esc(sub) + '</p></div><div class="board"></div><div class="card lesson"><p class="lead">' + esc(LS.lead) + '</p><p class="say" aria-live="polite">' + esc(U.reading) + '</p></div><div class="grow"></div><div class="foot"><div class="two"></div>' + btn('again', U.newRunAfterLoss) + '<div class="links"><button class="link" data-a="home">' + esc(U.toTitle) + '</button><button class="link" data-a="menu">' + esc(U.menu) + '</button></div></div>');
    acts = { again: () => begin(r.road, 'again'), home: () => { S.screen = 'title'; save(); title(); } };
    const talk = (t, k, lead) => { const s = $('.say'); s.textContent = t; s.className = 'say ' + (k || ''); if (lead) $('.lead').textContent = lead; };
    let L = null, p = E.fromFen(F.fen), live = false; const two = b => { $('.two').innerHTML = b; };
    const h = handle($('.board'), { pos: () => p, live: () => live, base: () => E.inCheck(p, 1) ? { check: [p.wk] } : {}, say: t => talk(t, ''), idle: () => talk(LS.replayPrompt), hints: false, move: tryMove });
    h.b.set(p); h.paint(); await readBack(); if (tk !== stamp) return; L = r.lesson; const beckon = () => { const b = $('[data-a=again]'); b.classList.remove('fx-beckon'); void b.offsetWidth; b.classList.add('fx-beckon'); }; beckon();
    if (!L) { talk(LS.noMoment); return; }
    const arrowsOf = (x, u) => [[u.slice(0, 2), u.slice(2, 4)]].concat(x && x.enemy ? [x.enemy] : []);
    function picture(x, u, fen) {           // the board right after the move, with the danger drawn on it
      const q = E.after(E.fromFen(fen), E.parse(E.fromFen(fen), u)); p = q; h.b.set(q); const m = { last: [E.sqNum(u.slice(0, 2)), E.sqNum(u.slice(2, 4))] }; if (x && x.hits) { m.goal = x.hits.map(E.sqNum); m.has = m.goal; } h.b.marks(m); h.b.arrows(arrowsOf(x, u));
    }
    function lesson() { live = false; talk(claimText(L), '', LS.title); picture(L, L.move, L.fen); two(btn('replay', LS.replay, 'wood')); acts.replay = replay; }
    function replay() { live = true; p = E.fromFen(L.fen); h.b.set(p); h.b.arrows([]); h.clear(true); talk(LS.replayPrompt, '', LS.title); two(tries() ? btn('show', LS.showMe, 'wood') : ''); acts.show = reveal; }
    const tries = () => r.log.lesson.tries.length;
    function reveal() { live = false; const u = L.bestMove; talk(fill(LS.shown, { move: moveText(L.fen, u) }), 'good'); picture(null, u, L.fen); r.log.lesson.shown = 1; save(); two(''); }
    async function tryMove(u) {
      live = false; const q = E.fromFen(L.fen), m = E.parse(q, u), a = think('judge', { fen: L.fen, move: u }); await h.b.play(eventOf(q, m), E.after(q, m)); const j = await a; if (tk !== stamp) return;
      r.log.lesson.tries.push(u); if (j.ok) r.log.lesson.ok = true; save();
      if (j.ok) { picture(null, u, L.fen); talk(j.best < -300 ? LS.soundHard : LS.soundMove, 'good'); two(''); beckon(); return; }
      picture(j.why, u, L.fen); const again = u === L.move; talk((again ? '' : LS.notSound + ' ') + (j.why.claim === 'plain' ? (again ? claimText(L) : '') : claimText(j.why)), 'warn'); two(btn('replay', U.tryAgain, 'wood') + btn('show', LS.showMe, 'wood')); acts.replay = replay; acts.show = reveal;
    }
    lesson();
  }

  // ================= the dungeon cleared: the next area opens =================
  function cleared() {
    const r = S.run, A1 = W.areas[r.area], next = W.areas[r.area + 1], news = !S.prof.cleared[r.area]; if (news) { S.prof.cleared[r.area] = now(); r.news = true; } if (r.road === 1 && !S.prof.road2) S.prof.road2 = true; save(true);
    show('title won', '<div class="heroart">' + A.hero + '</div><div class="head"><h2>' + esc(U.clearedTitle) + '</h2><p class="tagline">' + esc(A1.cleared) + (r.news && next ? ' ' + esc(fill(U.areaOpen, { name: next.name })) : '') + '</p></div>' + army() + '<div class="foot">' + btn('go', U.world) + '<div class="links"><button class="link" data-a="home">' + esc(U.toTitle) + '</button></div></div>');
    acts = { go: () => { const o = r.news; fileRun(); S.screen = 'title'; save(); world(o); }, home: () => { fileRun(); S.screen = 'title'; save(); title(); } };
  }

  // ---- start ----
  function route() { if (S.screen === 'prologue') prologue(); else if (S.screen === 'test') test(); else if (S.screen === 'run' && S.run) resume(); else title(); }
  document.body.insertAdjacentHTML('afterbegin', A.defs);
  // A save from before strength was rebuilt (version 1): keep the past, close the run that was under way, and say so once.
  function bring(d) {
    if (!d || d.v === 2) return d || null; if (d.v !== 1) return null; const p = d.prof = Object.assign(fresh().prof, d.prof), on = d.run && !d.run.done;
    if (d.run && !d.run.filed) { if (on) { d.run.log.ended = 'rules changed'; d.run.log.at = d.run.stop; } d.logs = (d.logs || []).concat(d.run.log); }
    d.v = 2; d.run = null; p.best = 0; if (p.runs) p.notice = { closed: !!on, road2: !!p.road2 }; if (d.screen === 'run') d.screen = 'title'; return d;
  }
  const opened = WP_STORE.open(), take = d => { d = bring(d); if (d) { S = Object.assign(fresh(), d); S.prof = Object.assign(fresh().prof, d.prof); return true; } return false; };
  const noteOpen = () => { S.opens.push(now()); if (S.opens.length > 60) S.opens.shift(); };
  const had = take(opened.local); noteOpen();
  if (had) route(); else {                                    // nothing in this browser: give the account a moment before offering a fresh start
    let shown = false; const go = () => { if (!shown) { shown = true; route(); } };
    if (!(window.claude && window.claude.use)) go(); else { show('title', '<div class="heroart">' + A.hero + '</div><div class="head"><h1 class="wordmark">' + esc(U.title) + '</h1><p class="tagline">' + esc(U.looking) + '</p></div>'); setTimeout(go, 6000); opened.account.then(() => setTimeout(go, 0)); }
  }
  // The account answers later than this browser. Newer there and nothing done here yet: use it. Something already done here: keep the run on screen, add the past to it.
  function join(d) {
    const q = d.prof || {}, p = S.prof, have = new Set(S.logs.map(l => l.seed)); p.best = Math.max(p.best, q.best || 0); p.road2 = p.road2 || !!q.road2; p.proDone = p.proDone || !!q.proDone; p.knows = p.knows || !!q.knows; p.seen = Object.assign({}, q.seen, p.seen); p.cleared = Object.assign({}, q.cleared, p.cleared);
    const past = (d.logs || []).filter(l => !have.has(l.seed)); if (d.run && !d.run.filed && !(S.run && d.run.seed === S.run.seed)) past.push(d.run.log); const known = new Set((d.logs || []).map(l => l.seed).concat(d.run ? d.run.seed : [])), mine = S.logs.concat(S.run && !S.run.filed ? S.run.log : []).filter(l => !known.has(l.seed)).length;
    S.logs = past.concat(S.logs); p.runs = Math.max(p.runs, (q.runs || 0) + mine); S.opens = (d.opens || []).concat(S.opens).slice(-60); if (S.run) { S.run.n = S.run.log.n = p.runs; } S.rev = Math.max(S.rev || 0, d.rev || 0);
  }
  opened.account.then(d => { d = bring(d); const newer = d && (d.rev || 0) > (S.rev || 0); if (newer && !touched) { const o = S.opens; if (take(d)) { S.opens = S.opens.concat(o.slice(-1)); route(); } } else if (touched) { if (newer) join(d); WP_STORE.save(S); } });
  window.WP_DEBUG = { state: () => S, think, logText, route };
})();
