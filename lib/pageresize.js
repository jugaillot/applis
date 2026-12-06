/* La Suite — changer la taille du document à la main : poignées autour de la page, largeur / hauteur modifiables, ✓ Valider ou Annuler.
   AtelierPageResize.start({
     stage,                      élément (position relatif) qui reçoit le cadre et la barre
     size: () => ({w,h}),        taille actuelle en mm
     org:  () => ({x,y,k}),      coin haut-gauche de la page en pixels dans `stage`, et pixels par mm
     apply:(w,h,l,t) => …,       nouvelle taille ; l,t = mm ajoutés à gauche / en haut (le contenu doit être décalé de l,t)
     min:{w,h}, max:{w,h}        limites en mm (facultatif)
   }) */
(function () {
  if (window.AtelierPageResize) return;
  const css = document.createElement('style');
  css.textContent = `#rzBox{position:absolute;border:2px dashed #1e88ff;background:rgba(30,136,255,.06);pointer-events:none;z-index:6;box-sizing:border-box}
#rzBox .rzh{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;background:#fff;border:2px solid #1e88ff;border-radius:3px;pointer-events:auto;touch-action:none;box-sizing:border-box}
#rzBar{position:absolute;left:10px;top:8px;z-index:8;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:rgba(255,255,255,.96);color:#1d1d1f;border:1px solid #ddd;border-radius:8px;padding:5px 10px;font:12px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.15);max-width:calc(100% - 20px)}
#rzBar label{display:flex;flex-direction:row;gap:5px;align-items:center;margin:0;white-space:nowrap}#rzBar input{width:70px}
#rzBar .muted{color:#77756f}`;
  document.head.appendChild(css);
  let cur = null;
  function start(o) {
    if (cur) return;
    const st = o.stage, S0 = o.size(), min = o.min || { w: 10, h: 10 }, max = o.max || { w: 1e5, h: 1e5 };
    const R = { l: 0, t: 0, r: 0, b: 0, raf: 0 };
    const sz = () => ({ w: Math.min(max.w, Math.max(min.w, S0.w + R.l + R.r)), h: Math.min(max.h, Math.max(min.h, S0.h + R.t + R.b)) });
    const bx = document.createElement('div'); bx.id = 'rzBox';
    [['n', 50, 0], ['s', 50, 100], ['w', 0, 50], ['e', 100, 50], ['nw', 0, 0], ['ne', 100, 0], ['sw', 0, 100], ['se', 100, 100]].forEach(([k, x, y]) => {
      const h = document.createElement('div'); h.className = 'rzh'; h.dataset.k = k; h.style.left = x + '%'; h.style.top = y + '%';
      h.style.cursor = (k.length === 2 ? (k === 'nw' || k === 'se' ? 'nwse' : 'nesw') : (k === 'n' || k === 's' ? 'ns' : 'ew')) + '-resize';
      h.onpointerdown = e => {
        e.preventDefault(); h.setPointerCapture(e.pointerId);
        const x0 = e.clientX, y0 = e.clientY, p = { l: R.l, t: R.t, r: R.r, b: R.b }, kk = o.org().k;
        h.onpointermove = ev => {
          const dx = (ev.clientX - x0) / kk, dy = (ev.clientY - y0) / kk;
          if (k.includes('e')) R.r = Math.max(p.r + dx, min.w - S0.w - R.l);
          if (k.includes('s')) R.b = Math.max(p.b + dy, min.h - S0.h - R.t);
          if (k.includes('w')) R.l = Math.max(p.l - dx, min.w - S0.w - R.r);
          if (k.includes('n')) R.t = Math.max(p.t - dy, min.h - S0.h - R.b);
        };
        h.onpointerup = h.onpointercancel = () => { h.onpointermove = null; h.onpointerup = null; };
      };
      bx.appendChild(h);
    });
    st.appendChild(bx);
    const bar = document.createElement('div'); bar.id = 'rzBar';
    bar.innerHTML = '<b>Taille de la page</b><label>Largeur<input type="number" id="rzW" step="1"> mm</label><label>Hauteur<input type="number" id="rzH" step="1"> mm</label><button class="btn sm primary" id="rzOk" type="button">✓ Valider</button><button class="btn sm" id="rzNo" type="button">Annuler</button><span class="muted">Tire sur les poignées, ou tape les valeurs.</span>';
    st.appendChild(bar);
    const W = bar.querySelector('#rzW'), H = bar.querySelector('#rzH');
    const set = () => { const w = Math.min(max.w, Math.max(min.w, +W.value || S0.w)), h = Math.min(max.h, Math.max(min.h, +H.value || S0.h)); R.r = w - S0.w - R.l; R.b = h - S0.h - R.t; };
    W.oninput = H.oninput = set;
    const keys = e => { if (cur && e.key === 'Escape') { e.preventDefault(); end(false); } };
    function end(ok) {
      if (!cur) return; cur = null; cancelAnimationFrame(R.raf); document.removeEventListener('keydown', keys, true);
      const n = sz(), l = R.l, t = R.t; bx.remove(); bar.remove();
      if (!ok || (!l && !t && n.w === S0.w && n.h === S0.h)) return;
      o.apply(Math.round(n.w * 100) / 100, Math.round(n.h * 100) / 100, l, t);
    }
    bar.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); set(); end(true); } e.stopPropagation(); };
    document.addEventListener('keydown', keys, true);
    bar.querySelector('#rzOk').onclick = () => end(true); bar.querySelector('#rzNo').onclick = () => end(false);
    cur = { end };
    (function frame() {
      if (!cur) return;
      const g = o.org(), n = sz();
      bx.style.left = (g.x - R.l * g.k) + 'px'; bx.style.top = (g.y - R.t * g.k) + 'px'; bx.style.width = n.w * g.k + 'px'; bx.style.height = n.h * g.k + 'px';
      if (document.activeElement !== W) W.value = Math.round(n.w * 10) / 10;
      if (document.activeElement !== H) H.value = Math.round(n.h * 10) / 10;
      R.raf = requestAnimationFrame(frame);
    })();
  }
  window.AtelierPageResize = { start, active: () => !!cur };
})();
