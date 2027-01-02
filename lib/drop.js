/* La Suite — glisser-déposer des fichiers depuis l'ordinateur, commun à toutes les applis.
   - si l'appli ouverte sait lire le fichier, elle l'ouvre (comme nouveau document quand c'est possible) ;
   - sinon, elle propose de l'ouvrir dans l'appli qui le lit (le fichier y est transmis).
   AtelierDrop.init({app:'vecto', accept:file=>bool, open:async files=>{}, own:true})
     own : l'appli gère déjà elle-même le dépôt des fichiers qu'elle accepte (on ne s'en mêle pas). */
(function () {
  'use strict';
  const APPS = {
    compil: { dir: 'compil', name: 'PDF' }, vecto: { dir: 'vecto', name: 'Vecto' }, photo: { dir: 'photo', name: 'Photo' },
    dossiers: { dir: 'dossiers', name: 'Dossiers' }, plan: { dir: 'plan', name: 'CAD' }, mise: { dir: 'mise', name: 'Mise en page' },
    riso: { dir: 'riso', name: 'Riso' }, paysage: { dir: 'paysage', name: 'Paysage' }, planches: { dir: 'planches', name: 'Recherches graphiques' }, laser: { dir: 'laser', name: 'Laser' }, zip: { dir: 'zip', name: 'Zip' }
  };
  /* applis qui savent réunir plusieurs fichiers dans un seul document (« regroupé ») */
  const GROUP = { compil: 1, photo: 1, riso: 1 };
  const ext = f => ((f.name || '').split('.').pop() || '').toLowerCase();
  /* les applis qui savent lire ce type de fichier (la première est la plus courante) */
  const WHAT = {
    compil: 'assembler, annoter, signer, imprimer', vecto: 'modifier le dessin vectoriel', photo: 'retoucher en image', paysage: 'composer un paysage', planches: 'mettre en page une planche de recherches',
    riso: 'préparer une impression riso', mise: 'retravailler la mise en page', dossiers: 'reprendre le texte dans un dossier', plan: 'ouvrir le plan', laser: 'préparer pour le graveur laser', zip: 'voir le contenu et décompresser'
  };
  function appsFor(f) {
    const e = ext(f), t = f.type || '';
    if (e === 'pdf' || t === 'application/pdf') return ['compil', 'mise', 'vecto', 'photo', 'riso', 'paysage'];
    if (e === 'pptx' || /presentationml/.test(t)) return ['mise', 'compil', 'photo', 'dossiers'];
    if (e === 'docx' || e === 'doc' || /wordprocessingml|msword/.test(t)) return ['mise'];
    if (e === 'ai') return ['vecto', 'paysage', 'riso'];
    if (e === 'eps') return ['vecto'];
    if (e === 'svg' || t === 'image/svg+xml') return ['vecto', 'mise', 'riso', 'paysage', 'planches', 'laser'];
    if (/^image\//.test(t) || ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'heic', 'tif', 'tiff'].includes(e)) return ['photo', 'mise', 'compil', 'riso', 'vecto', 'paysage', 'dossiers'];
    if (['md', 'markdown', 'txt'].includes(e) || t === 'text/markdown' || t === 'text/plain') return ['dossiers'];
    if (e === 'dxf') return ['plan'];
    if (e === 'zip' || /zip/.test(t)) return ['zip'];
    return [];
  }
  const home = f => appsFor(f)[0] || null;
  /* fenêtre « Ouvrir avec quelle appli ? » */
  function choose(files, apps, title, whatMap) {
    return new Promise(res => {
      const d = document.createElement('dialog');
      d.style.cssText = 'border:1px solid #e3e0d9;border-radius:14px;padding:0;width:min(460px,94vw);font:13px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d1d1f';
      const what = files.length > 1 ? files.length + ' fichiers' : '« ' + files[0].name + ' »';
      d.innerHTML = '<div style="padding:12px 16px;border-bottom:1px solid #e3e0d9;font-weight:700">' + (title || 'Ouvrir avec quelle appli ?') + '</div><div style="padding:12px 16px 6px;color:#77756f"></div><div class="ch" style="padding:6px 12px 12px;display:flex;flex-direction:column;gap:6px"></div><div style="display:flex;justify-content:flex-end;padding:10px 16px;border-top:1px solid #e3e0d9"><button type="button" class="x" style="font:inherit;border:1px solid #e3e0d9;background:#f7f6f2;border-radius:7px;padding:5px 10px;cursor:pointer">Annuler</button></div>';
      d.children[1].textContent = what;
      const ch = d.querySelector('.ch');
      apps.forEach((a, i) => { const b = document.createElement('button'); b.type = 'button';
        b.style.cssText = 'display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;font:inherit;border:1px solid ' + (i ? '#e3e0d9' : '#1d1d1f') + ';background:#fff;border-radius:9px;padding:8px 12px;cursor:pointer';
        b.innerHTML = '<b style="font-size:14px"></b><span style="color:#77756f;font-size:12px"></span>'; b.firstChild.textContent = APPS[a].name; b.lastChild.textContent = (whatMap && whatMap[a]) || WHAT[a] || '';
        b.onmouseenter = () => b.style.background = '#f7f6f2'; b.onmouseleave = () => b.style.background = '#fff';
        b.onclick = () => { d.close(); res(a); }; ch.appendChild(b); });
      d.querySelector('.x').onclick = () => { d.close(); res(null); };
      d.addEventListener('close', () => { setTimeout(() => d.remove(), 50); res(null); });
      document.body.appendChild(d); d.showModal();
    });
  }
  /* envoie des fichiers vers la bonne appli, en demandant laquelle s'il y en a plusieurs */
  async function route(files, here, direct) {
    let common = null; files.forEach(f => { const a = appsFor(f); common = common ? common.filter(x => a.includes(x)) : a; });
    let list = files;
    if (!common || !common.length) { const a0 = appsFor(files[0]); list = files.filter(f => appsFor(f)[0] === a0[0]); common = a0; }
    common = common.filter(a => a !== here);
    if (!common.length) { alert('Aucune appli de La Suite ne sait ouvrir « ' + files[0].name + ' ».'); return; }
    const a = (common.length === 1 || direct) && !here ? common[0] : await choose(list, common, here ? 'Ce fichier ne s’ouvre pas ici — l’ouvrir avec :' : null);
    if (a) sendTo(a, list, direct && !here);
  }
  /* transmission des fichiers d'une appli à l'autre (même site : base locale partagée) */
  function db() { return new Promise((res, rej) => { const r = indexedDB.open('la-suite-handoff', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  /* boîte de transmission PAR APPLI : plusieurs envois rapprochés (un double-clic par photo…) s'ajoutent les uns aux autres au lieu de s'écraser ; chaque envoi reste un lot à part (un onglet chacun) */
  async function put(app, files, handles, mode, dest) { const d = await db(); const list = await Promise.all(files.map(async (f, i) => ({ name: f.name, type: f.type, data: await f.arrayBuffer(), handle: (handles && handles[i]) || null })));
    const write = () => new Promise((res, rej) => { const t = d.transaction('kv', 'readwrite'), st = t.objectStore('kv'), k = 'files:' + app;
      st.get(k).onsuccess = e => { const old = e.target.result, keep = old && Array.isArray(old.batches) && Date.now() - old.at < 5 * 60 * 1000 ? old.batches : [];
        st.put({ at: Date.now(), batches: keep.concat([{ list, mode: mode || null, dest: dest || null }]) }, k); };
      t.oncomplete = res; t.onerror = t.onabort = () => rej(t.error); });
    try { await write(); } catch (e) { list.forEach(x => x.handle = null); await write(); } }
  /* rend la liste des lots en attente pour cette appli (et vide la boîte, en une seule opération) */
  async function take(app) { const d = await db(); const k = 'files:' + app;
    const v = await new Promise(res => { const t = d.transaction('kv', 'readwrite'), st = t.objectStore('kv'); let r = null; st.get(k).onsuccess = e => { r = e.target.result; st.delete(k); }; t.oncomplete = () => res(r); t.onerror = t.onabort = () => res(null); });
    if (!v || !Array.isArray(v.batches) || Date.now() - v.at > 5 * 60 * 1000) return [];
    return v.batches.map(x => ({ files: x.list.map(y => new File([y.data], y.name, { type: y.type })), handles: x.list.map(y => y.handle || null), mode: x.mode, dest: x.dest })).filter(x => x.files.length); }
  /* ---------- changer d'appli : nouvelle fenêtre (l'appli en cours reste ouverte) ; sur place seulement si le navigateur la refuse ou pour un fichier venu de l'ordinateur ----------
     AtelierNav.keep(async () => …)  : enregistre sur l'appareil ce que l'appli a en cours, avant de la quitter
     AtelierNav.block(() => message) : tant qu'un message est renvoyé, on ne quitte pas l'appli (export en cours…)
     AtelierNav.go(adresse)          : quitte l'appli proprement
     AtelierNav.store                : petite base de l'appareil pour ces travaux en cours */
  const keepers = [], blockers = [];
  let going = false;
  async function go(url, o) {
    if (going) return false;
    /* par défaut : nouvelle fenêtre, l'appli en cours reste ouverte derrière (rien à enregistrer) ; si le navigateur la refuse, on change d'appli sur place */
    if (!(o && (o.same || o.replace))) { const w = window.open(url, '_blank'); if (w) return true; }
    for (const f of blockers) { const why = f(); if (why) { alert(why); return false; } }
    going = true;
    try { for (const f of keepers) await f(); if (window.AtelierTabs && AtelierTabs.flush) await AtelierTabs.flush(); }
    catch (e) { console.error(e); if (!confirm('Le travail en cours n’a pas pu être gardé sur cet appareil.\nChanger quand même d’appli ?')) { going = false; return false; } }
    window.__laSuiteLeaving = 1;
    /* même adresse (avec un #document) : le navigateur ne recharge pas tout seul, on force le rechargement */
    if (o && o.replace) { let same = false; try { same = new URL(url, location.href).href === location.href; } catch (e) {} if (same) location.reload(); else location.replace(url); } else location.assign(url);
    /* si le départ n'a pas eu lieu (navigation annulée ou refusée), on ne reste pas bloqué : la prochaine tentative est de nouveau possible */
    setTimeout(() => { going = false; window.__laSuiteLeaving = 0; }, 5000);
    return true;
  }
  addEventListener('pageshow', e => { if (e.persisted) { going = false; window.__laSuiteLeaving = 0; } });
  let sdb = null;
  const sopen = () => sdb || (sdb = new Promise((res, rej) => { const r = indexedDB.open('la-suite-session', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => { sdb = null; rej(r.error); }; }));
  const sreq = async (mode, fn) => { const d = await sopen(); return new Promise((res, rej) => { const t = d.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => res(q.result); t.onerror = t.onabort = () => rej(t.error || new Error('écriture impossible')); }); };
  const store = { get: k => sreq('readonly', s => s.get(k)), set: (k, v) => sreq('readwrite', s => s.put(v, k)), del: k => sreq('readwrite', s => s.delete(k)) };
  window.AtelierNav = { go, keep: f => keepers.push(f), block: f => blockers.push(f), store };
  /* liens « La Suite » : mêmes précautions avant de revenir à l'accueil */
  addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || !['/', '/index.html'].includes(u.pathname)) return;
    e.preventDefault(); go(u.href);
  });
  /* une autre fenêtre montre déjà cette appli ? on lui envoie le fichier : il s'y ouvre dans un nouvel onglet */
  const WID = Math.random().toString(36).slice(2), bc = 'BroadcastChannel' in window ? new BroadcastChannel('la-suite-win') : null;
  function findWindow(app) {
    return new Promise(res => {
      if (!bc) return res(null);
      const id = Math.random().toString(36).slice(2); let done = false;
      const on = e => { const m = e.data || {}; if (m.t === 'here' && m.id === id && !done) { done = true; bc.removeEventListener('message', on); res(m.win); } };
      bc.addEventListener('message', on); bc.postMessage({ t: 'ping', id, app });
      setTimeout(() => { if (!done) { done = true; bc.removeEventListener('message', on); res(null); } }, 250);
    });
  }
  function askFront(win) {
    return new Promise(res => {
      if (!bc) return res(false);
      const id = Math.random().toString(36).slice(2); let done = false;
      const on = e => { const m = e.data || {}; if (m.t === 'front' && m.id === id && !done) { done = true; bc.removeEventListener('message', on); res(!!m.ok); } };
      bc.addEventListener('message', on); bc.postMessage({ t: 'tofront', id, to: win });
      setTimeout(() => { if (!done) { done = true; bc.removeEventListener('message', on); res(false); } }, 900);
    });
  }
  function note(txt) {
    const d = document.createElement('div'); d.textContent = txt;
    d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:100000;background:#1d1d1f;color:#fff;padding:9px 16px;border-radius:10px;font:13px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3)';
    document.body.appendChild(d); setTimeout(() => d.remove(), 4000);
  }
  /* mode : 'together' (un seul document) ou 'separate' (un document par fichier) ; sans mode, l'appli décide */
  /* une seule ouverture de fenêtre à la fois par appli (verrou commun à toutes les fenêtres) ; tant qu'une fenêtre est en train de s'ouvrir (marque « en cours »), les envois suivants l'attendent et arrivent dedans, en onglets */
  const claimKey = a => 'la-suite-opening-' + a;
  const claimed = a => { try { return Date.now() - (+localStorage.getItem(claimKey(a)) || 0) < 20000; } catch (e) { return false; } };
  const claim = a => { try { localStorage.setItem(claimKey(a), String(Date.now())); } catch (e) {} };
  const unclaim = a => { try { localStorage.removeItem(claimKey(a)); } catch (e) {} };
  const locked = (name, fn) => (navigator.locks && navigator.locks.request) ? navigator.locks.request(name, fn) : fn();
  async function findOrWait(app) {
    const t0 = Date.now();
    for (;;) {
      const c = claimed(app), w = await findWindow(app);   /* la marque est lue AVANT la recherche : si elle a disparu, la fenêtre répondait déjà */
      if (w) return w;
      if (!c || Date.now() - t0 > 20000) return null;
      await new Promise(r => setTimeout(r, 400));
    }
  }
  async function sendTo(app, files, self, handles, os, mode, dest) {
    try {
      await put(app, files, handles, mode, dest);
      const sent = await locked('la-suite-open-' + app, async () => {
        if (!self) {
          const w = await findOrWait(app);
          if (w) {
            /* on demande à l'autre fenêtre de passer devant ; si le navigateur ne le laisse pas faire (fichier venu de l'ordinateur), on change d'appli ici, dans la fenêtre qui est devant */
            const front = await askFront(w);
            if (front || !os) { bc.postMessage({ t: 'open', app, to: w }); note(front ? 'Ouvert dans la fenêtre « ' + APPS[app].name + ' » déjà ouverte.' : 'Ouvert dans un nouvel onglet de la fenêtre « ' + APPS[app].name + ' » déjà ouverte (derrière celle-ci).'); return true; }
          }
        }
        claim(app); return false;
      });
      if (sent) return;
      const url = '../' + APPS[app].dir + '/?ouvrir=1';
      if (os && !self) {
        /* fichier venu de l'ordinateur : sans clic, le navigateur refuse souvent la nouvelle fenêtre ; on ne remplace pas l'appli en cours (Dossiers, etc.) :
           un bandeau propose d'ouvrir l'appli visée dans une nouvelle fenêtre (le clic l'autorise) */
        if (window.open(new URL(url, location.href).href, '_blank')) return;
        const b = document.createElement('div');
        b.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:100000;background:#1d1d1f;color:#fff;padding:10px 12px 10px 16px;border-radius:10px;font:14px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);display:flex;gap:10px;align-items:center;max-width:92vw';
        const t = document.createElement('span'); t.textContent = '« ' + (files[0] && files[0].name || 'Fichier') + ' » est prêt pour ' + APPS[app].name + '.';
        const ok = document.createElement('button'); ok.textContent = 'Ouvrir dans ' + APPS[app].name; ok.style.cssText = 'border:0;border-radius:8px;padding:7px 12px;background:#fff;color:#1d1d1f;font:600 14px system-ui,sans-serif;cursor:pointer';
        const no = document.createElement('button'); no.textContent = '×'; no.setAttribute('aria-label', 'Fermer'); no.style.cssText = 'border:0;background:none;color:#fff;font-size:20px;cursor:pointer';
        ok.onclick = () => { b.remove(); window.open(new URL(url, location.href).href, '_blank') || go(url); };
        no.onclick = () => b.remove();
        b.append(t, ok, no); document.body.appendChild(b);
        return;
      }
      await go(url, { replace: self });
    }
    catch (e) { alert('Transmission impossible : ' + (e.message || e)); }
  }

  /* applis où l'on peut aussi envoyer « dans le fichier ouvert » (leur bouton « + ») */
  const ADDABLE = { vecto: 1, paysage: 1, planches: 1, photo: 1, compil: 1, mise: 1, riso: 1 };
  function chooseDest(app) {
    return new Promise(res => {
      const d = document.createElement('dialog');
      d.style.cssText = 'border:1px solid #e3e0d9;border-radius:14px;padding:0;width:min(420px,94vw);font:13px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d1d1f';
      d.innerHTML = '<div style="padding:12px 16px;border-bottom:1px solid #e3e0d9;font-weight:700"></div><div class="ch" style="padding:12px;display:flex;flex-direction:column;gap:8px"></div>';
      d.firstChild.textContent = 'Envoyer dans ' + APPS[app].name + '…';
      [['new', 'Dans un nouveau fichier'], ['open', 'Dans le fichier ouvert dans ' + APPS[app].name]].forEach(([v, t], i) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
        b.style.cssText = 'font:600 14px inherit;text-align:left;border:1px solid ' + (i ? '#e3e0d9' : '#1d1d1f') + ';background:#fff;border-radius:9px;padding:10px 12px;cursor:pointer';
        b.onclick = () => { d.close(); res(v); }; d.querySelector('.ch').appendChild(b); });
      d.addEventListener('close', () => { setTimeout(() => d.remove(), 50); res(null); });
      document.body.appendChild(d); d.showModal();
    });
  }
  /* « Transférer vers… » : envoie le document en cours (fabriqué par make) vers une autre appli, dans la même fenêtre */
  /* opts.special = { appli: { what: 'texte du choix', run: async () => … } } : envoi particulier vers cette appli (ex. avec les calques) à la place du fichier */
  async function transfer(here, name, type, make, opts) {
    const stub = new File([], name, { type });
    const special = (opts && opts.special) || {};
    const apps = appsFor(stub).filter(a => a !== here);
    Object.keys(special).forEach(k => { if (k !== here && APPS[k] && !apps.includes(k)) apps.push(k); });
    if (!apps.length) { alert('Aucune autre appli ne sait ouvrir ce format.'); return; }
    const what = {}; Object.keys(special).forEach(k => { if (special[k].what) what[k] = special[k].what; });
    const a = await choose([stub], apps, 'Transférer vers quelle appli ?', what);
    if (!a) return;
    try { if (special[a]) { await special[a].run(); return; } let dest = null; if (ADDABLE[a]) { dest = await chooseDest(a); if (!dest) return; } const f = await make(); if (!f) return; await sendTo(a, [f], false, null, false, null, dest); }
    catch (e) { alert('Transfert impossible : ' + (e.message || e)); }
  }

  /* ---------- fichiers qui arrivent (double-clic sur l'ordinateur, ou envoyés par une autre appli) ----------
     dans les applis à onglets, chacun arrive dans un nouvel onglet (sauf si l'onglet ouvert est vide) */
  let cur = {};
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function settle() { const t0 = Date.now(); await sleep(250); while (Date.now() - t0 < 60000) { const dlg = document.querySelector('dialog[open]'); if (!dlg && (!AtelierTabs.isEmpty() || Date.now() - t0 > 5000)) return; await sleep(200); } }
  let chain = Promise.resolve();
  const deliver = (files, handles, mode, dest) => (chain = chain.catch(() => {}).then(() => deliverNow(files, handles, mode, dest)));
  async function deliverNow(files, handles, mode, dest) {
    const o = cur;
    window.__laSuiteBusy = 1;
    if (window.AtelierRecent && o.app) AtelierRecent.addFiles(o.app, files);
    const wait = o.ready ? o.ready() : (window.AtelierTabs && AtelierTabs.ready);
    if (wait) await Promise.race([wait, sleep(60000)]);
    /* « dans le fichier ouvert » : les fichiers s'ajoutent au document en cours (comme le bouton « + ») */
    if (dest === 'open' && o.addInput) {
      const inp = document.querySelector(o.addInput);
      if (inp) { const dt = new DataTransfer(); files.forEach(f => dt.items.add(f)); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); return; }
    }
    if (window.AtelierTabs && AtelierTabs.ready) {
      const tog = mode ? (mode === 'together' && !!GROUP[o.app]) : !!o.together;
      const groups = tog ? [files] : files.map(f => [f]);
      for (let i = 0; i < groups.length; i++) { await AtelierTabs.freshTab(); await o.open(groups[i], handles, tog); if (i < groups.length - 1) await settle(); }
    } else await o.open(files, handles, mode === 'together');
  }
  const fail = e => alert('Ouverture impossible : ' + (e.message || e));
  let pend = null;
  async function launched(p) {
    if (p.files && p.files.length && /^\/open\//.test(location.pathname)) {
      window.__laSuiteGot = 1; window.__laSuiteBusy = 1;
      if (!pend) { pend = { hs: [] }; pend.pr = new Promise(r => pend.res = r); }
      const q = pend; q.hs.push(...p.files); clearTimeout(q.t);
      q.t = setTimeout(() => { pend = null; launchedFiles(q.hs).then(q.res, q.res); }, 450);
      return q.pr;
    }
    if (p.files && p.files.length) return launchedFiles([...p.files]);
    return launchedOther(p);
  }
  async function launchedFiles(handles) {
    {
      const files = await Promise.all(handles.map(h => h.getFile()));
      const target = home(files[0]);
      if (target && target === cur.app && cur.open) { const mine = files.map((f, i) => [f, handles[i]]).filter(x => appsFor(x[0]).includes(target)); return deliver(mine.map(x => x[0]), mine.map(x => x[1])); }
      let common = null; files.forEach(f => { const a = appsFor(f); common = common ? common.filter(x => a.includes(x)) : a; });
      let idx = files.map((f, i) => i);
      if (!common || !common.length) idx = idx.filter(i => home(files[i]) === target);
      if (!target) { alert('Aucune appli de La Suite ne sait ouvrir « ' + files[0].name + ' ».'); return; }
      const a = common && common.length ? common[0] : target;
      return sendTo(a, idx.map(i => files[i]), /^\/open\//.test(location.pathname), idx.map(i => handles[i]), true);
    }
  }
  async function launchedOther(p) {
    // raccourci ou lien ouvert alors que la fenêtre existe déjà : on y va (l'icône La Suite ramène simplement la fenêtre)
    if (!p.targetURL) return;
    const u = new URL(p.targetURL), norm = s => s.replace(/index\.html$/, '');
    if (u.origin !== location.origin || ['/', '/open/'].includes(norm(u.pathname)) || norm(u.pathname) === norm(location.pathname)) return;
    go(u.href, { same: true });
  }
  function whenLoaded() {
    const arrive = () => {
      if ('launchQueue' in window) launchQueue.setConsumer(p => launched(p).catch(fail));
    };
    const handed = /[?&]ouvrir=1/.test(location.search);
    if (handed) { history.replaceState(null, '', location.pathname + location.hash); window.__laSuiteBusy = 1; }
    const start = () => { arrive(); if (cur.app && cur.open) unclaim(cur.app); if (handed && cur.open) take(cur.app).then(xs => { if (xs.length) setTimeout(() => xs.forEach(x => deliver(x.files, x.handles, x.mode, x.dest).catch(fail)), cur.delay || 800); }); };
    if (document.readyState === 'complete') setTimeout(start, 0); else addEventListener('load', start);
  }
  whenLoaded();
  if (bc) bc.addEventListener('message', e => {
    const m = e.data || {};
    if (m.t === 'ping' && cur.app && cur.open && m.app === cur.app) bc.postMessage({ t: 'here', id: m.id, win: WID });
    else if (m.t === 'tofront' && m.to === WID) { try { window.focus(); } catch (x) {} setTimeout(() => bc.postMessage({ t: 'front', id: m.id, ok: document.hasFocus() }), 300); }
    else if (m.t === 'open' && m.to === WID && cur.open) take(cur.app).then(xs => xs.forEach(x => deliver(x.files, x.handles, x.mode, x.dest).catch(fail)));
  });
  /* petit message « déposer pour ouvrir » */
  let ov = null;
  function overlay(on, txt) {
    if (!ov) { ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:10px;border:3px dashed #888;border-radius:16px;background:rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;font:600 18px system-ui,sans-serif;color:#333;z-index:9998;pointer-events:none'; document.body.appendChild(ov); }
    ov.textContent = txt || 'Dépose pour ouvrir'; ov.style.display = on ? 'flex' : 'none';
  }
  const hasFiles = e => e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');

  const AtelierDrop = {
    home, appsFor, sendTo, choose, route, APPS, GROUP,
    init(o) {
      o = o || {};
      cur = o;
      let depth = 0;
      if (!o.own) {
        addEventListener('dragenter', e => { if (!hasFiles(e)) return; depth++; overlay(true, o.app ? 'Dépose pour ouvrir dans ' + (APPS[o.app] ? APPS[o.app].name : '') : 'Dépose pour ouvrir dans la bonne appli'); });
        addEventListener('dragleave', e => { if (!hasFiles(e)) return; depth = Math.max(0, depth - 1); if (!depth) overlay(false); });
        addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
      }
      addEventListener('drop', e => {
        if (!hasFiles(e)) return; depth = 0; overlay(false);
        const files = [...e.dataTransfer.files]; if (!files.length) return; window.__laSuiteBusy = 1;
        const ok = files.filter(f => o.accept && o.accept(f)), other = files.filter(f => !(o.accept && o.accept(f)));
        if (ok.length) {
          // l'appli gère elle-même ses fichiers, sauf ceux que l'on convertit ici (présentations…)
          const mine = o.own ? ok.filter(f => o.take && o.take(f)) : ok;
          if (mine.length) { e.preventDefault(); e.stopImmediatePropagation(); Promise.resolve(o.open(mine)).catch(err => alert('Ouverture impossible : ' + (err.message || err))); }
          if (!other.length) return;
        }
        e.preventDefault(); e.stopImmediatePropagation();
        if (ok.length) return;
        // fichiers que cette appli ne lit pas : on propose les applis qui les lisent
        route(other, o.app || null);
      }, true);
      if (!o.own) addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); }, true);
    }
  };
  AtelierDrop.transfer = transfer;
  window.AtelierDrop = AtelierDrop;
})();
