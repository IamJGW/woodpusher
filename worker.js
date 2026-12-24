// Thinking happens here, off the page's own thread, so taps and animation never wait for it.
importScripts('engine.js', 'lesson.js', 'jobs.js');
self.onmessage = function (e) {
  let out; try { out = { id: e.data.id, ok: WP_JOB(e.data) }; } catch (x) { out = { id: e.data.id, err: String(x && x.stack || x) }; }
  self.postMessage(out);
};
