/* Atelier — couleur de chaque appli + roue crantée « raccourcis et réglages ». */
(function () {
  'use strict';
  /* Ctrl+P = bouton Imprimer / Exporter de l'appli (commun à toutes les applis), même quand on est dans un champ de saisie */
  addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || (e.key !== 'p' && e.key !== 'P')) return;
    const b = document.querySelector('#bPrint, #printBtn, #bPdf');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (!b.disabled && !document.querySelector('dialog[open]')) b.click();
  }, true);
  const THEMES = {
    riso:   { bg: '#ffe3ef', acc: '#f0679f', name: 'Riso' },
    vecto:  { bg: '#dcf6ea', acc: '#2fae80', name: 'Vecto' },
    compil: { bg: '#e8e3ff', acc: '#7c6cf0', name: 'PDF' },
    plan:   { bg: '#dcefff', acc: '#3d8fdc', name: 'Plan' },
    photo:  { bg: '#ffe6d3', acc: '#f08a4b', name: 'Photo' },
    dossiers: { bg: '#d9f2ef', acc: '#2aa198', name: 'Dossiers' },
    paysage: { bg: '#e6e9fb', acc: '#3446b8', name: 'Paysage insulaire' },
    planches: { bg: '#f6ecd0', acc: '#a8812f', name: 'Recherches graphiques' },
    civco:  { bg: '#eef0d6', acc: '#7a8a1f', name: 'Civco' },
    mise:   { bg: '#fde4df', acc: '#e0533d', name: 'Mise en page' },
    home:   { bg: '#fff3d6', acc: '#e89a2c', name: 'La Suite' }
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function kbd(s) { return String(s).split(' + ').map(k => '<kbd>' + esc(k) + '</kbd>').join(' + '); }

  window.AtelierHelp = {
    THEMES,
    init(o) {
      const t = THEMES[o.app] || THEMES.home;
      const root = document.documentElement;
      root.style.setProperty('--acc', t.acc);
      root.style.setProperty('--app-bg', t.bg);
      const css = document.createElement('style');
      css.textContent = `
header{background:var(--app-bg)!important;border-bottom-color:color-mix(in srgb,var(--acc) 30%,transparent)!important}
header h1 span{color:var(--acc)!important}
.btn.accent{background:var(--acc)!important;border-color:var(--acc)!important;color:#fff!important}
#helpBtn,#relBtn{position:fixed;top:8px;z-index:9000;width:38px;height:38px;border-radius:50%;border:1px solid rgba(0,0,0,.25);background:rgba(255,255,255,.94);color:#222;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.25)}
#helpBtn{right:8px}#relBtn{right:54px}
html.has-fs #helpBtn{right:54px}html.has-fs #relBtn{right:100px}
html body>header{padding-right:104px!important}html.has-fs body>header{padding-right:150px!important}
#helpBtn:hover,#relBtn:hover{background:#fff}
#helpBtn svg,#relBtn svg{width:19px;height:19px}
#helpPanel{position:fixed;top:0;right:0;bottom:0;width:min(440px,96vw);background:#fff;box-shadow:-8px 0 30px rgba(0,0,0,.18);z-index:80;display:flex;flex-direction:column;transform:translateX(105%);transition:transform .2s ease;font:13px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1d1d1f}
#helpPanel.open{transform:none}
#helpPanel .hh{display:flex;align-items:center;gap:8px;padding:14px 16px;background:var(--app-bg);border-bottom:1px solid rgba(0,0,0,.06)}
#helpPanel .hh b{font-size:15px}
#helpPanel .hh i{width:12px;height:12px;border-radius:50%;background:var(--acc);display:inline-block}
#helpPanel .hh button{margin-left:auto;border:0;background:rgba(255,255,255,.7);border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:15px}
#helpPanel .hb{overflow:auto;padding:4px 16px 30px}
#helpPanel h3{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--acc);margin:16px 0 6px}
#helpPanel table{width:100%;border-collapse:collapse}
#helpPanel td{padding:4px 0;vertical-align:top;border-bottom:1px solid #f1efea}
#helpPanel td:first-child{white-space:nowrap;padding-right:10px;width:1%}
#helpPanel kbd{font:11.5px ui-monospace,Menlo,Consolas,monospace;background:#f7f6f2;border:1px solid #e3e0d9;border-bottom-width:2px;border-radius:5px;padding:1px 5px;color:#1d1d1f}
#helpPanel p{margin:6px 0;color:#55534e}
#helpPanel .hdl a{display:inline-block;margin:2px 0;padding:4px 9px;border:1px solid #e3e0d9;border-radius:7px;background:#f7f6f2;color:#1d1d1f;text-decoration:none}#helpPanel a{color:var(--acc)}#helpPanel .hdl a:hover{border-color:var(--acc)}
#helpPanel dl{margin:0}#helpPanel dt{font-weight:600;margin-top:8px}#helpPanel dd{margin:2px 0 0 0;color:#55534e}`;
      document.head.appendChild(css);
      // bouton roue crantée, en haut à droite
      const header = document.querySelector('header');
      const btn = document.createElement('button');
      btn.id = 'helpBtn'; btn.title = 'Raccourcis clavier et réglages';
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
      /* bouton « Relancer l'appli » : applique les mises à jour tout en gardant les documents ouverts (ils sont écrits sur l'appareil avant le rechargement) */
      const rel = document.createElement('button');
      rel.id = 'relBtn'; rel.type = 'button'; rel.title = 'Relancer l’appli : applique les mises à jour et garde les documents ouverts';
      rel.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>';
      rel.onclick = async () => {
        if (rel.disabled) return; rel.disabled = true; rel.style.opacity = '.5';
        /* toute l'appli est grisée et bloquée jusqu'au rechargement (les fenêtres « Enregistrer ? » restent au-dessus) */
        const veil = document.createElement('div');
        veil.style.cssText = 'position:fixed;inset:0;z-index:9500;background:rgba(90,90,90,.55);backdrop-filter:grayscale(1);cursor:progress;display:flex;align-items:center;justify-content:center;color:#fff;font:600 15px system-ui,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.5)';
        veil.textContent = 'Relance de l’appli…';
        ['pointerdown', 'mousedown', 'click', 'keydown', 'wheel', 'touchstart'].forEach(k => veil.addEventListener(k, e => { e.preventDefault(); e.stopPropagation(); }, { passive: false }));
        document.body.appendChild(veil);
        const back = () => { rel.disabled = false; rel.style.opacity = ''; veil.remove(); };
        try {
          /* documents jamais enregistrés : on propose de les enregistrer avant de fermer / rouvrir (ils sont de toute façon repris à la réouverture) */
          if (window.AtelierTabs && AtelierTabs.unsaved && window.AtelierUnsaved) {
            for (const u of AtelierTabs.unsaved()) {
              const r = await AtelierUnsaved.ask(u.name, { title: 'Enregistrer « ' + u.name + ' » avant de relancer ?', text: 'Ce document n’est pas encore enregistré. Il sera repris à la réouverture, mais l’enregistrer le met à l’abri.', verb: 'Enregistrer…' });
              if (!r) { back(); return; }
              if (r === 'save') { try { if (!(await AtelierTabs.saveTab(u.i))) { back(); return; } } catch (e) { console.warn(e); } }
            }
          }
          if (window.__relaunchAsk) { try { if (!(await window.__relaunchAsk())) { back(); return; } } catch (e) { console.warn(e); } }
          /* à partir d'ici plus aucune question : chaque étape a un délai maximum, et au bout de 20 s on recharge quoi qu'il arrive (le travail est déjà gardé sur l'appareil) */
          const force = () => { window.__laSuiteLeaving = 1; location.reload(); };
          setTimeout(force, 20000);
          setTimeout(() => { if (!veil.isConnected) return; const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Recharger maintenant'; b.style.cssText = 'margin-left:14px;padding:6px 12px;border-radius:8px;border:0;background:#fff;color:#222;font:600 14px system-ui,sans-serif;cursor:pointer'; b.onclick = force; veil.appendChild(b); }, 6000);
          const lim = (p, ms) => Promise.race([Promise.resolve(p).catch(e => console.warn(e)), new Promise(ok => setTimeout(ok, ms))]);
          if (window.__relaunchSync) await lim(window.__relaunchSync(), 15000);
          if (navigator.serviceWorker) {
            const reg = await lim(navigator.serviceWorker.getRegistration(), 3000);
            if (reg) {
              await lim(reg.update(), 5000);
              const w = reg.installing || reg.waiting;
              if (w && w.state !== 'activated') await new Promise(ok => { const t = setTimeout(ok, 6000); w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') { clearTimeout(t); ok(); } }); });
            }
          }
          if (window.AtelierSync && AtelierSync.syncNow) await lim(AtelierSync.syncNow(), 8000);
        } catch (e) { console.warn(e); }
        const url = location.pathname + location.hash;
        if (window.AtelierNav) { if (!(await AtelierNav.go(url, { replace: true }))) { window.__laSuiteLeaving = 1; location.reload(); } }
        else { window.__laSuiteLeaving = 1; location.reload(); }
      };
      /* roue crantée et « Relancer » : boutons ronds fixes en haut à droite, au même niveau que le bouton plein écran (lib/fs.js) */
      document.body.appendChild(rel); document.body.appendChild(btn);
      const mark = () => document.documentElement.classList.toggle('has-fs', !!document.getElementById('fsBtn'));
      mark(); setTimeout(mark, 0); setTimeout(mark, 600); window.addEventListener('load', mark);
      // panneau
      const panel = document.createElement('div');
      panel.id = 'helpPanel';
      let h = `<div class="hh"><i></i><b>${esc(o.title || t.name)} — raccourcis et réglages</b><button title="Fermer">✕</button></div><div class="hb">`;
      for (const s of o.sections || []) {
        h += `<h3>${esc(s.title)}</h3>`;
        if (s.text) h += `<p>${esc(s.text)}</p>`;
        if (s.keys) h += '<table>' + s.keys.map(([k, d]) => `<tr><td>${kbd(k)}</td><td>${esc(d)}</td></tr>`).join('') + '</table>';
        if (s.params) h += '<dl>' + s.params.map(([k, d]) => `<dt>${esc(k)}</dt><dd>${esc(d)}</dd>`).join('') + '</dl>';
      }
      h += '<h3>Accès GitHub</h3><p>Clé d’accès au dépôt GitHub des dossiers : à saisir une seule fois, elle est partagée entre toutes les applis et tous tes appareils.</p><p class="hdl"><button id="hlpGh" type="button">Accès GitHub…</button></p>';
      h += '<h3>Récupérer mon travail</h3><p>Si un document ne s’est pas enregistré ou a disparu : liste et copie de sécurité de ce que cet appareil a gardé.</p><p class="hdl"><button id="hlpRec" type="button">Récupérer mon travail…</button></p>';
      // réglage général : icônes des fichiers ouverts avec La Suite (Windows)
      h += `<h3>Icônes des fichiers (Windows)</h3>
<p>Quand La Suite ouvre les PDF, images, SVG, PowerPoint, DXF ou Word, Windows peut les afficher avec une icône blanche. Ce petit programme leur remet les bonnes icônes, à chaque ouverture de session et toutes les 30 minutes.</p>
<p class="hdl"><a href="/outils/icones-la-suite.zip" download>⬇ Télécharger icones-la-suite.zip</a></p>
<dl><dt>1. Extraire</dt><dd>Clic droit sur le zip → « Extraire tout… » (ne pas lancer depuis l'intérieur du zip).</dd>
<dt>2. Installer</dt><dd>Double-clic sur <b>installer-icones.bat</b>. Si Windows prévient, « Informations complémentaires » → « Exécuter quand même ».</dd>
<dt>3. Autre ordinateur</dt><dd>Refaire ces deux étapes sur chaque ordinateur. Les nouveaux types de fichiers associés à La Suite sont pris en compte tout seuls.</dd></dl>`;
      h += '<h3>Sauvegarde de tous les documents</h3><p>Crée un fichier zip avec une copie de tous tes documents (Paysage, Vecto, CAD, Riso, Mise en page, Cahier, Vidéo, BD…), rangés par appli.</p><p class="hdl"><button id="hlpBackup" type="button">Enregistrer les fichiers</button> <span id="hlpBackupMsg" style="color:#77756f"></span></p>';
      h += '<h3>Espace utilisé sur le serveur</h3><div id="hlpUsage"><p>Calcul…</p></div>';
      h += '</div>';
      panel.innerHTML = h;
      fetch('/api.php?a=usage').then(r => r.json()).then(u => {
        const mo = n => n >= 1073741824 ? (n / 1073741824).toFixed(2) + ' Go' : n >= 1048576 ? (n / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(n / 1024)) + ' Ko';
        const tot = (u.docs || 0) + (u.blobs || 0) + (u.versions || 0) + (u.inbox || 0);
        const nom = { vecto: 'Vecto', paysage: 'Paysage insulaire', planches: 'Recherches graphiques', plan: 'CAD', riso: 'Riso', mise: 'Mise en page', cahier: 'Cahier', bd: 'BD', civco: 'Civco', dossiers: 'Dossiers' };
        let t = `<p><b>Total : ${mo(tot)}</b></p><dl><dt>Documents</dt><dd>${mo(u.docs || 0)}</dd><dt>Images et fichiers (photos du Cahier…)</dt><dd>${mo(u.blobs || 0)}</dd><dt>Anciennes versions</dt><dd>${mo(u.versions || 0)}</dd><dt>Photos reçues du portable</dt><dd>${mo(u.inbox || 0)}</dd></dl>`;
        const ap = Object.entries(u.apps || {}).sort((a, b) => b[1].size - a[1].size);
        if (ap.length) t += '<p>Documents par appli :</p><dl>' + ap.map(([k, v]) => `<dt>${esc(nom[k] || k)}</dt><dd>${v.n} doc. · ${mo(v.size)}</dd>`).join('') + '</dl>';
        t += '<p class="hdl"><button id="hlpPrune" type="button">Nettoyer l’historique</button> <span id="hlpPruneMsg" style="color:#77756f"></span></p><p style="color:#77756f;font-size:12px">Garde les 10 dernières versions de chaque document, plus la dernière de chaque mois pour les plus anciennes.</p>';
        const el = document.getElementById('hlpUsage'); if (el) el.innerHTML = t;
        const pb = document.getElementById('hlpPrune'); if (pb) pb.onclick = () => { pb.disabled = true; fetch('/api.php?a=prune', { method: 'POST' }).then(r => r.json()).then(r => { document.getElementById('hlpPruneMsg').textContent = r.ok ? mo(r.freed || 0) + ' libérés. Rouvre cette fenêtre pour voir le nouveau total.' : 'Échec.'; }).catch(() => { document.getElementById('hlpPruneMsg').textContent = 'Échec.'; pb.disabled = false; }); };
      }).catch(() => { const el = document.getElementById('hlpUsage'); if (el) el.innerHTML = '<p>Indisponible.</p>'; });
      const gb = panel.querySelector('#hlpGh');
      if (gb) gb.onclick = () => { panel.classList.remove('open'); if (window.openGithubSetup) window.openGithubSetup(); else if (window.AtelierNav) AtelierNav.go('/dossiers/?acces=1'); else location.href = '/dossiers/?acces=1'; };
      const rb = panel.querySelector('#hlpRec');
      if (rb) rb.onclick = () => { panel.classList.remove('open'); if (window.AtelierNav) AtelierNav.go('/recuperer.html'); else window.open('/recuperer.html', '_blank'); };
      const bb = panel.querySelector('#hlpBackup');
      if (bb) bb.onclick = async () => {
        const msg = panel.querySelector('#hlpBackupMsg'), say = t => { msg.textContent = t; };
        const withBlobs = confirm('Inclure aussi les images, photos et vidéos des documents ?\n\nOK = tout (peut être volumineux)\nAnnuler = documents seulement');
        bb.disabled = true;
        try {
          if (!window.fflate) await new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = '/lib/fflate.min.js'; sc.onload = ok; sc.onerror = () => ko(new Error('bibliothèque zip introuvable')); document.head.appendChild(sc); });
          if (window.AtelierSync && AtelierSync.syncNow) { say('Mise à jour du serveur…'); try { await AtelierSync.syncNow(); } catch (e) {} }
          const L = await (await fetch('/api.php?a=list', { cache: 'no-store' })).json();
          const nom = { vecto: 'Vecto', paysage: 'Paysage', planches: 'Recherches graphiques', plan: 'CAD', riso: 'Riso', mise: 'Mise en page', cahier: 'Cahier', bd: 'BD', civco: 'Civco', dossiers: 'Dossiers', video: 'Video', laser: 'Laser', photo: 'Photo', compil: 'PDF', reglages: 'Reglages' };
          const clean = n => String(n || 'sans titre').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 80).trim() || 'sans titre';
          const files = {}, used = {}, ids = Object.keys(L.docs || {}).filter(k => !L.docs[k].deleted);
          let n = 0, fail = 0;
          for (const id of ids) {
            say('Documents… ' + (++n) + ' / ' + ids.length);
            const m = L.docs[id];
            try {
              const r = await fetch('/api.php?a=get&id=' + encodeURIComponent(id), { cache: 'no-store' }); if (!r.ok) throw 0;
              const dir = clean(nom[m.app] || m.app); let base = dir + '/' + clean(m.name), k = base, i = 1;
              while (used[k]) k = base + ' (' + (++i) + ')'; used[k] = 1;
              files[k + '.json'] = new Uint8Array(await r.arrayBuffer());
            } catch (e) { fail++; }
          }
          if (withBlobs) {
            const bl = Object.keys(L.blobs || {}); let j = 0;
            for (const id of bl) {
              say('Images et fichiers… ' + (++j) + ' / ' + bl.length);
              try { const r = await fetch('/api.php?a=getblob&id=' + encodeURIComponent(id), { cache: 'no-store' }); if (!r.ok) throw 0; files['fichiers/' + clean(id)] = new Uint8Array(await r.arrayBuffer()); } catch (e) { fail++; }
            }
          }
          if (!Object.keys(files).length) { say('Rien à enregistrer : le serveur ne contient aucun document.'); bb.disabled = false; return; }
          say('Création du zip…');
          const zipData = {}; for (const k in files) zipData[k] = [files[k], { level: /\.json$/.test(k) ? 6 : 0 }];
          const out = await new Promise((ok, ko) => fflate.zip(zipData, (e, d) => e ? ko(e) : ok(d)));
          const d = new Date(), pad = x => String(x).padStart(2, '0');
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out], { type: 'application/zip' }));
          a.download = 'La-Suite-sauvegarde-' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + '.zip';
          document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
          say(ids.length + ' document(s) enregistrés' + (withBlobs ? ' + images' : '') + (fail ? ' · ' + fail + ' non récupéré(s)' : '') + '.');
        } catch (e) { say('Échec : ' + (e && e.message || e)); }
        bb.disabled = false;
      };
      document.body.appendChild(panel);
      const close = () => panel.classList.remove('open');
      btn.onclick = e => { e.stopPropagation(); panel.classList.toggle('open'); };
      panel.querySelector('.hh button').onclick = close;
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) { close(); e.stopImmediatePropagation(); } }, true);
      document.addEventListener('mousedown', e => { if (panel.classList.contains('open') && !panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); });
    }
  };
})();
