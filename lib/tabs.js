/* Atelier — onglets des fichiers ouverts (Vecto, Paysage, CAD, Riso).
   Chaque appli fournit : get() → {id,name,data}, set(tab), blank(), isEmpty().
   Les onglets (et le contenu de chacun) sont gardés sur l'appareil.
   Mode « memory » (Photo) : le contenu de chaque onglet reste en mémoire (get().data est l'objet vivant,
   rendu tel quel à set()) ; l'appli le garde elle-même sur l'appareil et fournit aussi
   tabs/active (onglets retrouvés), dot(data) (point « modifié »), canClose(data) (false : l'onglet reste). */
window.AtelierTabs = (function () {
  let A = null, st = null, bar = null, busy = false, done = null, none = false;
  /* « aucun document » : un seul onglet vide, jamais enregistré, que personne n'a demandé (l'appli montre alors la page Répertoire, sans onglet) */
  const strict = () => !!A && !A.memory;
  const isNone = () => !!(none && strict() && st && st.tabs.length === 1 && !st.tabs[0].id && A.isEmpty());
  const showHome = () => { if (isNone() && window.AtelierRecent && AtelierRecent.welcome) AtelierRecent.welcome({ none: true }).catch(() => {}); };
  const ready = new Promise(r => done = r);
  const uid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  /* petite base locale, à part des données de l'appli */
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => { const r = indexedDB.open('atelier-onglets', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return dbp;
  }
  async function kget(k) { try { const d = await db(); return await new Promise((res) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); } catch (e) { return null; } }
  async function kset(k, v) { try { const d = await db(); await new Promise((res) => { const t = d.transaction('kv', 'readwrite'); v === undefined ? t.objectStore('kv').delete(k) : t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = res; }); } catch (e) {} }
  const K = () => A.app + '.onglets', KD = key => A.app + '.onglet.' + key;
  function saveIndex() { if (A.memory) return; kset(K(), { active: st.active, tabs: st.tabs.map(t => ({ key: t.key, id: t.id || null, name: t.name || '', has: t.has !== false })) }); }
  const cur = () => st.tabs[st.active];
  function capture() { const c = cur(); if (!c) return; try { const g = A.get(); c.id = g.id || null; c.name = g.name || ''; if (A.memory) c.mem = g.data; else kset(KD(c.key), g.data); c.has = !A.isEmpty(); } catch (e) { console.error(e); } }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  const dotted = t => A.memory ? !!(A.dot && t.mem && A.dot(t.mem)) : !t.id;
  function render() {
    if (!bar) return;
    if (isNone()) { bar.innerHTML = '<button class="atab-add" type="button" title="Nouveau document">+</button>'; return; }
    bar.innerHTML = st.tabs.map((t, i) => { t.d = dotted(t); return `<div class="atab${i === st.active ? ' on' : ''}" data-i="${i}" title="${esc(t.name || 'Sans titre')}${t.d ? ' (' + esc(A.memory ? A.dotTitle || 'modifié' : 'pas encore enregistré') + ')' : ''}"><span class="atab-t">${esc(t.name || 'Sans titre')}${t.d ? ' •' : ''}</span><button class="atab-x" data-x="${i}" title="Fermer">×</button></div>`; }).join('') + `<button class="atab-add" title="Nouveau document">+</button>`;
    const on = bar.querySelector('.atab.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  async function guard(fn) { if (busy) return; busy = true; try { await fn(); } catch (e) { console.error(e); alert('Onglet : ' + (e.message || e)); } finally { busy = false; if (A.memory) capture(); render(); saveIndex(); showHome(); } }
  async function load(t) {
    if (A.memory) { if (t.mem) await A.set({ id: t.id, name: t.name, data: t.mem }); else await A.blank(); return; }
    let data = await kget(KD(t.key));
    // le document a été enregistré depuis un autre appareil : on ouvre cette version-là, pas l'ancienne copie de l'onglet
    if (t.id && window.AtelierSync && AtelierSync.peek) { try { const r = await AtelierSync.peek(t.id); if (r && r.pulled && !r.dirty) { data = JSON.parse(r.data); AtelierSync.markSeen(t.id, r.rev); } } catch (e) {} }
    if (data) await A.set({ id: t.id, name: t.name, data }); else await A.blank();
  }
  function activate(i) { return guard(async () => { if (i === st.active || !st.tabs[i]) return; capture(); st.active = i; await load(cur()); }); }
  function newTab() { return guard(async () => { if (isNone()) { none = false; await A.blank(); return; } capture(); st.tabs.push({ key: uid(), id: null, name: '', has: false }); st.active = st.tabs.length - 1; await A.blank(); }); }
  /* un document arrive : dans un nouvel onglet, sauf si l'onglet ouvert est vide et jamais enregistré */
  function freshTab() { const c = st && cur(); if (c && !c.id && A.isEmpty()) { none = false; return Promise.resolve(); } return newTab(); }
  const isEmpty = () => !A || A.isEmpty();
  /* documents ouverts jamais enregistrés (pour « Relancer l'appli ») ; saveTab les enregistre un par un */
  function unsaved() { if (!st || A.memory) return []; capture(); return st.tabs.map((t, i) => ({ i, name: t.name || 'Sans titre', t })).filter(x => !x.t.id && x.t.has !== false).map(x => ({ i: x.i, name: x.name })); }
  async function saveTab(i) { if (!st || !st.tabs[i]) return false; if (i !== st.active) await activate(i); if (A.save) await A.save(); capture(); return !!cur().id; }
  /* avant de quitter l'appli : l'onglet ouvert et la liste sont écrits sur l'appareil */
  async function flush() {
    if (!st || A.memory) return;
    for (let i = 0; busy && i < 100; i++) await new Promise(r => setTimeout(r, 100));
    capture(); saveIndex(); await kset(K() + '.flush', Date.now());
  }
  /* ouvrir un document (« Mes dessins… ») : dans son onglet s'il est déjà ouvert, sinon dans un nouvel onglet
     (ou dans l'onglet actif s'il est vide et jamais enregistré) */
  function open(id, name, data) {
    return guard(async () => {
      none = false;
      const i = id ? st.tabs.findIndex(t => t.id === id) : -1;
      capture();
      if (i >= 0) { st.active = i; await A.set({ id, name, data }); cur().name = name; return; }
      const c = cur();
      if (!(c && !c.id && A.isEmpty())) { st.tabs.push({ key: uid(), id: null, name: '' }); st.active = st.tabs.length - 1; }
      Object.assign(cur(), { id, name });
      await A.set({ id, name, data });
      kset(KD(cur().key), data);
    });
  }
  function close(i) {
    return guard(async () => {
      const t = st.tabs[i]; if (!t) return;
      if (A.memory) {
        if (i !== st.active) { capture(); st.active = i; await load(t); }
        capture(); render();
        if (A.canClose && !(await A.canClose(t.mem))) return;
        i = st.tabs.indexOf(t); st.tabs.splice(i, 1);
        if (!st.tabs.length) { st.tabs.push({ key: uid(), id: null, name: '', has: false }); st.active = 0; await A.blank(); }
        else { st.active = Math.min(i, st.tabs.length - 1); await load(cur()); }
        return;
      }
      if (i === st.active) capture();
      const has = i === st.active ? !A.isEmpty() : t.has !== false;
      if (!t.id && has) {
        // document jamais enregistré : on propose de l'enregistrer
        const r = window.AtelierUnsaved ? await AtelierUnsaved.ask(t.name) : (confirm('Fermer « ' + (t.name || 'Sans titre') + ' » ?\nCe document n’a pas été enregistré dans tes fichiers : il sera perdu.') ? 'discard' : null);
        if (!r) return;
        if (r === 'save') {
          if (i !== st.active) { st.active = i; await load(t); render(); }
          if (A.save) await A.save();
          capture(); if (!cur().id) return; // enregistrement annulé : l'onglet reste ouvert
          i = st.active;
        }
      }
      st.tabs.splice(i, 1); kset(KD(t.key), undefined);
      if (!st.tabs.length) { st.tabs.push({ key: uid(), id: null, name: '', has: false }); st.active = 0; none = true; await A.blank(); return; }
      if (i < st.active) st.active--;
      else if (i === st.active) { st.active = Math.min(i, st.tabs.length - 1); await load(cur()); }
    });
  }
  /* ferme les onglets dont le document est enregistré (ceux jamais enregistrés restent) */
  function closeSaved() {
    return guard(async () => {
      capture();
      if (!st.tabs.some(t => t.id)) return;
      const keep = st.tabs.filter(t => !t.id && t.has !== false);
      st.tabs.filter(t => t.id).forEach(t => kset(KD(t.key), undefined));
      if (!keep.length) { st.tabs = [{ key: uid(), id: null, name: '', has: false }]; st.active = 0; none = true; await A.blank(); }
      else { st.tabs = keep; st.active = 0; await load(cur()); }
    });
  }
  /* appelé par l'enregistrement automatique de l'appli */
  function update(g) { const c = st && cur(); if (!c || busy) return; const changed = c.id !== (g.id || null) || c.name !== (g.name || ''); c.id = g.id || null; c.name = g.name || ''; c.has = !A.isEmpty(); if (g.data !== undefined) kset(KD(c.key), g.data); if (changed) { render(); saveIndex(); } }
  function refresh() { if (!st || busy) return; const c = cur(); try { const g = A.get(true); if (A.memory) c.mem = g.data; if (c.id !== (g.id || null) || c.name !== (g.name || '') || (A.memory && c.d !== dotted(c))) { c.id = g.id || null; c.name = g.name || ''; render(); saveIndex(); } } catch (e) {} }
  /* mode « memory » : tous les contenus, dans l'ordre des onglets, et l'onglet affiché */
  /* un document renommé ailleurs (page Répertoire) : ses onglets prennent le nouveau nom */
  function renameDoc(id, name) { if (!st) return; st.tabs.forEach((tb, i) => { if (tb.id === id) { tb.name = name; if (i === st.active && A.rename) { try { A.rename(name); } catch (e) {} } } }); render(); saveIndex(); }
  const all = () => st ? st.tabs.map((t, i) => i === st.active ? A.get(true).data : t.mem) : [];
  const active = () => st ? st.active : 0;
  async function init(cfg) {
    A = cfg;
    const css = document.createElement('style');
    css.textContent = `#atabs{display:flex;align-items:flex-end;gap:2px;padding:4px 8px 0;background:var(--bg,#f4f2ee);border-bottom:1px solid var(--line,#ddd);overflow-x:auto;scrollbar-width:thin;flex-shrink:0;min-height:31px}
#atabs .atab{display:flex;align-items:center;gap:4px;max-width:200px;padding:4px 4px 4px 10px;border:1px solid var(--line,#ddd);border-bottom:0;border-radius:7px 7px 0 0;background:var(--soft,#eceae5);font-size:12px;cursor:pointer;white-space:nowrap;color:var(--mute,#777)}
#atabs .atab.on{background:var(--panel,#fff);color:var(--ink,#1d1d1f);font-weight:600;margin-bottom:-1px;padding-bottom:5px}
#atabs .atab-t{overflow:hidden;text-overflow:ellipsis}
#atabs .atab-x{border:0;background:none;cursor:pointer;width:18px;height:18px;border-radius:4px;font-size:14px;line-height:1;color:inherit;padding:0;flex-shrink:0}
#atabs .atab-x:hover{background:rgba(0,0,0,.08)}
#atabs .atab.drop{outline:2px solid var(--acc,#5b6cf0);background:#eef0ff}
#atabs .atab-add{border:0;background:none;cursor:pointer;font-size:17px;width:26px;height:26px;border-radius:6px;color:var(--mute,#777);flex-shrink:0}
#atabs .atab-add:hover{background:rgba(0,0,0,.06)}`;
    document.head.appendChild(css);
    bar = document.createElement('div'); bar.id = 'atabs';
    const h = document.querySelector('header'); if (h) h.after(bar); else document.body.prepend(bar);
    /* double-clic sur le titre d'un onglet : le renommer (le fichier du serveur est renommé aussi) */
    bar.addEventListener('dblclick', e => {
      const sp = e.target.closest('.atab-t'); if (!sp) return; const tab = sp.closest('.atab'), i = +tab.dataset.i, tb = st.tabs[i]; if (!tb) return;
      e.preventDefault(); e.stopPropagation(); if (i === st.active) capture();
      const old = tb.name || '', inp = document.createElement('input'); inp.value = old; inp.maxLength = 120;
      inp.style.cssText = 'font:inherit;width:' + Math.max(90, sp.offsetWidth + 20) + 'px;border:1px solid var(--acc,#5b6cf0);border-radius:4px;padding:1px 4px;background:#fff;color:#1d1d1f';
      sp.replaceWith(inp); inp.focus(); inp.select(); let fini = false;
      const end = async ok => {
        if (fini) return; fini = true; const n = inp.value.trim();
        if (!ok || !n || n === old) { render(); return; }
        tb.name = n;
        try { if (tb.id && !A.memory && window.AtelierSync && AtelierSync.rename) await AtelierSync.rename(tb.id, n); } catch (er) { console.warn(er); }
        if (i === st.active && A.rename) { try { A.rename(n); } catch (er) { console.warn(er); } }
        saveIndex(); render();
      };
      inp.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); end(true); } else if (ev.key === 'Escape') { ev.preventDefault(); end(false); } });
      inp.addEventListener('blur', () => end(true));
      inp.addEventListener('click', ev => ev.stopPropagation());
    });
    bar.addEventListener('click', e => {
      const x = e.target.closest('[data-x]'); if (x) { e.stopPropagation(); close(+x.dataset.x); return; }
      if (e.target.closest('.atab-add')) { newTab(); return; }
      const t = e.target.closest('.atab'); if (t && e.detail < 2 && +t.dataset.i !== st.active) activate(+t.dataset.i);
    });
    /* glisser un élément (ex. une photo de la bande) sur un onglet : l'appli le déplace dans ce document (A.dropItems) */
    const IT = 'application/x-atelier-item', onTab = e => e.target.closest && e.target.closest('.atab');
    const hot = t => bar.querySelectorAll('.atab.drop').forEach(x => { if (x !== t) x.classList.remove('drop'); });
    bar.addEventListener('dragover', e => { if (!A.dropItems || !(e.dataTransfer.types || []).includes(IT)) return; const t = onTab(e); hot(t); if (!t || +t.dataset.i === st.active) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; t.classList.add('drop'); });
    bar.addEventListener('dragleave', e => { if (!bar.contains(e.relatedTarget)) hot(null); });
    bar.addEventListener('drop', e => { hot(null); if (!A.dropItems || !(e.dataTransfer.types || []).includes(IT)) return; const t = onTab(e); if (!t || +t.dataset.i === st.active) return; e.preventDefault(); const i = +t.dataset.i;
      guard(async () => { const tb = st.tabs[i]; if (!tb) return; const nm = await A.dropItems(tb.mem, i); if (nm != null) { tb.name = nm; tb.has = true; } }); });
    bar.addEventListener('auxclick', e => { const t = e.target.closest('.atab'); if (t && e.button === 1) close(+t.dataset.i); });
    if (A.memory) {
      const list = A.tabs && A.tabs.length ? A.tabs : [{}];
      st = { active: Math.min(Math.max(A.active || 0, 0), list.length - 1), tabs: list.map(t => ({ key: uid(), id: t.id || null, name: t.name || '', mem: t.data })) };
      try { await load(cur()); capture(); } finally { render(); done(); }
      return;
    }
    const saved = await kget(K());
    if (saved && saved.tabs && saved.tabs.length) {
      st = { active: Math.min(saved.active || 0, saved.tabs.length - 1), tabs: saved.tabs.map(t => Object.assign({}, t)) };
      if (A.restore) { await load(cur()); } else { const g = A.get(); cur().id = g.id || cur().id || null; cur().name = g.name || cur().name || ''; }
    } else {
      const g = A.get(); st = { active: 0, tabs: [{ key: uid(), id: g.id || null, name: g.name || '' }] };
    }
    none = st.tabs.length === 1 && !st.tabs[0].id && A.isEmpty();
    render(); saveIndex(); done();
    // fermeture de la fenêtre : le navigateur prévient s'il reste un document jamais enregistré
    if (window.AtelierUnsaved) AtelierUnsaved.watch(() => st.tabs.some((t, k) => k === st.active ? !A.get(true).id && !A.isEmpty() : !t.id && t.has !== false));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && !busy) { capture(); saveIndex(); } });
    /* option « fermer en quittant » (Paysage) : en quittant l'appli on enregistre le document ouvert ; au retour après un moment,
       les documents déjà enregistrés sont fermés, pour qu'un autre appareil ne se retrouve pas en conflit avec une vieille version ouverte ici */
    if (A.closeAfter) {
      let away = 0;
      // appli refermée puis rouverte : mêmes règles qu'au retour
      kget(K() + '.away').then(t => { if (t && Date.now() - t > A.closeAfter * 60000) closeSaved(); kset(K() + '.away', undefined); });
      document.addEventListener('visibilitychange', async () => {
        if (document.visibilityState === 'hidden') {
          away = Date.now(); kset(K() + '.away', away);
          try { const c = st && cur(); if (c && !busy && A.get(true).id && A.save) await A.save(); } catch (e) {}
        } else if (away && Date.now() - away > A.closeAfter * 60000) {
          away = 0; closeSaved();
        } else away = 0;
      });
    }
  }
  return { isNone, strict, init, unsaved, saveTab, newTab, freshTab, isEmpty, flush, ready, open, update, refresh, renameDoc, activate, close, all, active };
})();
