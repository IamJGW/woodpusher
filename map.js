/* Woodpusher round 3: the map, the progress strip, world page pictures and keeper portraits.
   Plain script, load after art.js: sets globalThis.WP_MAP. Original drawings, no third-party art.
   Needs WP_ART.defs on the page (the piece symbols) for the king marker and the portraits. Styles are in r3.css. */
(function () {
  'use strict';
  // ---- palette (mirrors theme.css and art.js) ----
  var INK = '#14211F', DEEP = '#0F2E2A', BENCH = '#17403B', UP = '#215A52', LINE = '#2F7167', STAIN = '#6FA498',
    LIME = '#E6D3A6', WOOD = '#F5E6BF', SHADE = '#D6B682', EDGE = '#B8935A', STRAW = '#FFF1C9',
    WAL = '#5E3D2C', WAL2 = '#3A2218', WAL3 = '#8C6046', DARK = '#170C07', OUT = '#452B1C',
    RED = '#E2472A', RED2 = '#A82E18', GRAPH = '#1D1730', BRASS = '#EDA91F', BRASS2 = '#B56F0B', BRASS3 = '#FFE38C';
  var NS = ' vector-effect="non-scaling-stroke"';
  function r1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  // ---- where things sit, in percent of the map box. Row 1 is at the bottom, the keep at the top. ----
  var X = [[17, 50, 83], [20, 52, 80], [16, 48, 82], [21, 51, 84], [18, 50, 81]];
  var Y = [85, 71.2, 57.4, 43.6, 29.8], KEEP = [50, 12], START = [33.5, 97];

  // ---- tokens: one shape per kind, so they read without color. 48 box. ----
  var GL = {
    easy: 'M24 11.5A5.6 5.6 0 0 1 27.7 21.3L30.5 31.5H34.5V36.5H13.5V31.5H17.5L20.3 21.3A5.6 5.6 0 0 1 24 11.5Z',
    hard: 'M13.5 11H18.2V14.6H21.6V11H26.4V14.6H29.8V11H34.5V20.6L31 23.4V30.6L35.5 33V37.5H12.5V33L17 30.6V23.4L13.5 20.6Z',
    puzzle: 'M13.5 17.5H21A4 4 0 1 1 27 17.5H34.5V25A4 4 0 1 0 34.5 31V36H13.5Z'
  };
  var STAR = (function () { var s = '', i, a, r; for (i = 0; i < 16; i++) { a = Math.PI * i / 8 - Math.PI / 2; r = i % 2 ? 17.6 : 23.4; s += (i ? 'L' : 'M') + r1(24 + Math.cos(a) * r) + ' ' + r1(24 + Math.sin(a) * r); } return s + 'Z'; })();
  var OK = '<path class="t-ok" d="M13 25L21 33L36 14" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
  function token(kind) {
    if (kind === 'keep') return '<svg class="tok" viewBox="-2 -4 76 66" aria-hidden="true">' + barnBody(true) + '</svg>';
    var s = '<svg class="tok" viewBox="0 0 48 48" aria-hidden="true">';
    if (kind === 'hard') s += '<path class="t-bg" d="' + STAR + '" fill="' + RED + '"/><path class="t-sh" d="M24 0.6L26.7 7.7L33 2.4L32.7 10L40.5 7.5L37.3 14.4L45.6 15L40.3 20.4L47.4 24L40.3 27.6L45.6 33L37.3 33.6L40.5 40.5L32.7 38L33 45.6L26.7 40.3L24 47.4Z" fill="' + RED2 + '"/>' +
      '<path d="' + STAR + '" fill="none" stroke="' + DARK + '" stroke-width="3" stroke-linejoin="round"/><path class="t-gl" d="' + GL.hard + '" fill="' + STRAW + '" stroke="' + DARK + '" stroke-width="2" stroke-linejoin="round"/>';
    else if (kind === 'puzzle') s += '<path class="t-bg" d="M12 5H36Q43 5 43 12V36Q43 43 36 43H12Q5 43 5 36V12Q5 5 12 5Z" fill="' + STAIN + '"/><path class="t-sh" d="M24 5H36Q43 5 43 12V36Q43 43 36 43H24Z" fill="#4E8479"/>' +
      '<path d="M12 5H36Q43 5 43 12V36Q43 43 36 43H12Q5 43 5 36V12Q5 5 12 5Z" fill="none" stroke="' + DEEP + '" stroke-width="3"/><path class="t-gl" d="' + GL.puzzle + '" fill="' + STRAW + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/>';
    else s += '<circle class="t-bg" cx="24" cy="24" r="19.5" fill="' + WOOD + '"/><path class="t-sh" d="M24 4.5A19.5 19.5 0 0 1 24 43.5Z" fill="' + SHADE + '"/>' +
      '<circle cx="24" cy="24" r="19.5" fill="none" stroke="' + OUT + '" stroke-width="3"/><path class="t-gl" d="' + GL.easy + '" fill="' + WAL + '" stroke="' + DARK + '" stroke-width="2" stroke-linejoin="round"/>';
    return s + OK + '</svg>';
  }
  // the barn, 0 0 72 58: gambrel roof, big door, lantern light inside
  function barnBody(lit) {
    return '<path d="M8 56V28L18 12L36 4L54 12L64 28V56Z" fill="' + WAL + '"/><path d="M36 4L54 12L64 28V56H44V30L40 12Z" fill="' + WAL2 + '"/>' +
      '<path d="M20 56V30M28 56V26M44 56V26M52 56V30" stroke="' + DARK + '" stroke-width="1.2" opacity=".55"/>' +
      '<path d="M3 30L8 28L18 12L36 4L54 12L64 28L69 30L57 8L36 -1L15 8Z" fill="' + EDGE + '"/><path d="M36 -1L57 8L69 30L64 28L54 12L36 4Z" fill="#8F6C3C"/>' +
      '<path d="M3 30L15 8L36 -1L57 8L69 30L64 28L54 12L36 4L18 12L8 28Z" fill="none" stroke="' + DARK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M8 28V56H64V28" fill="none" stroke="' + DARK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path class="b-door" d="M25 56V33Q36 24 47 33V56Z" fill="' + (lit ? STRAW : DARK) + '" stroke="' + DARK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      (lit ? '<path d="M36 28.5V56" stroke="' + DARK + '" stroke-width="2"/><path d="M25 56V33Q30.5 28.5 36 28.5V56Z" fill="' + WAL3 + '" stroke="' + DARK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M29 38V52" stroke="' + DARK + '" stroke-width="1.4"/>' : '<path d="M36 28.5V56" stroke="' + WAL3 + '" stroke-width="1.6"/>') +
      '<path d="M31 14H41V21H31Z" fill="' + DARK + '" stroke="' + DARK + '" stroke-width="2" stroke-linejoin="round"/><path d="M36 14V21M31 17.5H41" stroke="' + EDGE + '" stroke-width="1.3"/>';
  }
  function keepToken(d) {
    var n = (d && d.games) || 2, won = (d && d.won) || 0, i, s = '<svg class="tok" viewBox="-2 -4 76 66" aria-hidden="true">' + barnBody(true);
    s += '</svg><span class="games" aria-hidden="true">';
    for (i = 0; i < n; i++) s += '<i class="' + (i < won ? 'won' : '') + '"></i>';
    return s + '</span>';
  }

  // ---- small carved props for the land. Fixed pixel size, so nothing stretches. ----
  var PROP = {
    tree: [34, 38, '<path d="M15 37V24H19V37Z" fill="' + WAL + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/><path d="M17 3L27 7L31 16L27 24L17 27L7 24L3 16L7 7Z" fill="#2F7167" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 3L27 7L31 16L27 24L17 27L19 16Z" fill="#256158"/>'],
    apple: [34, 38, '<path d="M15 37V24H19V37Z" fill="' + WAL + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/><path d="M17 3L27 7L31 16L27 24L17 27L7 24L3 16L7 7Z" fill="#2F7167" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 3L27 7L31 16L27 24L17 27L19 16Z" fill="#256158"/><g fill="' + RED + '" stroke="' + DEEP + '" stroke-width="1"><circle cx="11" cy="12" r="2.4"/><circle cx="21" cy="9" r="2.4"/><circle cx="15" cy="20" r="2.4"/><circle cx="24" cy="18" r="2.4"/></g>'],
    hay: [36, 30, '<path d="M4 28L8 12L18 4L28 12L32 28Z" fill="#C79B5E" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 4L28 12L32 28H20L21 12Z" fill="#A47A40"/><path d="M11 16L10 25M16 12L15 25M24 15L25 25" stroke="' + STRAW + '" stroke-width="1.5" stroke-linecap="round" opacity=".7"/><path d="M4 28L8 12L18 4L28 12L32 28Z" fill="none" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/>'],
    fence: [44, 24, '<g fill="' + SHADE + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"><path d="M2 10H42V14H2ZM2 17H42V21H2Z"/><path d="M6 23V6L9 3L12 6V23ZM19 23V6L22 3L25 6V23ZM32 23V6L35 3L38 6V23Z" fill="' + WOOD + '"/></g>'],
    hen: [26, 24, '<path d="M4 12L9 8L15 10L19 5L22 8L20 15L15 19H8L4 16Z" fill="' + WOOD + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/><path d="M19 4L21 1L23 4Z" fill="' + RED + '" stroke="' + DEEP + '" stroke-width="1"/><path d="M22 8L25 9L22 10.5Z" fill="' + BRASS + '"/><circle cx="20" cy="7.6" r="1" fill="' + DEEP + '"/><path d="M10 19V23M14 19V23" stroke="' + BRASS2 + '" stroke-width="1.6" stroke-linecap="round"/>'],
    mill: [38, 44, '<path d="M11 43L14 18H26L29 43Z" fill="' + WOOD + '" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 18H26L29 43H21Z" fill="' + SHADE + '"/><path d="M12 19L20 9L28 19Z" fill="' + WAL + '" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 43V34H23V43" fill="' + DEEP + '"/><g stroke="' + DEEP + '" stroke-width="5" stroke-linecap="round"><path d="M20 20L6 6M20 20L34 6M20 20L6 34M20 20L34 34"/></g><g stroke="' + LIME + '" stroke-width="2.4" stroke-linecap="round"><path d="M20 20L6 6M20 20L34 6M20 20L6 34M20 20L34 34"/></g><circle cx="20" cy="20" r="2.6" fill="' + RED + '" stroke="' + DEEP + '" stroke-width="1.4"/>'],
    pond: [44, 22, '<path d="M4 12Q6 3 20 3Q40 2 41 11Q42 20 24 20Q5 21 4 12Z" fill="' + STAIN + '" stroke="' + DEEP + '" stroke-width="2.2"/><path d="M12 10H22M24 14H34" stroke="' + STRAW + '" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>'],
    door: [40, 30, '<path d="M4 30V12Q20 -2 36 12V30Z" fill="' + WAL + '" stroke="' + DEEP + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 30V15Q20 7 29 15V30Z" fill="' + STRAW + '" stroke="' + DEEP + '" stroke-width="2"/>']
  };
  var LAND = { 1: [
    ['fence', 66.5, 86], ['hen', 72, 95.5], ['hay', 35.5, 70.5], ['tree', 66.5, 69.5], ['apple', 32, 55], ['apple', 65, 54.5], ['apple', 96, 48], ['mill', 36, 39.5], ['pond', 68, 41.5],
    ['hay', 96.5, 77], ['tree', 3.5, 62], ['tree', 4, 33.5], ['fence', 34.5, 27], ['tree', 65.5, 25], ['tree', 95, 19], ['tree', 8, 12], ['hen', 5, 92]
  ] };
  function prop(p) { var d = PROP[p[0]]; return '<svg class="prop" style="left:' + p[1] + '%;top:' + p[2] + '%;width:' + d[0] + 'px;height:' + d[1] + 'px;margin:-' + (d[1] / 2) + 'px 0 0 -' + (d[0] / 2) + 'px" viewBox="0 0 ' + d[0] + ' ' + d[1] + '" aria-hidden="true">' + d[2] + '</svg>'; }

  // the ground itself: big field patches that may stretch with the box. Lines keep their width.
  function land(area) {
    var f = function (d, fill) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + DEEP + '" stroke-width="2"' + NS + ' stroke-linejoin="round"/>'; };
    var rows = function (d, c, o) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="1.2" opacity="' + o + '"' + NS + '/>'; };
    var s = '<svg class="land" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="#1B4A44"/>';
    if (area === 1) {
      s += f('M0 100V79L39 71L47 100Z', '#1A4640') + f('M47 100L39 71L100 81V100Z', '#1F5149') +
        f('M0 79V52L30 46L62 59L39 71Z', '#3A5242') + f('M100 81L39 71L62 59L100 50Z', '#1A4640') +
        f('M0 52V28L44 31L30 46Z', '#1F5149') + f('M30 46L44 31L100 27V50L62 59Z', '#235A51') +
        f('M0 28V0H100V27L44 31Z', '#1A4640') + f('M14 28.6Q50 -12 86 28L44 31Z', '#27665C');
      s += rows('M4 83L40 76M5 89L42 82M6 95L44 88', STAIN, .22) + rows('M4 58L34 52M5 64L46 57M5 70L42 66M4 76L30 71', STRAW, .26) +
        rows('M54 37L96 33M56 43L96 39M60 50L96 45', STAIN, .22) + rows('M52 78L96 85M50 84L96 91M49 91L96 97', STAIN, .18);
    }
    return s + '</svg>';
  }

  // ---- paths ----
  function curve(a, b) { var dy = (a[1] - b[1]) * .5; return 'M' + a[0] + ' ' + a[1] + 'C' + a[0] + ' ' + r1(a[1] - dy) + ' ' + b[0] + ' ' + r1(b[1] + dy) + ' ' + b[0] + ' ' + b[1]; }
  function edges(m) {
    var out = { shut: '', ahead: '', open: '', walked: '' }, path = m.path || [], R = m.rows, D = m.dungeon || {}, r, l, p, k, q, c;
    var add = function (cls, a, b) { var d = curve(a, b); out[cls] += cls === 'walked' ? '<path class="p-walked-o" d="' + d + '"' + NS + '/><path class="p-walked" d="' + d + '"' + NS + '/>' : cls === 'open' ? '<path class="p-open-o" d="' + d + '"' + NS + '/><path class="p-open" d="' + d + '"' + NS + '/>' : '<path class="p-' + cls + '" d="' + d + '"' + NS + '/>'; };
    var step = function (a, b) { var i = path.indexOf(a); return i >= 0 && path[i + 1] === b; };
    for (l = 0; l < R[0].length; l++) { p = R[0][l]; add(path[0] === p.id ? 'walked' : !path.length && p.state === 'open' ? 'open' : path.length || p.state === 'shut' ? 'shut' : 'ahead', START, [X[0][l], Y[0]]); }
    for (r = 0; r < R.length; r++) for (l = 0; l < R[r].length; l++) {
      p = R[r][l];
      if (r === R.length - 1) { c = p.state === 'shut' ? 'shut' : path[path.length - 1] === p.id && (D.state === 'now' || D.state === 'done') ? 'walked' : p.state === 'now' && D.state === 'open' ? 'open' : p.state === 'done' ? 'shut' : 'ahead'; add(c, [X[r][l], Y[r]], KEEP); continue; }
      for (k = 0; k < (p.next || []).length; k++) {
        q = R[r + 1][p.next[k]];
        c = step(p.id, q.id) ? 'walked' : p.state === 'shut' || q.state === 'shut' || p.state === 'done' ? 'shut' : p.state === 'now' ? (q.state === 'open' ? 'open' : 'shut') : 'ahead';
        add(c, [X[r][l], Y[r]], [X[r + 1][p.next[k]], Y[r + 1]]);
      }
    }
    return '<svg class="paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + out.shut + out.ahead + out.open + out.walked + '</svg>';
  }
  function king() { return globalThis.WP_ART ? '<span class="you" aria-hidden="true">' + WP_ART.piece('K', 'w') + '</span>' : '<span class="you plain" aria-hidden="true"></span>'; }

  /* draw(model) -> html for the .map box. See BRIEF for the model. app.js adds class aim to the picked button. */
  function draw(m) {
    var area = m.area || 1, R = m.rows, D = m.dungeon || { id: 0, state: 'ahead', games: 2, won: 0 }, s = '<div class="wp-map area' + area + '">' + land(area), r, l, p;
    (LAND[area] || []).forEach(function (q) { s += prop(q); });
    s += edges(m);
    s += '<span class="start' + ((m.path || []).length ? ' left' : '') + '" style="left:' + START[0] + '%;top:' + START[1] + '%" aria-hidden="true">' + ((m.path || []).length ? '' : king()) + '</span>';
    for (r = 0; r < R.length; r++) for (l = 0; l < R[r].length; l++) {
      p = R[r][l];
      s += '<button class="place ' + p.kind + ' ' + p.state + '" data-a="place" data-id="' + p.id + '" aria-label="' + esc(p.label) + '" style="left:' + X[r][l] + '%;top:' + Y[r] + '%">' + token(p.kind) + (p.state === 'now' ? king() : '') + '</button>';
    }
    s += '<button class="place keep ' + D.state + '" data-a="place" data-id="' + (D.id || 0) + '" aria-label="' + esc(D.label) + '" style="left:' + KEEP[0] + '%;top:' + KEEP[1] + '%">' + keepToken(D) + (D.state === 'now' ? king() : '') + '</button>';
    return s + '</div>';
  }

  /* strip(model) -> progress strip for the header bar: five steps and the keep. About 200 x 30 px. */
  function strip(m) {
    var R = m.rows, D = m.dungeon || {}, s = '<div class="wp-strip" aria-hidden="true">', r, l, p, st, i;
    for (r = 0; r < R.length; r++) {
      p = null; for (l = 0; l < R[r].length; l++) if (R[r][l].state === 'now' || R[r][l].state === 'done') p = R[r][l];
      st = p ? p.state : 'todo';
      s += '<span class="step ' + st + (p ? ' ' + p.kind : '') + '">' + (p ? token(p.kind) : '<i></i>') + '</span>';
    }
    s += '<span class="step keep ' + (D.state === 'now' || D.state === 'done' ? D.state : 'todo') + '"><svg class="tok" viewBox="-2 -4 76 66">' + barnBody(D.state === 'now' || D.state === 'done') + '</svg><span class="games">';
    for (i = 0; i < (D.games || 2); i++) s += '<i class="' + (i < (D.won || 0) ? 'won' : '') + '"></i>';
    return s + '</span></span></div>';
  }

  // ---- world page pictures, 350 x 120 ----
  function smallTree(x, y, sc) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><path d="M-2 0V-9H2V0Z" fill="' + WAL + '" stroke="' + DEEP + '" stroke-width="1.6"/><path d="M0 -26L8 -23L11 -16L8 -9L0 -7L-8 -9L-11 -16L-8 -23Z" fill="#2F7167" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/><path d="M0 -26L8 -23L11 -16L8 -9L0 -7L2 -16Z" fill="#256158"/></g>'; }
  var THUMB = {
    1: function () {
      var s = '<rect width="350" height="120" fill="' + STAIN + '"/><circle cx="92" cy="30" r="17" fill="' + STRAW + '" opacity=".55"/><path d="M0 22H60M120 14H200M250 34H350" stroke="' + STRAW + '" stroke-width="2" opacity=".3"/>';
      s += '<path d="M0 70Q70 34 150 58Q230 22 350 52V120H0Z" fill="#2F7167" stroke="' + DEEP + '" stroke-width="2.4"/>';
      s += '<path d="M150 120Q170 60 262 38Q320 30 350 44V120Z" fill="#27665C" stroke="' + DEEP + '" stroke-width="2.4"/>';
      s += '<g transform="translate(238 2) scale(.74)">' + barnBody(true) + '</g>';
      s += '<path d="M0 120V82Q60 62 128 76Q190 88 232 120Z" fill="#3A5242" stroke="' + DEEP + '" stroke-width="2.4"/><path d="M8 92Q60 74 118 84M10 102Q70 84 150 98M14 112Q80 96 180 112" fill="none" stroke="' + STRAW + '" stroke-width="1.4" opacity=".3"/>';
      s += '<path d="M232 120Q250 86 350 78V120Z" fill="#1F5149" stroke="' + DEEP + '" stroke-width="2.4"/>';
      s += '<path d="M52 124Q96 96 150 100Q214 104 236 78Q250 60 262 46" fill="none" stroke="' + DEEP + '" stroke-width="9" stroke-linecap="round"/><path d="M52 124Q96 96 150 100Q214 104 236 78Q250 60 262 46" fill="none" stroke="' + LIME + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>';
      s += smallTree(292, 96, 1) + smallTree(314, 104, 1.15) + smallTree(336, 94, .95) + smallTree(186, 62, .8) + smallTree(26, 74, .9);
      s += '<g transform="translate(96 44) scale(.9)">' + PROP.mill[2] + '</g><g transform="translate(150 60) scale(.8)">' + PROP.hay[2] + '</g><g transform="translate(4 98) scale(.95)">' + PROP.fence[2] + '</g><g transform="translate(262 104) scale(.8)">' + PROP.hen[2] + '</g>';
      return s;
    },
    2: function () {
      var g = 'fill="none" stroke="' + GRAPH + '" stroke-linecap="round" stroke-linejoin="round"', s = '<rect width="350" height="120" fill="' + LIME + '"/>';
      s += '<path d="M0 18C90 12 200 24 350 16M0 46C120 40 240 54 350 44M0 78C100 72 220 84 350 76M0 104C110 98 230 110 350 102" fill="none" stroke="#7C5424" stroke-width="1.2" opacity=".2"/>';
      s += '<g ' + g + ' stroke-width="1.8" opacity=".82">';
      var T = [[40, 96, 1.2], [84, 84, .95], [118, 100, 1.1], [236, 82, .9], [276, 98, 1.25], [318, 86, 1]], i, t, x, y, k;
      for (i = 0; i < T.length; i++) { t = T[i]; x = t[0]; y = t[1]; k = t[2];
        s += '<path d="M' + (x - 4 * k) + ' ' + y + 'L' + (x - 2 * k) + ' ' + r1(y - 34 * k) + 'M' + (x + 4 * k) + ' ' + y + 'L' + (x + 2 * k) + ' ' + r1(y - 34 * k) + '"/>' +
          '<path d="M' + r1(x - 20 * k) + ' ' + r1(y - 40 * k) + 'Q' + r1(x - 26 * k) + ' ' + r1(y - 66 * k) + ' ' + x + ' ' + r1(y - 72 * k) + 'Q' + r1(x + 27 * k) + ' ' + r1(y - 64 * k) + ' ' + r1(x + 19 * k) + ' ' + r1(y - 39 * k) + 'Q' + x + ' ' + r1(y - 28 * k) + ' ' + r1(x - 20 * k) + ' ' + r1(y - 40 * k) + '"/>' +
          '<path d="M' + r1(x - 12 * k) + ' ' + r1(y - 46 * k) + 'l' + r1(9 * k) + ' ' + r1(-9 * k) + 'M' + r1(x - 4 * k) + ' ' + r1(y - 42 * k) + 'l' + r1(12 * k) + ' ' + r1(-12 * k) + 'M' + r1(x + 5 * k) + ' ' + r1(y - 42 * k) + 'l' + r1(9 * k) + ' ' + r1(-9 * k) + '" stroke-width="1.1"/>'; }
      s += '<path d="M150 62H206M154 62L146 104M202 62L210 104M164 62L160 92M192 62L196 92M146 104H164M192 104H210" /><path d="M158 54L198 50M160 58L200 54" stroke-width="2.4"/><path d="M178 34V78" stroke-width="1.4"/><path d="M174 34H182M175 78H181" stroke-width="1.4"/>';
      s += '<path d="M10 118Q70 104 130 112Q170 118 176 106" stroke-dasharray="5 6"/><path d="M182 104Q214 118 262 110Q310 102 344 112" stroke-dasharray="5 6"/></g>';
      s += '<path d="M171 97L185 111M185 97L171 111" stroke="' + RED + '" stroke-width="3" stroke-linecap="round"/>';
      s += '<g transform="translate(262 20) rotate(14)"><path d="M0 0H52V7H0Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M52 0L64 3.5L52 7Z" fill="' + WOOD + '" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M60 2.4L64 3.5L60 4.6Z" fill="' + INK + '"/></g>';
      return s;
    },
    shut: function () {
      var s = '<rect width="350" height="120" fill="' + DEEP + '"/>', B = [[38, 52, 80, 50], [134, 40, 86, 62], [236, 56, 78, 46]], i, b;
      for (i = 0; i < B.length; i++) { b = B[i];
        s += '<path d="M' + b[0] + ' ' + b[1] + 'h' + b[2] + 'v' + b[3] + 'h-' + b[2] + 'Z" fill="' + UP + '" stroke="' + LINE + '" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<path d="M' + b[0] + ' ' + b[1] + 'l12 -10h' + b[2] + 'l-12 10Z" fill="#27665C" stroke="' + LINE + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M' + (b[0] + b[2]) + ' ' + b[1] + 'l12 -10v' + b[3] + 'l-12 10Z" fill="' + BENCH + '" stroke="' + LINE + '" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<path d="M' + (b[0] + 8) + ' ' + (b[1] + 14) + 'h' + (b[2] - 20) + 'M' + (b[0] + 12) + ' ' + (b[1] + 28) + 'h' + (b[2] - 30) + '" stroke="' + LINE + '" stroke-width="1.4" opacity=".7"/>' +
          '<path d="M' + (b[0] + b[2] / 2) + ' ' + (b[1] + 6) + 'v' + (b[3] - 12) + '" stroke="' + STAIN + '" stroke-width="1.6" stroke-dasharray="3 5" opacity=".7"/>'; }
      return s;
    }
  };
  /* thumb(1) | thumb(2) | thumb('shut') -> picture for an area card */
  function thumb(area) { var f = THUMB[area] || THUMB.shut; return '<svg class="wp-thumb' + (area === 2 ? ' sketch' : '') + (THUMB[area] && area !== 'shut' ? '' : ' shut') + '" viewBox="0 0 350 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + f() + '</svg>'; }

  // ---- the keepers: walnut pieces with a face. 120 box; the piece sits in a 100 box moved to 10,12. ----
  function niche(glowX) {
    return '<path d="M8 118V44Q8 6 60 6Q112 6 112 44V118Z" fill="' + DEEP + '" stroke="' + DARK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="' + glowX + '" cy="62" r="30" fill="' + STRAW + '" opacity=".06"/><circle cx="' + glowX + '" cy="66" r="19" fill="' + STRAW + '" opacity=".07"/>' +
      '<path d="M8 100H112V118H8Z" fill="' + EDGE + '"/><path d="M8 100H112" stroke="' + DARK + '" stroke-width="2.4"/><path d="M36 100V118M82 100V118" stroke="#8F6C3C" stroke-width="1.6"/>';
  }
  function eye(x, y, lid, look) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="4.6" ry="4" fill="' + WOOD + '" stroke="' + DARK + '" stroke-width="1.6"/><circle cx="' + (x + (look || 0)) + '" cy="' + (y + .8) + '" r="2" fill="' + DARK + '"/>' +
      (lid ? '<path d="M' + (x - 5.2) + ' ' + (y - .4) + 'Q' + x + ' ' + (y - 6.6) + ' ' + (x + 5.2) + ' ' + (y - .4) + 'Z" fill="' + WAL3 + '" stroke="' + DARK + '" stroke-width="1.5" stroke-linejoin="round"/>' : '');
  }
  var FOE = {
    // Hob Latch: a stout rook, half asleep, moustache, the barn key at the belt and a lantern at the foot
    keeper1: function () {
      var s = niche(40) + '<path d="M22 104L10 110H88L104 104Z" fill="' + DARK + '" opacity=".45"/>';
      s += '<g transform="translate(13 14) scale(.94)"><use href="#wp-b-R" width="100" height="100"/>';
      s += eye(43.5, 48.5, 1, .6) + eye(57, 48.5, 1, .6);
      s += '<path d="M37.5 42.5L47 44.5M62.5 42.5L54 44.5" stroke="' + DARK + '" stroke-width="2.6" stroke-linecap="round"/>';
      s += '<path d="M50 55Q44 53.5 39 58Q35 62 32.5 60.5Q37 67 44 63.5Q48 61.5 50 59Q52 61.5 56 63.5Q63 67 67.5 60.5Q65 62 61 58Q56 53.5 50 55Z" fill="' + SHADE + '" stroke="' + DARK + '" stroke-width="1.8" stroke-linejoin="round"/>';
      s += '<circle cx="71" cy="80" r="5.2" fill="none" stroke="' + DARK + '" stroke-width="4.4"/><circle cx="71" cy="80" r="5.2" fill="none" stroke="' + BRASS + '" stroke-width="2.2"/>' +
        '<path d="M71 85V98M71 93H76M71 97.5H75" stroke="' + DARK + '" stroke-width="4.4" stroke-linecap="round"/><path d="M71 85V98M71 93H76M71 97.5H75" stroke="' + BRASS + '" stroke-width="2.2" stroke-linecap="round"/>';
      s += '</g>';
      s += '<g transform="translate(16 76)"><path d="M3 10H15L17 26H1Z" fill="' + BRASS3 + '" stroke="' + DARK + '" stroke-width="2" stroke-linejoin="round"/><path d="M1 10H17L15 6H3ZM1 26H17V29H1Z" fill="' + BRASS2 + '" stroke="' + DARK + '" stroke-width="2" stroke-linejoin="round"/><path d="M5 6Q9 -3 13 6" fill="none" stroke="' + DARK + '" stroke-width="2"/><path d="M9 14Q12 18 9 22Q6 18 9 14Z" fill="' + RED + '"/></g>';
      return s;
    },
    // Reeve Coulter: a plough horse of a knight, spectacles, chain of office, tally stick
    keeper2: function () {
      var s = niche(80) + '<path d="M24 104L12 110H90L106 104Z" fill="' + DARK + '" opacity=".45"/>';
      s += '<g transform="translate(11 14) scale(.94)"><use href="#wp-b-N" width="100" height="100"/>';
      s += '<path d="M33 27.5L49 22.5" stroke="' + DARK + '" stroke-width="3.6" stroke-linecap="round"/>';
      s += '<circle cx="43" cy="31.5" r="6.8" fill="' + STRAW + '" fill-opacity=".28" stroke="' + DARK + '" stroke-width="4"/><circle cx="43" cy="31.5" r="6.8" fill="none" stroke="' + BRASS + '" stroke-width="1.9"/>' +
        '<path d="M49.5 33.5Q58 40 60 54" fill="none" stroke="' + DARK + '" stroke-width="3.2"/><path d="M49.5 33.5Q58 40 60 54" fill="none" stroke="' + BRASS + '" stroke-width="1.3" stroke-dasharray="2 1.6"/>';
      s += '<path d="M33 64L45 56L74 63L78 71L32 73Z" fill="' + BRASS + '" stroke="' + DARK + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M60 60L74 63L78 71L58 72Z" fill="' + BRASS2 + '"/><path d="M33 64L45 56L74 63L78 71L32 73Z" fill="none" stroke="' + DARK + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M46 73L52 84L58 73Z" fill="' + RED + '" stroke="' + DARK + '" stroke-width="2" stroke-linejoin="round"/>';
      s += '</g>';
      s += '<g transform="translate(92 54) rotate(8)"><path d="M0 0H9V50H0Z" fill="' + WOOD + '" stroke="' + DARK + '" stroke-width="2" stroke-linejoin="round"/><path d="M5 0H9V50H5Z" fill="' + SHADE + '"/><path d="M0 8H5M0 14H5M0 20H5M0 26H5M0 32H3.4M0 38H5" stroke="' + DARK + '" stroke-width="1.6"/></g>';
      return s;
    }
  };
  /* foe('keeper1') -> portrait svg, square. Size it with css (96 to 160 px). */
  function foe(id) { return '<svg class="wp-foe" viewBox="0 0 120 120" aria-hidden="true">' + (FOE[id] || FOE.keeper1)() + '</svg>'; }

  /* dungeon(area) -> the keep's front, for the top of the pre-game screen. 350 x 96. */
  function dungeon() {
    var s = '<svg class="wp-keep" viewBox="0 0 350 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="350" height="96" fill="' + DEEP + '"/>';
    s += '<path d="M0 96V70Q90 52 175 62Q260 52 350 70V96Z" fill="#1F5149" stroke="' + DARK + '" stroke-width="2.4"/>';
    s += '<circle cx="175" cy="66" r="62" fill="' + STRAW + '" opacity=".08"/>';
    s += '<g transform="translate(103 -8) scale(2)">' + barnBody(true) + '</g>';
    s += smallTree(40, 84, 1.3) + smallTree(74, 90, 1) + smallTree(300, 86, 1.35) + smallTree(330, 92, 1);
    s += '<g transform="translate(246 70) scale(.9)">' + PROP.fence[2] + '</g><g transform="translate(64 70) scale(.9)">' + PROP.fence[2] + '</g>';
    return s + '</svg>';
  }

  globalThis.WP_MAP = { draw: draw, strip: strip, thumb: thumb, foe: foe, dungeon: dungeon, token: token };
})();
