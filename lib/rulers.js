/* Règles et lignes repères (Paysage, Vecto) : bouton à côté de « Aperçu de la page », règles en haut et à droite
   de la zone de travail, lignes tirées depuis les règles, aimant (haut, milieu, bas / gauche, centre, droite) et
   menu au clic droit pour aligner la sélection. Les lignes appartiennent au document (mm de la page) :
   {a:'y',p:120} ligne horizontale, {a:'x',p:80} ligne verticale.

   window.RULES = AtelierRules.init({ key, button, stage, canvas, view,
     guides(), setGuides(list), changed(), page() → {w,h},
     canGrab(pt, event) → true si un clic à cet endroit peut prendre une ligne,
     targets() → objets sélectionnés, align(fn(bounds) → {x,y}) })
   Autres applis (Vidéo, Riso, CAD, Mise en page) : sans Paper.js, on donne un « view » maison
     view = { get zoom() (pixels par unité), projectToView([x,y]) → {x,y}, viewToProject([x,y]) → {x,y} }
     (coordonnées relatives à la zone `frame`, qui doit avoir le même coin haut-gauche que `stage`)
     mount : élément où ajouter le bouton (au lieu de button), unit : 'mm' ou 'px', poll : true → se redessine quand la vue bouge,
     et les lignes sont gardées sur l'appareil (localStorage) si guides() n'est pas fourni. */
