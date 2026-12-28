/* Woodpusher round 3: the world. A drawn map of the whole land, climbing from the workshop to the Walnut Hall.
   Plain script, load after art.js: sets globalThis.WP_WORLD. Original drawings, no third-party art. Styles are in world.css.
   draw(model) | scene('workshop'|'yard') | mark(id, won) | item(id) | timber() */
(function () {
  'use strict';
  var INK = '#14211F', DEEP = '#0F2E2A', LINE = '#2F7167', STAIN = '#6FA498', LIME = '#E6D3A6', WOOD = '#F5E6BF', SHADE = '#D6B682',
    EDGE = '#B8935A', STRAW = '#FFF1C9', WAL = '#5E3D2C', WAL2 = '#3A2218', WAL3 = '#8C6046', DARK = '#170C07', OUT = '#452B1C',
    RED = '#E2472A', RED2 = '#A82E18', GRAPH = '#1D1730', BRASS = '#EDA91F', BRASS2 = '#B56F0B', BRASS3 = '#FFE38C',
    HAY = '#C79B5E', HAY2 = '#A47A40', GLOW = '#FFD27A', BL = '#2E1A08';
  var PK = 'M46 4L54 4L54 10L61 10L61 17L54 17L54 25L62 27L74 31L70 45L64 53L74 57L73 62L67 64L66 74L76 78L80 89L20 89L24 78L34 74L33 64L27 62L26 57L36 53L30 45L26 31L38 27L46 25L46 17L39 17L39 10L46 10Z',
    PP = 'M44 25L56 24L63 31L64 41L59 49L66 53L65 58L58 60L63 75L73 78L76 89L24 89L27 78L37 75L42 60L35 58L34 53L41 49L36 41L37 31Z',
    PPS = 'M55 24L63 31L64 41L59 49L66 53L65 58L58 60L63 75L73 78L76 89L59 89L55 75L53 60L56 55L54 49L57 40Z',
    PB = 'M46 8L50 4L54 8L55 13L52 17L60 26L64 37L62 45L57 50L67 53L66 58L58 60L63 75L74 78L77 89L23 89L26 78L37 75L42 60L34 58L33 53L43 50L38 45L36 37L40 26L48 17L45 13Z',
    PKS = 'M51 4L54 4L54 10L61 10L61 17L54 17L54 25L62 27L74 31L70 45L64 53L74 57L73 62L67 64L66 74L76 78L80 89L61 89L57 74L57 64L58 53L60 45L59 29L51 25Z';
  function r1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  // ---- pen. M 0 = carved and painted, 1 = pencil on lime wood, 2 = chalk on uncut wood ----
  var M = 0;
  function pen() { return M === 1 ? ' fill="none" stroke="' + GRAPH + '" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round" opacity=".78"' : ' fill="none" stroke="' + STRAW + '" stroke-width="1.3" stroke-dasharray="5 3" stroke-linecap="round" stroke-linejoin="round" opacity=".62"'; }
  // f filled shape with outline, x shading (dropped when sketched), l line (k = 0 dropped when sketched)
  function f(d, fill, sw, o) { return M ? '<path d="' + d + '"' + pen() + '/>' : '<path d="' + d + '" fill="' + fill + '" stroke="' + (o || DEEP) + '" stroke-width="' + (sw || 1.6) + '" stroke-linejoin="round"/>'; }
  function x(d, fill, op) { return M ? '' : '<path d="' + d + '" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function l(d, st, sw, k) { return M ? (k === 0 ? '' : '<path d="' + d + '"' + pen() + '/>') : '<path d="' + d + '" fill="none" stroke="' + st + '" stroke-width="' + (sw || 1.4) + '" stroke-linecap="round" stroke-linejoin="round"' + (k || '') + '/>'; }
  function at(X, Y, s, c, r) { return '<g transform="translate(' + X + ' ' + Y + ')' + (r ? ' rotate(' + r + ')' : '') + (s && s !== 1 ? ' scale(' + s + ')' : '') + '">' + c + '</g>'; }
  function ci(cx, cy, r) { return 'M' + r1(cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; }

  // ---- props. Origin at the foot, so they stand where you put them. ----
  var CR = 'M0 -26L8 -23L11 -16L8 -9L0 -7L-8 -9L-11 -16L-8 -23Z', CRS = 'M0 -26L8 -23L11 -16L8 -9L0 -7L2 -16Z';
  function tree(X, Y, s, a, b, ap) { return at(X, Y, s, f('M-2 0V-9H2V0Z', WAL) + f(CR, a || '#3A8273', 2) + x(CRS, b || '#2A6B5F') + (ap && !M ? '<g fill="' + RED + '"><circle cx="-5" cy="-19" r="2.3"/><circle cx="4" cy="-21" r="2.3"/><circle cx="-1" cy="-12" r="2.3"/><circle cx="6" cy="-13" r="2.3"/></g>' : '')); }
  function pine(X, Y, s, a, b) { return at(X, Y, s, f('M-1.6 0V-6H1.6V0Z', WAL) + f('M0 -30L7 -15H3.5L9 -4H-9L-3.5 -15H-7Z', a || '#2A6B5F', 2) + x('M0 -30L7 -15H3.5L9 -4H1L2 -15Z', b || '#1F564C')); }
  function barn() {
    return f('M8 56V28L18 12L36 4L54 12L64 28V56Z', WAL, 2.6, DARK) + x('M36 4L54 12L64 28V56H44V30L40 12Z', WAL2) +
      f('M3 30L15 8L36 -1L57 8L69 30L64 28L54 12L36 4L18 12L8 28Z', EDGE, 2.6, DARK) + x('M36 -1L57 8L69 30L64 28L54 12L36 4Z', '#8F6C3C') +
      f('M25 56V33Q36 24 47 33V56Z', GLOW, 2.4, DARK) + x('M25 56V33Q30.5 28.5 36 28.5V56Z', WAL3) + l('M36 28.5V56', DARK, 2) + f('M31 13H41V21H31Z', DARK, 2, DARK);
  }
  function mill() {
    return f('M11 43L14 18H26L29 43Z', WOOD, 2.4) + x('M20 18H26L29 43H21Z', SHADE) + f('M12 19L20 9L28 19Z', WAL, 2.4) + x('M17 43V34H23V43Z', DEEP) +
      l('M20 20L6 6M20 20L34 6M20 20L6 34M20 20L34 34', DEEP, 5, 0) + l('M20 20L6 6M20 20L34 6M20 20L6 34M20 20L34 34', LIME, 2.4) + x(ci(20, 20, 2.6), RED);
  }
  function hen(X, Y, s, fl) { return at(X, Y, s, '<g' + (fl ? ' transform="scale(-1 1)"' : '') + '>' + f('M-9 -6L-4 -10L2 -8L6 -13L9 -10L7 -3L2 1H-5L-9 -2Z', WOOD, 1.8) + x('M6 -14L8 -17L10 -14Z', RED) + x('M9 -10L12 -9L9 -7.5Z', BRASS) + l('M-3 1V5M1 1V5', BRASS2, 1.5, 0) + '</g>'); }
  function fence(X, Y, s, n) { var c = f('M-2 -14H' + (n * 13 - 11) + 'V-11H-2ZM-2 -7H' + (n * 13 - 11) + 'V-4H-2Z', SHADE, 1.6), i; for (i = 0; i < n; i++) c += f('M' + (i * 13 - 3) + ' 0V-17L' + i * 13 + ' -20L' + (i * 13 + 3) + ' -17V0Z', WOOD, 1.6); return at(X, Y, s, c); }
  function hay(X, Y, s) { return at(X, Y, s, f('M-14 0L-10 -16L0 -24L10 -16L14 0Z', HAY, 2.2) + x('M0 -24L10 -16L14 0H2L3 -16Z', HAY2) + l('M-7 -12L-8 -3M-2 -16L-3 -3M6 -13L7 -3', STRAW, 1.3, ' opacity=".7"')); }
  function curl(X, Y, s, r) { return at(X, Y, s, l('M0 0C6 -13 26 -12 25 3C24 14 8 14 9 4C10 -2 17 -2 17 3', '#8A6238', 7.5, 0) + l('M0 0C6 -13 26 -12 25 3C24 14 8 14 9 4C10 -2 17 -2 17 3', STRAW, 4.6), r); }
  function man(d, X, Y, s, a, b, sh) { return at(X - 50 * s, Y - 89 * s, s, f(d, a || WOOD, 5, OUT) + (sh ? x(sh, b || SHADE) + l(d, OUT, 5, 0) : '')); }
  function house(X, w, h, rh, roof, lit) {
    return f('M' + X + ' 0V' + -h + 'H' + (X + w) + 'V0Z', WOOD, 1.4) + x('M' + (X + w * .6) + ' ' + -h + 'H' + (X + w) + 'V0H' + (X + w * .6) + 'Z', SHADE) +
      f('M' + (X - 2) + ' ' + -h + 'L' + (X + w / 2) + ' ' + -(h + rh) + 'L' + (X + w + 2) + ' ' + -h + 'Z', roof, 1.4) + x('M' + (X + 3) + ' ' + (-h + 4) + 'h3.4v4h-3.4Z', lit ? GLOW : DEEP) + x('M' + (X + w - 6) + ' 0v-6h3.4v6Z', DEEP);
  }

  // ---- the seven places. Each is drawn in map units; b = hit box, k = where your king stands, p = foot of the pennant ----
  var SP = {
    area5: { b: [136, 6, 118, 78], k: [226, 88], p: [195, 6], art: function (st) {
      var c;
      if (st === 'shut') {
        c = '<path d="M-52 0V-44h5v4h4v-4h5v4h4v-4h5V-34L0 -58L29 -34V-44h5v4h4v-4h5v4h4v-4h5V0Z" fill="#241711" stroke="' + DARK + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M-52 -18Q-20 -24 10 -18T52 -20M-52 -32Q-30 -36 -29 -30M29 -30Q40 -36 52 -32M-30 -8Q0 -13 30 -7" fill="none" stroke="' + WAL3 + '" stroke-width="1" opacity=".4"/>' +
          '<path d="M0 -58V-71M-4.5 -66H4.5" stroke="#241711" stroke-width="3.2" stroke-linecap="round"/><path d="M-9 0V-17Q0 -26 9 -17V0" fill="none" stroke="' + STRAW + '" stroke-width="1.2" stroke-dasharray="2.5 3.5" opacity=".45"/>';
        return at(195, 82, 1, c);
      }
      c = l('M0 -58V-71M-4.5 -66H4.5', DARK, 3.2) + f('M-38 0V-30L0 -58L38 -30V0Z', WAL2, 2, DARK) + x('M0 -58L38 -30V0H8V-30Z', DARK, .45) +
        f('M-44 -25L0 -62L44 -25L39 -22L0 -53L-39 -22Z', WAL, 2, DARK) + x('M0 -62L44 -25L39 -22L0 -53Z', WAL2) +
        f('M-52 0V-44h5v4h4v-4h5v4h4v-4h5V0Z', WAL, 2, DARK) + f('M29 0V-44h5v4h4v-4h5v4h4v-4h5V0Z', WAL2, 2, DARK) + x('M-34 -40h5V0h-5Z', WAL2) +
        f('M-9 0V-17Q0 -26 9 -17V0Z', GLOW, 2, DARK) + l('M0 -21V0', DARK, 1.6) + f(ci(0, -36, 4.2), GLOW, 1.8, DARK) +
        x('M-43 -30h3.4v9h-3.4ZM38 -30h3.4v9h-3.4ZM-22 -16h3v7h-3ZM19 -16h3v7h-3Z', GLOW) + f('M-15 0H15L19 4H-19Z', WAL3, 1.6, DARK);
      return at(195, 82, 1, c);
    } },
    area4: { b: [218, 104, 118, 60], k: [300, 164], p: [277, 118], art: function () {
      var c = x('M-52 2Q0 -3 52 2Q0 7 -52 2Z', DEEP, .3) + house(-48, 14, 13, 8, WAL) + house(-33, 12, 19, 8, RED, 1) + house(21, 13, 17, 9, WAL, 1) + house(35, 14, 12, 8, RED2) +
        l('M-21 -18Q0 -10 21 -16', STRAW, .9, 0) + x('M-12 -14.6l3 .6l-2 3ZM-3 -12.8l3 .2l-1.6 3ZM7 -13.2l3 -.6l-1 3.2Z', RED) +
        f('M-12 0H12V-4H8V-8H-8V-4H-12Z', LIME, 1.5) + x('M2 -8H8V-4H12V0H4Z', SHADE) + f('M-1.7 -8V-22H-5.5V-25.5H-1.7V-30H1.7V-25.5H5.5V-22H1.7V-8Z', LIME, 1.5) +
        f('M-20 2L-19 -5H-12L-11 2', RED, 1.2) + l('M-17 -5L-17.4 2M-14 -5L-13.6 2', STRAW, 1.3, 0) + f('M13 3L14 -4H21L22 3', STAIN, 1.2) + l('M17.5 -4V3', STRAW, 1.3, 0);
      return at(277, 156, 1.15, c);
    } },
    area3: { b: [52, 160, 118, 58], k: [150, 216], p: [121, 166], art: function () {
      var c = x('M-44 2Q0 -4 44 2Q0 8 -44 2Z', DEEP, .28) + f('M-10 0V-22H28V0Z', WOOD, 1.6) + x('M14 -22H28V0H15Z', SHADE) + f('M-14 -21L9 -38L32 -21Z', WAL, 1.6) + x('M9 -38L32 -21H14Z', WAL2) +
        x('M4 0V-10H11V0Z', DEEP) + x('M17 -16h5v5h-5Z', GLOW) + f('M28 0V-12L42 -9V0Z', SHADE, 1.4) + f(ci(33, -3, 2.6), HAY, 1.1) + f(ci(38.5, -3, 2.6), HAY, 1.1) + f(ci(35.8, -7.6, 2.6), HAY, 1.1) +
        f(ci(-24, -10, 14), WAL3, 1.8) + f(ci(-24, -10, 9.5), '#3D7F74', 1.4) + l('M-24 -24V4M-38 -10H-10M-34 -20L-14 0M-14 -20L-34 0', WAL2, 1.8) + f(ci(-24, -10, 2.6), EDGE, 1.2) +
        l('M-38 -24L-34 -20M-10 -24L-14 -20M-24 -27V-24M-41 -10H-38M-7 -10H-10', STRAW, 2.2, 0) + f('M-14 -14H-8V-10H-14Z', WAL, 1.3) +
        l('M-44 5Q-36 2 -28 5T-12 5M-34 10Q-28 8 -22 10', STRAW, 1.3, ' opacity=".8"');
      return at(112, 210, 1.15, c);
    } },
    area2: { b: [218, 212, 122, 70], k: [246, 282], p: [300, 228], art: function () {
      var c = '', i, t, col = [['#4C9C7E', '#357C68'], ['#7FA86A', '#5C8A54'], ['#3A8273', '#2A6B5F']],
        st = function (X, Y, s, k) { var a = col[k]; return at(X, Y, s, l('M-3 0L-7 -21M-1 0L-1 -26M1.5 0L5 -25M3.5 0L10 -19', DEEP, 3.6, 0) + l('M-3 0L-7 -21M-1 0L-1 -26M1.5 0L5 -25M3.5 0L10 -19', WAL3, 1.5) +
          f('M-13 -19L-10 -30L-2 -36L8 -35L14 -27L13 -18L5 -14L-6 -14Z', a[0], 1.8) + x('M8 -35L14 -27L13 -18L5 -14L0 -14L4 -24Z', a[1]) + f('M-5 0L-3 -3H4L6 0L3 2.4H-3Z', WAL, 1.3)); },
        B = [[-52, -12, .82, 2], [-36, -18, .9, 0], [-17, -20, .8, 2], [22, -22, .84, 2], [40, -17, .92, 0], [55, -9, .8, 1]], F = [[-45, 2, .86, 1], [50, 6, .8, 2]];
      // the floor of the wood, its rows on the slant, and the light coming down the same way
      c += f('M-60 3Q-52 -12 -22 -15Q14 -19 44 -13Q62 -8 62 3Q52 13 14 14Q-38 15 -60 3Z', '#2A5540', 1.6) + x('M-26 -14Q-4 -18 18 -16L-6 14Q-24 14.6 -40 12Z', STRAW, .09) +
        l('M-50 4L-28 -8M-36 9L-12 -6M18 11L42 -5M34 10L54 -3', STRAW, 1.1, ' opacity=".3"');
      for (i = 0; i < B.length; i++) { t = B[i]; c += st(t[0], t[1], t[2], t[3]); }
      // the charcoal clamp and its thread of smoke
      c += l('M33 -9Q29 -14 33 -19Q37 -24 33 -30', STRAW, 2, ' opacity=".5"') + f('M22 4Q23 -7 33 -8Q43 -7 44 4Z', WAL2, 1.6) + x('M33 -8Q43 -7 44 4H36Q38 -3 33 -8Z', DARK, .5) + l('M26 1Q29 -1.4 32 .6', '#5C8A54', 1.4, 0) + x('M31 -7.4Q33 -9.6 35 -7.4Z', RED);
      // cordwood
      c += f('M-38 6V-4H-20V6Z', WAL2, 1.4) + x(ci(-34.6, 3, 2) + ci(-29.6, 3, 2) + ci(-24.6, 3, 2) + ci(-32, -1.2, 2) + ci(-27, -1.2, 2), WOOD) + l('M-39 7V-7M-19 7V-7', WAL3, 1.8);
      // the Sawpit: the pit, the log on its bearers, the saw standing in the cut
      c += f('M-17 5H19L16 12H-14Z', EDGE, 1.6) + x('M-9 5H11V12H-9Z', DARK) + x('M-9 5H-5V12H-9ZM7 5H11V12H7Z', BRASS, .6) + l('M-9 5V12M11 5V12', DEEP, 1.4, 0) +
        f('M-.8 -18H3.2L2.2 10H.2Z', '#DCE8E1', 1.3) + f('M-13 0H-8V5H-13ZM10 0H15V5H10Z', WAL3, 1.4) +
        f('M-17 -10H17Q21 -10 21 -5Q21 0 17 0H-17Q-20 0 -20 -5Q-20 -10 -17 -10Z', WAL, 1.8) + x('M-19.6 -4H20.6Q20 0 17 0H-17Q-19 0 -19.6 -4Z', WAL2) + f('M17.4 -9.4Q20.6 -9 20.6 -5Q20.6 -1 17.4 -.6Q14.6 -1 14.6 -5Q14.6 -9 17.4 -9.4Z', EDGE, 1.3) +
        l('M-15 -7H-3M5 -7H11', STRAW, 1.1, ' opacity=".7"') + x('M.2 -10H2.2V0H.2Z', '#DCE8E1') + l('M-3.4 -21H5.8', DEEP, 5, 0) + l('M-3.4 -21H5.8', RED, 2.6);
      c += f('M-27 13Q-24 7 -19 9Q-15 6 -12 13Z', '#F3DFA8', 1.3);
      for (i = 0; i < F.length; i++) { t = F[i]; c += st(t[0], t[1], t[2], t[3]); }
      // a hurdle, and bluebells along the near edge
      c += f('M24 12V5H38V12Z', HAY, 1.3) + l('M24 7.4H38M24 9.8H38', HAY2, 1, 0) + f('M25 13V3.6L26.4 2L27.8 3.6V13ZM34.2 13V3.6L35.6 2L37 3.6V13Z', WOOD, 1.2);
      c += x(ci(-56, 9, 1.4) + ci(-51.6, 11.4, 1.4) + ci(-8, 15.4, 1.4) + ci(-3, 16, 1.4) + ci(18, 15, 1.4) + ci(42, 13, 1.4) + ci(58, 9.4, 1.4) + ci(-30, 14.6, 1.4), '#93A4EE');
      return at(278, 267, 1.07, c);
    } },
    area1: { b: [50, 258, 150, 100], k: [150, 368], p: [169, 247], art: function () {
      var c = f('M52 360Q66 330 102 318L150 324Q146 348 130 364Z', '#3A5242', 1.6) + l('M66 354Q86 334 114 326M84 360Q102 340 132 332M104 362Q120 346 142 340', STRAW, 1.2, ' opacity=".32"') +
        f('M150 324L194 314Q202 334 192 352L146 350Q152 338 150 324Z', '#8E8F52', 1.6) + l('M158 329L154 346M168 326L165 347M178 323L176 348M187 321L186 348', STRAW, 1.1, ' opacity=".4"') +
        x('M138 293Q169 284 200 293Q169 301 138 293Z', DEEP, .3) + at(140, 247, .8, barn()) + at(54, 284, 1, mill()) +
        f('M98 304Q106 298 118 302Q121 309 109 310Q97 310 98 304Z', STAIN, 1.4) + l('M103 304H111', STRAW, 1, 0) +
        tree(112, 326, .6, 0, 0, 1) + tree(130, 320, .6, 0, 0, 1) + tree(121, 340, .64, 0, 0, 1) + tree(140, 334, .64, 0, 0, 1) +
        fence(58, 350, .66, 4) + hen(70, 359, .66) + hen(90, 355, .6, 1) + hay(170, 340, .52) + hay(183, 345, .46);
      return c;
    } },
    workshop: { b: [28, 378, 124, 86], k: [158, 462], p: [44, 396], art: function () {
      var c = (M ? '' : '<circle cx="-4" cy="-24" r="62" fill="url(#ww-glow)"/>') + x('M-8 0H38L70 15H-34Z', GLOW, .3) +
        f('M-50 0V-45L46 -58V0Z', WAL, 2.2, DARK) + x('M-8 -51L46 -58V0H-8Z', WAL2, .55) + l('M-38 -46V0M-26 -48V0M-14 -50V0M42 -57V0', DARK, 1, ' opacity=".5"') +
        f('M-8 0V-40H38V0Z', GLOW, 2.2, DARK) + x('M-8 -40H38V-30Q15 -22 -8 -30Z', BRASS, .55) + x('M-8 0V-40H-3V0ZM33 0V-40H38V0Z', BRASS2, .5) +
        l('M3 -14V0M29 -14V0', WAL2, 2.6) + f('M-1 -18H33V-13.5H-1Z', EDGE, 1.5, DARK) + man(PK, 12, -18, .15, WOOD, SHADE) + man(PP, 22, -18, .1, WOOD) + l('M25 -20h7', RED, 2.4) +
        f('M-42 -36H-20V-15H-42Z', GLOW, 2.2, DARK) + l('M-31 -36V-15M-42 -25.5H-20', DARK, 1.6) + x('M-42 -15H-20V-12H-42Z', EDGE) +
        f('M-58 -42L50 -57L55 -48L-58 -33Z', EDGE, 2.4, DARK) + x('M-8 -49L50 -57L55 -48L-8 -40Z', '#8F6C3C') + l('M-58 -33L55 -48', DARK, 2.4, 0) +
        f('M-40 -44V-58H-31V-45Z', WAL3, 2, DARK) + l('M-35 -62Q-40 -68 -34 -73Q-28 -78 -33 -85', STRAW, 2.4, ' opacity=".45"') +
        f('M46 0L49 -30L54 -30L53 0Z', SHADE, 1.5) + f('M52 0L56 -36L61 -36L59 0Z', WOOD, 1.5) + f('M58 0L63 -27L68 -26L65 0Z', HAY, 1.5) +
        curl(-22, 6, .3, -10) + curl(10, 9, .26, 30) + curl(44, 8, .24, 150) + x('M-2 8l4 -2l1 3ZM30 5l3 1l-2 2Z', STRAW);
      return at(88, 458, 1, c);
    } },
    yard: { b: [222, 384, 126, 80], k: [228, 466], p: [326, 400], art: function () {
      var c = '', i, j, R = [0, .2, .44, .7, 1], q = function (u, v) { var t = R[v], a = -36 - 16 * t, b = 40 + 16 * t; return r1(a + (b - a) * u / 4) + ' ' + r1(-48 + 44 * t); };
      c += f('M' + q(0, 0) + 'L' + q(4, 0) + 'L' + q(4, 4) + 'L' + q(0, 4) + 'Z', LIME, 2);
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) if ((i + j) % 2) c += x('M' + q(i, j) + 'L' + q(i + 1, j) + 'L' + q(i + 1, j + 1) + 'L' + q(i, j + 1) + 'Z', STAIN);
      c += l('M' + q(0, 0) + 'L' + q(4, 0) + 'L' + q(4, 4) + 'L' + q(0, 4) + 'Z', DEEP, 2, 0);
      // back fence, the pawn post, the straw dummy
      c += f('M-40 -61H44V-58H-40ZM-40 -54H44V-51H-40Z', SHADE, 1.5); for (i = 0; i < 6; i++) c += f('M' + (-41 + i * 16.4) + ' -47V-64l2.5 -3l2.5 3V-47Z', WOOD, 1.5);
      c += l('M-40 -56L-56 -12M44 -56L60 -12', DEEP, 5, 0) + l('M-40 -56L-56 -12M44 -56L60 -12', SHADE, 2.4);
      c += x('M-22 -20Q-12 -24 -2 -20Q-12 -16 -22 -20Z', DEEP, .35) + f('M-15 -20V-30H-9V-20Z', WAL3, 1.5) + man(PP, -12, -29, .26, WOOD, SHADE, PPS);
      c += x('M14 -15Q24 -19 34 -15Q24 -11 14 -15Z', DEEP, .35) + l('M24 -15V-46M13 -37H35', WAL, 2.6) + f('M18 -20L17 -37H31L30 -20Z', HAY, 1.6) + x('M25 -37H31L30 -20H25Z', HAY2) + f(ci(24, -43, 5), HAY, 1.6) + l('M20 -30H28M19 -25H29M15 -37L12 -33M33 -37L36 -33', STRAW, 1.2, 0) + x('M21 -37h6v-2.4h-6Z', RED);
      for (i = 0; i < 2; i++) c += f('M' + (i ? 54 : -58) + ' 2V-20l3 -3.5l3 3.5V2Z', WOOD, 1.8) + f('M' + (i ? 16 : -20) + ' 4V-13l2.6 -3l2.6 3V4Z', WOOD, 1.8);
      c += l('M-55 -12H-17M57 -12H19M-55 -5H-17M57 -5H19', DEEP, 4.6, 0) + l('M-55 -12H-17M57 -12H19M-55 -5H-17M57 -5H19', SHADE, 2.4);
      return at(283, 460, 1, c);
    } }
  };
  var ORDER = ['area5', 'area4', 'area3', 'area2', 'area1', 'yard', 'workshop'];

  // ---- the land itself: seven layers, far to near, with the lane climbing through them ----
  function lane(d, w, far) { return '<path d="' + d + '" fill="none" stroke="' + DEEP + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + (far ? .7 : 1) + '"/><path d="' + d + '" fill="none" stroke="' + (far ? LIME : STRAW) + '" stroke-width="' + r1(w * .52) + '" stroke-linecap="round" stroke-dasharray="' + r1(w * .1) + ' ' + r1(w * 1.15) + '"/>'; }
  function hill(d, fill) { return '<path d="' + d + 'V560H-90Z" fill="' + fill + '" stroke="' + DEEP + '" stroke-width="2" stroke-linejoin="round"/>'; }
  var LAND = (function () {
    var s = '<rect x="-90" y="-420" width="570" height="660" fill="url(#ww-sky)"/><path d="M40 -30H150M250 -64H330M-30 -110H60M200 -150H300M90 -210H170" stroke="' + STRAW + '" stroke-width="2" stroke-linecap="round" opacity=".28"/>';
    s += '<circle cx="195" cy="52" r="66" fill="' + STRAW + '" opacity=".28"/><circle cx="195" cy="52" r="47" fill="' + STRAW + '" opacity=".5"/>';
    s += '<path d="M-20 26H70M296 18H372M40 44H104M318 50H420M-40 64H30" stroke="' + STRAW + '" stroke-width="2" stroke-linecap="round" opacity=".4"/>';
    // far ridges and the crag the hall stands on
    s += '<path d="M-90 124L-30 86L8 102L58 76L112 112L160 104L250 106L300 82L340 100L392 74L480 118V200H-90Z" fill="#8DB9A6" stroke="#5C958A" stroke-width="1.5" stroke-linejoin="round"/>';
    s += '<path d="M58 76L74 92L66 100L84 112H112ZM300 82L316 96L308 104L330 110L340 100ZM392 74L410 92L400 100L430 112L480 118Z" fill="#7CAB99"/>';
    s += '<path d="M92 150L130 106L152 96L160 82H232L240 96L262 104L306 150Z" fill="#5C958A" stroke="' + DEEP + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M200 82H232L240 96L262 104L306 150H236L226 112L206 100Z" fill="#4A8377"/>';
    s += '<path d="M140 120L150 108M164 104L170 92M118 138L126 128" stroke="' + STRAW + '" stroke-width="1.4" stroke-linecap="round" opacity=".35"/>';
    s += pine(120, 128, .42, '#3E7C71', '#346E63') + pine(130, 122, .5, '#3E7C71', '#346E63') + pine(276, 124, .46, '#3E7C71', '#346E63') + pine(268, 116, .4, '#3E7C71', '#346E63');
    s += lane('M233 112Q226 100 212 96Q202 92 199 84', 3.6, 1);
    s += '<path d="M-90 134Q40 118 150 130Q230 138 300 124Q380 112 480 128V150H-90Z" fill="' + STRAW + '" opacity=".22"/><path d="M88 40l5 3l5 -3M104 52l4 2.4l4 -2.4M286 34l5 3l5 -3M72 58l3.4 2l3.4 -2" fill="none" stroke="' + DEEP + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>';
    // market hill
    s += hill('M-90 146Q20 122 120 140Q200 152 250 140Q290 126 340 138Q410 150 480 132', '#4A8C7E');
    s += '<path d="M-90 146Q20 122 120 140Q200 152 250 140Q290 126 340 138Q410 150 480 132V150Q410 164 340 152Q290 142 250 154Q200 166 120 154Q20 138 -90 160Z" fill="#5A9C8C" opacity=".6"/>';
    s += pine(20, 150, .62, '#357468', '#2B6157') + pine(34, 156, .74, '#357468', '#2B6157') + pine(52, 150, .6, '#357468', '#2B6157') + tree(196, 160, .6, '#3E8273', '#2F6C60') + tree(362, 156, .62, '#3E8273', '#2F6C60') + pine(378, 160, .7, '#357468', '#2B6157') + tree(104, 158, .5, '#3E8273', '#2F6C60');
    s += lane('M200 190Q212 172 234 166Q256 160 263 150Q268 144 264 138', 4.4);
    // the river comes down from the hills, under the plank bridge, past the mill wheel
    s += hill('M-90 190Q10 164 110 180Q200 194 260 180Q330 166 480 184', '#357D70');
    s += '<path d="M236 185Q210 176 196 190Q178 206 120 204Q70 204 30 222Q-20 244 -90 240V264Q-10 268 46 240Q84 222 126 220Q190 220 212 198Q222 188 240 188Z" fill="' + STAIN + '" stroke="' + DEEP + '" stroke-width="1.8" stroke-linejoin="round"/>';
    s += '<path d="M30 232Q44 226 58 230M-30 250Q-14 244 2 248M150 212Q164 208 176 210M214 190l8 -1" fill="none" stroke="' + STRAW + '" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>';
    s += '<path d="M178 203Q190 186 208 190L214 196Q198 194 186 208Z" fill="' + SHADE + '" stroke="' + DEEP + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M184 200l6 4M191 194l6 4M199 191l5 4" stroke="' + DEEP + '" stroke-width="1.1"/>';
    s += tree(300, 204, .78, '#3A8273', '#2A6B5F') + tree(318, 210, .9, '#3A8273', '#2A6B5F') + pine(350, 208, .9) + tree(20, 204, .7, '#3A8273', '#2A6B5F') + pine(6, 210, .84) + tree(240, 214, .6, '#3A8273', '#2A6B5F');
    s += lane('M204 252Q182 240 186 222Q189 210 193 204', 5) + lane('M186 219Q172 222 158 216', 4);
    // coppice hill
    s += hill('M-90 262Q0 232 100 248Q170 258 220 238Q290 214 360 232Q420 244 480 228', '#2C6C60');
    s += '<path d="M-90 262Q0 232 100 248Q170 258 220 238Q290 214 360 232Q420 244 480 228V240Q420 256 360 244Q290 228 220 252Q170 270 100 260Q0 246 -90 276Z" fill="#35796C" opacity=".7"/>';
    s += tree(36, 270, .9, '#2F7167', '#256158') + tree(14, 262, .76, '#2F7167', '#256158') + pine(52, 268, .8, '#256158', '#1D4F47') + tree(366, 262, .84, '#2F7167', '#256158') + tree(384, 272, 1, '#2F7167', '#256158') + tree(182, 270, .66, '#2F7167', '#256158') + pine(350, 276, .8, '#256158', '#1D4F47');
    s += lane('M286 304Q292 292 282 284M228 264Q208 262 198 250', 5.6);
    // home fields, with the barn hill
    s += hill('M-90 312Q-10 290 60 300Q112 306 138 296Q168 280 198 296Q240 314 300 300Q380 284 480 304', '#225B52');
    s += '<path d="M270 312L346 300Q372 330 360 366L262 364Q282 340 270 312Z" fill="#3A5242" stroke="' + DEEP + '" stroke-width="1.4" stroke-linejoin="round"/>';
    s += '<path d="M286 320Q310 312 340 310M284 334Q316 324 352 324M280 350Q318 340 358 342" fill="none" stroke="' + STRAW + '" stroke-width="1.2" opacity=".28"/>';
    s += lane('M186 392Q176 368 200 350Q232 330 262 322Q292 314 286 300', 7) + tree(24, 330, 1, '#2F7167', '#256158') + tree(6, 344, 1.1, '#2F7167', '#256158') + tree(40, 350, .9, '#2F7167', '#256158') + tree(372, 352, 1.1, '#2F7167', '#256158') + tree(232, 352, .7, '#2F7167', '#256158', 1) + tree(248, 358, .74, '#2F7167', '#256158', 1) + hay(318, 352, .6) + hay(334, 346, .5) + hen(300, 360, .6, 1);
    // the bench end of the world: workshop and yard
    s += hill('M-90 388Q40 366 140 380Q210 390 280 378Q370 364 480 384', '#17403B');
    s += '<path d="M-90 388Q40 366 140 380Q210 390 280 378Q370 364 480 384V394Q370 376 280 390Q210 402 140 392Q40 380 -90 400Z" fill="#1F5149" opacity=".8"/>';
    s += lane('M150 464Q184 460 194 438Q204 412 190 394Q186 388 186 382', 8.5) + lane('M232 464Q210 464 198 450', 6);
    s += tree(376, 448, 1.3, '#215A52', '#184840') + tree(6, 466, 1.2, '#215A52', '#184840') + tree(362, 470, 1.1, '#215A52', '#184840') + curl(176, 470, .3, 200) + hen(196, 420, .7) + '<path d="M-90 470Q100 452 480 472V560H-90Z" fill="' + DEEP + '" opacity=".45"/>';
    return s;
  })();
  var DEFS = '<defs><linearGradient id="ww-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="0" y2="240"><stop offset="0" stop-color="#3E7F78"/><stop offset=".3" stop-color="#5A988C"/><stop offset=".52" stop-color="#B9CFAE"/><stop offset=".62" stop-color="#F3DFA8"/></linearGradient>' +
    '<radialGradient id="ww-glow"><stop offset="0" stop-color="' + GLOW + '" stop-opacity=".55"/><stop offset="1" stop-color="' + GLOW + '" stop-opacity="0"/></radialGradient></defs>';

  // uncut or pencilled ground under a place that is not open yet
  function mound(id, b, st) {
    var sk = st === 'sketch', X = b[0], w = b[2], Y = b[1] + (sk ? 0 : b[3] * .5), h = b[3] * (sk ? 1 : .5), B = Y + h, i, g = '',
      d = 'M' + (X - 4) + ' ' + B + 'Q' + (X - 8) + ' ' + r1(Y + h * .42) + ' ' + r1(X + w * .2) + ' ' + r1(Y + h * .2) + 'Q' + r1(X + w * .5) + ' ' + r1(Y - h * .06) + ' ' + r1(X + w * .8) + ' ' + r1(Y + h * .18) + 'Q' + (X + w + 8) + ' ' + r1(Y + h * .42) + ' ' + (X + w + 4) + ' ' + B + 'Q' + r1(X + w / 2) + ' ' + (B + 7) + ' ' + (X - 4) + ' ' + B + 'Z';
    for (i = 1; i < 6; i++) g += 'M' + (X - 8) + ' ' + r1(Y + h * i / 6) + 'q' + r1(w * .25) + ' ' + (i % 2 ? -5 : 4) + ' ' + r1(w * .5) + ' 0t' + r1(w * .6) + ' ' + (i % 2 ? 3 : -3);
    return '<clipPath id="ww-m-' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="' + (sk ? LIME : SHADE) + '" stroke="' + (sk ? EDGE : DEEP) + '" stroke-width="' + (sk ? 2 : 1.2) + '" stroke-linejoin="round"' + (sk ? '' : ' opacity=".6"') + '/>' +
      '<g clip-path="url(#ww-m-' + id + ')"><path d="' + g + '" fill="none" stroke="#7C5424" stroke-width="1.1" opacity="' + (sk ? .22 : .45) + '"/>' +
      (sk ? '' : '<path d="M' + X + ' ' + r1(Y + h * .3) + 'h' + r1(w * .3) + 'l' + r1(w * .12) + ' ' + r1(h * .8) + 'h-' + r1(w * .3) + 'Z" fill="' + STRAW + '" opacity=".1"/>') + '</g>';
  }
  function mist(b) {
    var X = b[0], Y = b[1], w = b[2], h = b[3], m = function (x0, y0, ww, o) { return '<path d="M' + r1(x0) + ' ' + r1(y0) + 'q' + r1(ww * .25) + ' -7 ' + r1(ww * .5) + ' -2t' + r1(ww * .5) + ' 0q5 5 -4 7h-' + r1(ww * .94) + 'q-9 -1 -3 -5Z" fill="' + STRAW + '" opacity="' + o + '"/>'; };
    return '<g class="mist">' + m(X - 6, Y + h * .52, w * .7, .3) + m(X + w * .34, Y + h * .76, w * .72, .24) + m(X + w * .1, Y + h * .98, w * .6, .18) + '</g>';
  }
  function spot(o) {
    var d = SP[o.id], b, st, s, cx, k, p;
    if (!d) return '';
    b = d.b; st = /^(cleared|sketch|shut)$/.test(o.state) ? o.state : 'open'; cx = b[0] + b[2] / 2; k = d.k; p = d.p;
    s = '<g class="spot ' + st + (o.now ? ' now' : '') + (o.beckon ? ' beckon' : '') + '" data-a="spot" data-id="' + o.id + '" role="button" tabindex="0" aria-label="' + esc(o.label || o.id) + '">';
    s += '<rect class="ring" x="' + (b[0] - 3) + '" y="' + (b[1] - 3) + '" width="' + (b[2] + 6) + '" height="' + (b[3] + 6) + '" rx="14"/>';
    if (o.beckon) s += '<rect class="beck" x="' + (b[0] - 3) + '" y="' + (b[1] - 3) + '" width="' + (b[2] + 6) + '" height="' + (b[3] + 6) + '" rx="14"/>';
    s += '<g class="art" aria-hidden="true">';
    M = st === 'sketch' ? 1 : st === 'shut' ? 2 : 0;
    if (M && o.id === 'area5' && st === 'shut') s += d.art(st) + mist([b[0] + 4, b[1] + 26, b[2] - 8, b[3] - 22]);
    else if (M) {
      s += mound(o.id, b, st) + d.art(st);
      if (st === 'sketch') s += at(b[0] + b[2] - 40, b[1] + 6, .62, '<path d="M0 0H52V7H0Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M52 0L64 3.5L52 7Z" fill="' + WOOD + '" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M60 2.4L64 3.5L60 4.6Z" fill="' + INK + '"/>', 16) +
        '<path d="M' + (k[0] - 5) + ' ' + (k[1] - 14) + 'l10 10m0 -10l-10 10" stroke="' + RED + '" stroke-width="2.6" stroke-linecap="round"/>';
      else s += mist(b);
    } else s += d.art(st);
    M = 0;
    if (st === 'cleared') s += '<g class="flag"><path d="M' + p[0] + ' ' + p[1] + 'v-19" stroke="' + DARK + '" stroke-width="2.2" stroke-linecap="round"/><path d="M' + p[0] + ' ' + (p[1] - 19) + 'l15 4.5l-15 5Z" fill="' + STRAW + '" stroke="' + DARK + '" stroke-width="1.6" stroke-linejoin="round"/></g>';
    s += '</g>';
    if (o.now) s += '<g class="here" aria-hidden="true"><path d="M' + (k[0] - 11) + ' ' + k[1] + 'q11 -5 22 0q-11 5 -22 0Z" fill="' + DEEP + '" opacity=".5"/><g class="king" transform="translate(' + (k[0] - 14) + ' ' + (k[1] - 25.5) + ') scale(.28)"><path d="' + PK + '" fill="' + WOOD + '" stroke="' + OUT + '" stroke-width="9" stroke-linejoin="round"/><path d="' + PKS + '" fill="' + SHADE + '"/><path d="' + PK + '" fill="none" stroke="' + OUT + '" stroke-width="5" stroke-linejoin="round"/></g></g>';
    s += '<path class="pin" d="M' + (o.id === 'area5' ? cx + 47 + ' ' + (b[1] + 2) : cx + ' ' + (b[1] - 19)) + 'l7 7l-7 7l-7 -7Z"/>';
    return s + '<rect class="hit" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" fill="#000" fill-opacity="0" pointer-events="all"/></g>';
  }
  /* draw({spots:[{id,state,label,now,beckon}], timber}) -> the world as one SVG string */
  function draw(model) {
    var by = {}, s, i, sp = (model && model.spots) || [];
    for (i = 0; i < sp.length; i++) by[sp[i].id] = sp[i];
    s = '<svg class="wp-world" viewBox="0 0 390 470" preserveAspectRatio="xMidYMax meet">' + DEFS + '<g class="land" aria-hidden="true">' + LAND + '</g>';
    for (i = 0; i < ORDER.length; i++) if (by[ORDER[i]]) s += spot(by[ORDER[i]]);
    return s + '</svg>';
  }

  // ---- header pictures for the workshop and the practice yard ----
  var SCENE = {
    workshop: function () {
      var s = '<defs><linearGradient id="ww-beam" x1="1" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="' + GLOW + '" stop-opacity=".6"/><stop offset="1" stop-color="' + GLOW + '" stop-opacity="0"/></linearGradient></defs><rect width="390" height="130" fill="#17403B"/>';
      s += '<path d="M64 0V92M148 0V92M232 0V92" stroke="#113430" stroke-width="2"/><path d="M0 16H250V25H0Z" fill="#113430"/>';
      s += '<g fill="#215A52"><path d="M22 14H30V48L33 53V76L26 82L19 76V53L22 48Z"/><path d="M46 14H53V44L55 49V70H44V49L46 44Z"/><path d="M96 16H118V38H111V78H103V38H96Z"/><path d="M178 14H185V52L189 57V74H175V57L178 52Z"/></g>';
      s += '<path d="M284 10H372V74H284Z" fill="' + GLOW + '" stroke="' + DARK + '" stroke-width="3" stroke-linejoin="round"/><path d="M284 10H372V40Q328 54 284 40Z" fill="' + STRAW + '" opacity=".7"/><path d="M284 74V60Q300 44 318 56Q336 40 352 54Q364 48 372 58V74Z" fill="#8FB58A" opacity=".8"/><path d="M328 10V74M284 42H372" stroke="' + DARK + '" stroke-width="2.6"/><path d="M278 74H378V80H278Z" fill="' + EDGE + '" stroke="' + DARK + '" stroke-width="2"/>';
      s += '<path d="M372 10H284L120 130H300Z" fill="url(#ww-beam)"/>';
      s += '<path d="M0 92H390V130H0Z" fill="' + HAY + '"/><path d="M0 92H390V96H0Z" fill="#E0BC80"/><path d="M0 108H120M150 108H390M40 120H260" stroke="#96703E" stroke-width="1.4"/><path d="M262 92L210 130H96L172 92Z" fill="' + STRAW + '" opacity=".22"/>';
      s += '<path d="M40 86L24 97H78L98 86Z" fill="#3B2412" opacity=".4"/>' + f('M36 92V52H76V92Z', WOOD, 3, OUT) + x('M60 52H76V92H60Z', SHADE) + l('M44 60Q50 58 50 66T56 76M40 84h8', '#8A6238', 1.6) + l('M44 52L48 44H88L76 52M88 44V84L76 92', OUT, 3) + x('M48 44H88L76 52H44Z', STRAW, .6);
      s += '<path d="M130 88L112 98H170L192 88Z" fill="#3B2412" opacity=".4"/>' + man(PK, 146, 94, .62, WOOD, SHADE, PKS) + man(PP, 196, 94, .4, WOOD, SHADE, PPS) + man(PP, 228, 96, .4, WOOD, SHADE, PPS);
      s += at(238, 112, 1, '<path d="M0 0L42 -4L49 2L42 7L0 5Z" fill="#DCE8E1" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M42 -5H96Q103 1 96 8H42Z" fill="' + RED + '" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 -5V8M57 -5V8" stroke="' + INK + '" stroke-width="2"/>', -6);
      return s + curl(92, 114, .8, -12) + curl(350, 116, .7, 30) + curl(16, 118, .6, 170) + curl(196, 122, .5, 200);
    },
    yard: function () {
      var s = '<rect width="390" height="130" fill="' + STAIN + '"/><circle cx="318" cy="26" r="16" fill="' + STRAW + '" opacity=".55"/><path d="M20 18H90M150 30H230M250 12H300" stroke="' + STRAW + '" stroke-width="2" opacity=".35"/>', i, j, q = function (u, v) { var t = [0, .22, .5, 1][v], a = 96 - 60 * t, b = 294 + 60 * t; return r1(a + (b - a) * u / 6) + ' ' + r1(74 + 62 * t); };
      s += '<path d="M0 62Q80 34 170 52Q260 28 390 50V130H0Z" fill="#3E8273" stroke="' + DEEP + '" stroke-width="2"/><path d="M0 84Q120 66 390 80V130H0Z" fill="#225B52" stroke="' + DEEP + '" stroke-width="2"/>';
      s += tree(30, 72, 1) + tree(56, 78, 1.2) + tree(360, 74, 1.1) + pine(334, 74, 1) + at(214, 18, .56, barn());
      s += f('M' + q(0, 0) + 'L' + q(6, 0) + 'L' + q(6, 3) + 'L' + q(0, 3) + 'Z', LIME, 2.4);
      for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) if ((i + j) % 2) s += x('M' + q(i, j) + 'L' + q(i + 1, j) + 'L' + q(i + 1, j + 1) + 'L' + q(i, j + 1) + 'Z', STAIN);
      s += fence(84, 76, 1.1, 5) + fence(240, 76, 1.1, 5) + f('M70 130V84l5 -6l5 6V130ZM312 130V84l5 -6l5 6V130Z', WOOD, 2.2);
      s += '<path d="M150 112Q172 104 196 112Q172 120 150 112Z" fill="' + DEEP + '" opacity=".4"/>' + f('M166 112V96H180V112Z', WAL3, 2) + man(PP, 173, 99, .62, WOOD, SHADE, PPS);
      s += '<path d="M226 104Q246 97 266 104Q246 111 226 104Z" fill="' + DEEP + '" opacity=".4"/>' + at(222, 134, 2, l('M12 -15V-46M1 -37H23', WAL, 2.6) + f('M6 -20L5 -37H19L18 -20Z', HAY, 1.4) + x('M13 -37H19L18 -20H13Z', HAY2) + f(ci(12, -43, 5), HAY, 1.4) + l('M8 -30H16M7 -25H17M3 -37L0 -33M21 -37L24 -33', STRAW, 1) + x('M9 -37h6v-2.4h-6Z', RED));
      return s + hen(112, 118, 1) + hen(296, 112, .9, 1);
    }
  };
  function scene(id) { M = 0; return '<svg class="wp-scene" viewBox="0 0 390 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (SCENE[id] || SCENE.workshop)() + '</svg>'; }

  // ---- Marks: small carved badges. Won = brass, not won = a pale outline waiting to be cut. ----
  var OCT = 'M24 3L38.8 9.2L45 24L38.8 38.8L24 45L9.2 38.8L3 24L9.2 9.2Z';
  var GLY = {
    promote: function (a, b) { return at(1, 9, .32, '<path d="' + PP + '" fill="' + b + '" stroke="' + a + '" stroke-width="8" stroke-linejoin="round"/>') + '<path d="M30 20L36 13L42 20M36 14V30" fill="none" stroke="' + a + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'; },
    bishop: function (a, b) { return at(6, 7, .36, '<path d="' + PB + '" fill="' + b + '" stroke="' + a + '" stroke-width="7.5" stroke-linejoin="round"/><path d="M58 25L48 37" stroke="' + a + '" stroke-width="5" stroke-linecap="round"/>'); },
    fork: function (a, b) { return '<path d="M24 38V27M24 27L15 18M24 27L33 18" fill="none" stroke="' + a + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="14" r="4.4" fill="' + b + '" stroke="' + a + '" stroke-width="2.6"/><circle cx="34" cy="14" r="4.4" fill="' + b + '" stroke="' + a + '" stroke-width="2.6"/>'; },
    plain: function (a, b) { return '<path d="M12 15H36V33H12Z" fill="' + b + '" stroke="' + a + '" stroke-width="2.8" stroke-linejoin="round"/><path d="M16 21Q24 18 32 21M16 27Q24 24 32 27" fill="none" stroke="' + a + '" stroke-width="1.8" stroke-linecap="round"/>'; },
    trade: function (a) { return '<path d="M13 19H34M29 13L35 19L29 25M35 30H14M19 24L13 30L19 36" fill="none" stroke="' + a + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'; },
    keeper: function (a, b) {
      return '<path d="M24 20.5V37M24 30.5H30.5M24 36.5H32" fill="none" stroke="' + a + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="24" cy="14" r="6.6" fill="' + b + '" stroke="' + a + '" stroke-width="3.4"/>';
    },
    // checkmate: a king tipping over, nothing else in the way
    mate: function (a, b) {
      return at(23.5, 24.5, .82, '<path d="M-10 -8L-4.5 -3.5L0 -8.5L4.5 -3.5L10 -8L6.5 6H10.5V12.5H-10.5V6H-6.5Z" fill="' + b + '" stroke="' + a + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M0 -12V-21M-4 -17H4" fill="none" stroke="' + a + '" stroke-width="3.2" stroke-linecap="round"/>', 15) +
        '<path d="M10 39.5H38" fill="none" stroke="' + a + '" stroke-width="3.4" stroke-linecap="round"/>';
    },
    // the dungeon cleared: a barn with its door standing open
    clear: function (a, b) {
      return '<path d="M10 38V19L24 9L38 19V38Z" fill="' + b + '" stroke="' + a + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M19 38V24H29V38Z" fill="' + a + '" stroke="' + a + '" stroke-width="2.6" stroke-linejoin="round"/>';
    },
    // a puzzle bench: three boards, all solved
    bench: function (a, b) {
      return '<path d="M18 10H30V22H18ZM10 26H22V38H10ZM26 26H38V38H26Z" fill="' + b + '" stroke="' + a + '" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M21 16L23.3 18.4L27.2 13.6M13 32L15.3 34.4L19.2 29.6M29 32L31.3 34.4L35.2 29.6" fill="none" stroke="' + a + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    // nothing lost: a shield
    whole: function (a, b) {
      return '<path d="M24 9L36.5 13V23.5C36.5 31 31.5 36 24 39.5C16.5 36 11.5 31 11.5 23.5V13Z" fill="' + b + '" stroke="' + a + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M24 14.5V33.5" fill="none" stroke="' + a + '" stroke-width="2.2" stroke-linecap="round"/>';
    },
    // hard fights: the jagged star of the map's hard sign
    hard: function (a, b) {
      return at(24, 24.5, .88, '<path d="M0 -17L3.6 -8.7L11.3 -13.4L9.2 -4.6L18 -3.6L11.2 2L16.6 9L7.8 8.2L6.6 17L0 11L-6.6 17L-7.8 8.2L-16.6 9L-11.2 2L-18 -3.6L-9.2 -4.6L-11.3 -13.4L-3.6 -8.7Z" fill="' + b + '" stroke="' + a + '" stroke-width="3.1" stroke-linejoin="round"/>' +
        '<circle cx="0" cy="0" r="3.4" fill="' + a + '"/>');
    },
    // a sound move: a carpenter's square, and a tick
    sound: function (a, b) {
      return '<path d="M11 10H18.5V30.5H38V38H11Z" fill="' + b + '" stroke="' + a + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M24 18.5L28.5 23L37 11.5" fill="none" stroke="' + a + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    // a quick win: a clock that has hardly started
    swift: function (a, b) {
      return '<circle cx="24" cy="25.5" r="12.5" fill="' + b + '" stroke="' + a + '" stroke-width="3.2"/>' +
        '<path d="M24 13V8.5M20 8H28" fill="none" stroke="' + a + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M24 18.5V25.5L29.5 28.5" fill="none" stroke="' + a + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    // castling: a rook, and the hop over
    castle: function (a, b) {
      return '<path d="M15 20H19.6V23H22V20H26V23H28.4V20H33V27.5L30.5 29.5V34L34 36V39.5H14V36L17.5 34V29.5L15 27.5Z" fill="' + b + '" stroke="' + a + '" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M12 17Q23 6.5 34 14.5M35 8.4V15.2H28.2" fill="none" stroke="' + a + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
    }
  };
  // ---- the Coppice's four ----
  // a pin: the piece in the middle cannot step off the slant, the king stands behind it
  GLY.pin = function (a, b) {
    return '<path d="M10 39L31 18" fill="none" stroke="' + a + '" stroke-width="3" stroke-linecap="round"/><circle cx="10.4" cy="38.6" r="2.6" fill="' + a + '"/>' +
      '<circle cx="21.6" cy="27.6" r="5.6" fill="' + b + '" stroke="' + a + '" stroke-width="3"/>' +
      at(34.4, 14.6, .62, '<path d="M-10 -6L-4.5 -1.5L0 -6.5L4.5 -1.5L10 -6L7 8H-7Z" fill="' + b + '" stroke="' + a + '" stroke-width="4.4" stroke-linejoin="round"/><path d="M0 -10.5V-18M-3.8 -14.4H3.8" fill="none" stroke="' + a + '" stroke-width="4.2" stroke-linecap="round"/>');
  };
  // a queen taken: her crown on its side
  GLY.queen = function (a, b) {
    return at(22.5, 25.5, .9, '<path d="M-12.5 -8L-6 1L-3 -10.5L0 1L3 -10.5L6 1L12.5 -8L8.5 10H-8.5Z" fill="' + b + '" stroke="' + a + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<g fill="' + b + '" stroke="' + a + '" stroke-width="2.4"><circle cx="-12.8" cy="-9.4" r="2.5"/><circle cx="-3" cy="-12.4" r="2.5"/><circle cx="3" cy="-12.4" r="2.5"/><circle cx="12.8" cy="-9.4" r="2.5"/></g>', 62) +
      '<path d="M9 39.5H39" fill="none" stroke="' + a + '" stroke-width="3.4" stroke-linecap="round"/>';
  };
  // the Sawpit cleared: the tiller of the pit saw
  GLY.pit = function (a, b) {
    return '<path d="M19.6 22.5H28.4L26.6 41.5H21.4Z" fill="' + b + '" stroke="' + a + '" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M28.6 26l3.6 1.6l-3.9 2.2M28.2 31.6l3.4 1.6l-3.7 2.2M27.8 37l3 1.5l-3.3 2" fill="' + b + '" stroke="' + a + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M24 22V16.5" fill="none" stroke="' + a + '" stroke-width="5.4" stroke-linecap="round"/><path d="M12 8.5H36Q38.5 8.5 38.5 11.75Q38.5 15 36 15H12Q9.5 15 9.5 11.75Q9.5 8.5 12 8.5Z" fill="' + b + '" stroke="' + a + '" stroke-width="3" stroke-linejoin="round"/>';
  };
  // both areas in one run: a road in at the barn door and out among the trees
  GLY.through = function (a, b) {
    return '<path d="M26.5 29Q33 28.5 35.6 23" fill="none" stroke="' + a + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 5"/>' +
      '<path d="M36 22V15.5" stroke="' + a + '" stroke-width="2.8" stroke-linecap="round"/><path d="M36 5L41.4 8.2L41.6 14L36 17L30.4 14L30.6 8.2Z" fill="' + b + '" stroke="' + a + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M7.5 34V22.5L17 15L26.5 22.5V34Z" fill="' + b + '" stroke="' + a + '" stroke-width="3" stroke-linejoin="round"/><path d="M13.6 34V26H20.4V34Z" fill="' + a + '" stroke="' + a + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M17 37V42.5" fill="none" stroke="' + a + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 5"/><path d="M36 26.5V26.6" stroke="' + a + '" stroke-width="3" stroke-linecap="round"/>';
  };
  function mark(id, won) {
    var g = GLY[id] || GLY.plain;
    return '<svg class="wp-mark' + (won ? ' won' : '') + '" viewBox="0 0 48 48" aria-hidden="true">' + (won ?
      '<path d="' + OCT + '" fill="' + BRASS + '"/><path d="M24 3L38.8 9.2L45 24L38.8 38.8L24 45Z" fill="' + BRASS2 + '" opacity=".55"/><path d="M24 7.5L35.6 12.4L40.5 24L35.6 35.6L24 40.5L12.4 35.6L7.5 24L12.4 12.4Z" fill="none" stroke="' + BRASS3 + '" stroke-width="1.6"/><path d="' + OCT + '" fill="none" stroke="' + BL + '" stroke-width="2.6" stroke-linejoin="round"/>' + g(BL, STRAW) :
      '<path d="' + OCT + '" fill="' + STRAW + '" fill-opacity=".5" stroke="' + WAL3 + '" stroke-width="2.4" stroke-dasharray="4 3.4" stroke-linejoin="round"/><g opacity=".85">' + g(WAL3, 'none') + '</g>') + '</svg>';
  }

  // ---- wares on the workshop shelf ----
  function use(t, X, Y, w) { return '<use href="#wp-w-' + t + '" x="' + X + '" y="' + Y + '" width="' + w + '" height="' + w + '"/>'; }
  function plus() { return '<circle cx="56" cy="17" r="11" fill="' + BRASS + '" stroke="' + BL + '" stroke-width="3"/><path d="M56 11V23M50 17H62" stroke="' + BL + '" stroke-width="3.6" stroke-linecap="round"/>'; }
  function item(id) {
    var A = globalThis.WP_ART, s = '<svg class="wp-item" viewBox="0 0 72 72" aria-hidden="true">', t = { pawn: 'P', bishop: 'B', knight: 'N', rook: 'R', queen: 'Q' }[id];
    if (t) s += use(t, 2, 6, 64) + plus();
    else if (id === 'brass2') s += use('R', -5, 0, 56) + (A && A.bands ? at(-5, 0, .56, A.bands('R', 2)) : '') + use('N', 18, 10, 62) + (A && A.bands ? at(18, 10, .62, A.bands('N', 2)) : '');
    else if (id === 'band') s += use('R', 4, 4, 66) + (A && A.bands ? at(4, 4, .66, A.bands('R', 1)) : '');
    else s += A && A.emblem ? A.emblem('danger').replace('<svg class="wp-svg wp-emblem"', '<svg x="4" y="4" width="64" height="64"') : '';
    return s + '</svg>';
  }
  function timber() {
    return '<svg class="wp-timber" viewBox="0 0 24 24" aria-hidden="true"><g stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"><path d="M1.5 15H16.5V21H1.5Z" fill="' + SHADE + '"/><path d="M7.5 15H22.5V21H7.5Z" fill="' + WOOD + '"/><path d="M4.5 9H19.5V15H4.5Z" fill="' + STRAW + '"/><path d="M8 3H21L19.5 9H6.5Z" fill="' + HAY + '"/></g>' +
      '<path d="M7 12h6M11 18h7M10 6h7" stroke="' + WAL3 + '" stroke-width="1.2" stroke-linecap="round"/></svg>';
  }

  globalThis.WP_WORLD = { draw: draw, scene: scene, mark: mark, item: item, timber: timber, spots: Object.keys(SP) };
})();

/* Woodpusher medals: one for each level of an area.
   WP_WORLD.medal(level 1..5, 'won' | 'open' | 'locked') -> svg string. Flat fills only, no ids.
   1 Acorn (lime and walnut)  2 Copper Penny (round)  3 Brass Shield  4 Silver Star  5 Gold Crown */
(function (root) {
  var W = root.WP_WORLD || (root.WP_WORLD = {}), BL = '#2E1A08', STRAW = '#FFF1C9', WAL = '#A67C48', i, st = '';
  for (i = 0; i < 16; i++) st += (i ? 'L' : 'M') + (24 + (i % 2 ? 12.6 : 21) * Math.sin(i * Math.PI / 8)).toFixed(1) + ' ' + (24 - (i % 2 ? 12.6 : 21) * Math.cos(i * Math.PI / 8)).toFixed(1);
  // outline of each medal, and the half that lies in shade
  var O = [0,
      'M22.5 10.5Q23 6 20.5 3.5L25 2.5Q26.5 6 25.5 10.5Q39 11 39 20.5Q39 23 36.5 23.5Q35 37 24 46Q13 37 11.5 23.5Q9 23 9 20.5Q9 11 22.5 10.5Z',
      'M24 4.5a19.5 19.5 0 1 0 .01 0Z',
      'M6.5 5.5H41.5V23Q41.5 37.5 24 45.5Q6.5 37.5 6.5 23Z',
      st + 'Z',
      'M10.5 20L8 7.5L17.5 13L24 5.5L30.5 13L40 7.5L37.5 20A16.5 16.5 0 1 1 10.5 20Z'],
    SH = [0,
      'M24 23.5H36.5Q35 37 24 46Z',
      'M24 4.5a19.5 19.5 0 0 1 0 39Z',
      'M24 5.5H41.5V23Q41.5 37.5 24 45.5Z',
      0,
      'M24 5.5L30.5 13L40 7.5L37.5 20A16.5 16.5 0 0 1 24 46Z'],
    C = [0, ['#F5E6BF', '#D6B682'], ['#D07A3E', '#9C4C22', '#F3B183'], ['#E3A52A', '#A9700F', '#FFE38C'], ['#E4ECE8', '#9DB0AB', '#FFFFFF'], ['#FFD034', '#D08A0A', '#FFF3B0']];
  function p(d, a) { return '<path d="' + d + '" ' + a + '/>'; }
  function ln(d, c, w) { return p(d, 'fill="none" stroke="' + c + '" stroke-width="' + (w || 1.6) + '" stroke-linecap="round" stroke-linejoin="round"'); }
  function face(n) {
    var c = C[n], s = p(O[n], 'fill="' + c[0] + '"') + (SH[n] ? p(SH[n], 'fill="' + c[1] + '"') : '');
    if (n === 1) s += p('M22.5 10.5Q23 6 20.5 3.5L25 2.5Q26.5 6 25.5 10.5Q39 11 39 20.5Q39 23 36.5 23.5H11.5Q9 23 9 20.5Q9 11 22.5 10.5Z', 'fill="#8C6046"') + p('M24 10.5Q39 11 39 20.5Q39 23 36.5 23.5H24Z', 'fill="#5E3D2C"') +
      ln('M14 18.5L18 14.5M20.5 19.5L25.5 13.5M28 19.5L32 15', '#3A2218', 1.5) + ln('M17 28Q18 34 22 38.5', '#FFF8E0', 2);
    if (n === 2) s += ln('M24 8.5a15.5 15.5 0 1 0 .01 0Z', c[2], 1.5) + p('M24 12Q33 19 30.5 28Q29 33 24 36Q19 33 17.5 28Q15 19 24 12Z', 'fill="' + c[2] + '" stroke="' + BL + '" stroke-width="1.8" stroke-linejoin="round"') + ln('M24 17V36M24 24L28 20.5M24 29L20 25.5', BL, 1.6);
    if (n === 3) s += ln('M10.5 9.5H37.5V23Q37.5 34.5 24 41Q10.5 34.5 10.5 23Z', c[2], 1.5) + p('M12 17L24 27L36 17V24L24 34L12 24Z', 'fill="' + STRAW + '" stroke="' + BL + '" stroke-width="1.8" stroke-linejoin="round"');
    if (n === 4) {
      for (i = 0; i < 8; i++) if (i % 2) s += p('M24 24L' + (24 + 21 * Math.sin(i * Math.PI / 4)).toFixed(1) + ' ' + (24 - 21 * Math.cos(i * Math.PI / 4)).toFixed(1) + 'L' + (24 + 12.6 * Math.sin((i + .5) * Math.PI / 4)).toFixed(1) + ' ' + (24 - 12.6 * Math.cos((i + .5) * Math.PI / 4)).toFixed(1) + 'Z', 'fill="' + c[1] + '"');
      s += p('M24 3L28.8 12.4L24 24Z M45 24L35.6 28.8L24 24Z M24 45L19.2 35.6L24 24Z M3 24L12.4 19.2L24 24Z', 'fill="' + c[1] + '"') + p('M24 16a8 8 0 1 0 .01 0Z', 'fill="' + c[2] + '" stroke="' + BL + '" stroke-width="1.8"') + ln('M24 19.8a4.2 4.2 0 1 0 .01 0Z', c[1], 1.6);
    }
    if (n === 5) s += ln('M10.5 20H37.5', BL, 2) + ln('M13.5 23.5A11.8 11.8 0 1 0 34.5 23.5', c[2], 1.5) + p('M24 21.5L26.5 27L32.5 27.5L28 31.5L29.4 37.5L24 34.3L18.6 37.5L20 31.5L15.5 27.5L21.5 27Z', 'fill="' + STRAW + '" stroke="' + BL + '" stroke-width="1.7" stroke-linejoin="round"') +
      p('M8 4.6a2.8 2.8 0 1 0 .01 0ZM24 2.4a2.8 2.8 0 1 0 .01 0ZM40 4.6a2.8 2.8 0 1 0 .01 0Z', 'fill="#E2472A" stroke="' + BL + '" stroke-width="1.2"');
    return s + p(O[n], 'fill="none" stroke="' + BL + '" stroke-width="2.6" stroke-linejoin="round"');
  }
  W.medal = function (level, state) {
    var n = Math.min(5, Math.max(1, level | 0)), k = state === 'won' ? 'won' : state === 'locked' ? 'locked' : 'open',
      s = '<svg class="medal m' + n + ' ' + k + '" viewBox="0 0 48 48" aria-hidden="true">', y = n === 5 ? 3 : n === 1 ? 4 : 0;
    if (k === 'won') s += face(n);
    else {
      s += p(O[n], 'fill="' + STRAW + '" fill-opacity="' + (k === 'open' ? .42 : .2) + '" stroke="' + WAL + '" stroke-width="2.4" stroke-linejoin="round" stroke-dasharray="' + (k === 'open' ? '4.5 3' : '1.5 3.5') + '" stroke-linecap="round"');
      if (k === 'locked') s += '<g transform="translate(0 ' + y + ')">' + ln('M19.7 24V20.5a4.3 4.3 0 0 1 8.6 0V24', STRAW, 5) + ln('M19.7 24V20.5a4.3 4.3 0 0 1 8.6 0V24', BL, 2.6) + p('M16 23.5H32V34.5H16Z', 'fill="#5E3D2C" stroke="' + BL + '" stroke-width="2" stroke-linejoin="round"') + ln('M24 27.5V30.5', STRAW, 2.2) + '</g>';
    }
    return s + '</svg>';
  };
})(typeof self !== 'undefined' ? self : globalThis);
