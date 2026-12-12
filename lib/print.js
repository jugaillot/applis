/* Impression commune à toutes les applis (Photo, Riso, Dossiers…).
   Pourquoi : un cadre caché (0 × 0) ou retiré trop tôt fait échouer l'impression de plusieurs exemplaires
   (Firefox lance l'envoi à l'imprimante après la fermeture de la fenêtre d'impression : le contenu doit rester là).
   Ici le document s'imprime depuis une vraie fenêtre, et rien n'est retiré avant la fin.

   Utilisation (dans le gestionnaire de clic, AVANT tout « await », sinon le navigateur bloque la fenêtre) :
     const w = AtelierPrint.begin();
     ... préparer le HTML complet (document entier, avec @page) ...
     await AtelierPrint.send(w, html, { cleanup: () => URL.revokeObjectURL(url) });
   Erreur pendant la préparation : AtelierPrint.abort(w). */
(function () {
  const GRACE = 45000;   // la fenêtre reste ouverte un moment après la fermeture de la boîte d'impression

  function begin() {
    let w = null;
    try { w = window.open('', '_blank'); } catch (e) {}
    if (w) {
      try {
        w.document.open();
        w.document.write('<!doctype html><meta charset="utf-8"><title>Impression…</title><body style="font:16px system-ui,sans-serif;color:#555;padding:28px">Préparation de l’impression…</body>');
        w.document.close();
      } catch (e) {}
    }
    return w;
  }

  function abort(w) { try { if (w) w.close(); } catch (e) {} }

  const wait = ms => new Promise(r => setTimeout(r, ms));

  async function ready(doc) {
    await wait(150);
    try { await doc.fonts.ready; } catch (e) {}
    await Promise.all([...doc.images].map(i => (i.decode ? i.decode().catch(() => {}) : (i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))));
    await wait(100);
  }

  /* html = document complet. opts.cleanup = appelé quand tout est fini (libérer les images temporaires). */
  async function send(w, html, opts) {
    opts = opts || {};
    let done = false;
    const finish = () => { if (done) return; done = true; try { opts.cleanup && opts.cleanup(); } catch (e) {} };
    /* fenêtre disponible */
    if (w && !w.closed) {
      try {
        w.document.open(); w.document.write(html); w.document.close();
        await ready(w.document);
        w.focus();
        let after = false;
        w.addEventListener('afterprint', () => { after = true; });
        w.print();
        /* on ferme seulement bien après la fin de la boîte d'impression, et jamais tant que la fenêtre est en cours d'impression */
        const t0 = Date.now();
        const iv = setInterval(() => {
          if (w.closed) { clearInterval(iv); finish(); return; }
          if (after && Date.now() - t0 > GRACE) { clearInterval(iv); try { w.close(); } catch (e) {} finish(); }
          else if (Date.now() - t0 > 30 * 60000) { clearInterval(iv); finish(); }
        }, 1500);
        return true;
      } catch (e) { try { w.close(); } catch (x) {} }
    }
    /* repli (fenêtre refusée par le navigateur) : cadre invisible mais de vraie taille, gardé jusqu'à la fin */
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1000px;height:1400px;border:0;visibility:hidden';
    document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    await ready(f.contentDocument);
    const cw = f.contentWindow;
    cw.focus();
    let after = false;
    cw.addEventListener('afterprint', () => { after = true; });
    cw.print();
    const t0 = Date.now();
    const iv = setInterval(() => {
      if ((after && Date.now() - t0 > GRACE) || Date.now() - t0 > 30 * 60000) { clearInterval(iv); f.remove(); finish(); }
    }, 1500);
    return true;
  }

  window.AtelierPrint = { begin, send, abort };
})();
