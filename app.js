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
  const fresh = () => ({ v: 2, rev: 0, screen: 'title', prof: { knows: false, pro: 0, proDone: false, test: null, road2: false, road: 1, runs: 0, best: 0, seen: {}, cleared: {}, tint: true, loose: true, puzzles: [], coach: false, timber: 0, marks: {}, owned: {}, have: {}, left: {}, round: 4, help: 5, news6: 1, news7: 1, medals: {} }, run: null, logs: [], opens: [] });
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
  const unit = (p, cls, o) => '<div class="unit' + (cls ? ' ' + cls : '') + (o && o.n > 1 ? ' stack' : '') + '" data-id="' + p.id + '" role="img" aria-label="' + says(p) + '">' + A.piece(p.t, 'w', Object.assign({ strength: p.s }, o)) + A.pips(p.s, G.MAX_STRENGTH) + (o && o.n > 1 ? '<b class="times">&times;' + o.n + '</b>' : '') + '</div>';
  // More than nine pieces: the same kind at the same strength stands together with a count. [[piece, how many], ...]
  const stacks = l => { if (l.length < 10) return l.map(p => [p, 1]); const m = new Map(); for (const p of l) { const k = p.t + p.s; if (m.has(k)) m.get(k)[1]++; else m.set(k, [p, 1]); } return [...m.values()].sort((a, b) => 'QRBNP'.indexOf(a[0].t) - 'QRBNP'.indexOf(b[0].t) || b[0].s - a[0].s); };
  const unitsOf = l => stacks(l).map(x => unit(x[0], '', { n: x[1] })).join('');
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
  const noteText = n => fill({ weaker: U.weaker, gone: U.gone, promotedBack: U.promotedBack, promotedFull: U.promotedFull }[n.k], { piece: name(n.t), left: n.left });
  const NUM = ['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  function listOf(army) {                                     // 'NBPPP' -> 'A knight, a bishop and three pawns.'
    const c = [...'QRBNP'].map(t => [t, army.split(t).length - 1]).filter(x => x[1]).map(([t, n]) => NUM[n] + ' ' + name(t) + (n > 1 ? 's' : ''));
    const s = c.length > 1 ? c.slice(0, -1).join(', ') + ' and ' + c[c.length - 1] : c[0]; return s[0].toUpperCase() + s.slice(1) + '.';
  }
  const inText = n => n.replace(/^The /, 'the ');
  const listSet = set => listOf(set.army.map(x => x[0]).join('')), unitsSet = set => unitsOf(set.army.map((x, i) => ({ id: 's' + i, t: x[0], s: +x[1] })));
  function show(cls, html) { stamp++; if (B && B.close) B.close(); B = null; root.innerHTML = '<main class="screen ' + cls + ' fx-in">' + html + '</main>'; return stamp; }
  function say(text, kind) { const m = $('.msg'); if (!m) return; m.className = 'msg ' + (kind || 'turn'); m.firstElementChild.textContent = text; }
  const once = k => { if (S.prof.seen[k]) return false; S.prof.seen[k] = 1; return true; };
  const army = () => '<div class="army">' + unitsOf(S.run.army) + '</div>';
  // ---- timber, shown when it is earned ----
  const chip = (n, text) => '<span class="gain">' + WP_WORLD.timber() + '<b>' + esc(text || fill(U.gain, { n })) + '</b></span>';
  const markChip = (k, i, all) => { const t = esc(fill(U.markEarned, { name: W.marks[k].name, n: G.MARKS[k][1] })); return '<span class="gain mk" role="img" aria-label="' + t + '"><span class="badge">' + WP_WORLD.mark(k, true) + '</span><b>' + (all.length > 1 ? '' : esc(W.marks[k].name) + ' ') + '+' + G.MARKS[k][1] + '</b></span>'; };   // several at once: badges and numbers, their names come in the tally
  // the Marks that the last place on this log completed
  const lastMarks = r => { const before = G.marksWon(S.prof.marks, Object.assign({}, r.log, { stops: r.log.stops.slice(0, -1) })); return G.marksWon(S.prof.marks, r.log).filter(k => !before.includes(k)); };
  const gainsOf = r => { const n = G.earned(r.log.stops[r.log.stops.length - 1], r.area); return n ? '<div class="gains fx-gainrow">' + chip(n) + (r.marked ? [] : lastMarks(r)).map(markChip).join('') + '</div>' : ''; };
  // what a finished run earned, line by line: places, dungeon games, Marks, and the sum
  const tallyRows = (lines, marks) => { let sum = 0; const row = (t, n, art) => { sum += n; return '<li>' + (art || '') + '<span>' + esc(t) + '</span><b>' + n + '</b></li>'; }; const h = lines.map(l => row(fill(U.timberFor[l[0]], { n: l[1] }), l[2])).concat(marks.map(k => row(fill(U.tallyMark, { name: W.marks[k].name }), G.MARKS[k][1], '<span class="badge">' + WP_WORLD.mark(k, true) + '</span>'))).join(''); return '<ul class="tally">' + h + '<li class="sum"><span>' + esc(U.tallyTotal) + '</span>' + WP_WORLD.timber() + '<b>' + sum + '</b></li></ul>'; };
  const savedLine = () => ({ account: U.saveAccount, device: U.saveDevice, none: U.saveNone })[WP_STORE.mode()];

  // ---- a sheet over the screen ----
  function sheet(html, acts) {
    closeSheet(); const m = $('.screen'); m.insertAdjacentHTML('beforeend', '<div class="scrim" data-a="shut"></div><div class="sheet fx-sheet" role="dialog" aria-modal="true">' + html + '</div>'); sheet.acts = acts || {}; sheet.at = now();
  }
  function closeSheet() { $$('.scrim,.sheet').forEach(x => x.remove()); sheet.acts = null; }

  let acts = {};
  root.addEventListener('keydown', e => { const g = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('g[data-a]'); if (g) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || !root.contains(b) || b.disabled) return; const id = b.dataset.a;
    if (sheet.acts && now() - sheet.at < 300) return;          // the tap that opened a sheet must not also press it
    if (id === 'shut') { if (!sheet.acts || !sheet.acts.stay) closeSheet(); return; }
    if (sheet.acts && b.closest('.sheet')) { const f = sheet.acts[id]; if (f) f(b); return; }
    if (id === 'menu') return menu(); if (id === 'names' && !acts.names) return squares(route); if (id === 'timber') return timberSheet(); if (acts[id]) acts[id](b);
  });

  // ================= the world: the front page, and where every run starts and ends =================
  const pill = gain => '<button class="timber' + (gain ? ' fx-gain' : '') + '" data-a="timber" aria-label="' + esc(fill(U.timberN, { n: S.prof.timber }) + '. ' + U.timberHow) + '">' + WP_WORLD.timber() + '<b>' + S.prof.timber + '</b></button>';
  function title(aim) {
    S.screen = 'title'; const p = S.prof, first = !p.runs && !p.proDone && !p.knows, on = S.run && !S.run.done, area = on ? S.run.area : 1, done = p.cleared[1], done2 = p.cleared[2], saved = p.saved, news = p.news; let pick = null;
    const at = { workshop: 'open', yard: 'open', area1: done ? 'cleared' : 'open', area2: done ? done2 ? 'cleared' : 'open' : 'shut', area3: 'shut', area4: 'shut', area5: 'shut' }, nameOf = id => W.spots[id] && W.spots[id].name ? W.spots[id].name : id === 'area1' || (id === 'area2' && done) ? W.areas[+id[4]].name : '';
    const spots = Object.keys(at).map(id => ({ id, state: at[id], label: nameOf(id) || W.spots.later.shut, now: (on && id === 'area' + area) || undefined, beckon: (!on && !first && p.runs < 2 && id === 'area1') || undefined }));
    const hint = news && news.n != null ? (news.n ? fill(U.runTimber, { n: news.n }) : U.runTimber0) : on ? U.worldTap : first ? U.goalShort : !p.runs && p.coach ? U.nextGoalNew : p.runs ? U.goalShort : U.worldTap;
    show('worldview', '<header class="bar"><h1 class="wordmark small">' + esc(U.title) + '</h1>' + pill(news && news.n) + '<button class="iconbtn" data-a="menu">' + esc(U.menu) + '</button></header><p class="maphint">' + esc(hint) + '</p><div class="worldmap">' + WP_WORLD.draw({ spots, timber: p.timber }) + '<claude-share class="share"></claude-share></div><section class="placecard none" aria-live="polite"></section>');
    const CARD = {
      area1: () => ['area', fill(U.areaN, { n: 1 }), W.areas[1].name, on ? under(1) : done ? W.areas[1].cleared : W.areas[1].line, '', on ? U.continueRun : U.areaHere, () => on ? resume() : pickLevel(1, (n, r) => begin(r, 'world', n)), 1],
      area2: () => !done ? ['shut', '', '', W.spots.area2.shut] : ['area', fill(U.areaN, { n: 2 }), W.areas[2].name, on ? under(2) : done2 ? W.areas[2].cleared : W.areas[2].line, on ? '' : saved ? fill(U.setSaved, { list: listSet(saved), s: G.strengthIn(saved), level: levelName(G.levelOf(saved)) }) : U.setNone, on ? U.continueRun : saved ? U.startSaved : '', () => on ? resume() : savedSheet(), 2],
      workshop: () => ['workshop', '', W.spots.workshop.name, W.spots.workshop.line, fill(U.wsTimber, { n: p.timber }), U.enterWorkshop, () => workshop()],
      yard: () => ['yard', '', W.spots.yard.name, W.spots.yard.line, '', U.enterYard, yard] };
    const under = n => area === n ? U.runWaits : fill(U.runElsewhere, { name: inText(W.areas[area].name) });
    function look(id) {
      const c = (CARD[id] || (() => ['shut', '', '', W.spots.later.shut]))(), el = $('.placecard'); pick = c[6] || null; el.className = 'placecard ' + c[0]; void el.offsetWidth; el.classList.add('fx-card');
      el.innerHTML = '<div class="what">' + (c[1] || c[2] ? '<p class="kindrow">' + (c[1] && !(c[7] && p.runs) ? '<span class="kind">' + esc(c[1]) + '</span>' : '') + '<b class="name">' + esc(c[2]) + '</b>' + (c[7] && p.runs ? medalRow(c[7]) : '') + '</p>' : '') + '<p class="waits">' + esc(c[3]) + '</p>' + (c[4] ? '<p class="pays">' + esc(c[4]) + '</p>' : '') + '</div>' + (c[5] ? '<button class="btn" data-a="enter">' + esc(c[5]) + '</button>' : '');
      $$('.spot').forEach(g => g.classList.toggle('aim', g.dataset.id === id));
    }
    acts = { spot: b => look(b.dataset.id), enter: () => { if (pick) pick(); } };
    look(aim || (on ? 'area' + area : 'area1'));
    if (news) { delete p.news; save(); }
    if (p.notice) return sheet('<h2>' + esc(U.rulesChangedTitle) + '</h2><p class="sub">' + esc(changed(p.notice)) + '</p><div class="foot flat">' + btn('ok', U.gotIt) + '</div>', { stay: 1, ok: () => { delete p.notice; save(); closeSheet(); } });
    if (p.tuned) return tunedSheet();
    if (first) return sheet('<div class="card goal"><h2>' + esc(U.goalTitle) + '</h2>' + U.goalLines.map(t => '<p>' + esc(t) + '</p>').join('') + '</div><div class="foot flat">' + btn('ok', U.begin) + '</div>', { stay: 1, ok: howStart });
    if (news && news.lines && (news.lines.length || news.marks.length)) return sheet('<h2>' + esc(U.tallyTitle) + '</h2>' + tallyRows(news.lines, news.marks) + '<div class="foot flat">' + btn('ok', U.gotIt) + btn('shop', U.enterWorkshop, 'quiet') + '</div>', { stay: 1, ok: closeSheet, shop: () => workshop() });
    if (p.newHelp && !p.gift) return helpSheet(() => title());
    if (!p.gift && p.newArea) return newAreaSheet();
    if (!p.gift && p.newLevels) return newLevelsSheet();
    if (p.gift) sheet('<p class="gift">' + esc(fill(U.wsGift, { n: p.gift })) + '</p><div class="foot flat">' + btn('shop', U.enterWorkshop) + btn('ok', U.close, 'quiet') + '</div>', { stay: 1, ok: () => { delete p.gift; save(); closeSheet(); }, shop: () => { delete p.gift; save(); workshop(); } });
  }
  // the chess set saved from an Old Barn win, shown before it starts at the Coppice. Starting does not use it up
  function savedSheet() {
    const z = S.prof.saved; if (!z) return;
    sheet('<h2>' + esc(U.startSavedTitle) + '</h2><div class="army big kept' + (z.army.length > 6 ? ' many' : '') + '">' + unitsSet(z) + '</div><p class="sub count">' + esc(setLine(z)) + '</p>' + usesRow(z) + '<p class="sub">' + esc(U.startSavedLine) + '</p><div class="foot flat">' + btn('go', U.startSavedGo) + btn('shut', U.back, 'quiet') + '</div>', { go: () => pickLevel(2, n => beginSet(z, 'saved', n), { set: z }) });
  }
  const setLine = z => fill(U.setCount, { n: z.army.length, s: G.strengthIn(z), level: levelName(G.levelOf(z)) });
  const usesRow = z => z.habits.some(k => z.uses[k]) ? '<p class="usesrow">' + z.habits.filter(k => z.uses[k]).map(k => '<span>' + A.emblem(k) + esc(fill(U.habitNew, { name: W.habits[k].name, n: z.uses[k] })) + '</span>').join('') + '</p>' : '';
  // once, for someone who cleared the Old Barn before the Coppice could be walked
  function newAreaSheet() { const p = S.prof; sheet('<h2>' + esc(U.newAreaTitle) + '</h2><p class="lede">' + esc(U.newAreaLine) + '</p><p class="lede">' + esc(p.saved ? U.newAreaSaved : U.newAreaNoSet) + '</p>' + (p.saved ? '<div class="army big kept' + (p.saved.army.length > 6 ? ' many' : '') + '">' + unitsSet(p.saved) + '</div>' : '') + '<div class="foot flat">' + btn('ok', U.gotIt) + '</div>', { stay: 1, ok: () => { delete p.newArea; save(); title('area2'); } }); }
  // once, for someone who played before there were levels
  function newLevelsSheet() { const p = S.prof; sheet('<h2>' + esc(U.newLevelsTitle) + '</h2><p class="medalrow big">' + LV.map(n => WP_WORLD.medal(n, medalState(1, n))).join('') + '</p><p class="lede">' + esc(U.newLevelsLine) + '</p><p class="lede">' + esc(U.levelGuide) + '</p><div class="foot flat">' + btn('ok', U.gotIt) + '</div>', { stay: 1, ok: () => { delete p.newLevels; save(); closeSheet(); } }); }
  // once, for someone who played before round 5: two rules changed, and there is new help. One tap closes it
  function helpSheet(then) { const p = S.prof, end = f => () => { delete p.newHelp; save(); closeSheet(); if (f) f(); }; sheet('<h2>' + esc(U.newHelpTitle) + '</h2><p class="lede">' + esc(U.newRules) + '</p><p class="lede">' + esc(U.newHelpLine) + '</p><div class="foot flat two">' + btn('ok', U.gotIt) + btn('demo', U.demoOffer, 'quiet') + '</div>', { stay: 1, ok: end(), demo: end(() => demo(then)) }); }
  // once, for someone who played before the rules of round 4
  function tunedSheet() { const p = S.prof, n = p.markGift; sheet('<h2>' + esc(U.rulesTunedTitle) + '</h2><p class="sub">' + esc(U.rulesTuned) + '</p>' + (n ? '<p class="gift">' + esc(fill(U.markGift, { n })) + '</p>' : '') + '<div class="foot flat">' + btn('ok', U.gotIt) + '</div>', { stay: 1, ok: () => { delete p.tuned; delete p.markGift; save(); closeSheet(); } }); }
  function howStart() { sheet('<h2>' + esc(U.howStart) + '</h2><div class="foot flat">' + btn('new', U.newToChess) + btn('know', U.knowChess, 'quiet') + '</div>', { stay: 1, new: learn, know: () => { S.prof.coach = false; testIntro(); } }); }
  function learn() { const p = S.prof; p.coach = true; p.test = null; p.pro = p.proDone ? 0 : p.pro; S.screen = 'prologue'; save(); prologue(); }

  // ================= the workshop: timber buys a better start. Marks pay timber and lock nothing =================
  const haveOf = (p, k) => p.owned[k] ? Math.min(G.maxOf(k), (p.have || {})[k] || 1) : 0;
  const kitOf = p => Object.keys(G.ITEMS).filter(k => p.owned[k] && !p.left[k]).flatMap(k => Array(haveOf(p, k)).fill(k));
  const marksIn = p => Object.keys(G.MARKS).filter(k => (p.marks[k] || 0) >= G.MARKS[k][0]);
  function workshop(word) {
    S.screen = 'title'; const p = S.prof;
    const ware = k => {
      const max = G.maxOf(k), n = haveOf(p, k), more = n < max, cost = G.costOf(k, n), rich = p.timber >= cost, cls = (n ? p.left[k] ? 'off' : 'owned' : rich ? 'ready' : 'short') + (more && rich ? ' can' : '');
      const swap = extra => '<button class="btn small' + (extra || '') + '" data-a="bring" data-k="' + k + '" aria-pressed="' + !p.left[k] + '">' + esc(p.left[k] ? U.wsLeft : U.wsTaken) + '</button>';
      const buy = '<button class="btn small buy" data-a="buy" data-k="' + k + '"' + (rich ? '' : ' aria-disabled="true"') + '>' + esc(rich ? fill(n ? U.wsBuyMore : U.wsBuy, { n: cost }) : fill(U.wsShort, { n: cost - p.timber })) + '</button>';
      return '<article class="ware ' + cls + '"><span class="art">' + WP_WORLD.item(k) + '</span><div class="body"><h3>' + esc(W.items[k].name) + '</h3><p class="sub">' + esc(W.items[k].line) + '</p>' + (max > 1 && n ? '<div class="need"><span class="prog">' + esc(fill(U.wsHave, { have: n, max })) + '</span><span class="txt"></span>' + (more ? swap(' slim') : '') + '</div>' : '') + '</div>' + (more ? buy : swap()) + '</article>';
    };
    const y = $('.shelf') ? $('.shelf').scrollTop : 0;
    show('workshop', '<header class="bar"><span class="h3">' + esc(W.spots.workshop.name) + '</span>' + pill() + '<button class="iconbtn" data-a="back">' + esc(U.back) + '</button></header><div class="scene">' + WP_WORLD.scene('workshop') + '</div><div class="pad head"><p class="sub" aria-live="polite">' + esc(word || U.wsLine) + '</p><div class="guides"><button class="btn quiet" data-a="marks">' + esc(fill(U.marksOpen, { i: marksIn(p).length, n: Object.keys(G.MARKS).length })) + '</button><button class="btn quiet" data-a="timber">' + esc(U.timberHow) + '</button></div></div><div class="shelf">' + Object.keys(G.ITEMS).map(ware).join('') + '<p class="limit">' + esc(U.wsLimit) + '</p></div>'); $('.shelf').scrollTop = y;
    acts = { back: () => title('workshop'), marks: marksSheet,
      bring: b => { const k = b.dataset.k; if (p.left[k]) delete p.left[k]; else p.left[k] = 1; save(true); workshop(); },
      buy: b => {
        const k = b.dataset.k, n = haveOf(p, k), cost = G.costOf(k, n); if (n >= G.maxOf(k)) return; if (p.timber < cost) return workshop(fill(U.wsShort, { n: cost - p.timber }) + '.');
        p.timber -= cost; p.owned[k] = p.owned[k] || now(); p.have = Object.assign({}, p.have, { [k]: n + 1 }); delete p.left[k]; save(true); workshop(fill(U.wsBought, { name: W.items[k].name }));
      } };
  }
  function marksSheet() {
    const p = S.prof, won = marksIn(p), row = k => { const [need, pay] = G.MARKS[k], got = won.includes(k); return '<li class="' + (got ? 'won' : '') + '"><span class="badge">' + WP_WORLD.mark(k, got) + '</span><span class="txt"><b>' + esc(W.marks[k].name) + '</b><span>' + esc(W.marks[k].line) + '</span></span><span class="pay">' + (got ? '<i>' + esc(U.marksDone) + '</i>' : '<b>' + esc(fill(U.markPays, { n: pay })) + '</b>' + (need > 1 ? '<i>' + esc(fill(U.wsProgress, { i: Math.min(need, p.marks[k] || 0), n: need })) + '</i>' : '')) + '</span></li>'; };
    const all = Object.keys(G.MARKS); sheet('<h2>' + esc(U.marksTitle) + '</h2><p class="sub">' + esc(U.marksLine) + '</p><ul class="marklist">' + all.filter(k => !won.includes(k)).concat(won).map(row).join('') + '</ul><div class="foot flat">' + btn('shut', U.gotIt) + '</div>', {});
  }
  // how timber is earned. The numbers come from the rules, so this page cannot fall out of step with them
  function timberSheet() {
    const pays = Object.values(G.MARKS).map(m => m[1]), two = !!S.prof.cleared[1], li = x => '<li><span>' + esc(U.timberRows[x[0]]) + '</span>' + WP_WORLD.timber() + '<b>' + x[1] + '</b></li>', rowsOf = n => { const T = G.woodOf(n); return [['place', T.place], ['game', T.place + T.game], ['clear', '+' + T.clear]].concat(T.care ? [['care', '+' + T.care]] : []); }, rest = [['mark', Math.min(...pays) + ' to ' + Math.max(...pays)], ['sound', G.TIMBER.sound]], head = n => two ? '<h3 class="part">' + esc(W.areas[n].name) + '</h3>' : '';
    sheet('<h2>' + esc(U.timberHow) + '</h2><p class="sub">' + esc(U.timberHowLine) + '</p>' + head(1) + '<ul class="tally">' + rowsOf(1).concat(two ? [] : rest).map(li).join('') + '</ul>' + (two ? head(2) + '<ul class="tally">' + rowsOf(2).map(li).join('') + '</ul><h3 class="part">' + esc(U.timberAny) + '</h3><ul class="tally">' + rest.map(li).join('') + '</ul>' : '') + '<div class="foot flat">' + btn('shut', U.gotIt) + btn('marks', fill(U.marksOpen, { i: marksIn(S.prof).length, n: pays.length }), 'quiet') + '</div>', { marks: marksSheet });
  }
  // Timber and Marks from the run on screen, paid once. A sound move found in the lesson after a loss adds to it later.
  function bank() {
    const r = S.run, p = S.prof; if (!r || !r.done) return; const n = G.timberOf(r.log), more = n - (r.paid || 0), won = [];
    const count = m => { for (const k of G.marksWon(p.marks, m)) { won.push(k); p.timber += G.MARKS[k][1]; } const c = G.marksOf(m); for (const k in c) p.marks[k] = (p.marks[k] || 0) + c[k]; };
    if (!r.marked) { r.marked = true; r.soundPaid = !!(r.log.lesson && r.log.lesson.ok); count(r.log); }
    else if (!r.soundPaid && r.log.lesson && r.log.lesson.ok) { r.soundPaid = true; count({ stops: [], lesson: r.log.lesson }); }
    r.paid = n; p.timber += more; r.log.timber = n; r.won = (r.won || []).concat(won); p.news = { n: n + r.won.reduce((a, k) => a + G.MARKS[k][1], 0), lines: G.timberLines(r.log), marks: r.won };
  }

  // ================= the practice yard: lessons, how the pieces move, words =================
  const YARD = [['lessons', 'K', 'yardLessons', 'yardLessonsLine'], ['names', 'P', 'squaresOpen', 'squaresLine'], ['moves', 'N', 'yardMoves', 'yardMovesLine'], ['boards', 'B', 'yardBoards', 'yardBoardsLine'], ['words', 'R', 'yardWords', 'yardWordsLine']];
  function yard() {
    S.screen = 'title';
    show('yard', '<header class="bar"><span class="h3">' + esc(W.spots.yard.name) + '</span><button class="iconbtn" data-a="back">' + esc(U.back) + '</button></header><div class="scene">' + WP_WORLD.scene('yard') + '</div><div class="pad head"><p class="sub">' + esc(U.yardLine) + '</p></div><div class="yardlist">' + YARD.map(y => '<button class="pick slim" data-a="' + y[0] + '"><span class="art">' + A.piece(y[1], 'w') + '</span><span><span class="h3">' + esc(y[0] === 'names' ? W.squares.open : U[y[2]]) + '</span><p class="sub">' + esc(y[0] === 'names' ? W.squares.line : U[y[3]]) + '</p></span></button>').join('') + '</div>');
    acts = { back: () => title('yard'), names: () => squares(yard), lessons: () => { S.prof.pro = 0; S.prof.back = false; S.screen = 'prologue'; save(); prologue(); }, moves: movesSheet, words: wordsSheet, boards: () => meet(['N', 'B'], yard) };
  }
  // six small boards, one for each piece. Squares it can go to are dotted, squares a pawn can only take on are ringed.
  const LINES = { R: [[1, 0], [-1, 0], [0, 1], [0, -1]], B: [[1, 1], [1, -1], [-1, 1], [-1, -1]] }; LINES.Q = LINES.R.concat(LINES.B);
  function movesSheet() {
    const on = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8, sq = (x, y) => 'abcdefgh'[x] + (y + 1);
    const card = t => {
      const marks = [], add = (x, y, kind) => { if (on(x, y)) marks.push({ sq: sq(x, y), kind: kind || 'dot' }); }; let fen = '8/8/8/8/3' + t + '4/8/8/8 w - - 0 1';
      if (t === 'P') { fen = '8/8/8/8/8/8/3P4/8 w - - 0 1'; add(3, 2); add(3, 3); add(2, 2, 'target'); add(4, 2, 'target'); }
      else if (t === 'N') for (const [x, y] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) add(3 + x, 3 + y);
      else for (const [x, y] of LINES[t === 'K' ? 'Q' : t]) for (let n = 1; n < (t === 'K' ? 2 : 8); n++) add(3 + x * n, 3 + y * n);
      return { t, fen, marks, arrows: [] };
    }, all = [...'RBNQKP'].map(card);
    sheet('<h2>' + esc(U.yardMoves) + '</h2><div class="moves">' + all.map(c => '<figure><div class="mini-board" data-t="' + c.t + '"></div><figcaption><b>' + esc(cap(name(c.t))) + '</b> <span>' + esc(W.pieceHint[c.t]) + '</span></figcaption></figure>').join('') + '</div><div class="foot flat">' + btn('shut', U.gotIt) + '</div>', {});
    all.forEach(c => mini($('.sheet .mini-board[data-t="' + c.t + '"]'), c));
  }
  function wordsSheet() { sheet('<h2>' + esc(U.yardWords) + '</h2><dl class="words">' + W.glossary.concat(W.newGlossary).map(g => '<dt>' + esc(cap(g[0])) + '</dt><dd>' + esc(g[1]) + '</dd>').join('') + '</dl><div class="foot flat">' + btn('shut', U.gotIt) + '</div>', {}); }

  const changed = n => U.rulesChanged.split(/(?<=\.) /).filter(s => (n.closed || !/unfinished/.test(s)) && (n.road2 || !/player's chess set/.test(s))).join(' ');
  const canInstall = () => { try { return window.self === window.top && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document; } catch (e) { return false; } };
  // ================= the five levels: who you play. Each area opens its own hard and very hard, and has its own medals =================
  const LV = Object.keys(G.LEVELS).map(Number), levelName = n => W.levels[n].name, hasMedal = (a, n) => !!(S.prof.medals[a] && S.prof.medals[a][n]);
  const medalState = (a, n) => hasMedal(a, n) ? 'won' : G.levelOpen(S.prof.medals, a, n) ? 'open' : 'locked';
  const medalRow = a => '<span class="medalrow" role="img" aria-label="' + esc(fill(U.medalsHave, { n: LV.filter(n => hasMedal(a, n)).length })) + '">' + LV.map(n => WP_WORLD.medal(n, medalState(a, n))).join('') + '</span>';
  // the level to suggest: where they last played, or the next one up once that is beaten. Someone new to chess starts at the bottom
  function levelFor(a, last, set) {
    const p = S.prof, T = p.testDone; let n = G.bestOpen(p.medals, a, Math.min(set ? G.levelOf(set) : LV.length, last || p.level || (p.coach ? 1 : T ? T.n >= 4 ? 3 : 2 : p.road2 ? 3 : 1)));
    while (hasMedal(a, n) && n < LV.length && G.levelOpen(p.medals, a, n + 1) && (!set || G.setPlays(set, n + 1))) n++; return n;
  }
  function pickLevel(a, go, o) {
    o = o || {}; const p = S.prof, best = levelFor(a, o.last, o.set), both = a === 1 && p.road2 && !o.one; let road = o.road || p.road;
    // two locks: the area's own (beat the level below here first), and the chess set brought along (it plays where it was won and below)
    const lock = n => { const area = medalState(a, n) === 'locked', high = !!o.set && !G.setPlays(o.set, n); return !area && !high ? '' : fill(area && high ? U.levelLockedBoth : high ? U.levelLockedSet : U.levelLocked, { place: inText(W.areas[a].dungeon), level: levelName(G.LEVELS[n].needs || n), barn: inText(W.areas[1].dungeon), own: levelName(n) }); };
    const row = n => { const why = lock(n), shut = !!why, st = shut && !hasMedal(a, n) ? 'locked' : medalState(a, n); return '<button class="lvl' + (n === best ? ' best' : '') + (shut ? ' shut' : '') + '" data-a="lvl" data-n="' + n + '"' + (shut ? ' aria-disabled="true"' : '') + '>' + WP_WORLD.medal(n, st) + '<span class="txt"><span class="h3">' + esc(levelName(n)) + (n === best ? '<i class="tag">' + esc(U.levelStart) + '</i>' : '') + '</span><span class="sub">' + esc(why || W.levels[n].line) + '</span></span></button>'; };
    const seg = () => '<div class="seg" role="group" aria-label="' + esc(U.chooseStart) + '">' + [1, 2].map(r => '<button data-a="road" data-r="' + r + '" aria-pressed="' + (r === road) + '">' + esc(U[r === 1 ? 'startLearner' : 'startPlayer']) + '</button>').join('') + '</div><p class="sub segline">' + esc(U[road === 1 ? 'startLearnerLine' : 'startPlayerLine']) + '</p>';
    sheet('<h2>' + esc(U.chooseLevel) + '</h2><p class="sub">' + esc(o.set ? fill(G.levelOf(o.set) === 1 ? U.levelLineLow : U.levelLineSet, { level: levelName(G.levelOf(o.set)) }) : U.levelLine) + '</p><div class="levels">' + LV.map(row).join('') + '</div>' + (both ? '<div class="segbox">' + seg() + '</div>' : ''), {
      lvl: b => { const n = +b.dataset.n; if (lock(n)) { b.classList.remove('fx-nudge'); void b.offsetWidth; b.classList.add('fx-nudge'); return; } p.level = n; go(n, both ? road : o.road || p.road); },
      road: b => { road = +b.dataset.r; $('.segbox').innerHTML = seg(); } });
    $('.sheet').classList.add('levelsheet');
  }
  function begin(r, from, level) {
    fileRun(); const p = S.prof, last = S.run && S.run.log.end; p.runs++; p.road = r;
    S.run = G.newRun({ n: p.runs, level, road: r, seed: (Math.random() * 4294967296) >>> 0, seenPuzzles: p.puzzles, kit: kitOf(p), from, now: now() }); if (p.coach) S.run.log.coach = 1;
    if (last) S.run.log.gap = Math.round((now() - last) / 1000);  // seconds between the last run's end and this start
    S.screen = 'run';
    save(); resume();
  }
  // a run of the Coppice: on foot from the Old Barn with what survived ('walk'), or later with the saved chess set ('saved')
  function beginSet(set, from, level) {
    if (!G.setPlays(set, level)) level = G.levelOf(set);
    fileRun(); const p = S.prof, last = S.run && S.run.log.end; p.runs++;
    S.run = G.newRun({ n: p.runs, level, area: 2, set: JSON.parse(JSON.stringify(set)), from, seed: (Math.random() * 4294967296) >>> 0, seenPuzzles: p.puzzles, now: now() }); if (p.coach) S.run.log.coach = 1;
    if (last) S.run.log.gap = Math.round((now() - last) / 1000); S.screen = 'run'; save(true); resume();
  }
  function fileRun() { if (S.run && !S.run.filed) { if (!S.run.done) G.end(S.run, 'left', now()); bank(); S.run.filed = true; S.logs.push(S.run.log); if (S.logs.length > 200) S.logs.shift(); WP_STORE.saveLog(S.run.log); } }

  function resume() {
    const r = S.run; if (!r) return title(); S.screen = 'run'; S.prof.best = Math.max(S.prof.best, r.stop);
    if (r.phase === 'fight') return fight(); if (r.phase === 'puzzle') return puzzle(); if (r.phase === 'puzzleEnd') return puzzleEnd();
    if (r.phase === 'grow') return strengthen(); if (r.phase === 'reward') return reward(); if (r.phase === 'loss') return loss(); if (r.phase === 'cleared') return cleared(); if (r.phase === 'map') return map(); return G.inDungeon(r) ? gate() : stop();
  }

  // ================= menu, rules, log =================
  function menu() {
    const on = S.run && !S.run.done && S.screen === 'run';
    sheet('<h2>' + esc(U.menu) + '</h2><p class="sub">' + esc(canInstall() ? U.install : savedLine()) + '</p><div class="menu">' + btn('runs', U.runGuideOpen, 'quiet') + btn('demo', U.demoOpen, 'quiet') + btn('names', W.squares.open, 'quiet') + btn('moves', U.yardMoves, 'quiet') + btn('words', U.yardWords, 'quiet') + btn('rules', U.rulesTitle, 'quiet') + btn('log', U.copyLog, 'quiet') + (S.screen !== 'prologue' ? btn('pro', U.prologueAgain, 'quiet') : '') + btn('coach', S.prof.coach ? U.coachOn : U.coachOff, 'quiet') + (on ? btn('leave', U.abandon, 'quiet') : '') + (S.screen !== 'title' ? btn('home', U.toWorld, 'quiet') : '') + '</div><div class="foot flat">' + btn('shut', U.close) + '</div>',
      { rules, runs: runSheet, demo: () => demo(route), names: () => squares(route), moves: movesSheet, words: wordsSheet, coach: () => { S.prof.coach = !S.prof.coach; save(); menu(); }, log: copyLog, home: () => { S.screen = 'title'; save(); title(); }, pro: () => { S.prof.pro = 0; S.prof.back = S.screen === 'run'; S.screen = 'prologue'; save(); prologue(); },
        leave: () => sheet('<h2>' + esc(U.abandonSure) + '</h2><div class="foot flat">' + btn('yes', U.abandon) + btn('shut', U.back, 'quiet') + '</div>', { yes: () => { G.end(S.run, 'left', now()); fileRun(); S.screen = 'title'; save(true); title(); } }) });
  }
  // ================= how runs work: a guide in the menu =================
  function runSheet() {
    const g = W.runGuide, H = W.helpers, far = S.prof.cleared[1], tok = { easy: 'easy', hard: 'hard', puzzle: 'puzzle', dungeon: 'keep' };
    const stopCard = k => { const K = W.kinds[k], T = G.woodOf(1); return '<li><p class="kindrow">' + WP_MAP.token(tok[k]) + '<b class="name">' + esc(U[k + 'Name']) + '</b><span class="wood">' + WP_WORLD.timber() + '<b>+' + (T.place + (k === 'dungeon' ? T.game : 0)) + '</b></span></p><p class="pays"><i class="pm">+</i><span><b class="sr">' + esc(U.gainLabel) + ': </b>' + esc(K.pros) + '</span></p><p class="costs"><i class="pm">&minus;</i><span><b class="sr">' + esc(U.costLabel) + ': </b>' + esc(K.cons) + '</span></p></li>'; };
    sheet('<h2>' + esc(g.title) + '</h2><p class="lede">' + esc(g.intro) + '</p><p class="lede">' + esc(g.ends) + '</p><p class="lede">' + esc(U.levelGuide) + '</p><div class="keeplose"><div><h3>' + esc(U.keepLabel) + '</h3><p>' + esc(g.keep) + '</p></div><div><h3>' + esc(U.loseLabel) + '</h3><p>' + esc(g.lose) + '</p></div></div><h3 class="part">' + esc(g.stopsTitle) + '</h3><ul class="stoplist">' + ['easy', 'hard', 'puzzle', 'dungeon'].map(stopCard).join('') + '</ul><p class="lede">' + esc(g.advice) + '</p><p class="lede">' + esc(g.full) + '</p>' + (far ? '<h3 class="part">' + esc(U.coppiceGuideTitle) + '</h3>' + U.coppiceGuide.map(x => '<p class="lede">' + esc(x) + '</p>').join('') : '') + '<h3 class="part">' + esc(H.title) + '</h3><p class="lede">' + esc(H.line) + '</p><ul class="stoplist helpers">' + H.rows.map(h => '<li><p class="kindrow">' + (h[0] === 'hint' ? WP_MAP.token('puzzle') : '<span class="em">' + A.emblem(h[0]) + '</span>') + '<b class="name">' + esc(h[1]) + '</b><span class="tag">' + esc(h[2]) + '</span></p><p class="how">' + esc(h[3]) + '</p></li>').join('') + '</ul><div class="foot flat stick two">' + btn('shut', U.gotIt) + btn('demo', U.demoOpen, 'quiet') + '</div>', { demo: () => demo(route) });
    $('.sheet').classList.add('guide');
  }

  // ================= how squares are named: five short steps on an empty board =================
  function squares(then) {
    const Q = W.squares, n = Q.steps.length, tick = 150; let i = 0;
    const tk = show('prologue squares', '<header class="bar"><span class="label"></span><button class="iconbtn" data-a="skip">' + esc(U.skip) + '</button></header><div class="board"></div><div class="card talk"><p class="say" aria-live="polite"></p></div><div class="grow"></div><div class="foot">' + btn('next', U.next, 'off') + '</div>');
    const talk = (t, k) => { const s = $('.say'); s.textContent = t; s.className = 'say ' + (k || ''); }; let live = false, miss = 0, run = 0;
    const b = new Board($('.board'), { tap: (s, when) => { if (when === 'up' && live) tap(s); }, drop: () => {} }); B = b; b.set(E.fromFen('8/8/8/8/8/8/8/8 w - - 0 1'));
    const file = x => [...Array(8).keys()].map(r => r * 8 + x), rank = r => [...Array(8).keys()].map(x => r * 8 + x), ready = on => { const x = $('[data-a=next]'); x.classList.toggle('off', !on); x.classList.toggle('fx-beckon', !!on); };
    async function sweep(line, my) { for (let k = 0; k < 8; k++) { b.marks({ lit: line(k) }); b.el.dataset.at = k; await wait(k ? tick * 2 : tick * 3); if (my !== run || tk !== stamp) return; } b.marks({}); }
    function step() {
      const z = Q.steps[i], my = ++run; miss = 0; live = !!z.find; $('.label').textContent = fill(U.squareN, { i: i + 1, n }); talk(z.text); b.marks({}); ready(!z.find); b.el.classList.toggle('files', z.light === 'files'); b.el.classList.toggle('ranks', z.light === 'ranks');
      if (z.light === 'files') sweep(file, my); else if (z.light === 'ranks') sweep(rank, my);
    }
    function tap(s) {
      const z = Q.steps[i], want = E.sqNum(z.find);
      if (s === want) { live = false; b.marks({ last: file(s & 7).concat(rank(s >> 3)), has: [s], goal: [s] }); talk(z.done + (i === n - 1 ? ' ' + Q.end : ''), 'good'); ready(true); return; }
      miss++; b.marks(miss > 1 ? { check: [s], last: file(want & 7).concat(miss > 2 ? rank(want >> 3) : []) } : { check: [s] }); talk(fill(Q.wrong, { tapped: E.sqName(s), want: z.find }), 'warn');
    }
    acts = { skip: () => then(), next: () => { if (++i < n) step(); else then(); } }; step();
  }

  // ================= the demo: a chess set grows and shrinks. The staging is in demo.js, the numbers are the game's own =================
  function demo(then) {
    const all = WP_DEMO; let i = 0, my = 0, hurry = null;
    const parse = t => t.split(' ').map((x, k) => ({ id: k + 1, t: x[0], s: +x[1] })), king = '<div class="unit king">' + A.piece('K', 'w') + '</div>', PO = 'QRBNP';
    const row = (cls, label, count, list) => '<div class="drow ' + cls + '"><p class="cap"><b>' + esc(label) + '</b><span>' + esc(count) + '</span></p><div class="line">' + list + '</div></div>';
    function scene() {
      const z = all[i], run = ++my; let army = parse(z.army), next = army.length + 1, p = z.board && E.fromFen(z.board.fen), h = null;
      const tk = show('demo' + (z.board ? ' boarded' : ''), '<header class="bar"><span class="label">' + esc(fill(U.demoN, { i: i + 1, n: all.length })) + '</span><button class="iconbtn" data-a="skip">' + esc(U.demoSkip) + '</button></header><div class="pad"><h2>' + esc(z.title) + '</h2></div><div class="army big">' + king + army.map(q => unit(q)).join('') + '</div>' + (z.board ? '<div class="board"></div>' : '') + '<div class="stage"></div><div class="card talk"><p class="say" aria-live="polite">' + esc(z.say) + '</p></div><div class="foot"><div class="two">' + btn('back', U.demoAgain, 'quiet') + btn('next', U.demoNext) + '</div></div>');
      const live = () => run === my && tk === stamp, at = q => $('.demo .army [data-id="' + q.id + '"]'), put = (q, cls, o) => { const u = at(q); if (u) u.outerHTML = unit(q, cls, o); };
      const pause = ms => new Promise(r => { const t = setTimeout(() => { hurry = null; r(); }, ms); hurry = () => { clearTimeout(t); hurry = null; r(); }; }), read = t => 900 + 42 * t.length;
      if (p) { h = new Board($('.demo .board'), { strength: s => ({}) }); h.set(p); B = h; }
      const all0 = army.slice(), stage = $('.stage'), foes = l => [...l].sort((x, y) => PO.indexOf(x) - PO.indexOf(y)).map(t => '<span class="mini">' + A.piece(t, 'b') + '</span>').join('');
      const DO = {
        move: async b => { const m = E.parse(p, b.u), q = E.after(p, m), ev = eventOf(p, m); p = q; await h.play(ev, p, { big: ev.mine && ev.cap && !E.army(p, -1) }); if (live()) h.marks({ last: [ev.from, ev.to] }); },
        band: b => { const q = all0[b.i]; q.s++; put(q, 'fx-band'); },
        join: b => { const q = { id: next++, t: b.t, s: 1 }; army.push(q); all0.push(q); $('.demo .army').insertAdjacentHTML('beforeend', unit(q, 'fx-join')); },
        hit: b => { const q = all0[b.i]; q.s--; if (q.s) put(q, 'fx-snap', { lost: true }); else { const e = at(q); e.classList.add('fx-gone'); setTimeout(() => e.remove(), 520); army = army.filter(x => x !== q); } },
        timber: b => { stage.insertAdjacentHTML('beforeend', '<div class="gains fx-gainrow">' + chip(b.n) + '</div>'); },
        empty: () => { const keep = parse('R1 P1 P1'); army.forEach(q => { const k = keep.findIndex(x => x.t === q.t); if (k < 0) { const e = at(q); e.classList.add('fx-gone'); setTimeout(() => e.remove(), 520); } else { keep.splice(k, 1); if (q.s > 1) { q.s = 1; put(q, 'fx-snap', { lost: true }); } } }); },
        foes: b => { stage.insertAdjacentHTML('beforeend', row('foes fx-join', b.label, fill(U.demoLeft, { n: b.list.length }), foes(b.list))); },
        mine: b => { const l = parse(b.list).sort((x, y) => PO.indexOf(x.t) - PO.indexOf(y.t) || y.s - x.s); stage.insertAdjacentHTML('beforeend', row('mine fx-join', b.label, fill(U.demoMine, { n: l.length }), king + l.map(q => unit(q)).join(''))); }
      };
      const ready = () => { const b = $('[data-a=next]'); b.textContent = i === all.length - 1 ? U.demoDone : U.demoNext; b.classList.add('fx-beckon'); };
      let busy = true;
      (async () => { await pause(read(z.say)); for (const b of z.beats) { if (!live()) return; if (b.say) $('.say').textContent = b.say; await DO[b.do](b); if (!live()) return; await pause(b.say ? read(b.say) : b.do === 'move' ? 700 : 1300); } if (live()) { busy = false; ready(); } })();
      acts = { skip: () => { my++; then(); }, back: () => { i = busy ? i : 0; scene(); }, next: () => { if (busy) { if (hurry) hurry(); return; } if (++i < all.length) scene(); else { my++; then(); } } };
    }
    scene();
  }

  function rules() { sheet('<h2>' + esc(U.rulesTitle) + '</h2><ul class="rules">' + U.rules.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul><div class="foot flat">' + btn('shut', U.gotIt) + '</div>', {}); }
  function logText() {
    const all = S.logs.concat(S.run && !S.run.filed ? [S.run.log] : []), d = t => t ? new Date(t).toISOString().slice(0, 16).replace('T', ' ') : '-';
    const head = all.map(l => 'run ' + l.n + ' chess set ' + (l.road === 2 ? 'player' : 'learner') + ' level ' + G.levelOf(l) + ' | began ' + d(l.start) + ' from ' + (l.from || '-') + (l.gap != null ? ' ' + l.gap + 's after the last run' : '') + ' | ' + (l.ended || 'still on') + (l.at ? ' at place ' + l.at : '') + ' | cleared ' + cleared3(l) + (l.lesson ? ' | lesson: ' + l.lesson.claim + ', replay ' + (l.lesson.tries.length ? (l.lesson.ok ? 'found' : 'not found') : 'skipped') : ''));
    return 'Woodpusher log, version 4\nopened: ' + S.opens.map(d).join(', ') + '\n' + head.join('\n') + '\n\n' + JSON.stringify(all);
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
      if (sel < 0) { if (c < 0) { if (o.reach) o.reach(s); else o.say(W.pieceHint[E.LET[-c]], 'turn'); } return; } go(sel, s);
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

  // ================= lessons: the first ones, and a practice board the first time a knight or bishop turns up =================
  function prologue() {
    S.screen = 'prologue'; const all = W.prologue, i = Math.min(S.prof.pro, all.length - 1), last = i === all.length - 1;
    if (i === 2 && once('squares')) { save(); return squares(prologue); }
    const end = () => { S.prof.proDone = true; S.prof.pro = 0; if (S.prof.back && S.run && !S.run.done) { S.prof.back = false; save(); resume(); } else { S.prof.back = false; S.screen = 'title'; save(); title(); } };
    lessonBoard(all[i], { head: fill(U.prologueN, { i: i + 1, n: all.length }), next: last ? S.prof.back ? U.continueRun : U.firstFight : U.next, again: prologue, skip: end, go: () => { if (!last) { S.prof.pro = i + 1; save(); prologue(); } else end(); } });
  }
  // A board for each kind of piece not met yet, then on to what was asked for.
  function meet(kinds, then) {
    if (!kinds.length) return then(); const t = kinds[0], on = () => { S.prof.seen['meet:' + t] = 1; save(); meet(kinds.slice(1), then); };
    lessonBoard(W.meet[t], { head: U.meetTitle[t], next: U.next, again: () => meet(kinds, then), skip: on, go: on });
  }
  const unmet = text => S.prof.coach ? ['N', 'B'].filter(t => text.toUpperCase().includes(t) && !S.prof.seen['meet:' + t]) : [];
  function lessonBoard(z, o) {
    let p = E.fromFen(z.fen), busy = false, done = false;
    const tk = show('prologue', '<header class="bar"><span class="label">' + esc(o.head) + '</span><button class="iconbtn" data-a="menu">' + esc(U.menu) + '</button></header><div class="board"></div><div class="card talk"><p class="say" aria-live="polite">' + esc(z.text) + '</p></div><div class="grow"></div><div class="foot">' + btn('next', o.next, 'off') + '<div class="links"><button class="link" data-a="again">' + esc(U.startOver) + '</button><button class="link" data-a="skip">' + esc(U.skip) + '</button></div></div>');
    const g = z.goal, goalSq = g.type === 'reach' ? E.sqNum(g.sq) : -1, talk = (t, k) => { const s = $('.say'); s.textContent = t; s.className = 'say ' + (k || ''); };
    const legal = () => E.moves(p).filter(m => Math.abs(p.b[E.to(m)]) !== E.K);
    const base = () => { const m = {}; if (goalSq >= 0 && !done) { m.goal = [goalSq]; if (p.b[goalSq]) m.has = [goalSq]; } const c = E.inCheck(p, 1) ? p.wk : E.inCheck(p, -1) ? p.bk : -1; if (c >= 0) m.check = [c]; return m; };
    const h = handle($('.board'), { pos: () => p, live: () => !busy && !done, base, legal, hints: false, say: t => talk(t, 'warn'), idle: () => talk(z.text), move: async u => {
      busy = true; const m = legal().find(x => E.uci(x) === u), before = p, q = E.after(p, m), ev = eventOf(p, m); q.stm = 1; q.ep = -1; p = q; talk(z.text); await h.b.play(ev, p); if (tk !== stamp) return;
      const chk = E.inCheck(p, -1); let ok = false; const bl = E.clone(p); bl.stm = -1;
      if (g.type === 'reach') ok = p.b[goalSq] === E.LET.indexOf(g.piece); else if (g.type === 'captureAll') ok = E.army(p, -1) === 0; else if (g.type === 'check') ok = chk; else if (g.type === 'escape') ok = !E.inCheck(p, 1); else if (g.type === 'free') ok = !!ev.cap && ev.cap.sq === E.sqNum(g.sq); else ok = chk && !E.moves(bl).length;
      if (ok) { done = true; h.paint(); if (g.type === 'mate') h.b.fx(p.bk, 'fx-topple'); talk(z.done, 'good'); const b = $('[data-a=next]'); b.classList.remove('off'); b.classList.add('fx-beckon'); return; }
      if (g.type === 'mate') { h.paint(); await wait(500); if (tk !== stamp) return; p = before; h.b.set(p); talk(U.notYet, 'warn'); }
      else if (g.type === 'free' && ev.cap) {                 // they take back, so the price is seen and not only told
        const re = E.moves(bl, true).find(x => E.to(x) === ev.to); await wait(350); if (tk !== stamp) return; if (re) { await h.b.play(eventOf(bl, re), E.after(bl, re)); if (tk !== stamp) return; }
        await wait(500); if (tk !== stamp) return; p = before; h.b.set(p); talk(z.wrong, 'warn');
      }
      busy = false; h.paint();
    } });
    h.b.set(p); h.paint();
    acts = { next: () => { if (done) o.go(); }, again: o.again, skip: o.skip };
  }

  // ================= five boards for people who know the moves =================
  function testIntro() {
    show('title', '<div class="heroart">' + A.hero + '</div><div class="head"><h2>' + esc(U.startPlayer) + '</h2><p class="tagline">' + esc(U.testIntro) + '</p></div><div class="foot">' + btn('go', U.testStart) + btn('road1', U.startLearner, 'wood') + '<div class="links"><button class="link" data-a="back">' + esc(U.back) + '</button><button class="link" data-a="lessons">' + esc(U.askLessons) + '</button></div></div>');
    acts = { go: () => { S.prof.test = { i: 0, ok: [] }; S.screen = 'test'; save(); test(); }, road1: () => { S.prof.knows = true; pickLevel(1, n => begin(1, 'title', n), { road: 1, one: 1 }); }, back: () => title(), lessons: learn };
  }
  function test() {
    S.screen = 'test'; const T = S.prof.test, all = WP_PUZZLES.placement;
    if (!T) return title();
    if (T.i >= all.length) {
      const n = T.ok.filter(Boolean).length, pass = n >= 4; S.prof.knows = true; if (pass) S.prof.road2 = true; S.prof.testDone = { n, moves: T.moves }; save();
      show('title', '<div class="heroart">' + A.hero + '</div><div class="head"><h2>' + esc(pass ? U.startPlayer : U.startLearner) + '</h2><p class="tagline">' + esc(fill(pass ? U.testPass : U.testFail, { n })) + '</p></div><div class="foot">' + btn('go', U.startRun) + '<div class="links">' + (pass ? '' : '<button class="link" data-a="lessons">' + esc(U.askLessons) + '</button>') + '<button class="link" data-a="home">' + esc(U.toWorld) + '</button></div></div>');
      acts = { go: () => pickLevel(1, n => { S.prof.test = null; begin(pass ? 2 : 1, 'test', n); }, { road: pass ? 2 : 1, one: 1 }), lessons: learn, home: () => { S.prof.test = null; S.prof.road = pass ? 2 : 1; S.screen = 'title'; save(); title(); } }; return;
    }
    quiz(all[T.i], { head: fill(U.testN, { i: T.i + 1 }), tries: 1, answer: (u, ok) => { T.ok.push(ok); (T.moves = T.moves || []).push(all[T.i].id + ':' + u); T.shown = true; save(); }, next: () => { T.i++; T.shown = false; save(); test(); }, shown: T.shown, right: T.ok[T.i] });
  }

  // one puzzle board, for the test and for stop 2
  function quiz(z, o) {
    const p0 = E.fromFen(z.fen), sol = E.parse(p0, z.solution), end = E.after(p0, sol); let p = p0, busy = false, shut = !!o.shown;
    const tk = show('quiz' + (o.hint ? ' hinted' : ''), (o.bar || '<header class="bar"><span class="label">' + esc(o.head) + '</span><button class="iconbtn" data-a="menu">' + esc(U.menu) + '</button></header>') + '<div class="board"></div><div class="card talk"><p class="lead">' + esc(o.head) + '</p><p class="say" aria-live="polite"></p></div><div class="grow"></div><div class="foot">' + btn('next', U.next, 'off') + (o.hint ? '<div class="links"><button class="link" data-a="hint">' + esc(U.hint) + '</button></div>' : '') + '</div>');
    const talk = (lead, t, k) => { $('.lead').textContent = lead; const s = $('.say'); s.textContent = t; s.className = 'say ' + (k || ''); };
    const ask = () => o.used ? talk(U.puzzleWrongFirst, z.nudge) : talk(o.head, z.ask);
    const base = () => { const m = {}, c = E.inCheck(p, 1) ? p.wk : E.inCheck(p, -1) ? p.bk : -1; if (c >= 0) m.check = [c]; if (p === end) m.last = [E.from(sol), E.to(sol)]; return m; };
    const finish = right => { shut = true; const l = $('[data-a=hint]'); if (l) l.remove(); p = end; talk(right ? U.puzzleRight : o.tries === 1 ? U.testWrong : U.puzzleWrongSecond, z.why, right ? 'good' : 'warn'); h.paint(); if (!E.moves(end).length && E.inCheck(end, -1)) h.b.fx(end.bk, 'fx-topple'); $('[data-a=next]').classList.remove('off'); };
    const h = handle($('.board'), { pos: () => p, live: () => !busy && !shut, base, hints: !!o.hint, say: (t, k) => talk(o.head, t, k === 'warn' ? k : ''), idle: ask, move: async u => {
      busy = true; const m = E.parse(p, u), right = G.sameAnswer(u, z.solution), q = E.after(p, m); o.answer(u, right);
      await h.b.play(eventOf(p, m), q); if (tk !== stamp) return;
      if (right) { busy = false; return finish(true); }
      p = q; h.paint(); await wait(520); if (tk !== stamp) return; p = p0; h.b.set(p0);
      o.used = (o.used || 0) + 1; if (o.used < o.tries) { ask(); busy = false; h.paint(); return; }
      talk(o.tries === 1 ? U.testWrong : U.puzzleWrongSecond, ''); h.paint(); await wait(450); if (tk !== stamp) return; await h.b.play(eventOf(p0, sol), end); if (tk !== stamp) return; busy = false; finish(false);
    } });
    h.b.set(shut ? end : p0); if (shut) finish(o.right); else { ask(); h.paint(); }
    acts = { next: o.next, hint: () => { if (!busy && !shut) { h.clear(true); talk(o.head, z.nudge); if (o.onHint) o.onHint(); } } };
  }

  // ================= the map =================
  const cardWords = l => { const w = l.map(c => c === 'habit' ? U.cardHabit : c === 'strength' ? U.cardMore : 'a ' + name(c)); return w.length > 1 ? w.slice(0, -1).join(', ') + ' or ' + w[w.length - 1] : w[0]; };
  function map() {
    const r = S.run, area = W.areas[r.area], opts = G.options(r), first = !r.stop; let pick = -1;
    show('mapview', bar() + '<p class="maphint">' + esc(first ? G.AREAS[r.area].paths === 'slant' ? U.mapHintSlant : S.prof.coach && S.prof.runs < 4 ? U.mapHintNew : U.mapHintFirst : opts[0].kind === 'dungeon' ? U.mapHintKeep : U.mapHint) + '</p><div class="map">' + (G.timberOf(r.log) ? '<div class="sofar">' + chip(0, fill(U.timberRun, { n: G.timberOf(r.log) })) + '</div>' : '') + WP_MAP.draw(modelOf(r)) + '</div><section class="placecard none" aria-live="polite"></section>');
    const card = (cls, html, go) => { const c = $('.placecard'); c.className = 'placecard ' + cls; void c.offsetWidth; c.classList.add('fx-card'); c.innerHTML = '<div class="what">' + html + '</div>' + (go ? '<button class="btn" data-a="walk">' + esc(U.walkHere) + '</button>' : ''); };
    const lineOf = p => { const i = G.infoOf(r, p); return p.kind === 'dungeon' ? fill(U.dungeonWaits, { n: cap(NUM[G.gamesOf(r)]) }) : fill(W.places[i.enc].line, { list: i.enemy ? listOf(i.enemy) : '' }); };
    const nameOf = p => p.kind === 'dungeon' ? area.dungeon : W.places[G.infoOf(r, p).enc].name, tok = k => k === 'dungeon' ? 'keep' : k;
    function look(id) {
      const p = id ? G.placeAt(r, id) : { id: 0, kind: 'dungeon', row: G.rowsOf(r) + 1 }, can = opts.some(o => o.id === id), st = can ? '' : modelOf(r)[id ? 'rows' : 'dungeon'], k = tok(p.kind); pick = can ? id : -1;
      const state = can ? '' : id ? st[p.row - 1][p.lane].state : st.state, row = '<p class="kindrow">' + WP_MAP.token(k, r.area) + (p.kind === 'puzzle' ? '' : '<span class="kind">' + esc(U[p.kind + 'Name']) + '</span>') + '<b class="name">' + esc(nameOf(p)) + '</b>' + '</p>';
      const I = G.infoOf(r, p), K = (I.either ? W.kinds2 : W.kinds)[p.kind], pays = I.either && !I.cards.length ? fill(U.eitherStrength, { n: I.str }) : fill(K.gain, { n: I.str, cards: cardWords(I.cards) }), pm = (t, l) => '<i class="pm" role="img" aria-label="' + esc(l) + '">' + t + '</i>', wood = G.woodOf(r.area).place + (p.kind === 'dungeon' ? G.woodOf(r.area).game : 0);
      card(k, row + '<p class="waits">' + esc(lineOf(p)) + '</p>' + (can || state === 'ahead' ? '<p class="pays' + (can ? '' : ' plain') + '">' + pm('+', U.gainLabel) + '<span>' + (can ? '' : esc(U.placeAhead) + ' ') + '<span class="wood" role="img" aria-label="' + esc(fill(U.gain, { n: wood })) + '">' + WP_WORLD.timber() + '<b>+' + wood + '</b></span> ' + esc(pays) + '</span></p>' + (can ? '<p class="costs">' + pm('&minus;', U.costLabel) + '<span>' + esc(K.cost) + '</span></p>' : '') : '<p class="pays plain">' + esc(state === 'shut' ? U.placeShut : U.placeDone) + '</p>'), can);
      $$('.map .place').forEach(b => b.classList.toggle('aim', +b.dataset.id === id));
    }
    acts = { place: b => look(+b.dataset.id), walk: () => { if (pick < 0 || !G.go(r, pick)) return; save(); enter(); } };
    const news = (r.costNote ? [r.costNote] : []).concat(r.notes ? (r.notesFrom === 'D' ? [U.drawPass] : []).concat(r.notes.map(noteText)) : []);
    if (first || opts[0].kind !== 'dungeon') card('none', '<b class="name">' + esc(fill(U.levelIn, { name: area.name, level: levelName(G.levelOf(r)) })) + '</b><p class="waits">' + esc(first ? area.intro : area.line) + '</p>'); else look(0);
    if (news.length) sheet('<div class="news">' + news.map(t => '<p>' + esc(t) + '</p>').join('') + '</div><div class="foot flat">' + btn('ok', U.gotIt) + '</div>', { stay: 1, ok: () => { r.notes = null; r.costNote = null; save(); closeSheet(); } });
    else if ((S.prof.coach || S.prof.runs === 1) && once('howRun')) { save(); sheet('<div class="card goal"><h2>' + esc(U.howRunTitle) + '</h2>' + U.howRun.map(t => '<p>' + esc(t) + '</p>').join('') + '</div><div class="foot flat two">' + btn('ok', U.gotIt) + btn('demo', U.demoOffer, 'quiet') + '</div>', { ok: closeSheet, demo: () => demo(map) }); }
  }
  const cap = t => t[0].toUpperCase() + t.slice(1);
  // Arriving at a place. Its teaching card shows the first time that idea comes up; after that you go straight to the board.
  function enter() {
    const r = S.run; if (G.inDungeon(r)) return resume(); const key = W.ideaOf[G.stopInfo(r).enc]; if (S.prof.seen['idea:' + key]) return start(); resume();
  }
  function start() {
    const r = S.run, i = G.stopInfo(r), kinds = i.kind === 'puzzle' ? [] : unmet(i.enemy + r.army.map(p => p.t).join('')); if (kinds.length) return meet(kinds, start);
    r.costNote = null; if (G.stopInfo(r).kind === 'puzzle') { G.startPuzzle(r, now()); S.prof.puzzles = r.seenPuzzles; } else G.startFight(r, now()); S.prof.seen['idea:' + W.ideaOf[G.stopInfo(r).enc]] = 1; save(); resume(); }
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
    show('gateview', bar() + '<div class="gatepic">' + WP_MAP.dungeon(r.area) + '</div><div class="who"><div class="face">' + WP_MAP.foe(info.enc) + '</div><div class="names"><span class="label">' + esc(fill(U.levelIn, { name: fill(U.dungeonGame, { i: G.gameNo(r), n: G.gamesOf(r) }), level: levelName(G.levelOf(r)) })) + '</span><h2>' + esc(foe.name) + '</h2><p class="sub">' + esc(foe.title) + '</p></div></div><div class="card says fx-say">' + esc(drawn ? U.drawBoss : fill(foe.before, { list: listOf(info.enemy) })) + '</div>' + (drawn && r.notes.length ? '<div class="card dark notes">' + r.notes.map(n => '<p>' + esc(noteText(n)) + '</p>').join('') + '</div>' : ideaCard(idea)) + '<div class="grow"></div><p class="label yours">' + esc(U.army) + '</p>' + army() + '<div class="foot">' + btn('go', U.gameStart) + '</div>');
    if ($('.mini-board')) mini($('.mini-board'), idea); acts = { go: start };
  }
  // ================= a fight =================
  function fight() {
    const r = S.run, F = r.fight, info = G.stopInfo(r), foes = info.enemy.split('').sort((a, b) => 'QRBNP'.indexOf(a) - 'QRBNP'.indexOf(b)); let busy = false, armed = null;       // armed: a habit tapped once. The second tap spends a use, any other tap leaves it alone
    const has = k => r.habits.includes(k);
    const help = S.prof.coach ? S.prof.seen.fights || 0 : 99; let warn = -1, reach = null, told = false;   // beginner help: most in the first two fights, then less
    const tk = show('fight', bar() + '<div class="foe"><span class="label"></span><span class="tray"></span><span class="count"></span></div><div class="board"></div><p class="msg turn" aria-live="polite"><span></span></p><div class="army"></div><footer class="acts"></footer>');
    const pos = () => G.pos(r), strengthAt = (s, id) => { const p = r.army.find(x => x.id === (id || F.ids[s])); return p ? { strength: p.s } : {}; };
    const base = () => {
      const p = pos(), m = {}; if (F.last) m.last = F.last.slice(); if (E.inCheck(p, p.stm)) m.check = [p.stm > 0 ? p.wk : p.bk];
      if (G.isOn(r, 'danger')) { m.danger = []; for (let s = 0; s < 64; s++) if (E.attacked(p, s, -1)) m.danger.push(s); } if (reach) { m.danger = reach.to; m.last = [reach.from]; } else if (warn >= 0 && !F.over) m.danger = (m.danger || []).concat(warn); return m;
    };
    const loose = () => G.isOn(r, 'loose') ? G.looseNow(r) : [];
    const h = handle($('.board'), { pos, strength: strengthAt, base, loose, live: () => !busy && !F.over && pos().stm > 0, say: tell, idle, move: player, reach: help < 99 ? showReach : null });
    function side() {
      const left = []; const p = pos(); for (let s = 0; s < 64; s++) if (p.b[s] < 0 && p.b[s] !== -E.K) left.push(E.LET[-p.b[s]]); left.sort((a, b) => 'QRBNP'.indexOf(a) - 'QRBNP'.indexOf(b));
      $('.foe .label').textContent = fill(U.enemyLeft, { n: left.length }); $('.foe .tray').innerHTML = left.map(t => '<span class="mini">' + A.piece(t, 'b') + '</span>').join('');
      const n = F.limit - F.mv, c = $('.count'); c.textContent = fill(U.movesLeft, { n }); c.classList.toggle('low', n <= 10);
      const out = F.lost.map(l => l.id), on = r.army.filter(x => !out.includes(x.id)), off = F.lost.map(l => { const x = r.army.find(z => z.id === l.id); return x && Object.assign({}, x, { s: Math.max(0, x.s - (F.over ? 0 : 1)) }); }).filter(Boolean);
      const many = r.army.length > 9, a = stacks(on), b = many ? stacks(off.concat(Array(9).fill({ t: '-', s: 0 }))).filter(x => x[0].t !== '-') : off.map(x => [x, 1]);     // a big army stands in stacks, each with its count
      $('.army').style.setProperty('--u', Math.min(38, Math.floor((Math.min(430, innerWidth) - 26 - (off.length ? 32 : 0) - 15 * a.concat(b).filter(x => x[1] > 1).length) / (many ? a.length + b.length : r.army.length) - 2)) + 'px');   // one row, however big the army
      $('.army').innerHTML = a.map(x => unit(x[0], '', { n: many ? x[1] : 1 })).join('') + (off.length ? '<div class="outbox"><span class="label">' + esc(U.sitsOut) + '</span>' + b.map(x => unit(x[0], (x[0].s ? 'out' : 'out gone') + ' id' + x[0].id, { n: x[1] })).join('') + '</div>' : '');
      if (F.over && F.over.r !== 'L') { $('.acts').innerHTML = (F.over.r === 'W' ? gainsOf(r) : '') + btn('on', F.over.r === 'W' ? (G.inDungeon(r) && G.gameNo(r) === G.gamesOf(r) ? U.onward : U.toReward) : info.kind === 'dungeon' ? U.tryAgain : U.onward); return; }
      $('.acts').innerHTML = r.habits.map(k => { const n = G.usesOf(r, k), on = G.isOn(r, k); return '<button class="habit' + (on ? ' on' : '') + (armed === k ? ' armed' : '') + (n || on ? '' : ' spent') + '" data-a="use" data-k="' + k + '" aria-label="' + esc(fill(U.usesLeft, { name: W.habits[k].name, n })) + '">' + A.emblem(k) + '<span>' + esc(armed === k ? U.useAgain : W.habits[k].name) + '</span><b class="uses">' + n + '</b></button>'; }).join('');
    }
    // what one enemy piece could take on, shown when a beginner taps it
    function showReach(s) { if (armed) { armed = null; side(); } const p = pos(), to = []; for (let q = 0; q < 64; q++) if (E.attackers(p, q, -1).includes(s)) to.push(q); reach = { from: s, to }; h.paint(); say(fill(U.coachReach, { piece: name(E.LET[-p.b[s]]) }), 'turn'); }
    function tell(t, k) { reach = null; if (armed) { armed = null; side(); } if (help < 1 && !F.mv && !told && k === 'turn') { told = true; t = U.coachMarks; } say(t, k); }
    // the most valuable piece of yours that can be taken right now at a loss
    function threat() {
      const p = E.clone(pos()); p.stm = -1; p.ep = -1; let best = null;
      for (const m of E.moves(p, true)) { const s = E.to(m), v = p.b[s], a = -p.b[E.from(m)]; if (v <= 0) continue; const loses = !E.attackers(p, s, 1).length || E.WORTH[a] < E.WORTH[v] && a !== E.K; if (loses && (!best || E.WORTH[v] > best.w)) best = { s, w: E.WORTH[v], victim: name(E.LET[v]), attacker: name(E.LET[a]) }; }
      return best;
    }
    const fresh1 = help > 0 && !F.mv && r.habits.find(k => G.usesOf(r, k) && !S.prof.seen['uses:' + k]); let first = fresh1; if (fresh1) { S.prof.seen['uses:' + fresh1] = 1; save(); }
    function idle() { reach = null; if (F.over) return; if (first && !F.mv && pos().stm > 0) return say(fill(U.habitFirst[first], { n: G.usesOf(r, first) }), 'turn'); if (help < 2 && pos().stm > 0 && !E.inCheck(pos(), 1) && F.mv < 2) return say(F.mv ? U.coachThink : U.coachGoal, 'turn'); const p = pos(); if (p.stm < 0) say(U.enemyThinking, 'wait'); else if (E.inCheck(p, 1)) say(U.inCheck, 'warn'); else say(U.yourTurn, 'turn'); }

    async function player(u) {
      busy = true; warn = -1; reach = null; armed = null; const before = F.fen, ev = G.move(r, u, now()); if (!ev) { busy = false; return; } save(); await after(ev); if (tk !== stamp) return; if (F.over) return;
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
      if (hit) { side(); const u = $('.outbox .unit:last-child'); const x = r.army.find(z => z.id === ev.cap.id); if (u && x && !F.over && x.s > 1 && r.army.length < 10) { u.outerHTML = unit(Object.assign({}, x, { s: x.s - 1 }), 'out fx-snap', { lost: true }); } }   // the band flies off when the piece has landed in the tray
      if (ev.over) return finish();
      h.paint(); if (ev.check) h.b.fx(p.stm > 0 ? p.wk : p.bk, 'fx-flinch');
      // one line about what just happened; the rarest news first
      let t = null, k = 'turn'; const you = ev.mine;
      if (ev.castle && once(you ? 'castled' : 'castledEnemy')) t = you ? U.castled : U.castledEnemy;
      else if (ev.ep && once(you ? 'enPassantYou' : 'enPassantEnemy')) t = you ? U.enPassantYou : U.enPassantEnemy;
      else if (ev.promo && (!you || once('promotedYou'))) t = you ? U.promotedYou : U.promotedEnemy;
      else if (ev.fair) { const l = F.lost.find(x => x.id === ev.fair); const x = r.army.find(z => z.id === l.id), last = !x || x.s === 1; t = last ? U.capturedGone : fill(U.fairTrade, { piece: name(l.t) }); k = last ? 'warn' : 'turn'; }
      else if (ev.cap && !you) { const x = r.army.find(z => z.id === ev.cap.id); if (x && x.s === 1) t = U.capturedGone; else if (x && once('capturedStrong')) t = U.capturedFirst; k = 'warn'; }
      if (!you && ev.check) { t = U.inCheck; k = 'warn'; }
      if (!t && help < 3 && !you) { const d = threat(); if (d) { t = fill(U.coachThreat, d); k = 'warn'; warn = d.s; h.paint(); } }
      if (!t && help < 99 && you && ev.check && once('coachCheck')) t = U.coachCheckThem;
      if (t) { say(t, k); ev.told = true; } else idle();
    }
    async function finish() {
      const p = pos(), o = F.over; busy = true; h.paint(); if (help < 99 && !F.counted) { F.counted = 1; S.prof.seen.fights = help + 1; }
      if (o.r === 'W') {
        save(true); side();
        if (o.how === 'mate') { h.b.fx(p.bk, 'fx-topple'); let i = 0; for (let s = 0; s < 64; s++) if (p.b[s] > 0) h.b.fx(s, 'fx-hop', i++); } else h.b.fx(p.bk, 'fx-bow');
        { const t = o.how === 'mate' ? U.winMate : U.winRout; h.b.banner(o.how === 'mate' ? U.winTitleMate : U.winTitleRout, info.kind === 'dungeon' ? W.foes[info.enc].win : t.slice(t.indexOf('. ') + 2), (p.bk >> 3) >= 4 ? 'low' : 'high'); } say(o.how === 'mate' ? U.winMate : U.winRout, 'good'); $('.msg').classList.add('quiet');
      } else if (o.r === 'D') { save(true); side(); const t = { stalemate: U.drawStalemate, repetition: U.drawRepetition, limit: fill(U.drawLimit, { n: F.limit }) }[o.how]; h.b.banner(U.drawTitle, t); say(info.kind === 'dungeon' ? U.drawBoss : U.drawPass, 'turn'); }
      else {
        r.phase = 'loss'; r.lost = { how: o.how }; bank(); save(true); side(); h.b.fx(p.wk, 'fx-fall'); h.b.el.classList.add('fx-quiet'); say(o.how === 'mate' ? U.lossMate : U.lossRout, 'warn'); readBack(); await wait(1400); if (tk === stamp) loss(true);
      }
    }
    acts = {
      on: () => { G.leaveFight(r, now()); save(); resume(); },
      // first tap: what it does and what it costs. Second tap: spent. A use that would show nothing is never taken.
      use: b => {
        const k = b.dataset.k, no = G.noUse(r, k), n = G.usesOf(r, k), nm = W.habits[k].name; if (busy || F.over || no === 'wait') return; h.clear(true); reach = null; warn = -1;
        if (no) { armed = null; side(); h.paint(); return say(U.noUse[no], 'turn'); }
        if (armed !== k) { armed = k; side(); h.paint(); return say(fill(U.useAsk[k], { n }), 'turn'); }
        armed = null; if (!G.spend(r, k)) return; F.t = now(); save(true); h.drop(); if (k === 'takeback') h.b.set(pos()); side(); h.paint(); say(fill(U.useDone[k], { n: n - 1 }), 'turn');
      }
    };
    h.b.set(pos()); side(); h.paint(); idle();
    if (F.over) { if (F.over.r === 'L') { r.phase = 'loss'; loss(); } else finish(); } else if (pos().stm < 0) enemy();
  }

  // ================= puzzle stop =================
  function puzzle() {
    const r = S.run, Z = r.puzzle, z = G.puzzleNow(r), head = fill(U.puzzleN, { i: Z.i + 1 });
    const kinds = Z.shown ? [] : unmet(z.fen.split(' ')[0]); if (kinds.length) return meet(kinds, puzzle);
    quiz(z, { bar: bar(), head, hint: S.prof.coach, onHint: () => { r.log.hints = (r.log.hints || 0) + 1; }, tries: 2, used: Z.shown ? 0 : Z.tries, shown: Z.shown, right: Z.ok[Z.i], answer: u => { G.tryPuzzle(r, u, now()); save(); }, next: () => { G.nextPuzzle(r, now()); save(); resume(); } });
  }
  function puzzleEnd() {
    const r = S.run, n = r.puzzle.solved, pass = n >= 2; let id = 0;
    if (pass) { r.puzzleLine = fill(G.stopInfo(r).either ? U.puzzlePassedEither : U.puzzlePassed, { n }); r.gain = gainsOf(r); G.leavePuzzle(r); save(); return resume(); }
    if (r.army.length < 2) { r.costNote = fill(U.puzzleNoCost, { n }); G.leavePuzzle(r); save(); return resume(); }
    show('reward pay', bar() + '<div class="pad head"><h2>' + esc(fill(U.puzzleFailed, { n })) + '</h2><p class="sub">' + esc(U.puzzleCostPick) + '</p></div><div class="big army choose">' + picksOf(r.army) + '</div><div class="foot">' + btn('ok', U.takeIt, 'off') + '</div>');
    acts = { u: b => { id = +b.dataset.id; $$('.pickunit').forEach(x => x.classList.toggle('aim', x === b)); $('[data-a=ok]').classList.remove('off'); },
      ok: async () => { const p = r.army.find(x => x.id === id); if (!p) return; acts = {}; const u = $('.pickunit.aim .unit'); u.outerHTML = p.s > 1 ? unit(Object.assign({}, p, { s: p.s - 1 }), 'fx-snap', { lost: true }) : unit(p, 'fx-gone'); const o = G.leavePuzzle(r, id); r.costNote = o.gone ? fill(U.puzzleGone, { piece: name(o.t) }) : fill(U.puzzleWeaker, { piece: name(o.t), left: o.left }); save(); const tk = stamp; await wait(700); if (tk === stamp) resume(); } };
  }
  const pickable = (p, cls, n) => '<button class="pickunit' + (cls || '') + '" data-a="u" data-id="' + p.id + '" data-n="' + (n || 1) + '" aria-label="' + says(p) + '">' + unit(p, '', { n }) + '</button>';
  const picksOf = (l, cls) => stacks(l).map(x => pickable(x[0], cls ? cls(x[0]) : '', x[1])).join('');

  // ================= rewards =================
  const newsOf = r => (r.puzzleLine ? [r.puzzleLine] : []).concat((r.notes || []).map(noteText));
  const newsCard = l => l.length ? '<div class="card dark notes">' + l.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' : '';
  // step 1: one strength on a piece of your choice. The first tap shows it, the button makes it so.
  function strengthen() {
    const r = S.run, max = G.MAX_STRENGTH; let id = 0;
    show('reward strengthen' + (r.gain ? ' gained' : ''), bar(true) + '<div class="pad head"><h2>' + esc(r.reward.extra ? U.growExtra : U.growTitle) + '</h2>' + (r.reward.of > 1 ? '<span class="label">' + esc(fill(U.growCount, { i: r.reward.of - r.reward.str + 1, n: r.reward.of })) + '</span>' : '') + '<p class="sub">' + esc(U.growLine) + '</p></div>' + newsCard(newsOf(r)) + (r.gain || '') + '<div class="army big' + (stacks(r.army).length > 6 ? ' many' : '') + '">' + picksOf(r.army, p => p.s >= max ? ' full' : '') + '</div><p class="which" aria-live="polite"></p><div class="foot">' + btn('ok', U.growButton, 'off') + '</div>');
    const which = t => { $('.which').textContent = t; }, find = i => r.army.find(x => x.id === i), draw = (i, up) => { const p = find(i), u = p && $('.pickunit[data-id="' + i + '"] .unit'); if (u) u.outerHTML = unit(up ? Object.assign({}, p, { s: p.s + 1 }) : p, up ? 'fx-band' : '', { n: up ? 1 : +u.parentElement.dataset.n }); };
    acts = {
      u: b => { const p = find(+b.dataset.id); if (p.s >= max) return which(U.growFull); if (p.id === id) return; draw(id); id = p.id; draw(id, true); $$('.pickunit').forEach(x => x.classList.toggle('aim', x === b)); which(fill(U.growTo, { piece: name(p.t), left: p.s + 1 })); $('[data-a=ok]').classList.remove('off'); },
      ok: async () => { const p = find(id); if (!p || !G.growPiece(r, id)) return; acts = {}; r.puzzleLine = null; r.gain = null; save(); which(fill(U.grew, { piece: name(p.t), left: p.s })); $('[data-a=ok]').classList.add('off'); const tk = stamp; await wait(600); if (tk === stamp) resume(); }
    };
  }
  // step 2: one card
  function reward() {
    const r = S.run, cards = r.reward.cards; let card = null; const lines = newsOf(r);
    const both = r.reward.either, face = c => c === 'strength' ? both ? ['grow', fill(U.eitherStrength, { n: r.reward.give }), U.eitherStrengthLine] : ['grow', U.cardStrength, U.cardStrengthLine] : c.startsWith('habit:') ? [c.slice(6), fill(r.habits.includes(c.slice(6)) ? U.habitMore : U.habitNew, { name: W.habits[c.slice(6)].name, n: G.USES }), r.habits.includes(c.slice(6)) ? fill(U.habitHave, { n: G.usesOf(r, c.slice(6)) }) + ' ' + W.habits[c.slice(6)].line : W.habits[c.slice(6)].line] : [c, U.addPiece[c], U.addPieceLine[c]];
    show('reward', bar(true) + '<div class="pad head"><h2>' + esc(both ? U.eitherTitle : U.rewardTitle) + '</h2>' + (lines.length ? '' : '<p class="sub">' + esc(both ? U.eitherLine : r.brass ? U.rewardPickBrass : U.rewardPick) + '</p>') + '</div>' + (r.gain || '') + newsCard(lines) + '<div class="picks grow' + (cards.length > 3 ? ' four' : '') + '">' + cards.map(c => { const f = face(c); return '<button class="pick" data-a="card" data-c="' + c + '" aria-pressed="false"><span class="art">' + A.reward(f[0]) + '</span><span><span class="h3">' + esc(f[1]) + '</span><p class="sub">' + esc(f[2]) + '</p></span></button>'; }).join('') + '</div><div class="pad"><span class="label which">' + esc(U.army) + '</span></div><div class="army">' + picksOf(r.army) + '</div><div class="foot">' + btn('ok', U.takeIt, 'off') + '</div>');
    acts = {
      card: b => { card = b.dataset.c; $('.picks').classList.add('chosen'); $$('.pick').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); $('.which').textContent = U.army; $('[data-a=ok]').classList.remove('off'); },
      u: b => { const p = r.army.find(x => x.id === +b.dataset.id); $('.which').textContent = fill(U.strengthOf, { piece: name(p.t), left: p.s, max: G.MAX_STRENGTH }); },
      ok: async () => {
        const c = card; if (!c || !G.takeReward(r, c)) return; acts = {}; r.puzzleLine = null; r.gain = null; save(); const tk = stamp;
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
    const more = r.opened ? U.startPlayerOpen : boss ? W.foes[info.enc].name + ': ' + W.foes[info.enc].lose : r.area === 2 ? fill(U.lossStop, { place: placeText(r.area, r.stop) }) + ' ' + U.lossSaved : lost < 2 ? cap(placeText(r.area, r.stop)) + '. ' + U.lossFirst : fill(U.lossStop, { place: placeText(r.area, r.stop) }), n = G.levelOf(r), row3 = n > 1 && [r.log].concat(S.logs.filter(l => l !== r.log && l.ended !== 'left').slice(-2)).filter(l => l.ended === 'lost' && G.levelOf(l) === n).length === 3, sub = more + (row3 ? ' ' + U.easierHint : '');
    const tk = show('loss' + (rise ? ' rise' : ''), '<div class="head"><h2>' + esc(U.lostTitle) + '</h2><p class="sub">' + esc(sub) + '</p></div><div class="board"></div><div class="card lesson"><p class="lead">' + esc(LS.lead) + '</p><p class="say" aria-live="polite">' + esc(U.reading) + '</p></div><div class="grow"></div><div class="foot"><div class="earned"></div><div class="two"></div>' + btn('again', U.toWorld) + '<div class="links"><button class="link" data-a="menu">' + esc(U.menu) + '</button><button class="link" data-a="names">' + esc(W.squares.open) + '</button></div></div>');
    const earned = () => { const n = G.timberOf(r.log), m = r.won || []; $('.earned').innerHTML = n || m.length ? '<div class="gains">' + chip(0, fill(U.timberSoFar, { n: n + m.reduce((a, k) => a + G.MARKS[k][1], 0) })) + '</div>' : ''; }; earned();
    acts = { again: () => { fileRun(); S.screen = 'title'; save(); title(); } };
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
      r.log.lesson.tries.push(u); if (j.ok) { r.log.lesson.ok = true; bank(); earned(); } save();
      if (j.ok) { picture(null, u, L.fen); talk(j.best < -300 ? LS.soundHard : LS.soundMove, 'good'); two(''); beckon(); return; }
      picture(j.why, u, L.fen); const again = u === L.move; talk((again ? '' : LS.notSound + ' ') + (j.why.claim === 'plain' ? (again ? claimText(L) : '') : claimText(j.why)), 'warn'); two(btn('replay', U.tryAgain, 'wood') + btn('show', LS.showMe, 'wood')); acts.replay = replay; acts.show = reveal;
    }
    lesson();
  }

  // ================= the dungeon cleared: the next area opens =================
  function cleared() {
    const r = S.run, A1 = W.areas[r.area], next = W.areas[r.area + 1], news = !S.prof.cleared[r.area]; if (r.kept) return after(); if (news) { S.prof.cleared[r.area] = now(); r.news = true; } if (r.road === 1 && !S.prof.road2) S.prof.road2 = true; bank();
    const p = S.prof, lv = G.levelOf(r), mine = p.medals[r.area] = p.medals[r.area] || {};
    if (!r.medal) { r.medal = mine[lv] && r.log.level ? 'again' : 'new'; if (r.medal === 'new') r.opens = LV.find(n => G.LEVELS[n].needs === lv) || 0; mine[lv] = mine[lv] || now(); } save(true);
    const won = '<p class="sub medalline">' + esc(r.medal === 'new' ? fill(U.medalWon, { place: A1.dungeon, level: levelName(lv), medal: W.levels[lv].medal }) : fill(U.medalAgain, { level: levelName(lv) })) + (r.opens ? ' ' + esc(fill(U.levelOpened, { level: levelName(r.opens), area: inText(A1.name) })) : '') + '</p>';
    show('title won medalled', '<div class="heroart">' + WP_WORLD.medal(lv, 'won') + '</div><div class="head"><h2>' + esc(U.clearedTitle) + '</h2><p class="tagline">' + esc(A1.cleared) + (r.news && next ? ' ' + esc(fill(U.areaOpen, { name: next.name })) : '') + '</p>' + won + '</div>' + tallyRows(G.timberLines(r.log), r.won || []) + '<div class="foot">' + btn('go', U.toWorld) + '</div>');
    if (next && r.area === 1) { $('[data-a=go]').textContent = U.next; acts = { go: () => { r.kept = 1; save(); after(); } }; return; }
    acts = { go: () => home('area' + r.area) };
  }
  const home = aim => { fileRun(); if (S.prof.news) S.prof.news.lines = null; S.screen = 'title'; save(true); title(aim); };
  // ================= behind the Old Barn: which chess set stays saved, and walk on or go home =================
  function after() {
    const r = S.run, p = S.prof, today = G.setOf(r); if (!p.saved) { p.saved = Object.assign(G.setOf(r), { at: now() }); save(true); }     // the first one saves itself
    const was = p.saved, same = was.n === r.n; let keep = same ? 'today' : '';
    const card = (k, z, label) => { const h = '<span class="setrow"><span class="h3">' + esc(label) + '</span><span class="sub">' + esc(setLine(z)) + '</span></span><span class="army kept">' + unitsSet(z) + '</span>' + usesRow(z).replace(/^<p/, '<span').replace(/p>$/, 'span>'); return !same ? '<button class="pick set" data-a="' + k + '" aria-pressed="false">' + h + '</button>' : '<div class="pick set only">' + h + '</div>'; };
    show('reward after', '<header class="bar"><span class="h3">' + esc(W.areas[1].dungeon) + '</span><button class="iconbtn" data-a="menu">' + esc(U.menu) + '</button></header><div class="pad head"><h2>' + esc(U.afterTitle) + '</h2><p class="sub">' + esc(!same ? U.afterChoose : U.afterFirst) + '</p></div><div class="picks grow' + (!same ? ' both' : '') + '">' + card('today', today, U.setToday) + (!same ? card('before', was, U.setBefore) : '') + '</div><p class="sub walkline">' + esc(U.walkOnLine) + '</p><div class="foot">' + btn('walk', fill(U.walkOn, { name: inText(W.areas[2].name) }), keep ? '' : 'off') + btn('home', U.toWorld, keep ? 'quiet' : 'quiet off') + '</div>');
    const pick = k => () => { keep = k; $$('.pick.set').forEach(x => { const on = x.dataset.a === k; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); $$('.foot .btn').forEach(x => x.classList.remove('off')); }, settle = () => { if (!keep) return false; if (keep === 'today') p.saved = Object.assign(today, { at: now() }); return true; };
    acts = { today: pick('today'), before: pick('before'), walk: () => { if (keep) pickLevel(2, n => { if (settle()) beginSet(today, 'walk', n); }, { last: G.levelOf(r), set: today }); }, home: () => { if (settle()) home('area2'); } };
  }

  // ---- start ----
  function route() { if (S.screen === 'prologue') prologue(); else if (S.screen === 'test') test(); else if (S.screen === 'run' && S.run) { resume(); if (S.prof.tuned && !sheet.acts) tunedSheet(); else if (S.prof.newHelp && !sheet.acts && S.run && !S.run.done && S.run.phase !== 'loss') helpSheet(route); } else title(); }
  document.body.insertAdjacentHTML('afterbegin', A.defs);
  // A save from before strength was rebuilt (version 1): keep the past, close the run that was under way, and say so once.
  function bring(d) {
    if (!d || d.v === 2) return d || null; if (d.v !== 1) return null; const p = d.prof = Object.assign(fresh().prof, d.prof), on = d.run && !d.run.done;
    if (d.run && !d.run.filed) { if (on) { d.run.log.ended = 'rules changed'; d.run.log.at = d.run.stop; } d.logs = (d.logs || []).concat(d.run.log); }
    d.v = 2; d.run = null; p.best = 0; if (p.runs) p.notice = { closed: !!on, road2: !!p.road2 }; if (d.screen === 'run') d.screen = 'title'; return d;
  }
  // A save from before round 4: what was bought stays, once each. Marks already earned stay earned and are not paid again. Past runs count toward the new Marks, and those they had already earned are paid now, once.
  const OLD = ['promote', 'bishop', 'fork', 'plain', 'trade'];
  function tune(d) {
    const p = d.prof; if (!p || p.round >= 4) return d; const was = p.timber == null; p.round = 4; p.marks = Object.assign({}, p.marks); p.left = p.left || {}; p.have = {}; for (const k in p.owned || {}) p.have[k] = 1;
    if (p.owned && p.owned.pawn && p.owned.bishop && p.owned.knight) p.left = {};       // the old limit of two had sent one of these home
    const r = d.run, logs = (d.logs || []).filter(l => l.rules >= 3 && l.stops).concat(r && r.marked && !r.filed && r.log ? r.log : []), n = {}; for (const l of logs) { const m = G.marksOf(l); for (const k in m) if (was || !OLD.includes(k)) n[k] = (n[k] || 0) + m[k]; }
    let gift = 0; for (const k in n) { p.marks[k] = (p.marks[k] || 0) + n[k]; if (p.marks[k] >= G.MARKS[k][0]) gift += G.MARKS[k][1]; }
    if (!was) p.timber += gift; else p.owe = gift; if (gift) p.markGift = gift; if (p.runs && !p.notice) p.tuned = 1;
    if (r && r.marked && r.log && r.log.lesson && r.log.lesson.ok) r.soundPaid = true;
    if (r && r.fight && !r.fight.over && r.fight.limit === 40) r.fight.limit = G.LIMIT; return d;
  }
  function limits(d) { const r = d.run; if (!r || r.uses || !r.army) return d; r.uses = {}; for (const k of r.habits || []) r.uses[k] = G.USES; if (r.fight) { delete r.fight.takeback; r.fight.on = {}; } G.tidyOffer(r); return d; }
  // A save from before the Coppice could be walked: the best chess set an earlier Old Barn win left is read back from the logs and saved, so nobody has to win the barn again to go on.
  function coppice(p, logs, r) {
    if (p.news6) return; p.news6 = 1; if (!p.cleared || !p.cleared[1]) return; p.newArea = 1; if (p.saved) return; let best = null; const fit = z => { if (z && z.army.length && (!best || G.powerOf(z) > G.powerOf(best))) best = z; };
    if (r && r.done === 'cleared' && r.area === 1 && r.army && r.uses) fit(G.setOf(r)); for (const l of logs || []) { try { fit(G.setFromLog(l)); } catch (e) { /* a log this build cannot read */ } }
    if (best) p.saved = Object.assign(best, { at: 1 });
  }
  // A save from before there were levels: all of it was medium, so an area already cleared has its medium medal, and hard is open there.
  function levels(p) {
    if (p.news7) return; p.news7 = 1; p.medals = Object.assign({}, p.medals); for (const a in p.cleared || {}) if (p.cleared[a]) p.medals[a] = Object.assign({ [G.MEDIUM]: p.cleared[a] }, p.medals[a]);
    if (p.runs) { p.newLevels = 1; p.level = G.MEDIUM; }
  }
  const opened = WP_STORE.open(), take = d => { d = bring(d); if (d) { limits(d);
    const old = d.prof && d.prof.timber == null, had5 = d.prof && d.prof.help == null, had6 = d.prof && !d.prof.news6, had7 = d.prof && !d.prof.news7; S = Object.assign(fresh(), tune(d)); S.prof = Object.assign(fresh().prof, d.prof);
    if (old) { const p = S.prof; for (const l of S.logs) if (l.rules >= 3 && l.stops) p.timber += G.timberOf(l); if (p.timber) p.gift = p.timber; p.timber += p.owe || 0; delete p.owe; p.coach = !p.knows && !p.road2; if (p.proDone) p.pro = 0; }   // a save from before the workshop: pay for past runs once
    if (had5 && S.prof.runs) S.prof.newHelp = 1; if (had6) { S.prof.news6 = 0; coppice(S.prof, S.logs, S.run); } if (had7) { S.prof.news7 = 0; levels(S.prof); } return true; } return false; };
  const noteOpen = () => { S.opens.push(now()); if (S.opens.length > 60) S.opens.shift(); };
  const had = take(opened.local); noteOpen();
  if (had) route(); else {                                    // nothing in this browser: give the account a moment before offering a fresh start
    let shown = false; const go = () => { if (!shown) { shown = true; route(); } };
    if (!(window.claude && window.claude.use)) go(); else { show('title', '<div class="heroart">' + A.hero + '</div><div class="head"><h1 class="wordmark">' + esc(U.title) + '</h1><p class="tagline">' + esc(U.looking) + '</p></div>'); setTimeout(go, 6000); opened.account.then(() => setTimeout(go, 0)); }
  }
  // The account answers later than this browser. Newer there and nothing done here yet: use it. Something already done here: keep the run on screen, add the past to it.
  function join(d) {
    const q = d.prof || {}, p = S.prof; if (q.markGift && !p.markGift) p.markGift = q.markGift; if (q.tuned) p.tuned = 1; if (q.newHelp || (q.help == null && q.runs)) p.newHelp = 1; p.have = Object.assign({}, p.have); for (const k in q.have || {}) p.have[k] = Math.max(p.have[k] || 0, q.have[k]); const have = new Set(S.logs.map(l => l.seed)); p.best = Math.max(p.best, q.best || 0); p.road2 = p.road2 || !!q.road2; p.proDone = p.proDone || !!q.proDone; p.knows = p.knows || !!q.knows; p.seen = Object.assign({}, q.seen, p.seen); p.cleared = Object.assign({}, q.cleared, p.cleared);
    p.owned = Object.assign({}, q.owned, p.owned); p.left = Object.assign({}, q.left, p.left); if (q.timber == null) { for (const l of d.logs || []) if (l.rules >= 3 && l.stops && !have.has(l.seed)) p.timber += G.timberOf(l); } else p.timber = Math.max(p.timber || 0, q.timber); p.marks = Object.assign({}, p.marks); for (const k in q.marks || {}) p.marks[k] = Math.max(p.marks[k] || 0, q.marks[k]);
    const past = (d.logs || []).filter(l => !have.has(l.seed)); if (d.run && !d.run.filed && !(S.run && d.run.seed === S.run.seed)) past.push(d.run.log); const known = new Set((d.logs || []).map(l => l.seed).concat(d.run ? d.run.seed : [])), mine = S.logs.concat(S.run && !S.run.filed ? S.run.log : []).filter(l => !known.has(l.seed)).length;
    S.logs = past.concat(S.logs); p.runs = Math.max(p.runs, (q.runs || 0) + mine); if (!q.news6) { const o = Object.assign({}, q); coppice(o, d.logs, d.run); if (o.newArea) p.newArea = 1; if (o.saved && !p.saved) p.saved = o.saved; } else if (q.saved && (!p.saved || (q.saved.at || 0) > (p.saved.at || 0))) p.saved = q.saved; { const o = Object.assign({}, q); levels(o); if (o.newLevels && !q.news7) p.newLevels = 1; const m = p.medals = Object.assign({}, p.medals); for (const a in o.medals || {}) m[a] = Object.assign({}, o.medals[a], m[a]); if (p.level == null && o.level) p.level = o.level; } S.opens = (d.opens || []).concat(S.opens).slice(-60); if (S.run) { S.run.n = S.run.log.n = p.runs; } S.rev = Math.max(S.rev || 0, d.rev || 0);
  }
  opened.account.then(d => { d = bring(d); if (d && touched) d = tune(d); const newer = d && (d.rev || 0) > (S.rev || 0); if (newer && !touched) { const o = S.opens; if (take(d)) { S.opens = S.opens.concat(o.slice(-1)); route(); } } else if (touched) { if (newer) join(d); WP_STORE.save(S); } });
  window.WP_DEBUG = { state: () => S, think, logText, route };
})();
