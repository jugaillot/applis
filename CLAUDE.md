# La Suite — applis.rdutemps.fr

Suite d'applis web personnelles de Julien (duo artistique Rdutemps, La Réunion), pour remplacer son usage ciblé d'Adobe et ses outils de travail.
Dépôt GitHub `jugaillot/applis`. Hébergement OVH (mutualisé, PHP) : **déploiement automatique** (webhook GitHub → OVH, en ligne ~1 minute après chaque push ; vérifié le 14/11/2026). Plus besoin de cliquer sur « Déployer ».

## Façon de travailler avec Julien
- Répondre **en français**, brièvement. Pas de narration des étapes techniques ni de jargon : dire ce qui change pour lui.
- En cas de doute ergonomique ou technique, **poser la question (AskUserQuestion) avant de coder** plutôt que de partir sur une hypothèse.
- Après chaque changement : tester (Playwright), commit + push, puis résumer ce qui change et rappeler d'attendre ~1 minute puis de recharger l'appli deux fois (cache hors ligne). Ne plus demander de cliquer « Déployer ».
- Il travaille sur Windows (Firefox/Chrome) et sur un portable Android.

## Les applis (une page HTML autonome par dossier)
| Dossier | Nom affiché | Rôle |
|---|---|---|
| `vecto/` | Vecto | dessin vectoriel (Paper.js), vectorisation de photos (potrace en worker), ouverture PDF/AI/SVG |
| `paysage/` | Paysage insulaire | compositions en calques Dessin / Aquarelle pour découpe laser, format par défaut 40 × 50 cm ; même base de code que Vecto |
| `plan/` | CAD | dessin technique (lignes de commande type AutoCAD : les lettres tapées sont des commandes) |
| `riso/` | Riso | séparation des couleurs pour risographie (formats A3, A4, A5, 30 × 30 sur A3 avec limite, personnalisé) |
| `compil/` | PDF | assembler, annoter, modifier le texte d'un PDF, imposer (n par feuille, livret), imprimer, exporter |
| `photo/` | Photo | retouche (réglages, zones, gomme/tampon peints en direct une fois par image à l'écran, perspective, collage Ctrl+V dans la photo ; Ctrl+A avec un outil de zone = toute l'image) |
| `mise/` | Mise en page | affiches/flyers, cadres de texte chaînés, import PowerPoint et PDF |
| `dossiers/` | Dossiers | documents Markdown stockés dans le dépôt GitHub `jugaillot/dossiers` (voir le CLAUDE.md de ce dépôt) ; outil **Planning** = barre de temps (mois/semaine/jour) notée dans le texte par un commentaire invisible `<!--planning:{…}-->` ; tailles des tableaux (tirer les bords de la 1re ligne / 1re colonne) notées par `<!--tableau:{"c":[%],"r":[px]}-->` avant le tableau ; outil **Commentaire** (`mark.hl-com`, blocs `.cm-blk` regroupés ; tableaux, plannings, images seules et blocs de code entrent aussi dans le cadre grâce à un commentaire invisible `<!--com-->` placé juste avant : bouton Commentaire, case du panneau Planning, ou ajout automatique depuis une ligne du commentaire ; chaque zone se replie avec la flèche en haut à droite) ; outil **Saut de page** (commentaire invisible `<!--saut-->`, ligne pointillée dans l'éditeur, nouvelle page en PDF et Word) ; bouton **Aperçu avant export** (œil, en bas des outils : c'est la fenêtre normale de l'éditeur affichée en feuilles A4 et toujours modifiable (`pgPlugin`, `pgLayout` : blocs vides `pg-sp` intercalés pour que rien ne chevauche l'espace entre deux feuilles, `#pgOv` = page de titre / pieds de page) ; sans commentaires sauf case cochée, titre en « page de titre seule » ou « en tête du document », sauts de page, coupures approchées) ; le PDF s'imprime dans une **fenêtre à part** (un cadre caché ignorait les marges `@page`) ; couleur propre au document (`couleur` dans l'en-tête) |
| `envoyer/` | Envoyer un dessin | page mobile : photographier, redresser, (pré)vectoriser et envoyer vers un document Paysage/Vecto ouvert sur l'ordinateur, ou vers PDF, Dossiers, Photo, Mise en page, Riso (boîtes fixes `inbox-<appli>`, bandeau « photo reçue » via `lib/inbox.js` ; Dossiers insère l'image au curseur) |
| `cahier/` | Cahier | cahier numérique : pages à imprimer avec repères, photos redressées, feuilletage, planche, recherche, zone → autre appli |
| `laser/` | Laser | prépare un SVG (Vecto/Paysage) pour le graveur CO2 G-Weike (contrôleur Ruida) : couleur → découper/graver, vitesse, puissance, passes ; exporte un `.rd` (`laser/rd.js`, vérifié avec MeerK40t) à copier sur clé USB |
| `video/` | Vidéo | montage vidéo simple (< 2 min, réseaux sociaux) : import avec compression (MediaRecorder), plans sur ligne de temps, fondus, vitesse, cadrage, textes, images posées (PNG transparent), sons (une ligne dédiée), export MP4 en temps réel ; vidéos stockées sur le serveur en blobs (`putblob` par morceaux) |
| `zip/` | Zip | compresser / décompresser ; **« Ouvrir avec… »** envoie le contenu d'un zip vers une autre appli, en **un seul document** (PDF, Photo, Riso : `GROUP` dans `lib/drop.js`) ou **un document par fichier** |
| `bd/`, `civco/` | BD, Civco | collection de BD ; petit jeu coopératif |
| `index.html` | Accueil | rubriques Outils / Dessin / Projet / Perso, tuiles avec icône |