(function () {
  const R = 22, SNAP = 6, GRAB = 5, COL = '#00a9c7', LIT = '#ff2d9b';
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M3 3h18v6H9v12H3z"/><path d="M9.5 3v3M13 3v2M16.5 3v3M3 9.5h3M3 13h2M3 16.5h3"/></svg>';
  const CSS = `
.rg-bot{margin-top:auto!important;align-self:center;flex:none;position:sticky;bottom:6px;background:var(--panel,#fff)}@media(min-width:901px){.rg-host{display:flex!important;flex-direction:column}}
.rg-row{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;margin-top:auto;flex-shrink:0}
#tools .rg-row>.tool{margin-top:0}
body.rg-on #tools .rg-btn{background:var(--ink);color:#fff}
.rg-c{position:absolute;display:none;z-index:2;touch-action:none;user-select:none;-webkit-user-select:none}
.rg-top{left:0;top:var(--tbh,0px);width:calc(100% - ${R}px);height:${R}px;cursor:s-resize}
.rg-side{right:0;top:calc(var(--tbh,0px) + ${R}px);width:${R}px;height:calc(100% - var(--tbh,0px) - ${R}px);cursor:w-resize}
.rg-corner{right:0;top:var(--tbh,0px);width:${R}px;height:${R}px;background:var(--panel,#fff);border-left:1px solid var(--line,#ddd);border-bottom:1px solid var(--line,#ddd);box-sizing:border-box}
.rg-lines{position:absolute;left:0;top:var(--tbh,0px);width:100%;height:calc(100% - var(--tbh,0px));display:none;pointer-events:none}
body.rg-on .rg-c,body.rg-on .rg-lines{display:block}
body.apv .rg-c,body.apv .rg-lines{display:none!important}
body.rg-on #zoomBox{right:${R + 8}px}
.rg-hx,.rg-hx canvas{cursor:ew-resize!important}
.rg-hy,.rg-hy canvas{cursor:ns-resize!important}
.rg-tip{position:fixed;z-index:95;background:#1d1d1f;color:#fff;font:12px system-ui,sans-serif;padding:3px 7px;border-radius:5px;pointer-events:none;white-space:nowrap}
.rg-menu{position:fixed;z-index:95;background:#fff;border:1px solid var(--line,#ddd);border-radius:9px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:4px;display:flex;flex-direction:column;min-width:230px;font-size:13px}
.rg-menu button{border:0;background:none;text-align:left;padding:7px 10px;border-radius:6px;font:inherit;cursor:pointer;color:#1d1d1f}
.rg-menu button:hover{background:var(--soft,#f2f0ec)}
.rg-menu button:disabled{opacity:.4;cursor:default;background:none}
.rg-menu small{padding:5px 10px 3px;color:var(--mute,#777);font-size:11px}
.rg-menu hr{border:0;border-top:1px solid var(--line,#ddd);margin:3px 4px;width:auto}`;
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const fmt = (v, u) => (Math.round(v * 10) / 10).toLocaleString('fr-FR') + ' ' + (u || 'mm');

  function init(o) {
    const st = el('style'); st.textContent = CSS; document.head.appendChild(st);
    const q = x => typeof x === 'string' ? document.querySelector(x) : x;
    const stage = q(o.stage), cv = q(o.canvas), view = o.view, frame = q(o.frame) || cv, UNIT = o.unit || 'mm';
    const KEY = 'atelier.regles.' + o.key;
    let on = false; try { on = localStorage.getItem(KEY) === '1'; } catch (e) {}
    let drag = null, mouse = null, lit = [], raf = 0, tip = null, menu = null;

    /* ---- bouton, à côté du bouton voisin (aperçu de la page) ---- */
    const near = q(o.button), row = el('div', 'rg-row'), btn = el('button', 'tool rg-btn');
    btn.type = 'button'; btn.id = 'bRules'; btn.innerHTML = ICON;
    btn.title = 'Règles : tirer une ligne repère depuis la règle du haut ou de droite' + (o.targets ? ', et y aligner les objets' : '');
    if (near) { near.parentNode.insertBefore(row, near); row.append(near, btn); }
    else {   /* sans bouton Aperçu voisin : « Règles » se range en bas de la barre d'outils, comme l'Aperçu des autres applis */
      const m = q(o.mount), host = m.closest('#tools,#rail') || m;
      if (host !== m) host.classList.add('rg-host');
      host.appendChild(btn); btn.classList.add('rg-bot');
    }
    /* lignes gardées sur l'appareil quand l'appli n'a pas de document où les ranger */
    let own = null; if (!o.guides) { try { own = JSON.parse(localStorage.getItem(KEY + '.lignes') || '[]'); } catch (e) { own = []; } o.guides = () => own; o.setGuides = l => { own = l; }; o.changed = () => { try { localStorage.setItem(KEY + '.lignes', JSON.stringify(own)); } catch (e) {} }; }
    o.canGrab = o.canGrab || (() => true); o.targets = o.targets || (() => []); o.align = o.align || (() => {});

    const top = el('canvas', 'rg-c rg-top'), side = el('canvas', 'rg-c rg-side'), corner = el('div', 'rg-c rg-corner'), lines = el('canvas', 'rg-lines');
    top.title = 'Glisser vers le bas : ligne horizontale'; side.title = 'Glisser vers la gauche : ligne verticale';
    const pts = stage.querySelector('#pts'); { const ref = pts || cv; if (ref && ref.parentNode === stage) stage.insertBefore(lines, ref.nextSibling); else stage.appendChild(lines); }
    stage.append(top, side, corner);

    const guides = () => o.guides() || [];
    const active = () => on && !document.body.classList.contains('apv');
    const toView = g => { const p = view.projectToView(g.a === 'x' ? [g.p, 0] : [0, g.p]); return g.a === 'x' ? p.x : p.y; };
    const local = e => { const r = frame.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; };
    const project = m => view.viewToProject([m.x, m.y]);
    /* ligne proche du pointeur ; axis limite à un sens */
    function near1(m, axis) {
      let best = null, bd = GRAB + 0.5;
      guides().forEach(g => { if (axis && g.a !== axis) return; const d = Math.abs(toView(g) - (g.a === 'x' ? m.x : m.y)); if (d < bd) { bd = d; best = g; } });
      return best;
    }
    function draw() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; paint(); }); }
    function sizeTo(c) {
      const dpr = window.devicePixelRatio || 1, r = c.getBoundingClientRect(), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { x, w: r.width, h: r.height };
    }
    function paint() {
      if (!active()) return;
      const z = view.zoom, pg = o.page();
      /* graduations : un chiffre au moins tous les 45 px */
      const major = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(s => s * z >= 45) || 10000;
      const div = major * z / 10 >= 4 ? 10 : major * z / 5 >= 4 ? 5 : 2;
      const minor = major / div;
      const css = getComputedStyle(document.documentElement);
      const panel = css.getPropertyValue('--panel').trim() || '#fff', mute = css.getPropertyValue('--mute').trim() || '#777', line = css.getPropertyValue('--line').trim() || '#ddd', soft = css.getPropertyValue('--soft').trim() || '#eee';
      for (const [c, axis] of [[top, 'x'], [side, 'y']]) {
        const { x, w, h } = sizeTo(c), hz = axis === 'x', len = hz ? w : h, shift = hz ? 0 : R;
        const at = v => (hz ? view.projectToView([v, 0]).x : view.projectToView([0, v]).y) - shift;
        x.fillStyle = soft; x.fillRect(0, 0, w, h);
        const a = Math.max(0, at(0)), b = Math.min(len, at(hz ? pg.w : pg.h));
        if (b > a) { x.fillStyle = panel; hz ? x.fillRect(a, 0, b - a, h) : x.fillRect(0, a, w, b - a); }
        x.strokeStyle = mute; x.fillStyle = mute; x.lineWidth = 1; x.font = '9.5px system-ui,sans-serif'; x.textBaseline = 'top';
        const v0 = (0 - at(0)) / z, v1 = (len - at(0)) / z;
        x.beginPath();
        for (let i = Math.floor(v0 / minor); i <= Math.ceil(v1 / minor); i++) {
          const p = Math.round(at(i * minor)) + 0.5, big = i % div === 0, mid = div % 2 === 0 && i % (div / 2) === 0;
          const l = big ? R - 2 : mid ? 8 : 5;
          if (hz) { x.moveTo(p, h - l); x.lineTo(p, h); } else { x.moveTo(0, p); x.lineTo(l, p); }
          if (big) {
            const t = String(Math.round(i * minor) * (o.flipY && !hz ? -1 : 1) || 0);
            if (hz) x.fillText(t, p + 3, 2);
            else { x.save(); x.translate(w - 2, p + 3); x.rotate(Math.PI / 2); x.fillText(t, 0, 0); x.restore(); }
          }
        }
        x.stroke();
        x.strokeStyle = line; x.beginPath(); if (hz) { x.moveTo(0, h - 0.5); x.lineTo(w, h - 0.5); } else { x.moveTo(0.5, 0); x.lineTo(0.5, h); } x.stroke();
        /* repères des lignes sur la règle qu'elles rencontrent */
        guides().forEach(g => {
          if (g.a !== axis) return; const p = at(g.p);
          x.fillStyle = COL; x.beginPath();
          if (hz) { x.moveTo(p - 5, h - 8); x.lineTo(p + 5, h - 8); x.lineTo(p, h); } else { x.moveTo(8, p - 5); x.lineTo(8, p + 5); x.lineTo(0, p); }
          x.fill();
        });
        if (mouse) { const p = Math.round((hz ? mouse.x : mouse.y) - shift) + 0.5; x.strokeStyle = LIT; x.beginPath(); if (hz) { x.moveTo(p, 0); x.lineTo(p, h); } else { x.moveTo(0, p); x.lineTo(w, p); } x.stroke(); }
      }
      const { x, w, h } = sizeTo(lines);
      guides().forEach(g => {
        const p = Math.round(toView(g)) + 0.5, hot = lit.includes(g) || (drag && drag.g === g);
        x.strokeStyle = hot ? LIT : COL; x.lineWidth = hot ? 1.5 : 1; x.beginPath();
        if (g.a === 'x') { x.moveTo(p, 0); x.lineTo(p, h); } else { x.moveTo(0, p); x.lineTo(w, p); }
        x.stroke();
      });
    }

    /* ---- poser, déplacer, retirer une ligne ---- */
    function save(list) { o.setGuides(list); o.changed(); draw(); }
    function value(g, m) { // position arrondie, collée au bord ou au milieu de la page quand on en est tout près
      const pt = project(m), pg = o.page(), raw = g.a === 'x' ? pt.x : pt.y, size = g.a === 'x' ? pg.w : pg.h;
      for (const s of [0, size / 2, size]) if (Math.abs(raw - s) * view.zoom < SNAP) return s;
      const step = view.zoom >= 10 ? 0.1 : 1;
      return Math.round(Math.round(raw / step) * step * 10) / 10;
    }
    const outside = (g, m) => m.x < 0 || m.y < 0 || m.x > m.w || m.y > m.h || (g.a === 'x' ? m.x > m.w - R : m.y < R);
    function showTip(e, text) { if (!tip) { tip = el('div', 'rg-tip'); document.body.appendChild(tip); } tip.textContent = text; tip.style.left = Math.min(innerWidth - tip.offsetWidth - 6, e.clientX + 14) + 'px'; tip.style.top = Math.min(innerHeight - 30, e.clientY + 14) + 'px'; }
    function hideTip() { if (tip) { tip.remove(); tip = null; } }
    function hover(a) { stage.classList.toggle('rg-hx', a === 'x'); stage.classList.toggle('rg-hy', a === 'y'); }
    function startDrag(e, g, fresh) {
      drag = { g, fresh, id: e.pointerId, moved: false, x: e.clientX, y: e.clientY, was: g.p };
      hover(g.a); draw();
    }
    function moveDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      e.preventDefault(); e.stopPropagation();
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 3) return;
      drag.moved = true; const m = local(e); mouse = m;
      const out = outside(drag.g, m); drag.out = out;
      if (!out) { if (drag.fresh && !guides().includes(drag.g)) o.setGuides(guides().concat([drag.g])); drag.g.p = value(drag.g, m); showTip(e, fmt(o.flipY && drag.g.a === 'y' ? -drag.g.p : drag.g.p, UNIT)); }
      else if (guides().includes(drag.g)) showTip(e, drag.fresh ? 'Relâcher : annuler' : 'Relâcher : supprimer la ligne'); else hideTip();
      draw();
    }
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      e.stopPropagation(); const d = drag; drag = null; hideTip(); hover(null);
      if (d.moved) { if (d.out || e.type === 'pointercancel') { if (e.type === 'pointercancel' && !d.fresh) { d.g.p = d.was; save(guides()); } else save(guides().filter(g => g !== d.g)); } else save(guides()); }
      draw();
    }
    window.addEventListener('pointermove', moveDrag, true);
    window.addEventListener('pointerup', endDrag, true);
    window.addEventListener('pointercancel', endDrag, true);

    for (const [c, own] of [[top, 'x'], [side, 'y']]) {
      const other = own === 'x' ? 'y' : 'x'; // la règle du haut crée des lignes horizontales (a:'y'), celle de droite des verticales
      c.addEventListener('pointerdown', e => {
        if (e.button !== 0) return; e.preventDefault(); const m = local(e);
        const g = near1(m, own);
        startDrag(e, g || { a: other, p: 0 }, !g);
      });
      c.addEventListener('pointermove', e => { if (drag) return; const m = local(e); mouse = m; hover(near1(m, own) ? own : null); draw(); });
      c.addEventListener('pointerleave', () => { if (!drag) { hover(null); mouse = null; draw(); } });
      c.addEventListener('wheel', e => { e.preventDefault(); cv.dispatchEvent(new WheelEvent('wheel', e)); }, { passive: false });
    }
    /* sur le dessin : une ligne se prend avec l'outil Sélection, là où il n'y a pas d'objet */
    const grabbable = e => { if (!active() || e.target !== cv) return null; const m = local(e), g = near1(m); return g && o.canGrab(project(m), e) ? g : null; };
    stage.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return; const g = grabbable(e); if (!g) return;
      e.preventDefault(); e.stopPropagation(); startDrag(e, g, false);
    }, true);
    for (const t of ['mousedown', 'touchstart']) stage.addEventListener(t, e => { if (drag) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); } }, { capture: true, passive: false });
    /* clic droit sur une ligne : l'appli ne doit pas le prendre pour un clic (la sélection est gardée) */
    stage.addEventListener('mousedown', e => { if (e.button === 2 && active() && e.target === cv && near1(local(e))) e.stopPropagation(); }, true);
    cv.addEventListener('pointermove', e => {
      if (!active()) return; mouse = local(e); draw();
      if (!drag) { const g = !e.buttons && grabbable(e); hover(g ? g.a : null); }
    });
    cv.addEventListener('pointerleave', () => { if (!drag) { mouse = null; hover(null); draw(); } });

    /* ---- clic droit sur une ligne : aligner la sélection dessus ---- */
    function closeMenu() { if (menu) { menu.remove(); menu = null; lit = []; draw(); } }
    function openMenu(e, g) {
      closeMenu(); menu = el('div', 'rg-menu');
      const item = (label, fn, off) => { const b = el('button'); b.type = 'button'; b.textContent = label; b.disabled = !!off; b.onclick = () => { closeMenu(); fn(); }; menu.appendChild(b); };
      const note = t => { const s = el('small'); s.textContent = t; menu.appendChild(s); };
      if (g) {
        lit = [g]; const h = g.a === 'y', none = !o.targets().length;
        note((h ? 'Ligne horizontale · ' : 'Ligne verticale · ') + fmt(g.p, UNIT));
        if (none) note('Sélectionne d’abord des objets pour les aligner');
        const al = k => o.align(b => { const v = k === 0 ? (h ? b.top : b.left) : k === 1 ? (h ? b.center.y : b.center.x) : (h ? b.bottom : b.right); return h ? { x: 0, y: g.p - v } : { x: g.p - v, y: 0 }; });
        (h ? ['Aligner le haut sur la ligne', 'Aligner le milieu sur la ligne', 'Aligner le bas sur la ligne'] : ['Aligner la gauche sur la ligne', 'Aligner le centre sur la ligne', 'Aligner la droite sur la ligne']).forEach((l, k) => item(l, () => al(k), none));
        menu.appendChild(el('hr'));
        item('Position précise…', () => { const t = prompt('Position de la ligne, en ' + UNIT + ' depuis le ' + (h ? 'haut' : 'bord gauche') + ' de la page :', String(g.p).replace('.', ',')); if (t == null) return; const v = parseFloat(t.replace(',', '.')); if (isFinite(v)) { g.p = v; save(guides()); } });
        item('Supprimer cette ligne', () => save(guides().filter(x => x !== g)));
      }
      item('Supprimer toutes les lignes', () => save([]), !guides().length);
      document.body.appendChild(menu);
      menu.style.left = Math.max(4, Math.min(e.clientX, innerWidth - menu.offsetWidth - 4)) + 'px';
      menu.style.top = Math.max(4, Math.min(e.clientY, innerHeight - menu.offsetHeight - 4)) + 'px';
      draw();
    }
    stage.addEventListener('contextmenu', e => {
      if (!active()) return;
      const onTop = e.target === top, onSide = e.target === side;
      if (!onTop && !onSide && e.target !== cv) return;
      const g = near1(local(e), onTop ? 'x' : onSide ? 'y' : null);
      if (!g && e.target === cv) return; // menu habituel de l'appli
      e.preventDefault(); e.stopPropagation();
      if (drag) { drag = null; hideTip(); hover(null); } // appui long au doigt
      openMenu(e, g);
    }, true);
    document.addEventListener('pointerdown', e => { if (menu && !menu.contains(e.target)) closeMenu(); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

    function set(v) {
      on = !!v; document.body.classList.toggle('rg-on', on);
      try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
      if (!on) { closeMenu(); hover(null); lit = []; }
      draw();
    }
    btn.addEventListener('click', () => set(!on));
    if (window.ResizeObserver) new ResizeObserver(draw).observe(stage);
    new MutationObserver(draw).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    set(on);
    if (o.poll) { let sig = ''; const loop = () => { if (on) { const a = view.projectToView([0, 0]), pg = o.page(), z = view.zoom, n = [a.x, a.y, z, JSON.stringify(o.guides()), pg.w, pg.h, stage.clientWidth, stage.clientHeight].map(v => Math.round(v * 10) / 10).join(); if (n !== sig) { sig = n; draw(); } } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

    /* ---- aimant ---- */
    function best(axis, values) { // plus petit écart entre l'un des bords et une ligne
      let r = null; const tol = SNAP / view.zoom;
      guides().forEach(g => { if (g.a !== axis) return; values.forEach(v => { const d = g.p - v; if (Math.abs(d) <= tol && (!r || Math.abs(d) < Math.abs(r.d))) r = { d, g }; }); });
      return r;
    }
    function light(a) { lit = a.filter(Boolean).map(r => r.g); draw(); }
    /* déplacement : b = cadre au départ, off = déplacement voulu → correction à ajouter */
    function snapMove(b, off) {
      if (!active() || !b) return { x: 0, y: 0 };
      const x = best('x', [b.left, b.center.x, b.right].map(v => v + off.x)), y = best('y', [b.top, b.center.y, b.bottom].map(v => v + off.y));
      light([x, y]); return { x: x ? x.d : 0, y: y ? y.d : 0 };
    }
    /* un point (poignée, coin d'une forme) */
    function snapPoint(pt, useX = true, useY = true) {
      if (!active()) return pt;
      const x = useX && best('x', [pt.x]), y = useY && best('y', [pt.y]);
      light([x, y]); const p = pt.clone(); if (x) p.x = x.g.p; if (y) p.y = y.g.p; return p;
    }
    window.addEventListener('pointerup', () => { if (lit.length && !menu) { lit = []; draw(); } });
    /* la page change de taille avec le dessin recentré : les lignes suivent */
    function shift(dx, dy) { if (guides().length) { guides().forEach(g => { g.p = Math.round((g.p + (g.a === 'x' ? dx : dy)) * 100) / 100; }); draw(); } }

    return { draw, set, snapMove, snapPoint, shift, get on() { return on; } };
  }
  window.AtelierRules = { init };
})();
