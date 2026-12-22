/* La Suite — outil Texte (cadre de texte) pour les applis à Paper.js (Vecto, Paysage).
   Mêmes propriétés que le texte de Mise en page : style (liste commune par appli, lib/styles.js), police, taille, interligne,
   couleur, gras, italique, capitales, alignement (dont justifié), marge, espace après un paragraphe.
   Un cadre = un groupe Paper (data.tf) de lignes de texte : il passe à la ligne tout seul dans la largeur du cadre.
   AtelierTextFrame.init({app, font (police par défaut, facultatif), P, view, cv, stage, uiLayer, layer:()=>calque actif, commit, setSel, getSel:()=>sel, setTool, getTool:()=>outil, bar:()=>#toolBar, refreshBar:()=>…}) */
(function () {
  if (window.AtelierTextFrame) return;
  const FONTS = window.AtelierFontList.FONTS;
  const CUSTOM = window.AtelierFontList.CUSTOM;
  /* police du dossier lib/fonts pas encore chargée par le navigateur : on la charge puis on redessine les textes */
  function needFont(n) { try { if (CUSTOM[n] && document.fonts && !document.fonts.check('16px "' + n + '"')) document.fonts.load('16px "' + n + '"').then(() => { try { rerenderAll(); H.P.view.update(); } catch (e) {} }); } catch (e) {} }
  /* PDF (jsPDF) : intègre les polices du dossier lib/fonts utilisées dans le SVG */
  const embedFonts = (doc, svg) => window.AtelierFontList.embedFonts(doc, svg);
  const ffam = n => { const f = FONTS.find(x => x[0] === n); return `'${n}',${f ? f[1] : 'sans-serif'}`; };
  const DEF = () => ({
    titre: { name: 'Titre', font: 'DM Serif Display', size: 48, lead: 105, color: '#1d1d1f', bold: false, italic: false, upper: false, align: 'left', after: 4 },
    sous: { name: 'Sous-titre', font: 'Work Sans', size: 20, lead: 120, color: '#e0533d', bold: true, italic: false, upper: false, align: 'left', after: 3 },
    texte: { name: 'Texte', font: 'Work Sans', size: 11, lead: 140, color: '#1d1d1f', bold: false, italic: false, upper: false, align: 'left', after: 2 },
    legende: { name: 'Légende', font: 'Work Sans', size: 8, lead: 130, color: '#77756f', bold: false, italic: true, upper: false, align: 'left', after: 1 }
  });
  const PT = 25.4 / 72; /* 1 pt en mm */
  let H = null, styles = null, defK = 'texte', defO = {}, editor = null, ctxm = null;
  const lib = () => { if (!styles) { const L = AtelierStyles.get(H.app), d = DEF(); if (H.font) for (const k in d) d[k].font = H.font; styles = {}; for (const k in d) styles[k] = L[k] || d[k]; for (const k in L) if (!styles[k]) styles[k] = L[k]; } return styles; };
  const saveLib = () => AtelierStyles.set(H.app, styles);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const groupOf = it => { while (it && !(it.data && it.data.tf)) it = it.parent; return it && it.data && it.data.tf ? it : null; };
  const resolve = tf => Object.assign({}, lib()[tf.k] || lib().texte, tf.o || {});
  const fontCss = s => `${s.italic ? 'italic ' : ''}${s.bold ? 700 : 400} 100px ${ffam(s.font)}`;
  function measure(str, s) {
    if (!ctxm) ctxm = document.createElement('canvas').getContext('2d');
    ctxm.font = fontCss(s); return ctxm.measureText(str).width / 100 * s.size * PT;
  }
  /* coupe un paragraphe en lignes de mots qui tiennent dans w (mm) */
  function wrap(par, s, w) {
    const words = par.split(/\s+/).filter(Boolean); if (!words.length) return [[]];
    const lines = []; let cur = [];
    for (const wd of words) {
      const t = cur.concat(wd).join(' ');
      if (cur.length && measure(s.upper ? t.toUpperCase() : t, s) > w) { lines.push(cur); cur = [wd]; } else cur.push(wd);
    }
    lines.push(cur); return lines;
  }
  function render(g) {
    const P = H.P, tf = g.data.tf;
    let s = resolve(tf);
    needFont(s.font);
    /* l'origine suit le groupe déplacé ou étiré à la souris */
    const m = g.matrix, o = m.transform(new P.Point(tf.ox, tf.oy));
    if (Math.abs(m.a - 1) > 1e-6 || Math.abs(m.d - 1) > 1e-6) {
      const k = Math.abs(m.a);
      tf.w = Math.max(5, tf.w * k);
      /* Alt pendant l'étirement : le texte grandit / rétrécit avec le cadre */
      if (tf.fs) { tf.o = tf.o || {}; tf.o.size = Math.max(1, Math.round(s.size * k * 10) / 10); if (s.pad) tf.o.pad = s.pad * k; if (s.after) tf.o.after = s.after * k; s = resolve(tf); }
    }
    delete tf.fs;
    tf.ox = o.x; tf.oy = o.y; g.matrix = new P.Matrix(); g.removeChildren();
    const pad = +s.pad || 0, W = Math.max(3, tf.w - 2 * pad), size = s.size * PT, lead = size * (s.lead / 100);
    /* 1re ligne placée comme dans un champ de saisie (interligne centré sur la hauteur de la police) : le texte ne bouge pas quand on l'édite */
    if (!ctxm) ctxm = document.createElement('canvas').getContext('2d');
    ctxm.font = fontCss(s); const mt = ctxm.measureText('Hxg');
    const A = mt.fontBoundingBoxAscent ? mt.fontBoundingBoxAscent / 100 * size : size * 0.9, D = mt.fontBoundingBoxDescent ? mt.fontBoundingBoxDescent / 100 * size : size * 0.25;
    let y = tf.oy + pad + (lead - (A + D)) / 2 + A; const y0 = y;
    const pars = String(tf.text || '').split('\n');
    const mk = (txt, x, just) => { const t = new P.PointText({ point: [x, y], content: txt, fontSize: size, fontFamily: ffam(s.font), fontWeight: (s.italic ? 'italic ' : '') + (s.bold ? '700' : '400'), fillColor: s.color, justification: just }); g.addChild(t); return t; };
    pars.forEach((par, pi) => {
      const lines = wrap(par, s, W);
      lines.forEach((ws, li) => {
        const txt = ws.join(' '), T = s.upper ? txt.toUpperCase() : txt, last = li === lines.length - 1;
        if (s.align === 'center') mk(T, tf.ox + tf.w / 2, 'center');
        else if (s.align === 'right') mk(T, tf.ox + tf.w - pad, 'right');
        else if (s.align === 'justify' && !last && ws.length > 1) {
          const wl = ws.map(x => measure(s.upper ? x.toUpperCase() : x, s)), gap = (W - wl.reduce((a, b) => a + b, 0)) / (ws.length - 1);
          let x = tf.ox + pad; ws.forEach((x0, i) => { mk(s.upper ? x0.toUpperCase() : x0, x, 'left'); x += wl[i] + gap; });
        } else mk(T, tf.ox + pad, 'left');
        y += lead;
      });
      y += (+s.after || 0) * 0 + ((+s.after || 0) * (pi < pars.length - 1 ? 1 : 0));
    });
    if (!g.children.length) mk(' ', tf.ox + pad, 'left');
    tf.h = Math.max(lead, (y - y0) - (+s.after || 0) * 0) + 2 * pad;
    g.data.tf = tf;
  }
  /* ---- vectoriser : le texte devient des formes (contours exacts de la police, lib/opentype.min.js) ---- */
  const FONTFILE = (name, bold, italic) => {
    if (CUSTOM[name]) return '../lib/fonts/' + CUSTOM[name][0];
    const slug = name.toLowerCase().replace(/ /g, '-');
    return '../lib/fonts/outline/' + slug + '-latin-' + (bold ? 700 : 400) + '-' + (italic ? 'italic' : 'normal') + '.ttf';
  };
  const SYSTEM = ['Arial', 'Helvetica', 'Georgia', 'Times New Roman', 'Courier New', 'Impact'];
  const fontCache = {};
  async function loadOT() {
    if (window.opentype) return;
    await new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = '../lib/opentype.min.js'; sc.onload = ok; sc.onerror = () => ko(new Error('Bibliothèque de polices introuvable.')); document.head.appendChild(sc); });
  }
  async function otFont(name, bold, italic) {
    const tries = [[bold, italic], [bold, false], [false, italic], [false, false]];
    for (const [b, i] of tries) {
      const url = FONTFILE(name, b, i);
      if (fontCache[url]) return fontCache[url];
      try { const r = await fetch(url); if (!r.ok) continue; const f = window.opentype.parse(await r.arrayBuffer()); fontCache[url] = f; return f; } catch (e) {}
    }
    return null;
  }
  /* transforme les cadres de texte donnés en groupes de formes ; renvoie les nouveaux éléments */
  async function vectorize(groups) {
    const P = H.P, out = [], bad = [];
    groups = (groups || []).filter(g => g && g.data && g.data.tf);
    if (!groups.length) return out;
    await loadOT();
    for (const g of groups) {
      const tf = g.data.tf, s = resolve(tf);
      if (SYSTEM.includes(s.font)) { bad.push(s.font); continue; }
      const font = await otFont(s.font, s.bold, s.italic);
      if (!font) { bad.push(s.font); continue; }
      const res = new P.Group({ insert: false, name: 'Texte vectorisé' });
      g.children.forEach(t => {
        const txt = t.content; if (!txt || !txt.trim()) return;
        const size = t.fontSize, w = font.getAdvanceWidth(txt, size);
        let x = 0; if (t.justification === 'center') x -= w / 2; else if (t.justification === 'right') x -= w;
        /* le texte est dessiné à l'origine : la position du texte est dans sa matrice */
        const d = font.getPath(txt, x, 0, size).toPathData(4);
        const cp = new P.CompoundPath({ pathData: d, insert: false });
        cp.fillColor = t.fillColor; cp.strokeColor = null; cp.fillRule = 'nonzero';
        cp.transform(g.matrix.appended(t.matrix));
        res.addChild(cp);
      });
      if (!res.children.length) continue;
      const par = g.parent, idx = g.index;
      par.insertChild(idx, res); g.remove(); out.push(res);
    }
    if (bad.length) alert('Cette police ne peut pas être vectorisée : ' + [...new Set(bad)].join(', ') + '.\nChoisis une autre police pour ce texte (la liste de polices du texte).');
    if (out.length && H.commit) H.commit();
    return out;
  }
  /* cadre entier du texte (largeur choisie + hauteur des lignes), pas seulement l'encre des lettres */
  function box(g) {
    const tf = g && g.data && g.data.tf; if (!tf || tf.h == null) return g.bounds;
    const m = g.matrix; if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6) return g.bounds;
    const P = H.P; return new P.Rectangle(m.transform(new P.Point(tf.ox, tf.oy)), m.transform(new P.Point(tf.ox + tf.w, tf.oy + tf.h)));
  }
  function frameAt(pt, ok) {
    let res = null;
    H.P.project.layers.forEach(l => { if (l.visible && !l.locked && l.name && !/^__/.test(l.name)) l.getItems({ class: H.P.Group }).forEach(g => { if (g.data && g.data.tf && g.visible && (!ok || ok(g)) && box(g).expand(1).contains(pt)) res = g; }); });
    return res;
  }
  function create(x, y, w) {
    const P = H.P, g = new P.Group({ applyMatrix: false, name: 'Texte' });
    g.data = { tf: { w, text: '', k: defK, o: Object.assign({}, defO), ox: x, oy: y } };
    H.layer().addChild(g); render(g); return g;
  }
  /* ---- édition sur place ---- */
  function edit(g, fresh) {
    if (editor) editor.done(true);
    const P = H.P, tf = g.data.tf, s = resolve(tf), z = H.view.zoom;
    const o = g.matrix.transform(new P.Point(tf.ox, tf.oy)); const tl = H.view.projectToView(o);
    const r = H.cv.getBoundingClientRect(), sr = H.stage.getBoundingClientRect();
    const ta = document.createElement('textarea'); ta.id = 'txEdit'; ta.value = tf.text;
    ta.style.cssText = `position:absolute;z-index:20;left:${r.left - sr.left + tl.x}px;top:${r.top - sr.top + tl.y}px;width:${Math.max(60, tf.w * z)}px;height:${Math.max(40, (tf.h || g.bounds.height) * z + 30)}px;font-family:${ffam(s.font)};font-size:${s.size * PT * z}px;line-height:${s.lead / 100};font-weight:${s.bold ? 700 : 400};font-style:${s.italic ? 'italic' : 'normal'};color:${s.color};text-align:${s.align === 'justify' ? 'justify' : s.align};text-transform:${s.upper ? 'uppercase' : 'none'};padding:${(+s.pad || 0) * z}px;border:0;margin:0;background:rgba(255,255,255,.85);outline:1px dashed #1e88ff;resize:none;box-sizing:border-box;overflow:hidden`;
    H.stage.appendChild(ta); g.visible = false; ta.focus(); if (fresh) ta.select();
    const before = tf.text;
    const done = ok => {
      if (!editor) return; editor = null; const v = ta.value; ta.remove(); g.visible = true;
      if (ok && v.trim()) { tf.text = v; render(g); H.setSel([g]); if (v !== before) H.commit(); }
      else if (!v.trim()) { g.remove(); H.setSel([]); if (before) H.commit(); }
      else { render(g); }
      H.refreshBar();
    };
    editor = { done, g };
    ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); done(true); } });
    ta.addEventListener('blur', () => done(true));
  }
  /* ---- souris de l'outil ---- */
  let drag = null, rect = null;
  function down(e) {
    const P = H.P;
    const hit = H.P.project.hitTestAll ? null : null; /* (réservé) */
    const found = [];
    H.P.project.layers.forEach(l => { if (l.visible && !l.locked && l.name && !/^__/.test(l.name)) l.getItems({ class: P.Group }).forEach(g => { if (g.data && g.data.tf && g.visible && box(g).expand(1).contains(e.point)) found.push(g); }); });
    if (found.length) { const g = found[found.length - 1]; H.setSel([g]); edit(g); return; }
    drag = { from: e.point };
  }
  function dragMove(e) {
    if (!drag) return; const P = H.P;
    if (rect) rect.remove();
    rect = new P.Path.Rectangle({ from: drag.from, to: e.point, strokeColor: '#1e88ff', strokeWidth: 1 / H.view.zoom, dashArray: [3 / H.view.zoom, 3 / H.view.zoom] });
    H.uiLayer.addChild(rect);
  }
  function up(e) {
    if (!drag) return; const from = drag.from; drag = null;
    if (rect) { rect.remove(); rect = null; }
    let w = Math.abs(e.point.x - from.x), x = Math.min(e.point.x, from.x), y = Math.min(e.point.y, from.y);
    if (w < 8) { w = 60; x = from.x; y = from.y; }
    if (H.ensureLayer) H.ensureLayer(true);
    const g = create(x, y, w); H.setSel([g]); edit(g, true);
  }
  /* ---- barre d'options (en haut) : mêmes propriétés que Mise en page ---- */
  const target = () => { const sel = H.getSel(); const g = sel.length === 1 ? groupOf(sel[0]) : null; return g; };
  function barHTML(t) {
    const g = target(); if (t !== 'text' && !g) return '';
    const tf = g ? g.data.tf : { k: defK, o: defO }, s = resolve(tf), st = lib();
    const cb = (k, lab, ttl) => `<button type="button" class="btn sm ic${s[k] ? ' on' : ''}" data-tf="${k}" title="${ttl}" style="${s[k] ? 'background:#1d1d1f;color:#fff' : ''}">${lab}</button>`;
    const al = [['left', 'Aligné à gauche', 'M4 6h16M4 10h10M4 14h16M4 18h10'], ['center', 'Centré', 'M4 6h16M7 10h10M4 14h16M7 18h10'], ['right', 'Aligné à droite', 'M4 6h16M10 10h10M4 14h16M10 18h10'], ['justify', 'Justifié', 'M4 6h16M4 10h16M4 14h16M4 18h16']]
      .map(([v, ttl, d]) => `<button type="button" class="btn sm ic" data-tf-al="${v}" title="${ttl}" style="${s.align === v ? 'background:#1d1d1f;color:#fff' : ''}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="${d}"/></svg></button>`).join('');
    return `<b>${g ? 'Texte' : 'Cadre de texte'}</b>
      <label>Style<select data-tf="k">${Object.keys(st).map(k => `<option value="${k}"${k === tf.k ? ' selected' : ''}>${esc(st[k].name || k)}</option>`).join('')}</select></label>
      <label>Police<select data-tf="font">${FONTS.map(([n]) => `<option value="${esc(n)}"${n === s.font ? ' selected' : ''} style="font-family:${esc(ffam(n))}">${esc(n)}</option>`).join('')}</select></label>
      <label>Taille<input type="number" data-tf="size" min="4" max="400" step="1" value="${s.size}" style="width:58px"> pt</label>
      <label title="Interligne">Interl.<input type="number" data-tf="lead" min="70" max="300" step="5" value="${s.lead}" style="width:58px"> %</label>
      <input type="color" data-tf="color" value="${/^#[0-9a-f]{6}$/i.test(s.color || '') ? s.color : '#000000'}" title="Couleur du texte">
      <span class="grp">${cb('bold', '<b>G</b>', 'Gras')}${cb('italic', '<i>I</i>', 'Italique')}${cb('upper', 'AA', 'Capitales')}</span>
      <span class="grp">${al}</span>
      <label title="Marge intérieure du cadre">Marge<input type="number" data-tf="pad" min="0" max="50" step="0.5" value="${s.pad || 0}" style="width:54px"> mm</label>
      <label title="Espace après un paragraphe">Après<input type="number" data-tf="after" min="0" max="50" step="0.5" value="${s.after || 0}" style="width:54px"> mm</label>
      ${g ? `<label title="Largeur du cadre">Largeur<input type="number" data-tf="w" min="5" step="1" value="${Math.round(tf.w * 10) / 10}" style="width:62px"> mm</label>` : ''}
      <button type="button" class="btn sm" data-tf-act="newstyle" title="Enregistrer ces réglages comme nouveau style">+ Style</button>
      <button type="button" class="btn sm" data-tf-act="upstyle" title="Mettre à jour le style choisi avec ces réglages : tous les textes qui l’utilisent suivent">Mettre à jour le style</button>
      ${g ? '<span class="muted">Double-clic sur le texte pour écrire.</span>' : '<span class="muted">Trace un cadre sur la page, puis écris.</span>'}`;
  }
  function setProp(k, v) {
    const g = target();
    if (k === 'k') { if (g) { g.data.tf.k = v; g.data.tf.o = {}; render(g); } else { defK = v; defO = {}; } return; }
    if (k === 'w') { if (g) { g.data.tf.w = Math.max(5, +v || 5); render(g); } return; }
    const o = g ? (g.data.tf.o = g.data.tf.o || {}) : defO;
    o[k] = ['size', 'lead', 'pad', 'after'].includes(k) ? +v : v;
    if (g) render(g);
  }
  function bindBar() {
    const tb = H.bar();
    tb.addEventListener('change', e => {
      const t = e.target, k = t.dataset && t.dataset.tf; if (!k || t.type === 'button') return;
      setProp(k, t.type === 'checkbox' ? t.checked : t.value); const g = target(); if (g) H.commit(); H.refreshBar();
    });
    tb.addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.tf === 'color') { setProp('color', t.value); } });
    tb.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      const g = target();
      if (b.dataset.tf && ['bold', 'italic', 'upper'].includes(b.dataset.tf)) { const s = resolve(g ? g.data.tf : { k: defK, o: defO }); setProp(b.dataset.tf, !s[b.dataset.tf]); if (g) H.commit(); H.refreshBar(); return; }
      if (b.dataset.tfAl) { setProp('align', b.dataset.tfAl); if (g) H.commit(); H.refreshBar(); return; }
      const a = b.dataset.tfAct; if (!a) return;
      const cur = resolve(g ? g.data.tf : { k: defK, o: defO }), key = g ? g.data.tf.k : defK;
      if (a === 'newstyle') { const n = prompt('Nom du nouveau style :', 'Mon style'); if (!n) return; const id = AtelierStyles.id(); lib()[id] = Object.assign({}, cur, { name: n }); saveLib(); if (g) { g.data.tf.k = id; g.data.tf.o = {}; } else { defK = id; defO = {}; } }
      if (a === 'upstyle') { const st = lib()[key]; if (!st) return; Object.assign(st, cur, { name: st.name }); saveLib(); if (g) g.data.tf.o = {}; else defO = {}; rerenderAll(); }
      if (g) { render(g); H.commit(); } H.refreshBar();
    });
  }
  /* après un déplacement / étirement à la souris : remet l'origine et la largeur du cadre à jour (sans toucher aux textes pivotés) */
  function normalize() {
    H.P.project.getItems({ class: H.P.Group, match: g => g.data && g.data.tf }).forEach(g => {
      const m = g.matrix; if (Math.abs(m.b) > 1e-6 || Math.abs(m.c) > 1e-6) return;
      if (!m.isIdentity()) render(g);
    });
  }
  function rerenderAll() { H.P.project.getItems({ class: H.P.Group, match: g => g.data && g.data.tf }).forEach(render); }
  function init(h) {
    H = h; bindBar();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { try { rerenderAll(); } catch (e) {} });
  }
  /* « italic 700 » → attributs SVG valides à l'export */
  const fixSVG = s => String(s).replace(/font-weight="italic (\d+)"/g, 'font-style="italic" font-weight="$1"').replace(/font-weight="italic 400"/g, 'font-style="italic" font-weight="400"');
  /* pendant l'étirement : Alt = le texte suit (retourne true si tous les objets sont des textes) */
  function scaling(items, alt) {
    const all = items.length > 0 && items.every(groupOf);
    items.forEach(it => { const gs = groupOf(it) ? [groupOf(it)] : (it.getItems ? it.getItems({ match: x => x.data && x.data.tf }) : []); gs.forEach(g => { g.data.tf.fs = all ? !!alt : true; }); });
    return all;
  }
  window.AtelierTextFrame = { render, scaling, init, down, dragMove, up, barHTML, groupOf, box, frameAt, hidden: () => (editor && editor.g) || null, edit, fixSVG, rerenderAll, normalize, FONTS, ffam, embedFonts, vectorize, active: () => !!editor };
})();
