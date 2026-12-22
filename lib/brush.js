/* Pinceau (Vecto, Paysage) : transforme un tracé à main levée en FORME PLEINE d'épaisseur constante, bouts arrondis.
   AtelierBrush.outline(P, tracé, épaisseur) → nouveau chemin fermé (non inséré dans le dessin) ou null. */
(function () {
  function outline(P, path, w) {
    const r = Math.max(w / 2, 0.01), len = path.length;
    if (!(len > 0.001)) return new P.Path.Circle({ center: path.firstSegment.point, radius: r, insert: false });
    const step = Math.max(r * 0.35, len / 600), n = Math.max(2, Math.ceil(len / step));
    const L = [], R = [];
    let pn = null;
    for (let i = 0; i <= n; i++) {
      const t = Math.min(len, i * len / n), p = path.getPointAt(t);
      let nm = path.getNormalAt(t);
      if (!nm || !isFinite(nm.x)) nm = pn || new P.Point(0, -1);
      pn = nm;
      L.push(p.add(nm.multiply(r))); R.push(p.subtract(nm.multiply(r)));
    }
    const m = 10, pts = L.slice();
    const eN = pn, eP = path.getPointAt(len), eT = new P.Point(-eN.y, eN.x);     // fin : de la gauche à la droite en passant devant
    for (let k = 1; k < m; k++) { const a = Math.PI * k / m; pts.push(eP.add(eN.multiply(r * Math.cos(a)).add(eT.multiply(r * Math.sin(a))))); }
    for (let i = R.length - 1; i >= 0; i--) pts.push(R[i]);
    const sN = path.getNormalAt(0) || new P.Point(0, -1), sP = path.getPointAt(0), sT = new P.Point(-sN.y, sN.x);
    for (let k = 1; k < m; k++) { const a = Math.PI * k / m; pts.push(sP.subtract(sN.multiply(r * Math.cos(a))).subtract(sT.multiply(r * Math.sin(a)))); }
    let poly = new P.Path({ segments: pts, closed: true, insert: false });
    try {   // les boucles (virages serrés) sont fusionnées : la forme reste un seul contour
      const u = poly.unite(new P.Path({ insert: false }), { insert: false });
      if (u && Math.abs(u.area) > 1e-6) poly = u;
    } catch (e) {}
    try { poly.simplify(Math.max(r * 0.04, 0.02)); } catch (e) {}
    return poly;
  }
  window.AtelierBrush = { outline };
})();