## Bibliothèques communes (`lib/`)
- `sync.js` — `AtelierSync` : enregistrement local (IndexedDB) + synchronisation serveur, fenêtre « Mes … » (`openDialog`) avec renommer ✎ et **historique des versions 🕘** (Ouvrir en copie / Revenir). Suit la version réellement ouverte (`seen`, `base`) : un contenu plus ancien ne peut plus écraser le serveur (il devient une copie « conflit »).
- `tabs.js` — onglets de documents (Vecto, Paysage, CAD, Riso, Mise en page ; Photo en mode `memory` : un onglet par ouverture, un lot reste ensemble ; PDF a ses propres onglets en mémoire dans `compil/index.html`, un par fichier ouvert via « Ouvrir… ») ; à la fermeture d'un document jamais enregistré, propose Enregistrer / Ne pas enregistrer / Annuler.
- `unsaved.js` — fenêtre « Enregistrer ? » + alerte du navigateur à la fermeture.
- `zoom.js` — outil Loupe (Z) et règle commune de la molette : **molette = défilement vertical, Alt + molette = zoom, Ctrl (ou Maj) + molette = horizontal**, pincement = zoom.
- `drop.js` — glisser-déposer de fichiers et fenêtre « Ouvrir avec quelle appli ? », transmission d'une appli à l'autre (`?ouvrir=1`), réception des fichiers ouverts depuis l'ordinateur, `AtelierNav` (une seule fenêtre).
- `inbox.js` — bandeau « 📷 photo reçue du portable » (boîte de réception par document).
- `rulers.js` — `AtelierRules` (Paysage, Vecto) : bouton Règles à côté de l'aperçu de la page, règles en haut et à droite, lignes repères tirées depuis les règles (enregistrées dans le document, `guides`), aimant et alignement au clic droit.
- `help.js` (aide + réglages, `AtelierHelp.init`), `pptx.js` (lecture PowerPoint), `fonts.css`, et les libs tierces (pdf.js 3.11, pdf-lib, Paper.js, jsPDF, svg2pdf, Toast UI, docx).

## Tronc commun : toujours le réutiliser
Avant de faire un bouton, un réglage ou un comportement dans une appli, regarder s'il existe déjà dans `lib/` (plein écran `lib/fs.js` avec le bouton rond en haut à droite, enregistrer/exporter `savebar.js`, onglets, glisser-déposer, zoom…) et l'utiliser plutôt que de le refaire : même bouton, même place, même comportement dans toutes les applis. Une nouvelle appli s'ajoute dans `HIDE` de `lib/fs.js`.

