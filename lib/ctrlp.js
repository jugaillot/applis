/* Atelier — Ctrl+P = le bouton Imprimer / Exporter de l'appli (commun à toutes les applis, chargé par lib/help.js
   et directement par les applis qui n'ont pas help.js : Vidéo, Laser). Marche aussi dans un champ de saisie. */
(function () {
  'use strict';
  if (window.__ctrlP) return; window.__ctrlP = true;
  addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || (e.key !== 'p' && e.key !== 'P')) return;
    const b = document.querySelector('#bPrint, #printBtn, #bPdf') || document.querySelector('#bExp, #bDl');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (!b.disabled && !document.querySelector('dialog[open]')) b.click();
  }, true);
})();
