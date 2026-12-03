/* Bibliothèque de styles commune à tous les documents d'une appli (gardée sur l'appareil).
   AtelierStyles.get('mise') → { id: {name, …réglages} } · AtelierStyles.set('mise', obj) · AtelierStyles.id() → nouvel identifiant */
(function () {
  const K = a => 'atelier.styles.' + a;
  window.AtelierStyles = {
    get(app) { try { return JSON.parse(localStorage.getItem(K(app)) || '{}') || {}; } catch (e) { return {}; } },
    set(app, o) { try { localStorage.setItem(K(app), JSON.stringify(o)); } catch (e) {} },
    id() { return 's' + Math.random().toString(36).slice(2, 8); }
  };
})();
