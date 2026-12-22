/* Liste commune des polices proposées dans les textes (Vecto, Paysage, Recherches graphiques, CAD, PDF) ; Mise en page, Dossiers et Vidéo ont leur propre liste.
   AtelierFontList.FONTS : [nom, famille générique] ; CUSTOM : polices du dossier lib/fonts ; css(nom) : valeur CSS 'font-family' ; load(nom) : charge la police si besoin. */
(function () {
  const FONTS = [['Work Sans', 'sans-serif'], ['Inter', 'sans-serif'], ['IBM Plex Sans', 'sans-serif'], ['Space Grotesk', 'sans-serif'], ['Syne', 'sans-serif'], ['Fraunces', 'serif'], ['DM Serif Display', 'serif'], ['PT Serif', 'serif'], ['Playfair Display', 'serif'], ['UnifrakturMaguntia', 'cursive'], ['Arial', 'sans-serif'], ['Helvetica', 'sans-serif'], ['Georgia', 'serif'], ['Times New Roman', 'serif'], ['Courier New', 'monospace'], ['Impact', 'sans-serif'], ['OldNewspaperTypes', 'serif'], ['Super Normal', 'sans-serif'], ['Hey October', 'cursive'], ['Cardenio Modern Bold', 'serif'], ['Ubuntu Medium', 'sans-serif'], ['Ubuntu Bold', 'sans-serif']];
  const CUSTOM = { 'OldNewspaperTypes': ['OldNewspaperTypes.ttf'], 'Super Normal': ['SuperNormal.ttf'], 'Hey October': ['HeyOctober.ttf'], 'Cardenio Modern Bold': ['CardenioModern-Bold.ttf'], 'Ubuntu Medium': ['Ubuntu-Medium.ttf'], 'Ubuntu Bold': ['Ubuntu-Bold.ttf'] };
  const css = n => { const f = FONTS.find(x => x[0] === n); return `'${n}',${f ? f[1] : 'sans-serif'}`; };
  const load = n => { try { if (CUSTOM[n] && document.fonts && !document.fonts.check('16px "' + n + '"')) return document.fonts.load('16px "' + n + '"'); } catch (e) {} return Promise.resolve(); };
  /* toutes les polices du dossier lib/fonts d'un coup (avant de dessiner du texte sur un canevas) */
  const loadAll = () => Promise.all(Object.keys(CUSTOM).map(load));
  /* PDF (jsPDF) : intègre les polices du dossier lib/fonts utilisées dans le SVG */
  async function embedFonts(doc, svg) {
    for (const n in CUSTOM) {
      if (svg.indexOf(n) < 0) continue;
      try { const u = new Uint8Array(await (await fetch('../lib/fonts/' + CUSTOM[n][0])).arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); doc.addFileToVFS(CUSTOM[n][0], btoa(bin)); doc.addFont(CUSTOM[n][0], n, 'normal'); } catch (e) { console.warn('police non intégrée', n, e); }
    }
  }
  window.AtelierFontList = { FONTS, CUSTOM, css, load, loadAll, embedFonts };
})();
