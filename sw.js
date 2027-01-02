/* Atelier — fonctionnement hors connexion.
   Pages : réseau d'abord (pour avoir la dernière version), copie locale si pas de connexion.
   Scripts de l'atelier : réseau d'abord aussi. Grosses bibliothèques et polices : copie locale d'abord. */
const VERSION = 'atelier-v1002';
const PRECACHE = [
  '/', '/riso/', '/vecto/', '/compil/', '/compil/ecoute.js', '/plan/', '/photo/', '/dossiers/','/dossiers/diapo.js', '/paysage/', '/planches/', '/civco/', '/chemin/', '/chemin/contenu.json', '/mise/', '/bd/','/retro/','/retro/play.html','/retro/manifest.webmanifest','/veille/','/veille/manifest.webmanifest','/financement/','/anglais/','/anglais/manifest.webmanifest','/anglais/contenu.json','/anglais/extra.js','/anglais/extra2.js','/anglais/extra3.js','/video/', '/quizz-postures/', '/quizz-postures/manifest.webmanifest', '/quizz-postures/postures-1.json', '/quizz-postures/postures-2.json', '/quizz-postures/postures-3.json', '/quizz-postures/postures-4.json', '/icons/quizz-postures-icon-192.png', '/icons/quizz-postures-icon-512.png', '/icons/quizz-postures-icon-maskable-512.png', '/cahier/', '/laser/', '/laser/rd.js', '/zip/', '/lib/fflate.min.js', '/open/', '/bd/series.json', '/bd/manifest.webmanifest','/icons/bd-icon-192.png','/icons/file-zip.png','/icons/file-zip-32.png','/icons/file-zip-48.png','/icons/file-zip-64.png','/icons/file-zip-128.png',
  '/vecto/potrace-worker.js', '/lib/sync.js','/lib/ctrlp.js','/lib/pageresize.js','/lib/fontlist.js','/lib/opentype.min.js','/lib/textframe.js','/lib/tabs.js', '/lib/help.js', '/lib/fs.js', '/lib/styles.js', '/lib/drop.js', '/lib/print.js', '/lib/pptx.js', '/lib/idml.js', '/lib/save.js', '/lib/optbar.js', '/lib/recent.js', '/lib/zoom.js','/lib/rulers.js','/lib/brush.js','/lib/persp.js','/lib/selexport.js','/lib/vp/00-communes.js','/lib/vp/01-defaultinks.js','/lib/vp/02-abort.js','/lib/vp/03-fitview.js','/lib/vp/04-hitleaf.js','/lib/vp/05-settool.js','/lib/vp/06-altcopyready.js','/lib/vp/07-seldrag.js','/lib/vp/08-chamfer.js','/lib/vp/09-bkclearpreview.js','/lib/vp/10-bkexact.js','/lib/vp/11-bkschedule.js','/lib/vp/12-bkwarm.js','/lib/vp/13-setrotmode.js','/lib/vp/14-ctowner.js','/lib/vp/15-ctlater.js','/lib/vp/16-erpatherpreview.js','/lib/vp/17-pfsync.js','/lib/vp/18-stroketoshape.js','/lib/vp/19-buildvx.js','/lib/vp/20-openrevec.js','/lib/vp/21-dooffset.js', '/lib/mpanel.js','/lib/colorpop.js','/lib/savebar.js', '/lib/unsaved.js', '/lib/inbox.js', '/envoyer/',
  '/lib/paper-core.min.js', '/lib/clipper.js', '/lib/jspdf.umd.min.js', '/lib/svg2pdf.umd.min.js',
  '/lib/pdf.min.js', '/lib/pdf.worker.min.js', '/lib/pdf-lib.min.js',
  '/lib/toastui-editor-all.min.js', '/lib/toastui-editor.css', '/lib/docx.iife.js', '/lib/fonts.css', '/lib/fonts/OldNewspaperTypes.ttf', '/lib/fonts/SuperNormal.ttf', '/lib/fonts/HeyOctober.ttf', '/lib/fonts/CardenioModern-Bold.ttf', '/lib/fonts/Ubuntu-Medium.ttf', '/lib/fonts/Ubuntu-Bold.ttf', '/lib/fonts/pt-serif-latin-400-normal.woff2', '/lib/fonts/pt-serif-latin-700-normal.woff2', '/lib/fonts/pt-serif-latin-400-italic.woff2', '/lib/fonts/pt-serif-latin-700-italic.woff2', '/lib/fonts/playfair-display-latin-400-italic.woff2', '/lib/fonts/playfair-display-latin-700-italic.woff2', '/lib/fonts/unifrakturmaguntia-latin-400-normal.woff2', '/lib/tools.css', '/lib/fonts/bebas-neue-latin-400-normal.woff2', '/lib/fonts/anton-latin-400-normal.woff2', '/lib/fonts/oswald-latin-400-normal.woff2', '/lib/fonts/oswald-latin-700-normal.woff2', '/lib/fonts/playfair-display-latin-400-normal.woff2', '/lib/fonts/playfair-display-latin-700-normal.woff2', '/lib/fonts/abril-fatface-latin-400-normal.woff2', '/lib/fonts/lobster-latin-400-normal.woff2', '/lib/fonts/pacifico-latin-400-normal.woff2', '/lib/fonts/dancing-script-latin-400-normal.woff2', '/lib/fonts/dancing-script-latin-700-normal.woff2', '/lib/fonts/caveat-latin-400-normal.woff2', '/lib/fonts/caveat-latin-700-normal.woff2', '/lib/fonts/permanent-marker-latin-400-normal.woff2', '/lib/fonts/bangers-latin-400-normal.woff2', '/lib/fonts/righteous-latin-400-normal.woff2', '/lib/fonts/cinzel-latin-400-normal.woff2', '/lib/fonts/cinzel-latin-700-normal.woff2', '/lib/fonts/special-elite-latin-400-normal.woff2', '/lib/fonts/shrikhand-latin-400-normal.woff2', '/lib/fonts/press-start-2p-latin-400-normal.woff2', '/lib/fonts/amatic-sc-latin-400-normal.woff2', '/lib/fonts/amatic-sc-latin-700-normal.woff2', '/lib/fonts/archivo-black-latin-400-normal.woff2', '/lib/fonts-titres.css',
  '/lib/fonts/dm-serif-display-latin-400-italic.woff2', '/lib/fonts/dm-serif-display-latin-400-normal.woff2', '/lib/fonts/fraunces-latin-400-italic.woff2', '/lib/fonts/fraunces-latin-400-normal.woff2', '/lib/fonts/fraunces-latin-700-italic.woff2', '/lib/fonts/fraunces-latin-700-normal.woff2', '/lib/fonts/ibm-plex-sans-latin-400-italic.woff2', '/lib/fonts/ibm-plex-sans-latin-400-normal.woff2', '/lib/fonts/ibm-plex-sans-latin-700-italic.woff2', '/lib/fonts/ibm-plex-sans-latin-700-normal.woff2', '/lib/fonts/inter-latin-400-italic.woff2', '/lib/fonts/inter-latin-400-normal.woff2', '/lib/fonts/inter-latin-700-italic.woff2', '/lib/fonts/inter-latin-700-normal.woff2', '/lib/fonts/space-grotesk-latin-400-normal.woff2', '/lib/fonts/space-grotesk-latin-700-normal.woff2', '/lib/fonts/syne-latin-400-normal.woff2', '/lib/fonts/syne-latin-700-normal.woff2', '/lib/fonts/work-sans-latin-400-italic.woff2', '/lib/fonts/work-sans-latin-400-normal.woff2', '/lib/fonts/work-sans-latin-700-italic.woff2', '/lib/fonts/work-sans-latin-700-normal.woff2',
  '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all(PRECACHE.map(async url => {
      try {
        const res = await fetch(url, { credentials: 'include', cache: 'reload' });
        if (res.ok) await cache.put(url, res);
      } catch (e) { /* on réessaiera au prochain passage */ }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function keyFor(req) {
  const u = new URL(req.url);
  let path = u.pathname;
  if (path.endsWith('/index.html')) path = path.slice(0, -10);
  return path;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/api.php') return; // la synchronisation passe toujours par le réseau
  if (url.pathname.startsWith('/p/') || url.pathname === '/login.php') return; // pages publiques et connexion : toujours le réseau
  const key = keyFor(req);
  const isPage = req.mode === 'navigate' || req.destination === 'document';

  if (isPage) {
    // pages : la requête du navigateur telle quelle (le plus sûr), la copie locale seulement si le réseau ne répond pas
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej(new Error('délai')), 10000))]);
        if (res && res.ok && res.type === 'basic' && !res.redirected) cache.put(key, res.clone());
        return res;
      } catch (e) {
        const hit = await cache.match(key) || await cache.match(key + '/');
        return hit || new Response('<!doctype html><meta charset="utf-8"><title>Hors connexion</title><body style="font:15px system-ui;padding:40px">Cette page n’a pas encore été ouverte avec une connexion sur cet appareil. <a href="/">Retour</a></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  // grosses bibliothèques et polices (elles ne changent pas) : copie locale d'abord
  const stable = /\/retro\/(jsdos|ejs)\/|\/lib\/fonts\/|\.min\.(js|css)$|\/lib\/(pdf\.worker\.min|docx\.iife|clipper)\.js$|\.woff2$|\/icons\//.test(url.pathname);
  if (stable) {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const hit = await cache.match(key);
      const update = fetch(req).then(res => { if (res.ok && !res.redirected) cache.put(key, res.clone()); return res; }).catch(() => null);
      if (hit) { event.waitUntil(update); return hit; }
      const res = await update;
      return res || new Response('', { status: 504 });
    })());
    return;
  }
  // le reste (scripts de l'atelier, réglages…) : toujours la dernière version, copie locale seulement hors connexion
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(req, { signal: ctrl.signal, cache: 'no-cache' });
      clearTimeout(t);
      if (res.ok && !res.redirected) cache.put(key, res.clone());
      return res;
    } catch (e) {
      const hit = await cache.match(key);
      return hit || new Response('', { status: 504 });
    }
  })());
});

/* Rappels Anglais (notifications push envoyées par le serveur, sans contenu) */
self.addEventListener('push', event => {
  event.waitUntil(self.registration.showNotification('🇬🇧 Anglais', {
    body: 'C’est l’heure de ta séance d’anglais !',
    icon: '/icons/anglais-icon-192.png', badge: '/icons/anglais-icon-192.png', tag: 'anglais-rappel', renotify: true
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if (c.url.indexOf('/anglais/') >= 0 && 'focus' in c) return c.focus(); }
    return clients.openWindow('/anglais/');
  })());
});
