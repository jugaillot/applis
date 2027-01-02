/* Atelier — synchronisation des projets avec le serveur.
   Chaque projet est d'abord enregistré sur l'appareil (fonctionne hors connexion),
   puis envoyé au serveur dès que la connexion est là. Les projets créés ailleurs
   sont récupérés automatiquement pour rester disponibles hors connexion. */
(function () {
  'use strict';
  const API = '/api.php';
  let db = null;
  function open() {
    if (db) return Promise.resolve(db);
    return new Promise((res, rej) => {
      let r; try { r = indexedDB.open('atelier', 1); } catch (e) { return rej(e); }
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('kv')) r.result.createObjectStore('kv'); };
      r.onsuccess = () => { db = r.result; res(db); };
      r.onerror = () => rej(r.error);
    });
  }
  async function get(k) { const d = await open(); return new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
  async function set(k, v) { const d = await open(); return new Promise((res, rej) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(true); t.onerror = () => rej(t.error); }); }
  async function del(k) { const d = await open(); return new Promise(res => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = res; t.onerror = res; }); }
  async function keys(prefix) { const d = await open(); return new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').getAllKeys(); q.onsuccess = () => res(q.result.filter(k => typeof k === 'string' && k.startsWith(prefix))); q.onerror = () => rej(q.error); }); }

  const listeners = new Set();
  let state = { state: 'idle', pending: 0, message: '' };
  function emit(s) { state = Object.assign({}, state, s); listeners.forEach(f => { try { f(state); } catch (e) {} }); }
  async function countPending() { let n = 0; for (const k of await keys('doc:')) { const r = await get(k); if (r && r.dirty) n++; } for (const k of await keys('blob:')) { const r = await get(k); if (r && r.dirty) n++; } return n; }

  /* appareil : sert au serveur à garder une version quand un autre appareil écrit par-dessus */
  let DEV = ''; try { DEV = localStorage.getItem('atelier.dev') || ''; if (!DEV) { DEV = Math.random().toString(36).slice(2, 10); localStorage.setItem('atelier.dev', DEV); } } catch (e) { DEV = 'x'; }
  /* version de chaque document réellement ouverte dans cette page : un enregistrement fait à partir
     d'une version plus ancienne ne doit jamais écraser la plus récente (il devient une copie « conflit ») */
  const seen = {}, keep = {};
  const genId = app => app + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  let timer = 0, running = false, again = false, serverMeta = null;
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(syncNow, ms == null ? 1500 : ms); }

  async function api(a, params, opts) {
    const q = new URLSearchParams(Object.assign({ a }, params || {}));
    const r = await fetch(API + '?' + q.toString(), Object.assign({ credentials: 'same-origin', cache: 'no-store' }, opts || {}));
    return r;
  }

  async function syncNow() {
    if (running) { again = true; return; }
    if (!navigator.onLine) { emit({ state: 'offline', pending: await countPending() }); return; }
    running = true; emit({ state: 'syncing' });
    try {
      let r = await api('list');
      if (!r.ok) throw new Error(r.status === 401 ? 'non connecté' : 'serveur ' + r.status);
      serverMeta = await r.json();
      const sdocs = serverMeta.docs || {};
      /* réparation : un document présent sur cet appareil mais absent du serveur (données du serveur perdues, autre compte…) est renvoyé,
         pour ne jamais rester seul sur un seul ordinateur */
      for (const k of await keys('doc:')) {
        const rec = await get(k);
        if (rec && !rec.deleted && !rec.dirty && rec.data && !sdocs[rec.id]) await set(k, Object.assign({}, rec, { dirty: true, rev: 0, base: 0, pulled: false }));
      }
      const sblobs = serverMeta.blobs || {};
      for (const k of await keys('blob:')) {
        const rec = await get(k);
        if (rec && rec.blob && !rec.dirty && !sblobs[k.slice(5)]) await set(k, Object.assign({}, rec, { dirty: true }));
      }
      // 1. envoi des modifications locales
      let later = 0;
      for (const k of await keys('doc:')) {
        const rec = await get(k); if (!rec || !rec.dirty) continue;
        /* enregistrement « paresseux » (Paysage…) : on n'envoie pas le document tant qu'on est en plein travail */
        if (rec.lazyUntil && rec.lazyUntil > Date.now()) { later = Math.max(later, rec.lazyUntil - Date.now()); continue; }
        if (rec.deleted) {
          if (sdocs[rec.id] && !sdocs[rec.id].deleted) { const d = await api('del', { id: rec.id }, { method: 'POST' }); if (!d.ok) throw new Error('suppression ' + d.status); }
          await del(k); continue;
        }
        const force = rec.app === 'reglages' ? 1 : 0;
        const putOpts = { method: 'POST', body: rec.data, headers: { 'Content-Type': 'application/json' } };
        let p = await api('put', { id: rec.id, base: rec.base != null ? rec.base : (rec.rev || 0), app: rec.app, name: rec.name, force, dev: DEV, keep: rec.keep ? 1 : 0 }, putOpts);
        if (p.status === 409 && rec.app !== 'reglages') {
          /* la version du serveur vient de cet appareil lui-même (autre fenêtre, rechargement…) : ce n'est pas un vrai conflit.
             On enregistre par-dessus en gardant l'ancienne version dans l'historique (🕘), sans créer de copie « conflit ». */
          let info = null; try { info = await p.clone().json(); } catch (e) {}
          if (info && info.dev && info.dev === DEV) p = await api('put', { id: rec.id, base: info.rev, app: rec.app, name: rec.name, force: 1, dev: DEV, keep: 1 }, putOpts);
        }
        if (p.status === 409) {
          // modifié ailleurs entre-temps : on garde les deux versions
          const copy = Object.assign({}, rec, { id: genId(rec.app), name: rec.name + ' (conflit ' + new Date().toLocaleString('fr-FR') + ')', rev: 0, base: 0, dirty: true, pulled: false });
          await set('doc:' + copy.id, copy);
          window.dispatchEvent(new CustomEvent('atelier-conflict', { detail: { id: rec.id, copyId: copy.id, name: copy.name } }));
          const g = await api('get', { id: rec.id });
          if (g.ok) { await set(k, Object.assign({}, rec, { data: await g.text(), rev: +(g.headers.get('X-Rev') || 0), base: null, dirty: false, pulled: true, updated: (sdocs[rec.id] || {}).updated || Date.now() })); }
          again = true; continue;
        }
        if (!p.ok) throw new Error('envoi ' + p.status);
        const m = await p.json();
        const now = await get(k);
        if (seen[rec.id] != null) seen[rec.id] = m.rev;
        if (now && now.updated === rec.updated) await set(k, Object.assign({}, now, { rev: m.rev, base: m.rev, dirty: false, pulled: false }));
        else if (now) await set(k, Object.assign({}, now, { rev: m.rev, base: m.rev }));
      }
      let blobErr = null;   // une image qui ne part pas ne doit pas bloquer les autres ni la réception des projets
      for (const k of await keys('blob:')) {
        const rec = await get(k); if (!rec || !rec.dirty) continue;
        const key = k.slice(5);
        try {
          let p;
          const CH = 700 * 1024, of = Math.max(1, Math.ceil(rec.blob.size / CH)), up = Math.random().toString(36).slice(2, 12);
          for (let i = 0; i < of; i++) {   // gros fichiers (vidéos) : envoi par morceaux
            const body = of > 1 ? rec.blob.slice(i * CH, (i + 1) * CH) : rec.blob;
            const q = { id: key, type: rec.blob.type || '' }; if (of > 1) { q.up = up; q.part = i; q.of = of; }
            p = await api('putblob', q, { method: 'POST', body });
            if (!p.ok) throw new Error('envoi fichier ' + p.status);
          }
          await set(k, Object.assign({}, rec, { dirty: false }));
        } catch (e) { blobErr = blobErr || e; }
      }
      if (later) setTimeout(() => schedule(0), later + 300);
      // 2. récupération des projets créés ou modifiés ailleurs
      r = await api('list'); serverMeta = await r.json();
      let changed = false;
      for (const id in serverMeta.docs) {
        const m = serverMeta.docs[id], k = 'doc:' + id, rec = await get(k);
        if (m.deleted) { if (rec && !rec.dirty) { await del(k); changed = true; } continue; }
        if (rec && (rec.dirty || (rec.rev || 0) >= m.rev)) continue;
        const g = await api('get', { id });
        if (!g.ok) continue;
        await set(k, { id, app: m.app, name: m.name, data: await g.text(), rev: m.rev, updated: m.updated, dirty: false, pulled: true });
        changed = true;
        if (REGL[id]) { try { localStorage.setItem(REGL[id], (await get(k)).data); window.dispatchEvent(new CustomEvent('atelier-reglages', { detail: id })); } catch (e) {} }
        if (id === 'reglages.encres') { try { const v = JSON.parse((await get(k)).data); localStorage.setItem('atelierRiso.inks', JSON.stringify(v)); window.dispatchEvent(new CustomEvent('atelier-inks')); } catch (e) {} }
      }
      if (changed) window.dispatchEvent(new CustomEvent('atelier-docs'));
      if (blobErr) throw blobErr;
      const pending = await countPending();
      emit({ state: pending ? 'pending' : 'ok', pending, message: '', last: Date.now() });
    } catch (e) {
      emit({ state: 'error', message: e.message || String(e), pending: await countPending() });
    } finally {
      running = false;
      if (again) { again = false; schedule(500); }
    }
  }

  /* réglages communs à tous les appareils : copie locale (localStorage) ↔ document « reglages.… » du serveur */
  const REGL = { 'reglages.styles-video': 'atelier.styles.video', 'reglages.styles-mise': 'atelier.styles.mise', 'reglages.styles-vecto': 'atelier.styles.vecto', 'reglages.styles-paysage': 'atelier.styles.paysage', 'reglages.styles-planches': 'atelier.styles.planches', 'reglages.sons-video': 'atelier.sons.video', 'reglages.couleurs-planning': 'atelier.planning.couleurs' };
  /* répertoires de classement des documents (par appli), synchronisés comme les autres réglages */
  REGL['reglages.cachets-compil'] = 'atelier.cachets.compil';
  REGL['reglages.accueil'] = 'atelier.accueil';
  ['vecto','paysage','planches','plan','riso','compil','photo','mise','video','laser','cahier','civco','bd'].forEach(a => { REGL['reglages.rep-' + a] = 'atelier.rep.' + a; });
  const Sync = {
    genId,
    /* répertoires : { dirs:['A','A/B'], map:{ idDocument:'A/B' } } */
    dirGet(app) { try { const j = JSON.parse(localStorage.getItem('atelier.rep.' + app) || '{}') || {}; return { dirs: Array.isArray(j.dirs) ? j.dirs : [], map: j.map && typeof j.map === 'object' ? j.map : {} }; } catch (e) { return { dirs: [], map: {} }; } },
    /* Nom + répertoire d'un nouveau document du serveur (remplace prompt) : renvoie le nom, ou null si annulé ; le répertoire est appliqué à la prochaine création (save sans id) */
    askName(app, msg, def) {
      return new Promise(res => {
        Sync._nextDir = Sync._nextDir || {}; delete Sync._nextDir[app];
        const dd = Sync.dirGet(app); let last = ''; try { last = localStorage.getItem('atelier.lastdir.' + app) || ''; } catch (e) {}
        if (!dd.dirs.includes(last)) last = '';
        const d = document.createElement('dialog'); d.style.cssText = 'border:1px solid #bbb;border-radius:12px;padding:16px;width:min(420px,94vw);font:14px system-ui,sans-serif';
        const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const opts = ['<option value="">Aucun (à la racine)</option>'].concat(dd.dirs.slice().sort((x, y) => x.localeCompare(y, 'fr')).map(p => '<option value="' + esc(p) + '"' + (p === last ? ' selected' : '') + '>📁 ' + esc(p.split('/').join(' › ')) + '</option>'), ['<option value="__new">＋ Nouveau répertoire…</option>']).join('');
        d.innerHTML = '<form method="dialog" style="display:flex;flex-direction:column;gap:10px"><b>' + esc(String(msg || 'Nom du document').replace(/\s*:\s*$/, '')) + '</b><label>Nom<input name="n" style="display:block;width:100%;box-sizing:border-box;font:inherit;padding:6px;margin-top:3px"></label><label>Répertoire<select name="d" style="display:block;width:100%;box-sizing:border-box;font:inherit;padding:6px;margin-top:3px">' + opts + '</select></label><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" value="x" class="x" style="font:inherit;padding:6px 12px">Annuler</button><button value="ok" style="font:inherit;padding:6px 14px;font-weight:600">Enregistrer</button></div></form>';
        document.body.appendChild(d); const f = d.querySelector('form'), inp = f.elements.n, sel = f.elements.d; inp.value = def || '';
        let done = false; const fin = v => { if (done) return; done = true; try { d.close(); } catch (e) {} d.remove(); res(v); };
        sel.onchange = () => { if (sel.value !== '__new') return; const n = (prompt('Nom du nouveau répertoire (« A/B » pour un sous-répertoire) :', '') || '').split('/').map(x => x.trim()).filter(Boolean).join('/'); if (!n) { sel.value = ''; return; } const parts = n.split('/'); for (let i = 1; i <= parts.length; i++) { const p = parts.slice(0, i).join('/'); if (!dd.dirs.includes(p)) dd.dirs.push(p); } Sync.dirSet(app, dd); const o = document.createElement('option'); o.value = n; o.textContent = '📁 ' + parts.join(' › '); o.selected = true; sel.insertBefore(o, sel.lastElementChild); sel.value = n; };
        f.querySelector('.x').onclick = () => fin(null); d.addEventListener('cancel', e => { e.preventDefault(); fin(null); });
        f.onsubmit = e => { e.preventDefault(); const n = inp.value.trim(); if (!n) { inp.focus(); return; } const p = sel.value === '__new' ? '' : sel.value; Sync._nextDir[app] = p; try { localStorage.setItem('atelier.lastdir.' + app, p); } catch (x) {} fin(n); };
        d.showModal(); inp.focus(); inp.select();
      });
    },
    dirSet(app, dd) { try { const j = JSON.stringify(dd); localStorage.setItem('atelier.rep.' + app, j); Sync.reglage('atelier.rep.' + app, j); } catch (e) {} },
    reglage(key, val) { for (const id in REGL) if (REGL[id] === key) { try { Sync.save('reglages', id, id.replace('reglages.', 'Réglage '), val); } catch (e) {} } },
    /* enregistre un projet (localement tout de suite, puis sur le serveur) */
    async save(app, id, name, data, opts) {
      const created = !id; id = id || genId(app);
      if (created && Sync._nextDir && Sync._nextDir[app] !== undefined) { const d = Sync._nextDir[app]; delete Sync._nextDir[app]; if (d) { const dd = Sync.dirGet(app); dd.map[id] = d; Sync.dirSet(app, dd); } } // répertoire choisi dans « Enregistrer sur le serveur »
      if (window.AtelierRecent) AtelierRecent.addDoc(app, id, name);
      const prev = await get('doc:' + id);
      const str = typeof data === 'string' ? data : JSON.stringify(data);
      if (prev && !prev.deleted && prev.data === str && (!name || prev.name === name)) return id; // rien n'a changé
      // version de départ : celle ouverte dans cette page ; à défaut, si la copie locale vient d'un autre appareil
      // sans avoir été ouverte ici, on ne sait pas d'où part ce contenu → le serveur en fera une copie plutôt que d'écraser
      let base = prev ? (prev.base != null ? prev.base : prev.rev || 0) : 0;
      if (prev && app !== 'reglages') { if (seen[id] != null) base = prev.dirty && prev.base != null && prev.base !== seen[id] ? prev.base : seen[id]; else if (prev.pulled) base = -1; }
      const rec = { id, app, name: name || (prev && prev.name) || id, data: str, rev: prev ? prev.rev || 0 : 0, base, updated: Date.now(), dirty: true, pulled: false, keep: !!(keep[id] || (prev && prev.dirty && prev.keep)) }; delete keep[id];
      if (opts && opts.lazy) rec.lazyUntil = Date.now() + 30000;
      await set('doc:' + id, rec);
      emit({ state: navigator.onLine ? 'pending' : 'offline', pending: await countPending() });
      schedule(opts && opts.lazy ? 20000 : 800);
      return id;
    },
    async load(id) { const rec = await get('doc:' + id); if (!rec || rec.deleted) return null; seen[id] = rec.dirty && rec.base != null ? rec.base : rec.rev || 0; return JSON.parse(rec.data); },
    /* la copie locale d'un document (pour un onglet rouvert : prendre la plus récente) */
    async peek(id) { const rec = await get('doc:' + id); return rec && !rec.deleted ? { rev: rec.rev || 0, dirty: !!rec.dirty, pulled: !!rec.pulled, data: rec.data, updated: rec.updated } : null; },
    markSeen(id, rev) { seen[id] = rev; },
    /* versions gardées par le serveur */
    async versions(id) { const r = await api('versions', { id }); if (!r.ok) throw new Error('serveur ' + r.status); return (await r.json()).items || []; },
    async getVersion(id, v) { const r = await api('getver', { id, v }); if (!r.ok) throw new Error('version introuvable'); return JSON.parse(await r.text()); },
    async info(id) { const rec = await get('doc:' + id); return rec && !rec.deleted ? { id: rec.id, name: rec.name, updated: rec.updated, dirty: rec.dirty } : null; },
    async rename(id, name) { const rec = await get('doc:' + id); if (!rec) return; rec.name = name; rec.updated = Date.now(); rec.dirty = true; await set('doc:' + id, rec); schedule(800); },
    async remove(id) { const rec = await get('doc:' + id); if (!rec) return; await set('doc:' + id, { id, app: rec.app, name: rec.name, deleted: true, dirty: true, updated: Date.now() }); schedule(500); },
    async list(app, opt) {
      const out = [], sd = opt && opt.server && serverMeta ? serverMeta.docs || {} : null, have = {};
      for (const k of await keys('doc:')) { const r = await get(k); if (r && !r.deleted && r.app === app) { have[r.id] = 1;
        const m = sd && sd[r.id];
        out.push({ id: r.id, name: r.name, updated: r.updated, dirty: !!r.dirty, size: (r.data || '').length, outdated: !!(m && !m.deleted && (m.rev || 0) > (r.rev || 0)) }); } }
      /* projets présents sur le serveur mais pas encore téléchargés sur cet appareil */
      if (sd) for (const id in sd) { const m = sd[id]; if (m.app === app && !m.deleted && !have[id]) { const g = await get('doc:' + id); if (!g || !g.deleted) out.push({ id, name: m.name, updated: m.updated, dirty: false, size: 0, missing: true }); } }
      return out.sort((a, b) => b.updated - a.updated);
    },
    async saveBlob(key, blob) { await set('blob:' + key, { blob, dirty: true }); schedule(1500); },
    async getBlob(key) {
      Sync.blobWhy = '';
      const r = await get('blob:' + key); if (r && r.blob) return r.blob;
      if (!navigator.onLine) { Sync.blobWhy = 'hors connexion'; return null; }
      for (let t = 0; t < 2; t++) {
        try {
          const g = await api('getblob', { id: key });
          if (g.status === 404) { Sync.blobWhy = 'absente du serveur'; return null; }
          if (!g.ok) { Sync.blobWhy = 'serveur ' + g.status; continue; }
          const b = await g.blob(); if (!b.size) { Sync.blobWhy = 'fichier vide sur le serveur'; return null; }
          await set('blob:' + key, { blob: b, dirty: false }); return b;
        } catch (e) { Sync.blobWhy = 'réseau coupé'; }
      }
      return null;
    },
    /* état de chaque image : sur cet appareil ? sur le serveur ? (pour réparer un cahier dont des pages ne s'ouvrent pas) */
    async blobCheck(list) {
      const r = await api('list'); if (!r.ok) throw new Error('serveur ' + r.status);
      const sb = (await r.json()).blobs || {}, out = {};
      for (const k of list) { const l = await get('blob:' + k); out[k] = { local: !!(l && l.blob && l.blob.size), dirty: !!(l && l.dirty), server: sb[k] ? +sb[k].size || 0 : null }; }
      return out;
    },
    /* toutes les clés d'images connues (cet appareil + serveur) : pour retrouver une image rangée sous un autre identifiant */
    async blobKeys() {
      const set2 = new Set((await keys('blob:')).map(k => k.slice(5)));
      try { const r = await api('list'); if (r.ok) Object.keys((await r.json()).blobs || {}).forEach(k => set2.add(k)); } catch (e) {}
      return [...set2];
    },
    /* renvoie au serveur les images qui ne sont que sur cet appareil */
    async blobResend(keys2) { for (const k of keys2) { const l = await get('blob:' + k); if (l && l.blob) await set('blob:' + k, Object.assign({}, l, { dirty: true })); } await syncNow(); },
    syncNow, onStatus(f) { listeners.add(f); f(state); return () => listeners.delete(f); },
    get state() { return state; },

    /* petit indicateur d'état à placer dans l'en-tête */
    badge() {
      const el = document.createElement('span');
      el.style.cssText = 'font-size:12px;color:#77756f;display:inline-flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap';
      el.title = 'Synchronisation des projets avec le serveur (cliquer pour synchroniser)';
      el.onclick = () => syncNow();
      Sync.onStatus(s => {
        const dot = { ok: '#22a06b', syncing: '#1e88ff', pending: '#e6a700', offline: '#9a978f', error: '#d33', idle: '#9a978f' }[s.state] || '#9a978f';
        const txt = { ok: 'Synchronisé', syncing: 'Synchronisation…', pending: s.pending + ' en attente', offline: 'Hors connexion' + (s.pending ? ' · ' + s.pending + ' en attente' : ''), error: 'Erreur de synchro', idle: '…' }[s.state] || '';
        el.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:' + dot + ';display:inline-block"></span>' + txt;
        if (s.state === 'error') el.title = 'Erreur : ' + s.message + ' — cliquer pour réessayer';
      });
      return el;
    },

    /* fenêtre « Mes projets » commune aux outils */
    openDialog(o) {
      if (Sync.pendingOpen) { const pid = Sync.pendingOpen; Sync.pendingOpen = null;
        return (async () => { const data = await Sync.load(pid), inf = await Sync.info(pid); if (data) { if (window.AtelierRecent) AtelierRecent.addDoc(o.app, pid, inf ? inf.name : ''); o.onOpen(pid, data, inf); } else alert('Ce document n’est plus disponible.'); })(); }
      let d = document.getElementById('syncDlg');
      if (!d) {
        d = document.createElement('dialog'); d.id = 'syncDlg';
        d.style.cssText = 'border:1px solid #e3e0d9;border-radius:12px;padding:0;width:min(560px,94vw);max-height:86vh;font:13px/1.4 system-ui,sans-serif;color:#1d1d1f';
        document.body.appendChild(d);
      }
      const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const fmt = t => new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
      const btn = 'font:inherit;border:1px solid #e3e0d9;background:#f7f6f2;border-radius:7px;padding:4px 9px;cursor:pointer';
      let cur = null, inVer = false, fromRepo = false;
      const parentOf = p => p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '';
      const baseOf = p => p.slice(p.lastIndexOf('/') + 1);
      async function render() {
        const items = await Sync.list(o.app, { server: !!o.lockUnsynced });
        const dd = Sync.dirGet(o.app), dirOf = id => { const p = dd.map[id]; return p && dd.dirs.includes(p) ? p : ''; };
        if (cur === null) cur = o.current ? dirOf(o.current) : '';
        if (cur && !dd.dirs.includes(cur)) cur = '';
        const here = items.filter(it => dirOf(it.id) === cur), subs = dd.dirs.filter(p => parentOf(p) === cur).sort((a, b) => a.localeCompare(b, 'fr'));
        const cnt = p => items.filter(it => { const q = dirOf(it.id); return q === p || q.startsWith(p + '/'); }).length;
        const crumb = dd.dirs.length ? '<div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding:2px 0 8px;color:#77756f">' + [''].concat(cur ? cur.split('/').map((x, i, a) => a.slice(0, i + 1).join('/')) : []).map((p, i, a) => '<button data-act="go" data-p="' + esc(p) + '" style="' + btn + (p === cur ? ';font-weight:700;background:#fff' : '') + '">' + (p ? esc(baseOf(p)) : '🏠 Tout') + '</button>' + (i < a.length - 1 ? '›' : '')).join('') + '</div>' : '';
        const subHtml = subs.map(p => '<div data-dir="' + esc(p) + '" style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f0eee9"><div data-dn="1" style="flex:1;min-width:0;font-weight:600;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="Ouvrir le répertoire">📁 ' + esc(baseOf(p)) + ' <span style="color:#77756f;font-weight:400">· ' + cnt(p) + ' document' + (cnt(p) > 1 ? 's' : '') + '</span></div><button data-act="rdir" style="' + btn + '" title="Renommer le répertoire">✎</button><button data-act="ddir" style="' + btn + ';color:#b3261e" title="Supprimer le répertoire (ses documents remontent d’un niveau)">✕</button></div>').join('');
        /* projets dont la dernière version n'est pas encore synchronisée : grisés, impossibles à ouvrir (évite les conflits) */
        const st = state.state, lockOn = !!o.lockUnsynced && navigator.onLine && st !== 'error' && st !== 'offline';
        const why = it => !lockOn ? '' : it.missing ? 'téléchargement depuis le serveur…' : it.outdated ? 'version plus récente à télécharger…' : it.dirty ? 'envoi au serveur en cours…' : st === 'syncing' && !serverMeta ? 'vérification…' : '';
        d.innerHTML = '<div style="padding:12px 16px;border-bottom:1px solid #e3e0d9;font-weight:700;display:flex;align-items:center;gap:8px">' + esc(o.title || 'Mes projets') + '<span style="flex:1"></span></div>' +
          '<div style="padding:8px 16px;max-height:56vh;overflow:auto">' +
          crumb + subHtml + (here.length ? here.map(it => { const w = why(it); return '<div data-id="' + esc(it.id) + '" style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f0eee9' + (w ? ';opacity:.5' : '') + '"><div style="flex:1;min-width:0"><div data-t="1" style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis' + (w ? '' : ';cursor:pointer') + '" title="' + (w ? '' : 'Ouvrir') + '">' + esc(it.name) + (it.id === o.current ? ' <span style="color:#ff48b0;font-weight:500">· ouvert</span>' : '') + '</div><div style="color:#77756f;font-size:12px">' + fmt(it.updated) + ' · ' + (w ? '<span style="color:#b88400">' + w + '</span>' : it.dirty ? '<span style="color:#b88400">pas encore sur le serveur</span>' : 'sur le serveur') + '</div></div><button data-act="open" style="' + btn + (w ? ';cursor:not-allowed' : '') + '"' + (w ? ' disabled title="Pas encore synchronisé : disponible dans un instant"' : '') + '>Ouvrir</button><button data-act="ver" style="' + btn + '" title="Versions précédentes"' + (it.missing ? ' disabled' : '') + '>🕘</button><button data-act="ren" style="' + btn + '" title="Renommer"' + (it.missing ? ' disabled' : '') + '>✎</button><button data-act="mv" style="' + btn + '" title="Classer dans un répertoire"' + (it.missing ? ' disabled' : '') + '>📁</button><button data-act="dup" style="' + btn + '" title="Dupliquer"' + (it.missing || w ? ' disabled' : '') + '>⧉</button><button data-act="del" style="' + btn + ';color:#b3261e" title="Supprimer"' + (it.missing ? ' disabled' : '') + '>✕</button></div>'; }).join('') : (items.length ? (subs.length ? '' : '<div style="color:#77756f;padding:14px 0">Ce répertoire est vide. Utilise 📁 sur un document pour le ranger ici.</div>') : '<div style="color:#77756f;padding:14px 0">Aucun projet enregistré pour l’instant.<div style="font-size:11px;margin-top:6px">' + (state.state === 'error' ? 'Erreur de synchro : ' + esc(state.message || '') + '. Recharge la page (Ctrl+F5) ou reconnecte-toi.' : serverMeta ? 'Le serveur contient ' + Object.keys(serverMeta.docs || {}).filter(k => !serverMeta.docs[k].deleted && serverMeta.docs[k].app === o.app).length + ' document(s) de ce type.' : 'Vérification du serveur…') + '</div></div>')) +
          '</div><div style="padding:10px 16px;border-top:1px solid #e3e0d9;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button data-act="newdir" style="' + btn + '" title="Créer un répertoire' + (cur ? ' dans « ' + esc(baseOf(cur)) + ' »' : '') + '">＋ Répertoire</button>' + (o.extra || []).map((x, i) => '<button data-extra="' + i + '" style="' + btn + '">' + esc(x.label) + '</button>').join('') + '<span style="flex:1"></span><button data-act="close" style="' + btn + '">Fermer</button></div>';
      }
      async function showVersions(id) {
        inVer = true;
        const inf = await Sync.info(id);
        d.innerHTML = '<div style="padding:12px 16px;border-bottom:1px solid #e3e0d9;font-weight:700">Versions de « ' + esc(inf ? inf.name : id) + ' »</div><div class="vl" data-id="' + esc(id) + '" style="padding:8px 16px;max-height:56vh;overflow:auto;color:#77756f">Chargement…</div><div style="padding:10px 16px;border-top:1px solid #e3e0d9;display:flex;gap:8px"><button data-act="back" style="' + btn + '">← Retour</button><span style="flex:1"></span><button data-act="close" style="' + btn + '">Fermer</button></div>';
        let items = []; try { items = await Sync.versions(id); } catch (e) { d.querySelector('.vl').textContent = 'Historique indisponible : ' + (e.message || e) + (navigator.onLine ? '' : ' (hors connexion)'); return; }
        const box = d.querySelector('.vl'); box.innerHTML = '';
        if (!items.length) { box.textContent = 'Pas encore de version précédente. Le serveur en garde une quand un autre appareil enregistre ce document, et au moins une toutes les 15 minutes de travail.'; return; }
        items.sort((a, b) => b.updated - a.updated).forEach(v => { const r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f0eee9;color:#1d1d1f';
          const when = fmt(v.updated); r.innerHTML = '<div style="flex:1"><b></b><div class="vs" style="color:#77756f;font-size:12px"></div></div><button data-act="vcopy" style="' + btn + ';font-weight:600" title="Ouvre cette version dans un nouveau document, sans toucher à l’actuel">Ouvrir cette version</button><button data-act="vopen" style="' + btn + '" title="Remplace le document actuel par cette version (l’actuelle reste dans l’historique)">Écraser l’actuelle</button>';
          r.querySelector('b').textContent = when; r.querySelector('.vs').textContent = (v.dev && v.dev === DEV ? 'enregistrée depuis cet appareil' : 'enregistrée depuis un autre appareil') + ' · ' + Math.round((v.size || 0) / 1024) + ' Ko';
          r.querySelectorAll('button').forEach(bt => { bt.dataset.v = v.rev; bt.dataset.when = when; }); box.appendChild(r); });
      }
      d.onclick = async e => {
        let b = e.target.closest('button');
        const dn = e.target.closest('[data-dn]'); if (!b && dn) { cur = dn.closest('[data-dir]').dataset.dir; render(); return; }
        if (!b && e.target.closest('[data-t]')) { const r0 = e.target.closest('[data-id]'); const ob = r0 && r0.querySelector('button[data-act="open"]'); if (ob && !ob.disabled) b = ob; }
        if (!b) return;
        if (b.dataset.act === 'close') { d.close(); return; }
        if (b.dataset.act === 'back') { inVer = false; if (fromRepo) { fromRepo = false; d.close(); if (window.AtelierRecent) AtelierRecent.welcome({ force: true }); return; } render(); return; }
        if (b.dataset.act === 'go') { cur = b.dataset.p || ''; render(); return; }
        if (b.dataset.act === 'newdir') { const n = (prompt('Nom du nouveau répertoire' + (cur ? ' (dans « ' + baseOf(cur) + ' ») :' : ' :'), '') || '').replace(/[\/]/g, ' ').trim(); if (!n) return;
          const dd = Sync.dirGet(o.app), p = cur ? cur + '/' + n : n; if (dd.dirs.includes(p)) { alert('Ce répertoire existe déjà.'); return; } dd.dirs.push(p); Sync.dirSet(o.app, dd); cur = p; render(); return; }
        const dr = b.closest('[data-dir]');
        if (dr) { const p = dr.dataset.dir, dd = Sync.dirGet(o.app);
          if (b.dataset.act === 'rdir') { const n = (prompt('Nouveau nom du répertoire :', baseOf(p)) || '').replace(/[\/]/g, ' ').trim(); if (!n || n === baseOf(p)) return; const np = (parentOf(p) ? parentOf(p) + '/' : '') + n;
            if (dd.dirs.includes(np)) { alert('Ce nom existe déjà ici.'); return; } const mv = q => q === p ? np : q.startsWith(p + '/') ? np + q.slice(p.length) : q;
            dd.dirs = dd.dirs.map(mv); for (const k in dd.map) dd.map[k] = mv(dd.map[k]); if (cur) cur = mv(cur); Sync.dirSet(o.app, dd); render(); return; }
          if (b.dataset.act === 'ddir') { if (!confirm('Supprimer le répertoire « ' + baseOf(p) + ' » ?\nSes documents et sous-répertoires remontent d’un niveau, rien n’est supprimé.')) return; const up = parentOf(p);
            const mv = q => q === p ? up : q.startsWith(p + '/') ? (up ? up + '/' : '') + q.slice(p.length + 1) : q;
            dd.dirs = dd.dirs.filter(q => q !== p).map(mv); for (const k in dd.map) dd.map[k] = mv(dd.map[k]); if (cur === p || cur.startsWith(p + '/')) cur = up; Sync.dirSet(o.app, dd); render(); return; }
        }
        if (b.dataset.act === 'mvto') { const dd = Sync.dirGet(o.app), id = b.dataset.id, p = b.dataset.p; if (p) dd.map[id] = p; else delete dd.map[id]; Sync.dirSet(o.app, dd); cur = p; render(); return; }
        if (b.dataset.act === 'mvnew') { const n = (prompt('Nom du nouveau répertoire :', '') || '').replace(/[\/]/g, ' ').trim(); if (!n) return; const dd = Sync.dirGet(o.app); if (!dd.dirs.includes(n)) dd.dirs.push(n); dd.map[b.dataset.id] = n; Sync.dirSet(o.app, dd); cur = n; render(); return; }
        if (b.dataset.extra != null) { d.close(); o.extra[+b.dataset.extra].action(); return; }
        const row = b.closest('[data-id]'); if (!row) return; const id = row.dataset.id;
        if (b.dataset.act === 'open') { const data = await Sync.load(id); const inf = await Sync.info(id); d.close(); if (data) { if (window.AtelierRecent) AtelierRecent.addDoc(o.app, id, inf ? inf.name : ''); o.onOpen(id, data, inf); } return; }
        if (b.dataset.act === 'ver') { showVersions(id); return; }
        if (b.dataset.act === 'mv') { const inf = await Sync.info(id), dd = Sync.dirGet(o.app), now = dd.map[id] || '';
          d.innerHTML = '<div style="padding:12px 16px;border-bottom:1px solid #e3e0d9;font-weight:700">Classer « ' + esc(inf ? inf.name : id) + ' »</div><div style="padding:8px 16px;max-height:56vh;overflow:auto">' +
            [''].concat(dd.dirs.slice().sort((a, c) => a.localeCompare(c, 'fr'))).map(p => '<button data-act="mvto" data-id="' + esc(id) + '" data-p="' + esc(p) + '" style="' + btn + ';display:block;width:100%;text-align:left;margin:4px 0;padding:8px 10px' + (p === now ? ';background:#fff;font-weight:700' : '') + '">' + (p ? '&nbsp;&nbsp;'.repeat(p.split('/').length - 1) + '📁 ' + esc(baseOf(p)) : '🏠 Tout (sans répertoire)') + (p === now ? ' · actuel' : '') + '</button>').join('') +
            '<button data-act="mvnew" data-id="' + esc(id) + '" style="' + btn + ';display:block;width:100%;text-align:left;margin:8px 0 4px;padding:8px 10px">＋ Nouveau répertoire…</button></div><div style="padding:10px 16px;border-top:1px solid #e3e0d9;display:flex;gap:8px"><span style="flex:1"></span><button data-act="back" style="' + btn + '">Annuler</button></div>'; return; }
        if (b.dataset.act === 'vcopy') { try { const data = await Sync.getVersion(id, b.dataset.v); const inf = await Sync.info(id); d.close();
            o.onOpen(null, data, { name: (inf ? inf.name : 'Document') + ' (version du ' + b.dataset.when + ')' }); } catch (err) { alert(err.message || err); } return; }
        if (b.dataset.act === 'vopen') { const v = b.dataset.v; try { const data = await Sync.getVersion(id, v); const inf = await Sync.info(id); const cur = await get('doc:' + id);
            if (!confirm('Remplacer le document actuel par la version du ' + b.dataset.when + ' ?\nLa version actuelle reste dans l’historique : tu pourras y revenir.')) return;
            if (cur) seen[id] = cur.rev || 0; keep[id] = true; await Sync.save(o.app, id, inf ? inf.name : undefined, data); d.close(); o.onOpen(id, data, inf); } catch (err) { alert(err.message || err); } return; }
        if (b.dataset.act === 'ren') { const inf = await Sync.info(id); const n = prompt('Nouveau nom :', inf ? inf.name : ''); if (n && n.trim()) { await Sync.rename(id, n.trim()); if (o.onRename) o.onRename(id, n.trim()); render(); } return; }
        if (b.dataset.act === 'dup') { const inf = await Sync.info(id); const data = await Sync.load(id); if (!data) { alert('Ce document n’est pas disponible pour l’instant.'); return; }
          const n = prompt('Nom de la copie :', (inf ? inf.name : 'Document') + ' (copie)'); if (!n || !n.trim()) return;
          try { await Sync.save(o.app, null, n.trim(), data); } catch (err) { alert(err.message || err); return; } render(); return; }
        if (b.dataset.act === 'del') { const inf = await Sync.info(id); if (!confirm('Supprimer « ' + (inf ? inf.name : id) + ' » sur cet appareil et sur le serveur ?')) return; await Sync.remove(id); if (o.onDelete) o.onDelete(id); render(); return; }
      };
      const offState = o.lockUnsynced ? Sync.onStatus(() => { if (d.open) render(); }) : null;
      d.addEventListener('close', () => { if (offState) offState(); }, { once: true });
      const refresh = () => { if (d.open && !inVer) render(); };
      window.addEventListener('atelier-docs', refresh); window.addEventListener('atelier-reglages', refresh);
      d.addEventListener('close', () => { window.removeEventListener('atelier-docs', refresh); window.removeEventListener('atelier-reglages', refresh); }, { once: true });
      if (Sync.pendingVersions) { const vid = Sync.pendingVersions; Sync.pendingVersions = null; fromRepo = true; showVersions(vid); } else render();
      d.showModal(); syncNow();
    }
  };
  window.AtelierSync = Sync;
  window.addEventListener('online', () => syncNow());
  window.addEventListener('offline', () => emit({ state: 'offline' }));
  setInterval(() => { if (document.visibilityState === 'visible') syncNow(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') schedule(300); });
  schedule(800);
})();