### Comportements communs à toutes les applis (dans `lib/`, ne pas refaire par appli)
- **Ctrl+P = bouton Imprimer / Exporter** de l'appli (`lib/help.js`, gestionnaire global qui cherche `#bPrint`, `#printBtn` ou `#bPdf`, même dans un champ de saisie). Une nouvelle appli avec un bouton d'impression doit utiliser l'un de ces identifiants, sans ajouter son propre gestionnaire Ctrl+P.
- Ctrl+S = Enregistrer (`savebar.js`), molette / zoom (`zoom.js`), plein écran (`fs.js`), bouton ⧉ Dupliquer dans les listes « Mes … » (`sync.js`).
- **Nouvelle fenêtre pour changer d'appli** (`lib/drop.js`, à charger dans toute nouvelle appli) : « La Suite », « Transférer vers… », glisser-déposer d'un fichier d'une autre appli, liens vers une autre appli → **nouvelle fenêtre**, l'appli en cours reste ouverte derrière (`AtelierNav.go(url)`, jamais `location.href` seul ; `{same:true}` pour changer sur place). Si une autre fenêtre montre déjà l'appli visée (détectée par `BroadcastChannel`), le fichier y arrive dans un **nouvel onglet** (message en bas de l'écran). Si le navigateur refuse la nouvelle fenêtre, et pour un fichier ouvert depuis l'ordinateur (double-clic, `launch_handler: focus-existing`, pas de geste de l'utilisateur), on change d'appli dans la fenêtre en cours : chaque appli **garde son travail en cours sur l'appareil** (`AtelierTabs`, ou `AtelierNav.keep` / `AtelierNav.store`) ; `AtelierNav.block` empêche de partir pendant un export. Pas de `launchQueue.setConsumer` dans une appli : la réception passe par `AtelierDrop.init({app, open, ready})`.
- **Glisser un élément sur un onglet** (`lib/tabs.js`, `A.dropItems(travailCible, index)` ; type de glisser `application/x-atelier-item`) : fait dans Photo (une photo ou la sélection de la bande passe dans un autre onglet) ; à reprendre pour toute appli à onglets qui contient des éléments déplaçables.
- **Bouton « + » coloré en tête de la barre d'outils** (`lib/tools.css`, classe `tool acc`, fond = couleur de l'appli) : premier bouton de la barre de gauche de chaque appli, il sert à **ajouter / ouvrir du contenu** (comme dans Vidéo). Une nouvelle appli à barre d'outils reçoit le même bouton, au même endroit ; `acc` est réservé à ce bouton (la Loupe de `zoom.js` l'ignore).
- **Bouton « Règles »** (`lib/rulers.js`, `AtelierRules.init`) : règles sur les bords + lignes repères tirées depuis les règles, dans Paysage, Vecto, Mise en page, Vidéo, CAD et Riso. Une appli sans Paper.js fournit un `view` maison (`zoom`, `projectToView`, `viewToProject`), `frame`, `mount`, `unit`, `poll:true` ; les lignes sont rangées dans le document (`guides`/`setGuides`/`changed` fournis par l'appli). Toute nouvelle appli à zone de travail graphique doit l'avoir.
- **Outils et options d'outil** (`lib/optbar.js`, `AtelierOptBar.init`) : la barre de gauche ne contient que des **outils / actions** (un seul picto par outil) ; les **détails et options d'un outil** (angles, miroirs, taille, tolérance…) s'affichent dans une **barre d'options en haut de la zone de travail** quand on choisit l'outil (Échap ou un autre outil la ferme). Le panneau **Propriétés** à droite ne garde que les **réglages de l'objet ou du document sélectionné** (valeurs, curseurs, couleurs, listes), jamais d'action ponctuelle comme « tourner de 90° ». Fait : outil **Rotation** (⟲ 90°, ⟳ 90°, miroir ↔, miroir ↕) dans Photo, Vecto, Paysage, Mise en page (et PDF pour les pages) ; Dossiers a déjà sa barre en haut (Liste…). Fait aussi dans CAD (barre en haut pendant une commande : nom, ortho/polaire/accrochage, types d'accrochage) ; Riso, Mise en page, Photo, Vecto, Paysage ont déjà leur barre du haut ; Vidéo garde les réglages d'un plan dans Propriétés (réglages d'objet). À reprendre pour toute nouvelle action ou option d'outil, et à migrer au fil de l'eau pour les options encore dans les propriétés.
- **Bas de la barre d'outils** : le bouton **Aperçu** (même icône partout : feuille + œil, `#bPreview`, Vecto, Paysage, Riso, Dossiers) et le bouton **Règles** (`lib/rulers.js`, `rg-bot` / `rg-row`) se rangent **en bas** de la barre, côte à côte quand les deux existent. Dossiers : l'aperçu ne remplace que la zone centrale (`#view`) et les options d'export (page de titre seule / titre en tête, en-tête, pied de page, commentaires) sont toujours dans le bloc « Export et partage » des propriétés (réglages gardés dans `atelierDossiers.expo`, repris par l'aperçu et l'export PDF).
- **Styles de texte** (`lib/styles.js`) : liste commune à tous les documents d'une appli, synchronisée avec le serveur (`AtelierStyles.get/set`, document « reglages.styles-… », table `REGL` de `lib/sync.js`), avec créer / renommer / dupliquer / supprimer et « Attribuer à tous les textes » ; un texte lié suit son style. Faite dans Mise en page (`S.doc.styles`) et Vidéo (`TSTY`) ; à reprendre pour tout nouveau texte stylé.
- **Souris** : Espace maintenu = **main de déplacement temporaire** (curseur main ouverte, fermée quand on glisse) dans toutes les applis à zone de travail : Vecto, Paysage, CAD, Mise en page en propre ; Photo et Riso via `AtelierZoom.init({spaceHand:true})` (`lib/zoom.js`). Au survol d'un objet qu'on peut déplacer à la souris (texte, image…) : main ouverte, main fermée en glissant (fait dans Vidéo). Toute nouvelle appli reprend ces comportements.
- **Page d'accueil** (`lib/recent.js`, `AtelierRecent.init({app, openDocs, isEmpty})`) : quand une appli est ouverte directement et qu'il n'y a rien à reprendre (`isEmpty()` vrai, pas d'ouverture de fichier en cours), une **page** (même style que la liste de Dossiers, pas une fenêtre) propose les **récents** + les documents **du serveur** + « Tous mes documents… » + « + Nouveau document ». Elle attend la 1re synchro pour lister le serveur. Elle apparaît dès que le travail en cours est repris, pour qu'on ne voie pas un document « Sans titre » vide (vérifié dans toutes les applis : Vecto, Paysage, CAD, Riso, PDF, Photo, Mise en page, Vidéo, Laser). Rien ne s'affiche s'il n'y a aucun document. Toute nouvelle appli fournit `isEmpty`. Cahier et Dossiers gardent leur propre accueil.
- **En-tête commun** (`lib/help.js`, `lib/recent.js`) : **« ☰ Répertoire »** (à côté de « Fichiers récents ») ouvre à tout moment la page d'accueil des documents (récents + serveur, bouton Fermer) sans fermer ce qui est ouvert ; **↻ « Relancer l'appli »** (à gauche de la roue crantée) = fermer puis rouvrir l'appli : propose d'**enregistrer** les documents jamais enregistrés (`AtelierTabs.unsaved/saveTab`), **synchronise** avant de partir (`AtelierSync.syncNow`, ou `window.__relaunchSync` pour Dossiers), puis recharge avec la nouvelle version en rouvrant les documents (`AtelierNav.go(…, {replace:true})` les écrit sur l'appareil) ; la **roue crantée** contient « Accès GitHub… » dans toutes les applis (ouvre le dialogue de Dossiers, `window.openGithubSetup` ou `/dossiers/?acces=1`). Dossiers a son propre « Répertoire » (liste des dossiers). Toute nouvelle appli reprend ces trois boutons.
- **Mot d'état d'enregistrement** : « Synchronisé » (jamais « À jour »), « Synchronisation… » en cours, « n en attente », « Hors connexion » — pareil dans toutes les applis, y compris Dossiers (qui passe par GitHub).
- Toute nouvelle règle de ce genre : l'ajouter ici et dans `lib/`, jamais dans une seule appli.

## Serveur
- `api.php` : documents (`list`, `get`, `put` avec contrôle de version `base`, blobs), **versions** (`versions`, `getver` ; 30 par document), **boîte de réception** (`inbox_put` par morceaux de 700 Ko, `inbox_list`, `inbox_get`, `inbox_del`, `inbox_all`, `inbox_diag`). Données hors du web dans `ATELIER_DATA` (`../atelier-data`).
- `gate.php` + `.htaccess` : tout passe par la connexion (`login.php`), sauf `p/` (pages publiques) et `icons/`.
- `sw.js` : cache hors ligne. **Incrémenter `VERSION` (atelier-vNNN) à chaque changement** et ajouter tout nouveau fichier à `PRECACHE`.
- `manifest.webmanifest` : appli installable, associations de fichiers (pdf, images, svg/ai/eps, pptx, md/txt, dxf → accueil qui demande l'appli), raccourci « Envoyer un dessin ».

## Pièges déjà rencontrés (à ne pas refaire)
- **PHP OVH en 32 bits** : pas de `(int)` sur des millisecondes (dates en 1969) → `floor(microtime(true)*1000)` / `(float)`.
- Un avertissement PHP affiché avant la réponse force un code 200 : `display_errors` est coupé dans `api.php`, et le client vérifie `{ok:true}` dans la réponse, pas seulement `r.ok`.
- Taille des requêtes limitée chez OVH → envois découpés en morceaux.
- Un élément avec `display:flex` en style inline ignore l'attribut `hidden` : utiliser `style.display`.
- Erreurs « ResizeObserver loop » : ignorées par le gestionnaire d'erreurs de démarrage des applis.
- Paper.js : copier une forme dans l'espace page avec `clone()` puis `transform(parent.globalMatrix)` ; `hitTest` avec `curves:true` pour les formes sans contour.
- Canvas : remettre `setTransform(1,0,0,1,0,0)` avant de composer (certaines fonctions laissent une transformation).
- PDF (compil) : regrouper les morceaux de texte d'une même ligne **sans franchir les grands blancs** (colonnes de tableau).

## Tester
- Pages statiques : `python3 -m http.server` dans le dépôt ; avec l'API : `ATELIER_DATA=<dossier temporaire> php -S localhost:PORT -t .`.
- Playwright (Chromium préinstallé : `require('playwright')`), captures d'écran pour vérifier visuellement. Pas de Firefox disponible pour les tests.

## Git
- Messages de commit en français : `<Appli> : <ce qui change>`.
- Pied de commit (obligatoire) : `Co-Authored-By: Claude …` + `Claude-Session: …` tels que fournis par la session.

## Enregistrer / Exporter (communs : `lib/savebar.js`, `AtelierSaveBar.init`)
Vecto, Paysage, CAD, Riso, Mise en page, Photo, PDF (et Laser pour l'enregistrement) ont les mêmes deux boutons :
- **Enregistrer** (Ctrl+S) : si le document vient du serveur (ou y est déjà), il y est enregistré. Sinon, la 1re fois : choix « écraser le fichier d'origine » (PDF et Photo, quand le navigateur a gardé le fichier) / « enregistrer sur le serveur » / « télécharger un fichier » ; le choix est gardé jusqu'à la fermeture du document (clé = objet du document, `key()`).
- **Exporter…** : choix du format (PDF, SVG, DXF, IDML… propres à l'appli, + **Images JPG** automatiquement quand l'appli fournit `pdf()`), définition + estimation du poids ; la destination se choisit dans la fenêtre « Enregistrer sous ». JPG : 1 page = 1 fichier, plusieurs = ZIP ou un fichier par page.
- **Plusieurs fichiers séparés** : toujours proposer le dossier (`AtelierSaveBar.pickDir()` juste après le clic, puis `downloadEach(fichiers, dossier)`, qui n'écrase aucun fichier ; sans `showDirectoryPicker` : téléchargements).
Une nouvelle appli : charger `lib/savebar.js` et appeler `AtelierSaveBar.init({...})` en fin de page.
Enregistrement automatique des changements une fois sur le serveur : Paysage, Mise en page, Cahier (et BD, Civco, Dossiers) tout de suite ; Vecto, CAD, Riso, Laser, Photo, PDF après le premier enregistrement.
L'aide de chaque appli affiche l'espace utilisé (`api.php?a=usage`) et propose « Nettoyer l'historique ».
