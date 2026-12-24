/* Woodpusher art, round 2: strength you build up. Drop-in replacement for src/art.js.
   Plain script: sets globalThis.WP_ART. Original drawings, no third-party art.
   Inject WP_ART.defs once near the top of <body> before any piece is drawn. */
(function () {
  'use strict';
  // ---- palette (mirrors theme.css) ----
  var C = {
    w: { base: '#F5E6BF', shade: '#D6B682', light: '#FFF9E3', line: '#452B1C', mark: '#8A6238' },
    b: { base: '#5E3D2C', shade: '#3A2218', light: '#8C6046', line: '#170C07', mark: '#B98A66' }
  };
  var INK = '#14211F', RED = '#E2472A', STRAW = '#FFF1C9', BENCH = '#17403B', BENCH2 = '#215A52';

  // ---- piece geometry, 100 x 100 box, base line at y 89 ----
  // d silhouette, sh shaded planes (right), hi lit planes (left), ln carved lines, mk knife marks
  var P = {
    P: {
      d: 'M44 25L56 24L63 31L64 41L59 49L66 53L65 58L58 60L63 75L73 78L76 89L24 89L27 78L37 75L42 60L35 58L34 53L41 49L36 41L37 31Z',
      sh: 'M55 24L63 31L64 41L59 49L66 53L65 58L58 60L63 75L73 78L76 89L59 89L55 75L53 60L56 55L54 49L57 40Z',
      hi: 'M44 25L49 28L42 39L37 31ZM42 60L46 60L42 75L37 75Z',
      ln: 'M36 55.5L64 55.5M29 79.5L71 79.5',
      mk: 'M48 64l-1 7M30 84l9 1M45 33l5 -3'
    },
    R: {
      d: 'M25 15L37 14L37 22L44 22L44 15L56 14L56 22L63 22L63 14L75 15L74 32L66 39L67 69L76 75L79 89L21 89L24 75L33 69L34 39L26 32Z',
      sh: 'M58 14L56 22L63 22L63 14L75 15L74 32L66 39L67 69L76 75L79 89L61 89L58 69L57 39L60 32Z',
      hi: 'M25 15L31 15L31 31L26 32ZM34 39L40 39L39 69L33 69Z',
      ln: 'M27 31.5L73 31.5M35 39.5L65 39.5M26 76.5L74 76.5',
      mk: 'M45 47l0 9M51 55l0 9M45 61l0 5M38 26l9 0M30 84l10 1'
    },
    B: {
      d: 'M46 8L50 4L54 8L55 13L52 17L60 26L64 37L62 45L57 50L67 53L66 58L58 60L63 75L74 78L77 89L23 89L26 78L37 75L42 60L34 58L33 53L43 50L38 45L36 37L40 26L48 17L45 13Z',
      sh: 'M52 6L54 8L55 13L52 17L60 26L64 37L62 45L57 50L67 53L66 58L58 60L63 75L74 78L77 89L59 89L55 75L53 60L56 55L54 50L57 44L58 36L54 26Z',
      hi: 'M40 26L45 25L41 37L43 45L38 45L36 37ZM42 60L46 60L42 75L37 75Z',
      ln: 'M35 55.5L65 55.5M28 79.5L72 79.5M47 17.5L53 17.5',
      mk: 'M48 64l-1 7M30 84l9 1',
      x: function (c) { return '<path d="M58 25L48 37" stroke="' + c.line + '" stroke-width="4.2" stroke-linecap="round" fill="none"/>'; }
    },
    Q: {
      d: 'M27 52L17 26L31 39L34 18L44 37L50 14L56 37L66 18L69 39L83 26L73 52L75 57L69 61L66 74L76 78L80 89L20 89L24 78L34 74L31 61L25 57Z',
      sh: 'M50 14L56 37L66 18L69 39L83 26L73 52L75 57L69 61L66 74L76 78L80 89L61 89L57 74L58 61L60 52L55 41Z',
      hi: 'M27 52L17 26L23 32L32 50ZM31 61L36 61L38 74L34 74Z',
      ln: 'M28.5 49L71.5 49M27 58L73 58M26 79.5L74 79.5',
      mk: 'M47 66l-1 6M30 84l10 1M40 43l1 4M50 42l0 5',
      x: function (c) {
        var s = '', b = [[17, 24, 4.6], [34, 16, 4.6], [50, 11.5, 5], [66, 16, 4.6], [83, 24, 4.6]];
        for (var i = 0; i < 5; i++) s += '<circle cx="' + b[i][0] + '" cy="' + b[i][1] + '" r="' + b[i][2] + '" fill="' + (i > 2 ? c.shade : c.base) + '" stroke="' + c.line + '" stroke-width="3.4"/>';
        return s;
      }
    },
    K: {
      d: 'M46 4L54 4L54 10L61 10L61 17L54 17L54 25L62 27L74 31L70 45L64 53L74 57L73 62L67 64L66 74L76 78L80 89L20 89L24 78L34 74L33 64L27 62L26 57L36 53L30 45L26 31L38 27L46 25L46 17L39 17L39 10L46 10Z',
      sh: 'M51 4L54 4L54 10L61 10L61 17L54 17L54 25L62 27L74 31L70 45L64 53L74 57L73 62L67 64L66 74L76 78L80 89L61 89L57 74L57 64L58 53L60 45L59 29L51 25Z',
      hi: 'M26 31L32 29L35 45L30 45ZM33 64L38 64L38 74L34 74Z',
      ln: 'M31 45L69 45M28 59.5L72 59.5M26 79.5L74 79.5M41 30L43 43M59 30L57 43M50 28L50 43',
      mk: 'M47 67l-1 5M30 84l10 1'
    },
    N: {
      d: 'M47 21L51 7L57 16L63 6L67 18L75 27L80 41L81 57L77 72L80 77L82 89L20 89L22 77L31 73L34 63L43 55L37 53L28 61L20 59L15 50L23 40L36 29Z',
      sh: 'M63 6L67 18L75 27L80 41L81 57L77 72L80 77L82 89L60 89L67 72L71 60L70 47L67 35L62 26L57 16Z',
      hi: 'M47 21L36 29L23 40L27 43L40 33L50 25ZM31 73L34 63L39 59L37 74Z',
      ln: 'M24 78.5L78 78.5M37 53L46 45L50 34M16.5 54.5L25 53.5M57 16L62 26L67 35L70 47L71 60L67 72M67 18L62 26M75 27L67 35M80 41L70 47M81 57L71 60',
      mk: 'M45 62l-4 8M52 60l-2 9M30 84l10 1M30 46l5 -4',
      x: function (c) { return '<path d="M39 32L46 28.5L47.5 33.5Z" fill="' + c.line + '" stroke="' + c.line + '" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20.5" cy="49.5" r="1.7" fill="' + c.line + '"/>'; }
    }
  };
  // ---- brass bands: one band = one spare capture. Strength 1 bare wood, 2 a brass shoe on the base, 3 shoe plus collar ----
  var BR = { base: '#EDA91F', light: '#FFE38C', shade: '#B56F0B', line: '#2E1A08' };
  // [top, bottom] in the 100 box. First the shoe on the base, then the collar on the waist. Kings are never banded.
  var BAND = { P: [[78, 88.8], [61, 71.5]], B: [[78, 88.8], [61, 71.5]], N: [[78, 88.8], [62.5, 72.5]], R: [[78, 88.8], [49, 60]], Q: [[78, 88.8], [62, 72.5]] };
  var POLY = {};
  function poly(t) { return POLY[t] || (POLY[t] = P[t].d.replace(/[MZ]/g, '').split('L').map(function (q) { q = q.trim().split(/\s+/); return [+q[0], +q[1]]; })); }
  // widest reach of the silhouette at height y
  function span(t, y) {
    var p = poly(t), lo = 999, hi = -999, i, a, b, x;
    for (i = 0; i < p.length; i++) { a = p[i]; b = p[(i + 1) % p.length]; if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue; x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (x < lo) lo = x; if (x > hi) hi = x; }
    return [lo, hi];
  }
  function r1(v) { return Math.round(v * 10) / 10; }
  // one band, or one half of it ('l' | 'r') for the snap. The band wraps a little wider than the wood, so it changes the outline.
  function band(t, i, half) {
    var y = BAND[t][i], a = span(t, y[0]), b = span(t, y[1]), o = 2.4, sag = 1.5, m = 50 + (t === 'N' ? 5 : 0);
    var x0 = a[0] - o, x1 = a[1] + o, x2 = b[1] + o, x3 = b[0] - o, T = y[0], B = y[1];
    var pts = half === 'l' ? [[x0, T], [m + 2, T + sag], [m - 2, B + sag], [x3, B]] : half === 'r' ? [[m + 2, T + sag], [x1, T], [x2, B], [m - 2, B + sag]] : [[x0, T], [m, T + sag], [x1, T], [x2, B], [m, B + sag], [x3, B]];
    var d = 'M' + pts.map(function (q) { return r1(q[0]) + ' ' + r1(q[1]); }).join('L') + 'Z', sx = m + 7, out = '<path d="' + d + '" fill="' + BR.base + '"/>';
    if (half !== 'l') out += '<path d="M' + r1(sx) + ' ' + r1(T + sag * .7) + 'L' + r1(x1) + ' ' + T + 'L' + r1(x2) + ' ' + B + 'L' + r1(sx - 2) + ' ' + r1(B + sag * .7) + 'Z" fill="' + BR.shade + '"/>';
    if (half !== 'r') out += '<path d="M' + r1(x0 + 3.5) + ' ' + r1(T + 2.9) + 'L' + r1(m - 4) + ' ' + r1(T + 3.9) + '" stroke="' + BR.light + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>';
    return out + '<path d="' + d + '" fill="none" stroke="' + BR.line + '" stroke-width="2.8" stroke-linejoin="round"/>';
  }
  /* bands('R', 2) -> svg group string to draw over the piece body. n = bands held = strength - 1 (0, 1 or 2).
     lost: also draw band n+1 in two halves, hidden until .fx-snap or .fx-snapoff throws them off. */
  function bands(type, n, lost) {
    if (!BAND[type]) return '';
    n = Math.max(0, Math.min(2, n | 0)); var s = '', i;
    for (i = 0; i < n; i++) s += '<g class="wp-band wp-band-' + (i + 1) + '">' + band(type, i) + '</g>';
    if (lost && n < 2) s += '<g class="wp-band-lost wp-bit-l">' + band(type, n, 'l') + '</g><g class="wp-band-lost wp-bit-r">' + band(type, n, 'r') + '</g>';
    return s;
  }
  var TYPES = ['P', 'N', 'B', 'R', 'Q', 'K'];

  function body(t, s, pre) {
    var c = C[s], p = P[t], cl = 'url(#' + (pre || 'wp-') + 'cl-' + t + ')';
    return '<path d="' + p.d + '" fill="' + c.base + '"/>' +
      '<g clip-path="' + cl + '"><path d="' + p.sh + '" fill="' + c.shade + '"/><path d="' + p.hi + '" fill="' + c.light + '"/>' +
      '<path d="M44 0C40 30 47 62 42 100M57 0C61 34 55 66 60 100M67 30C69 50 65 70 68 100" fill="none" stroke="' + c.mark + '" stroke-width="1.1" opacity=".38"/></g>' +
      '<path d="' + p.mk + '" fill="none" stroke="' + c.mark + '" stroke-width="2" stroke-linecap="round" opacity=".75"/>' +
      '<path d="' + p.ln + '" fill="none" stroke="' + c.line + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + p.d + '" fill="none" stroke="' + c.line + '" stroke-width="4.6" stroke-linejoin="round"/>' +
      (p.x ? p.x(c) : '');
  }
  function clips(pre) {
    var s = '';
    TYPES.forEach(function (t) {
      s += '<clipPath id="' + pre + 'cl-' + t + '"><path d="' + P[t].d + '"/></clipPath>';
    });
    return s;
  }
  var defs = (function () {
    var s = '<svg id="wp-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' + clips('wp-');
    ['w', 'b'].forEach(function (sd) { TYPES.forEach(function (t) { s += '<symbol id="wp-' + sd + '-' + t + '" viewBox="0 0 100 100">' + body(t, sd) + '</symbol>'; }); });
    return s + '</defs></svg>';
  })();

  /* piece('R','w',{strength:2}) -> svg string. strength 1..3 for your own pieces; left out = bare wood.
     {strength:2, lost:true} also carries the band just lost, for fx-snap. Enemy pieces are never banded. */
  function piece(type, side, o) {
    o = o || {};
    var t = P[type] ? type : 'P', s = side === 'b' ? 'b' : 'w';
    var n = s === 'w' && BAND[t] && o.strength ? Math.max(0, Math.min(2, (o.strength | 0) - 1)) : 0;
    return '<svg class="wp-svg' + (n ? ' wp-b' + n : '') + '" viewBox="0 0 100 100" aria-hidden="true"><use href="#wp-' + s + '-' + t + '"/>' + (s === 'w' ? bands(t, n, o.lost && o.strength) : '') + '</svg>';
  }
  // self-contained drawing (no page defs needed) for hero and icon
  function inline(t, s, pre, strength) { return body(t, s, pre) + (s === 'w' ? bands(t, (strength || 1) - 1) : ''); }

  /* pips(2,3) -> small svg. First pip is the wood itself, the next two are brass rivets: one per band. Empty holes show room to grow. */
  function pips(left, max) {
    max = max || 3; var s = '<svg class="wp-svg wp-pips" viewBox="0 0 ' + (max * 12) + ' 12" width="' + (max * 12) + '" height="12" role="img" aria-label="' + left + ' of ' + max + '">';
    for (var i = 0; i < max; i++) {
      var x = i * 12 + 6;
      s += i >= left ? '<circle cx="' + x + '" cy="6" r="3.6" fill="#0C2A27" stroke="#7FA79B" stroke-width="1.5"/>'
        : i === 0 ? '<circle cx="' + x + '" cy="6" r="4.3" fill="#F5E6BF" stroke="#452B1C" stroke-width="1.6"/><path d="M' + (x - 2.2) + ' 6.6h4.4" stroke="#8A6238" stroke-width="1.2" stroke-linecap="round"/>'
          : '<circle cx="' + x + '" cy="6" r="4.3" fill="' + BR.base + '" stroke="' + BR.line + '" stroke-width="1.6"/><circle cx="' + (x - 1.3) + '" cy="4.6" r="1.3" fill="' + BR.light + '"/>';
    }
    return s + '</svg>';
  }

  /* chips(n, side): wood chips for a capture. Put inside the captured square, add class fx-chips (see feel.md) */
  function chips(n, side) {
    n = n || 7; var s = '<span class="wp-chips wp-chips-' + (side === 'w' ? 'w' : 'b') + '" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.283 + (i % 2 ? 0.5 : -0.2), r = 62 + ((i * 37) % 46), up = 18 + ((i * 13) % 20);
      s += '<i style="--x:' + Math.round(Math.cos(a) * r) + '%;--y:' + Math.round(Math.sin(a) * r * 0.8 - up) + '%;--r:' + (((i * 97) % 360) - 180) + 'deg;--d:' + ((i * 17) % 50) + 'ms"></i>';
    }
    return s + '</span>';
  }
  /* split(): the two halves of your captured piece, for a piece at strength 1. Replace the piece svg with this, add fx-split to the .pc */
  function split(type, side, o) {
    var p = piece(type, side, o);
    return '<span class="wp-split"><span class="wp-half wp-half-l">' + p + '</span><span class="wp-half wp-half-r">' + p + '</span><span class="wp-flash"></span></span>';
  }
  /* snap(): your captured piece had a band. o.strength = strength BEFORE the capture (2 or 3). The band breaks, the wood stays whole.
     Replace the piece svg with this, add fx-snapoff to the .pc. Same length as fx-split (remove after 960 ms). */
  function snap(type, side, o) {
    var st = Math.max(2, Math.min(3, (o && o.strength) | 0));
    return '<span class="wp-snap wp-snap-' + (st - 1) + '">' + piece(type, side, { strength: st - 1, lost: true }) + '<span class="wp-spark"></span></span>';
  }
  /* ring(): the soft ring of a fair trade. Put inside the square */
  function ring() { return '<span class="wp-okring" aria-hidden="true"></span>'; }
  /* arrow('e2','e4', flipped) -> overlay svg for .board (white at the bottom unless flipped) */
  function arrow(from, to, flip) {
    function xy(q) { var f = q.charCodeAt(0) - 97, r = +q[1] - 1; return flip ? [(7 - f) * 10 + 5, r * 10 + 5] : [f * 10 + 5, (7 - r) * 10 + 5]; }
    var a = xy(from), b = xy(to), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L;
    var s = [a[0] + ux * 3, a[1] + uy * 3], e = [b[0] - ux * 6.6, b[1] - uy * 6.6], h = 'M' + (b[0] - ux * 3.4) + ' ' + (b[1] - uy * 3.4) + 'L' + (e[0] - uy * 2.6) + ' ' + (e[1] + ux * 2.3) + 'L' + (e[0] + uy * 2.3) + ' ' + (e[1] - ux * 2.3) + 'Z';
    var l = 'M' + s[0] + ' ' + s[1] + 'L' + e[0] + ' ' + e[1];
    return '<svg class="arrow" viewBox="0 0 80 80" aria-hidden="true"><path d="' + l + '" stroke="' + STRAW + '" stroke-width="3.2" stroke-linecap="round"/><path d="' + h + '" fill="' + STRAW + '" stroke="' + STRAW + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="' + l + '" stroke="' + INK + '" stroke-width="1.7" stroke-linecap="round"/><path d="' + h + '" fill="' + INK + '"/></svg>';
  }

  // ---- small carved emblems for reward cards and habit buttons ----
  var EM = {
    grow: '<g transform="translate(-6 4)"><path d="' + P.P.d + '" fill="#F5E6BF"/><path d="' + P.P.sh + '" fill="#D6B682"/><path d="' + P.P.ln + '" fill="none" stroke="#452B1C" stroke-width="2.6"/><path d="' + P.P.d + '" fill="none" stroke="#452B1C" stroke-width="4.6" stroke-linejoin="round"/>' + bands('P', 2) + '</g>' +
      '<circle cx="77" cy="24" r="14" fill="' + BR.base + '" stroke="' + BR.line + '" stroke-width="4"/><path d="M77 16V32M69 24H85" stroke="' + BR.line + '" stroke-width="5" stroke-linecap="round"/>',
    danger: '<path d="M14 14H86V86H14Z" fill="#E6D3A6" stroke="#452B1C" stroke-width="4.6" stroke-linejoin="round"/><path d="M14 14H50V50H14ZM50 50H86V86H50Z" fill="#6FA498"/>' +
      '<g stroke="#1D1730" stroke-width="5" stroke-linecap="butt" opacity=".78"><path d="M52 26L62 16M52 40L76 16M54 50L84 20M68 50L84 34"/></g>' +
      '<path d="M50 14H86V50H50Z" fill="none" stroke="#1D1730" stroke-width="3.4"/><path d="M14 14H86V86H14Z" fill="none" stroke="#452B1C" stroke-width="4.6" stroke-linejoin="round"/>',
    loose: '<g transform="translate(-4 4)">' + '<path d="' + P.P.d + '" fill="#F5E6BF"/><path d="' + P.P.sh + '" fill="#D6B682"/><path d="' + P.P.ln + '" fill="none" stroke="#452B1C" stroke-width="2.6"/><path d="' + P.P.d + '" fill="none" stroke="#452B1C" stroke-width="4.6" stroke-linejoin="round"/></g>' +
      '<circle cx="76" cy="24" r="13" fill="' + RED + '" stroke="#FFF9E3" stroke-width="4.5"/>',
    takeback: '<path d="M14 18H86V84H14Z" fill="#F5E6BF" stroke="#452B1C" stroke-width="4.6" stroke-linejoin="round"/><path d="M62 18H86V84H62Z" fill="#D6B682"/>' +
      '<path d="M40 30L24 44L40 58M26 44H58Q72 44 72 57Q72 70 58 70H44" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M14 18H86V84H14Z" fill="none" stroke="#452B1C" stroke-width="4.6" stroke-linejoin="round"/>'
  };
  function emblem(kind) { return '<svg class="wp-svg wp-emblem" viewBox="0 0 100 100" aria-hidden="true">' + (EM[kind] || EM.grow) + '</svg>'; }
  /* reward('R') or reward('grow'|'danger'|'loose'|'takeback') */
  function reward(kind) { return P[kind] ? piece(kind, 'w') : emblem(kind); }

  // ---- road strip markers ----
  var GL = {
    fight: '<path d="M20 8.5A5.2 5.2 0 0 1 23.4 17.6L26 27H30V31.5H10V27H14L16.6 17.6A5.2 5.2 0 0 1 20 8.5Z" stroke-width="2" stroke-linejoin="round"/>',
    puzzle: '<path d="M11 15H17.5A3.4 3.4 0 1 1 22.5 15H29V21.5A3.4 3.4 0 1 0 29 26.5V30H11Z" stroke-width="2" stroke-linejoin="round"/>',
    boss: '<path d="M9 28L7.5 13L15 20L20 10L25 20L32.5 13L31 28Z" stroke-width="2" stroke-linejoin="round"/>'
  };
  /* stop(1,'fight','now') -> <span class="stop fight now">. kind fight|puzzle|boss, state todo|now|done */
  function stop(n, kind, state) {
    kind = GL[kind] ? kind : 'fight';
    return '<span class="stop ' + kind + ' ' + (state || 'todo') + '"><svg viewBox="0 0 40 40" aria-hidden="true"><path class="wp-stop-bg" d="M20 2.5L32 6.5L37.5 18L34 31L22 37.5L8.5 34L2.5 22L6.5 8Z"/>' +
      '<g class="wp-stop-gl">' + GL[kind] + '</g><path class="wp-stop-ok" d="M11 21L18 28L30 12" fill="none" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg><b>' + n + '</b></span>';
  }

  // ---- hero: the bench, the king, the rook and two pawns ----
  function curl(x, y, sc, rot, dark) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + sc + ')" fill="none" stroke-linecap="round"><path d="M0 0C6 -13 26 -12 25 3C24 14 8 14 9 4C10 -2 17 -2 17 3" stroke="#8A6238" stroke-width="7.5"/><path d="M0 0C6 -13 26 -12 25 3C24 14 8 14 9 4C10 -2 17 -2 17 3" stroke="' + (dark ? '#E0C48E' : '#FFF1C9') + '" stroke-width="4.6"/></g>';
  }
  function standing(t, x, y, sc, pre, st) {
    return '<path d="M' + (x - 8 * sc) + ' ' + (y + 87 * sc) + 'L' + (x - 62 * sc) + ' ' + (y + 99 * sc) + 'L' + (x + 40 * sc) + ' ' + (y + 99 * sc) + 'L' + (x + 82 * sc) + ' ' + (y + 87 * sc) + 'Z" fill="#3B2412" opacity=".42"/>' +
      '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' + inline(t, 'w', pre, st) + '</g>';
  }
  var hero = (function () {
    var pre = 'wp-h-';
    var s = '<svg class="wp-hero" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Carved chess pieces on a workbench"><defs>' + clips(pre) +
      '<linearGradient id="wp-h-beam" x1="1" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#FFF1C9" stop-opacity=".5"/><stop offset="1" stop-color="#FFF1C9" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="wp-h-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C79B5E"/><stop offset="1" stop-color="#B08348"/></linearGradient></defs>';
    s += '<rect width="390" height="300" fill="' + BENCH + '"/>';
    // wall boards and tool rack
    s += '<path d="M78 0V200M176 0V200M268 0V200M344 0V200" stroke="#113430" stroke-width="2"/><path d="M0 30H390V42H0Z" fill="#113430"/>';
    s += '<g fill="' + BENCH2 + '">' +
      '<path d="M22 24H32V70L35 76V118L27 126L19 118V76L22 70Z"/><path d="M50 24H58V66L60 72V106H48V72L50 66Z"/>' +
      '<path d="M254 24H262V70L265 76V112L258 120L251 112V76L254 70Z"/><path d="M290 26H316V56H308V118H298V56H290Z"/>' +
      '<path d="M350 24H358V86L362 92V118H346V92L350 86Z"/></g>';
    s += '<g fill="#0C2A27"><circle cx="27" cy="36" r="3"/><circle cx="54" cy="36" r="3"/><circle cx="258" cy="36" r="3"/><circle cx="303" cy="36" r="3"/><circle cx="354" cy="36" r="3"/></g>';
    // window light
    s += '<path d="M390 0H236L40 226H250L390 70Z" fill="url(#wp-h-beam)"/><path d="M390 0H318L128 226H180L390 8Z" fill="#FFF1C9" opacity=".1"/>';
    // bench
    s += '<path d="M0 194H390V270H0Z" fill="url(#wp-h-top)"/><path d="M0 194H390V199H0Z" fill="#E0BC80"/><path d="M0 270H390V300H0Z" fill="#6E4A27"/><path d="M0 270H390V275H0Z" fill="#4A2F17"/>' +
      '<path d="M0 218H120M160 218H390M0 244H52M96 244H280M320 244H390" stroke="#96703E" stroke-width="1.6"/>' +
      '<path d="M262 194L160 270H0V232L84 194Z" fill="#FFF1C9" opacity=".22"/>';
    // pieces
    s += standing('R', 206, 104, 1.3, pre, 3) + standing('K', 70, 52, 1.9, pre) + standing('P', 6, 156, 1.02, pre) + standing('P', 286, 162, 0.98, pre, 2);
    // knife with the red handle
    s += '<g transform="translate(176 278) rotate(-7)"><path d="M0 0L52 -5L60 2L52 8L0 6Z" fill="#DCE8E1" stroke="#14211F" stroke-width="2.6" stroke-linejoin="round"/><path d="M52 -6H116Q124 1 116 9H52Z" fill="' + RED + '" stroke="#14211F" stroke-width="2.6" stroke-linejoin="round"/><path d="M60 -6V9M68 -6V9" stroke="#14211F" stroke-width="2.2"/></g>';
    // shavings and chips
    s += curl(100, 262, 1.05, -12) + curl(336, 282, 0.8, 28, 1) + curl(42, 286, 0.9, 160) + curl(142, 288, 0.7, 200, 1) + curl(372, 262, 0.75, 20);
    s += '<g fill="#FFF1C9" stroke="#8A6238" stroke-width="1.4" stroke-linejoin="round"><path d="M70 290l9 -4l3 6Z"/><path d="M318 262l8 2l-5 5Z"/><path d="M160 262l7 -1l-2 5Z"/><path d="M300 290l8 -3l1 6Z"/><path d="M8 268l7 2l-5 4Z"/></g>';
    s += '<g fill="#FFF1C9"><circle cx="262" cy="64" r="1.8" opacity=".7"/><circle cx="226" cy="118" r="1.4" opacity=".6"/><circle cx="296" cy="36" r="1.5" opacity=".6"/><circle cx="188" cy="92" r="1.2" opacity=".5"/><circle cx="330" cy="82" r="1.3" opacity=".5"/><circle cx="160" cy="150" r="1.2" opacity=".45"/></g>';
    return s + '</svg>';
  })();

  // ---- Home Screen icon: full bleed, no transparency ----
  var icon = (function () {
    var pre = 'wp-i-';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>' + clips(pre) + '</defs>' +
      '<rect width="512" height="512" fill="' + BENCH + '"/><path d="M512 0H300L40 420H250L512 60Z" fill="#FFF1C9" opacity=".16"/><path d="M512 0H400L150 420H212L512 8Z" fill="#FFF1C9" opacity=".12"/>' +
      '<path d="M0 404H512V512H0Z" fill="#B98C50"/><path d="M0 404H512V416H0Z" fill="#E0BC80"/>' +
      '<path d="M190 418L90 450H330L452 418Z" fill="#3B2412" opacity=".42"/>' +
      '<g transform="translate(46 12) scale(4.2)">' + inline('R', 'w', pre, 3) + '</g>' +
      '<g transform="translate(372 446) scale(2.3) rotate(18)" fill="none" stroke-linecap="round"><path d="M0 0C6 -13 26 -12 25 3C24 14 8 14 9 4C10 -2 17 -2 17 3" stroke="#8A6238" stroke-width="7.5"/><path d="M0 0C6 -13 26 -12 25 3C24 14 8 14 9 4C10 -2 17 -2 17 3" stroke="#FFF1C9" stroke-width="4.6"/></g></svg>';
  })();

  globalThis.WP_ART = { defs: defs, piece: piece, bands: bands, pips: pips, chips: chips, split: split, snap: snap, ring: ring, arrow: arrow, emblem: emblem, reward: reward, stop: stop, hero: hero, icon: icon, colors: C, brass: BR };
})();
