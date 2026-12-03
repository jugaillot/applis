/* Bibliothèque de styles commune à tous les documents d'une appli (gardée sur l'appareil).
   AtelierStyles.get('mise') → { id: {name, …réglages} } · AtelierStyles.set('mise', obj) · AtelierStyles.id() → nouvel identifiant */
(function () {
  const K = a => 'atelier.styles.' + a;
  window.AtelierStyles = {
    get(app) { try { return JSON.parse(localStorage.getItem(K(app)) || '{}') || {}; } catch (e) { return {}; } },
    set(app, o) { try { const j = JSON.stringify(o); localStorage.setItem(K(app), j); if (window.AtelierSync && AtelierSync.reglage) AtelierSync.reglage(K(app), j); } catch (e) {} },
    /* fenêtre à choix : ask('Titre', ['Vierge','Copie…']) → numéro du bouton choisi, ou -1 */
    ask(title, labels) {
      return new Promise(res => {
        const bg = document.createElement('div');
        bg.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:300;display:flex;align-items:center;justify-content:center';
        const bx = document.createElement('div');
        bx.style.cssText = 'background:#fff;color:#1d1d1f;border-radius:12px;padding:16px 18px;min-width:260px;max-width:90vw;font:14px system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3)';
        bx.innerHTML = '<div style="font-weight:600;margin-bottom:10px"></div>';
        bx.firstChild.textContent = title;
        const done = v => { bg.remove(); res(v); };
        labels.forEach((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.style.cssText = 'display:block;width:100%;margin:5px 0;padding:9px 10px;border:1px solid #ccc;border-radius:8px;background:#f6f4f0;font:inherit;cursor:pointer'; b.onclick = () => done(i); bx.appendChild(b); });
        const c = document.createElement('button'); c.type = 'button'; c.textContent = 'Annuler'; c.style.cssText = 'margin-top:6px;border:0;background:none;color:#777;font:inherit;cursor:pointer'; c.onclick = () => done(-1); bx.appendChild(c);
        bg.onclick = e => { if (e.target === bg) done(-1); };
        bg.appendChild(bx); document.body.appendChild(bg);
      });
    },
    id() { return 's' + Math.random().toString(36).slice(2, 8); }
  };
})();
