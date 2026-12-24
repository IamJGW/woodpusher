// Saving. Three places, newest wins: this browser (at once), the Claude account of whoever has the page open when it runs
// as a Claude artifact (a second later, since Safari may clear an embedded page's storage), or nothing if both are blocked.
(function (root) {
  'use strict';
  const KEY = 'woodpusher.save.1';
  const S = { mode: 'none', state: null, db: null, uid: null, busy: false, again: false, timer: 0, onmode: null };
  function readLocal() { try { const t = localStorage.getItem(KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
  function writeLocal(t) { try { localStorage.setItem(KEY, t); if (S.mode === 'none') S.mode = 'device'; return true; } catch (e) { return false; } }
  function canLocal() { try { localStorage.setItem(KEY + '.t', '1'); localStorage.removeItem(KEY + '.t'); return true; } catch (e) { return false; } }
  // Returns { local, account: Promise<save|null> }
  function open() {
    if (canLocal()) S.mode = 'device';
    const account = (async () => {
      const c = root.claude; if (!c || !c.use) return null;
      try {
        const [db, user] = await Promise.all([c.use('db'), c.use('user')]); const id = user && await user.id(); if (!db || !id) return null;
        const doc = db.doc('data/users/' + id + '/save'), snap = await doc.get();
        S.db = db; S.uid = id; S.doc = doc; S.mode = 'account'; if (S.onmode) S.onmode();
        const d = snap.exists && snap.data(); return d && d.json ? JSON.parse(d.json) : null;
      } catch (e) { return null; }
    })();
    return { local: readLocal(), account };
  }
  function save(state, soon) {
    state.rev = (state.rev || 0) + 1; state.at = Date.now(); const t = JSON.stringify(state); writeLocal(t);
    S.state = t; S.rev = state.rev; clearTimeout(S.timer); if (S.db) S.timer = setTimeout(push, soon ? 0 : 900);
  }
  async function push() {                                   // one write at a time
    if (!S.db || !S.state) return; if (S.busy) { S.again = true; return; }
    S.busy = true; const t = S.state, rev = S.rev;
    try { await S.doc.set({ json: t, rev, at: Date.now() }); S.pushed = rev; } catch (e) { S.failed = String(e && e.code || e); }
    S.busy = false; if (S.again) { S.again = false; push(); }
  }
  // each finished run's log also goes to its own document, so the save stays small
  async function saveLog(log) { if (!S.db) return; try { await S.db.doc('data/users/' + S.uid + '/run-' + String(log.n).padStart(4, '0') + '-' + (log.seed % 100000)).set({ json: JSON.stringify(log), at: Date.now() }); } catch (e) { /* the save still holds it */ } }
  root.addEventListener && root.addEventListener('pagehide', () => { if (S.timer) { clearTimeout(S.timer); push(); } });
  root.document && document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S.state && S.pushed !== S.rev) { clearTimeout(S.timer); push(); } });
  root.WP_STORE = { open, save, saveLog, mode: () => S.mode, on: f => { S.onmode = f; }, info: () => S };
})(typeof self !== 'undefined' ? self : globalThis);
