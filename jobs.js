// The thinking jobs, shared by the worker and by the page itself when a worker is not available.
(function (root) {
  root.WP_JOB = function (d) {
    const E = root.WP_ENGINE, L = root.WP_LESSON;
    if (d.op === 'enemy') { const m = E.pick(E.fromFen(d.fen), d.skill, d.seed); return m ? E.uci(m) : ''; }
    if (d.op === 'measure') return L.measure(d.fen, d.move);
    if (d.op === 'lesson') return L.turningPoint(d.start, d.line, d.cache);
    if (d.op === 'judge') return L.judge(d.fen, d.move);
  };
})(typeof self !== 'undefined' ? self : globalThis);
