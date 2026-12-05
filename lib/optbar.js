/* Barre d'options d'outil, en haut de la zone de travail (même style et même place dans toutes les applis).
   Un outil de la barre de gauche (un seul picto) l'ouvre ; elle contient les actions détaillées de l'outil.
   AtelierOptBar.init({
     button:'#bRotTool',            bouton de la barre d'outils (reçoit le picto si vide)
     label:'Rotation',              titre affiché à gauche de la barre
     items:['rotL','rotR','flipH','flipV'],   boutons standard, ou {svg,label,title,run}
     run:{rotL:fn,…},               actions des boutons standard
     before / beforeParent / stage  où la barre s'insère : avant l'élément `before` (ou son parent) dans le flux, ou par-dessus `stage` (défaut : #stage)
   })  → { open, close, toggle }
   Elle se ferme avec Échap ou quand on choisit un autre outil. */
(function () {
  const ICON = {
    rot: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/><path d="M12 9v3l2 1.5"/>',
    rotL: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/>',
    rotR: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
    flipH: '<path d="M12 2v20" stroke-dasharray="2.4 2"/><path d="M3 7l7 5-7 5z"/><path d="M21 7l-7 5 7 5z" fill="currentColor"/>',
    flipV: '<path d="M2 12h20" stroke-dasharray="2.4 2"/><path d="M7 3l5 7 5-7z"/><path d="M7 21l5-7 5 7z" fill="currentColor"/>'
  };
  const STD = {
    rotL: { icon: 'rotL', label: '90°', title: 'Tourner de 90° vers la gauche' },
    rotR: { icon: 'rotR', label: '90°', title: 'Tourner de 90° vers la droite' },
    flipH: { icon: 'flipH', label: 'Miroir ↔', title: 'Miroir gauche ↔ droite' },
    flipV: { icon: 'flipV', label: 'Miroir ↕', title: 'Miroir haut ↕ bas' }
  };
  const svg = (p, n) => `<svg viewBox="0 0 24 24" width="${n || 18}" height="${n || 18}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px">${p}</svg>`;
  const css = document.createElement('style');
  /* même style que la barre d'options d'outil (#toolBar) des applis : petit bloc en haut à gauche de la zone de travail */
  css.textContent = `.optbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:rgba(255,255,255,.95);color:var(--ink,inherit);border:1px solid var(--line,#ddd);border-radius:8px;padding:5px 10px;font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.1);z-index:7;max-width:calc(100% - 20px)}
.optbar[hidden]{display:none!important}.optbar b{font-weight:600}.optbar .btn{display:inline-flex;align-items:center;gap:5px}
.optbar.ov{position:absolute;left:10px;top:8px}
@media(max-width:900px){.optbar.ov{left:4px;right:4px;max-width:none}}`;
  document.head.appendChild(css);

  function init(o) {
    const btn = document.querySelector(o.button);
    if (!btn) return null;
    if (!btn.innerHTML.trim()) btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICON.rot + '</svg>';
    const bar = document.createElement('div');
    bar.className = 'optbar'; bar.hidden = true;
    bar.innerHTML = '<b></b>';
    bar.firstChild.textContent = o.label || '';
    (o.items || []).forEach(it => {
      const d = typeof it === 'string' ? STD[it] : it;
      const run = typeof it === 'string' ? (o.run || {})[it] : it.run;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn sm'; b.title = d.title || d.label || '';
      b.innerHTML = (d.svg || svg(ICON[d.icon] || '', 16)) + (d.label ? ' ' + d.label : '');
      b.addEventListener('click', () => { if (run) run(); });
      bar.appendChild(b);
    });
    let before = o.before ? document.querySelector(o.before) : null;
    if (before && o.beforeParent) before = before.parentElement;
    const stage = o.stage ? document.querySelector(o.stage) : document.querySelector('#stage');
    if (before) before.parentNode.insertBefore(bar, before);
    else { bar.classList.add('ov'); stage.appendChild(bar); }
    const api = {
      isOpen: () => !bar.hidden,
      open() {
        bar.hidden = false; btn.classList.add('on');
        /* si la barre d'options de l'outil actif est affichée, on se place juste dessous */
        if (!before && stage) {
          const tb = document.querySelector('#toolBar');
          let top = 8;
          if (tb && !tb.hidden && tb.offsetHeight) top = Math.max(8, tb.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 6);
          bar.style.top = top + 'px';
        }
        if (o.onOpen) o.onOpen();
      },
      close() {
        if (bar.hidden) return;
        bar.hidden = true; btn.classList.remove('on');
        if (o.onClose) o.onClose();
      },
      toggle() { bar.hidden ? api.open() : api.close(); }
    };
    btn.addEventListener('click', api.toggle);
    /* un autre outil choisi : la barre se ferme */
    document.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('#tools .tool');
      if (t && t !== btn) api.close();
    }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bar.hidden) api.close(); });
    return api;
  }
  window.AtelierOptBar = { init, ICON };
})();
