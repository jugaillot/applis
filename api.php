<?php
/* Atelier — stockage des projets sur le serveur.
   Les données sont rangées HORS du dossier du site (../atelier-data), pour que les
   mises à jour automatiques depuis GitHub ne les touchent jamais.
   L'accès est protégé par le même mot de passe que le reste de l'atelier (.htaccess). */
header('Cache-Control: no-store');
@ini_set('display_errors', '0');// un avertissement affiché casserait les réponses JSON (et leur code d'erreur)
$dir = getenv('ATELIER_DATA') ? getenv('ATELIER_DATA') : dirname(__DIR__) . '/atelier-data';
foreach (array($dir, $dir . '/docs', $dir . '/blobs') as $d) { if (!is_dir($d)) @mkdir($d, 0700, true); }
if (!is_dir($dir . '/docs')) out(500, array('error' => 'dossier de stockage impossible à créer'));

function out($code, $data) { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
function okid($s) { return is_string($s) && preg_match('/^[A-Za-z0-9._-]{1,120}$/', $s); }
// en millisecondes ; nombre à virgule : sur un PHP 32 bits, un entier déborde (dates en 1969)
function now_ms() { return floor(microtime(true) * 1000); }

$lock = fopen($dir . '/.lock', 'c');
function idx_parse($f) { if (!is_file($f)) return null; $j = json_decode(@file_get_contents($f), true); return is_array($j) ? $j : null; }
function idx_read() { global $dir; $f = $dir . '/index.json'; $j = idx_parse($f);
  if ($j === null && is_file($f)) { $j = idx_parse($dir . '/index.bak.json'); }   // index abîmé (disque plein…) : on reprend la copie précédente
  if ($j === null) $j = array(); if (!isset($j['docs'])) $j['docs'] = array(); if (!isset($j['blobs'])) $j['blobs'] = array(); return $j; }
function idx_write($j) { global $dir; $tmp = $dir . '/index.json.tmp'; $str = json_encode($j, JSON_UNESCAPED_UNICODE);
  $n = @file_put_contents($tmp, $str);
  /* disque plein : on n'écrase JAMAIS l'index avec un fichier incomplet */
  if ($n === false || $n !== strlen($str)) { @unlink($tmp); header('Content-Type: application/json; charset=utf-8'); http_response_code(507); echo json_encode(array('error' => 'espace disque insuffisant sur le serveur')); exit; }
  if (idx_parse($dir . '/index.json') !== null) @copy($dir . '/index.json', $dir . '/index.bak.json');
  rename($tmp, $dir . '/index.json'); }

// historique : les 10 versions les plus récentes + la dernière de chaque mois pour les plus anciennes
function prune_versions($vd, $vi) {
  usort($vi, function ($a, $b) { return ((float) $a['updated'] < (float) $b['updated']) ? -1 : 1; });
  $n = count($vi); $keep = array(); $months = array();
  for ($i = $n - 1; $i >= 0; $i--) {
    if ($n - 1 - $i < 10) { $keep[$i] = 1; continue; }
    $m = date('Y-m', (int) floor(((float) $vi[$i]['updated']) / 1000));
    if (!isset($months[$m])) { $months[$m] = 1; $keep[$i] = 1; }
  }
  $out = array();
  foreach ($vi as $i => $v) { if (isset($keep[$i])) $out[] = $v; else @unlink($vd . '/' . $v['rev'] . '.json'); }
  return $out;
}
$a = isset($_GET['a']) ? $_GET['a'] : '';
$id = isset($_GET['id']) ? $_GET['id'] : '';
if ($a === 'me') {   // nom de la personne connectée (pour l'ordre des applis de l'accueil)
  $sess = function_exists('atelier_session') ? atelier_session() : null;
  out(200, array('ok' => true, 'user' => $sess ? (string) $sess[0] : ''));
}

/* Veille : le serveur va chercher un flux RSS / Atom (le navigateur ne peut pas, les sites l'interdisent).
   Garde-fous : http(s) seulement, adresses privées / locales refusées (même après une redirection), 2 Mo maximum. */
if ($a === 'trad') {   // traduction en français d'un court texte (titre + résumé d'un article)
  $q = isset($_POST['q']) ? (string) $_POST['q'] : '';
  $q = function_exists('mb_substr') ? mb_substr($q, 0, 1500, 'UTF-8') : substr($q, 0, 1500);
  if (trim($q) === '') out(400, array('error' => 'texte vide'));
  $ch = curl_init('https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=fr&dt=t&q=' . rawurlencode($q));
  curl_setopt_array($ch, array(CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'));
  $r = curl_exec($ch); $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  $j = ($r !== false && $code === 200) ? json_decode($r, true) : null;
  if (!is_array($j) || !isset($j[0]) || !is_array($j[0])) out(502, array('error' => 'traduction indisponible'));
  $t = ''; foreach ($j[0] as $seg) { if (is_array($seg) && isset($seg[0])) $t .= $seg[0]; }
  $lang = isset($j[2]) ? (string) $j[2] : '';
  out(200, array('ok' => true, 'fr' => $t, 'lang' => $lang));
}
if ($a === 'isbn') {   // titre d'un livre à partir de son code-barres (sites fixes, cherchés depuis le serveur)
  $e = preg_replace('/[^0-9Xx]/', '', isset($_GET['e']) ? $_GET['e'] : '');
  if (strlen($e) < 8 || strlen($e) > 14) out(400, array('error' => 'code invalide'));
  if (!function_exists('curl_init')) out(501, array('error' => 'curl indisponible sur le serveur'));
  $get = function ($u, $json) {
    $ch = curl_init($u);
    curl_setopt_array($ch, array(CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_ENCODING => '',
      CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      CURLOPT_HTTPHEADER => array('Accept-Language: fr-FR,fr;q=0.9,en;q=0.5')));
    $r = curl_exec($ch); $c = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    if ($r === false || $c < 200 || $c >= 300) return null;
    return $json ? json_decode($r, true) : $r;
  };
  $titre = '';
  $g = $get('https://www.googleapis.com/books/v1/volumes?q=isbn:' . $e, true);
  if (is_array($g) && !empty($g['items'][0]['volumeInfo']['title'])) {
    $v = $g['items'][0]['volumeInfo'];
    $titre = $v['title'] . (!empty($v['subtitle']) ? ' – ' . $v['subtitle'] : '') . (!empty($v['authors']) ? ' — ' . implode(', ', $v['authors']) : '');
  }
  if ($titre === '') {
    $o = $get('https://openlibrary.org/api/books?bibkeys=ISBN:' . $e . '&format=json&jscmd=data', true);
    if (is_array($o) && !empty($o['ISBN:' . $e]['title'])) {
      $v = $o['ISBN:' . $e]; $au = array(); if (!empty($v['authors'])) foreach ($v['authors'] as $x) $au[] = $x['name'];
      $titre = $v['title'] . ($au ? ' — ' . implode(', ', $au) : '');
    }
  }
  if ($titre === '') {
    $x = $get('https://catalogue.bnf.fr/api/SRU?version=1.2&operation=searchRetrieve&query=' . rawurlencode('bib.isbn all "' . $e . '"') . '&recordSchema=dublincore&maximumRecords=1', false);
    if ($x && preg_match('/<dc:title>([^<]+)<\/dc:title>/', $x, $m)) {
      $titre = trim(preg_replace('/\s*\[.*?\]\s*/', ' ', html_entity_decode($m[1], ENT_QUOTES | ENT_HTML5, 'UTF-8')));
      if (preg_match('/<dc:creator>([^<]+)<\/dc:creator>/', $x, $c)) $titre .= ' — ' . preg_replace('/\s*\(.*$/', '', html_entity_decode($c[1], ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    }
  }
  $cands = array();
  if ($titre === '') {   // dernier recours : ce que montre un moteur de recherche pour ce code (on garde plusieurs titres)
    foreach (array('https://html.duckduckgo.com/html/?kl=fr-fr&q=', 'https://www.bing.com/search?setlang=fr&q=') as $mu) {
      $h = $get($mu . rawurlencode($e . ' bd livre'), false);
      if (!$h) continue;
      $d = new DOMDocument(); @$d->loadHTML('<?xml encoding="UTF-8">' . $h, LIBXML_NOERROR | LIBXML_NOWARNING | LIBXML_NONET);
      $xp = new DOMXPath($d);
      foreach ($xp->query('//a[contains(@class,"result__a")]|//li[contains(@class,"b_algo")]//h2') as $n) {
        $t = trim(preg_replace('/\s+/u', ' ', $n->textContent));
        if ($t === '' || strlen($t) >= 200) continue;
        $c = trim(preg_replace('/\s+[-–|·]\s+(?:[\p{L}0-9.]+\s?){1,3}$/u', '', $t) ?: $t);
        if (preg_match('/^(?:fnac|amazon|babelio|decitre|bedetheque|bédéthèque|cultura|furet|leclerc)/iu', $c)) $c = $t;
        if (!in_array($c, $cands, true)) $cands[] = $c;
        if (count($cands) >= 8) break 2;
      }
    }
    if ($cands) $titre = $cands[0];
  }
  out(200, array('ok' => true, 'titre' => $titre !== '' ? $titre : null, 'titres' => $cands));
}
if ($a === 'rss' || $a === 'art') {
  $u = isset($_GET['url']) ? trim($_GET['url']) : '';
  if (!function_exists('curl_init')) out(501, array('error' => 'curl indisponible sur le serveur'));
  $allowLocal = getenv('ATELIER_RSS_LOCAL') === '1';   // pour les tests seulement
  $body = ''; $ctype = 'text/xml';
  for ($hop = 0; $hop < 4; $hop++) {
    $p = parse_url($u);
    $sch = $p && isset($p['scheme']) ? strtolower($p['scheme']) : '';
    if (!$p || !isset($p['host']) || ($sch !== 'http' && $sch !== 'https')) out(400, array('error' => 'adresse invalide'));
    $host = $p['host']; $port = isset($p['port']) ? (int) $p['port'] : ($sch === 'https' ? 443 : 80);
    $ips = filter_var($host, FILTER_VALIDATE_IP) ? array($host) : @gethostbynamel($host);
    if (!$ips) out(502, array('error' => 'site introuvable'));
    foreach ($ips as $ip) {
      if (!$allowLocal && !filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) out(400, array('error' => 'adresse refusée'));
    }
    $buf = ''; $big = false;
    $ch = curl_init($u);
    curl_setopt_array($ch, array(
      CURLOPT_FOLLOWLOCATION => false, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 6,
      CURLOPT_RESOLVE => array($host . ':' . $port . ':' . $ips[0]),   // on se connecte à l'adresse vérifiée
      CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', CURLOPT_ENCODING => '',
      CURLOPT_HTTPHEADER => array($a === 'art' ? 'Accept: text/html,application/xhtml+xml;q=0.9,*/*;q=0.5' : 'Accept: application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5', 'Accept-Language: fr,en;q=0.8'),
      CURLOPT_WRITEFUNCTION => function ($c, $d) use (&$buf, &$big) { $buf .= $d; if (strlen($buf) > 2097152) { $big = true; return 0; } return strlen($d); },
    ));
    $ok = curl_exec($ch); $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); $ct = (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    $loc = (string) curl_getinfo($ch, CURLINFO_REDIRECT_URL); curl_close($ch);
    if ($big) out(413, array('error' => 'flux trop gros'));
    if ($code >= 300 && $code < 400 && $loc !== '') { $u = $loc; continue; }
    if ($ok === false || $code < 200 || $code >= 300) out(502, array('error' => 'le site ne répond pas (' . $code . ')'));
    $body = $buf; if ($ct !== '') $ctype = $ct; break;
  }
  if ($body === '') out(502, array('error' => 'flux vide'));
  if ($a === 'art') {   // texte lisible de l'article : paragraphes et intertitres
    $enc = 'UTF-8';
    if (preg_match('/charset=([\w-]+)/i', (string) $ctype, $m) || preg_match('/<meta[^>]+charset=["\']?([\w-]+)/i', substr($body, 0, 4096), $m)) $enc = strtoupper($m[1]);
    if ($enc !== 'UTF-8' && function_exists('mb_convert_encoding')) { $c = @mb_convert_encoding($body, 'UTF-8', $enc); if ($c !== false) $body = $c; }
    $d = new DOMDocument(); @$d->loadHTML('<?xml encoding="UTF-8">' . $body, LIBXML_NOERROR | LIBXML_NOWARNING | LIBXML_NONET);
    $img = ''; foreach ($d->getElementsByTagName('meta') as $mt) { if ($mt->getAttribute('property') === 'og:image' && $mt->getAttribute('content') !== '') { $img = $mt->getAttribute('content'); break; } }
    $kill = array(); foreach (array('script', 'style', 'nav', 'header', 'footer', 'aside', 'form', 'noscript', 'iframe', 'svg', 'button') as $tg) { foreach ($d->getElementsByTagName($tg) as $n) $kill[] = $n; }
    foreach ($kill as $n) { if ($n->parentNode) $n->parentNode->removeChild($n); }
    $best = null; $bs = 0;
    foreach (array('article', 'main', 'div', 'section') as $tg) {
      foreach ($d->getElementsByTagName($tg) as $n) {
        $sc = 0; foreach ($n->childNodes as $c) { if ($c->nodeType === 1 && $c->nodeName === 'p') $sc += min(strlen(trim($c->textContent)), 600); }
        if ($tg === 'article') $sc = (int) ($sc * 1.3);
        if ($sc > $bs) { $bs = $sc; $best = $n; }
      }
    }
    $blocks = array(); $tot = 0;
    if ($best) {
      $xp = new DOMXPath($d);
      // l'article est parfois coupé en plusieurs blocs (publicités, liste découpée) : on remonte
      // tant que le bloc parent contient nettement plus de paragraphes que le bloc choisi
      $ptx = function ($n) use ($xp) { $s = 0; foreach ($xp->query('.//p', $n) as $p) $s += min(strlen(trim($p->textContent)), 600); return $s; };
      $cs = $ptx($best);
      for ($up = 0; $up < 5; $up++) {
        $par = $best->parentNode;
        if (!$par || $par->nodeType !== 1 || in_array($par->nodeName, array('body', 'html'), true)) break;
        $ps = $ptx($par);
        if ($ps > $cs * 1.15 && $ps < $cs * 6) { $best = $par; $cs = $ps; } else break;
      }
      $noise = '/comment|related|similar|share|newsletter|sidebar|widget|menu|breadcrumb|promo|advert|\bads?\b|subscribe|author|social|popular/i';
      foreach ($xp->query('.//p|.//h2|.//h3|.//h4|.//blockquote|.//li', $best) as $n) {
        $skip = false;
        for ($an = $n; $an && $an !== $best->parentNode && $an->nodeType === 1; $an = $an->parentNode) {
          if ($an !== $best && $noise && preg_match($noise, $an->getAttribute('class') . ' ' . $an->getAttribute('id'))) { $skip = true; break; }
        }
        if ($skip) continue;
        $t = trim(preg_replace('/\s+/u', ' ', $n->textContent));
        $h = in_array($n->nodeName, array('h2', 'h3', 'h4'), true);
        if ($t === '' || (!$h && strlen($t) < 30) || ($h && strlen($t) > 160)) continue;
        if ($n->nodeName === 'li' && strlen($t) < 60) continue;
        $blocks[] = array('t' => $h ? 'h' : 'p', 'x' => $t); $tot += strlen($t);
        if ($tot > 40000 || count($blocks) >= 150) break;
      }
    }
    if (count($blocks) < 2) out(422, array('error' => 'article illisible'));
    // images de l'article (galerie en bas de la page de lecture)
    $imgs = array();
    if ($best) {
      $pu = parse_url($u); $origin = $pu['scheme'] . '://' . $pu['host'] . (isset($pu['port']) ? ':' . $pu['port'] : '');
      $dirp = isset($pu['path']) ? preg_replace('#/[^/]*$#', '/', $pu['path']) : '/';
      foreach ($best->getElementsByTagName('img') as $im) {
        $src = '';
        $ss = $im->getAttribute('srcset') ?: $im->getAttribute('data-srcset');
        if ($ss !== '') { $bw = 0; foreach (explode(',', $ss) as $part) { $pp = preg_split('/\s+/', trim($part)); if (!empty($pp[0])) { $w = isset($pp[1]) ? (int) $pp[1] : 0; if ($w >= $bw) { $bw = $w; $src = $pp[0]; } } } }
        if ($src === '') foreach (array('data-src', 'data-lazy-src', 'data-original', 'src') as $at) { $v = $im->getAttribute($at); if ($v !== '' && strpos($v, 'data:') !== 0) { $src = $v; break; } }
        if ($src === '' || strpos($src, 'data:') === 0) continue;
        $w = (int) $im->getAttribute('width'); $h = (int) $im->getAttribute('height');
        if (($w && $w < 150) || ($h && $h < 100)) continue;
        if (preg_match('/\.svg(\?|$)|gravatar|avatar|emoji|logo|icon|pixel|spacer|sprite|loading/i', $src)) continue;
        if (strpos($src, '//') === 0) $src = $pu['scheme'] . ':' . $src;
        elseif ($src[0] === '/') $src = $origin . $src;
        elseif (!preg_match('#^https?://#i', $src)) $src = $origin . $dirp . $src;
        if (!preg_match('#^https?://#i', $src)) continue;
        $k = preg_replace('/-\d+x\d+(?=\.\w+(\?|$))/', '', preg_replace('/[?#].*$/', '', $src));
        if (isset($imgs[$k])) continue;
        $alt = trim(preg_replace('/\s+/u', ' ', $im->getAttribute('alt')));
        $imgs[$k] = array('u' => $src, 'a' => substr($alt, 0, 160));
        if (count($imgs) >= 24) break;
      }
    }
    out(200, array('ok' => true, 'blocks' => $blocks, 'img' => $img, 'imgs' => array_values($imgs)));
  }
  header('Content-Type: text/xml'); echo $body; exit;   // l'encodage est lu dans le flux lui-même par l'appli
}

/* Rappels Anglais (notifications push) */
if (strpos($a, 'push_') === 0) {
  require_once __DIR__ . '/push.php';
  if ($a === 'push_key') { $k = vapid_keys(); if (!$k) out(500, array('error' => 'openssl indisponible')); $t = is_file($dir . '/push-cron.txt') ? (int) file_get_contents($dir . '/push-cron.txt') : 0; out(200, array('key' => $k['pub'], 'cron' => $t)); }
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, array('error' => 'POST attendu'));
  $b = json_decode(file_get_contents('php://input'), true); if (!is_array($b)) out(400, array('error' => 'requête illisible'));
  $ep = isset($b['endpoint']) ? (string) $b['endpoint'] : ''; if (!preg_match('#^https://#', $ep) || strlen($ep) > 1000) out(400, array('error' => 'abonnement invalide'));
  flock($lock, LOCK_EX); $subs = subs_read(); $id = md5($ep);
  if ($a === 'push_sub') {
    $times = array(); foreach ((isset($b['times']) && is_array($b['times']) ? $b['times'] : array()) as $t) { if (is_string($t) && preg_match('/^\d{1,2}:\d{2}$/', $t) && count($times) < 12) $times[] = $t; }
    $old = isset($subs[$id]) ? $subs[$id] : array();
    $subs[$id] = array('endpoint' => $ep, 'tz' => isset($b['tz']) ? substr((string) $b['tz'], 0, 60) : 'UTC', 'times' => $times, 'player' => isset($b['player']) ? substr((string) $b['player'], 0, 40) : '', 'on' => !empty($b['on']), 'sent' => isset($old['sent']) ? $old['sent'] : array());
    subs_write($subs); flock($lock, LOCK_UN); out(200, array('ok' => true));
  }
  if ($a === 'push_off') { unset($subs[$id]); subs_write($subs); flock($lock, LOCK_UN); out(200, array('ok' => true)); }
  flock($lock, LOCK_UN);
  if ($a === 'push_test') { $c = push_send($ep); out(200, array('ok' => $c >= 200 && $c < 300, 'code' => $c)); }
  out(400, array('error' => 'action inconnue'));
}

if ($a === 'list') {
  flock($lock, LOCK_SH); $j = idx_read(); flock($lock, LOCK_UN);
  out(200, array('now' => now_ms(), 'docs' => (object) $j['docs'], 'blobs' => (object) $j['blobs']));
}

if ($a === 'get') {
  if (!okid($id)) out(400, array('error' => 'identifiant invalide'));
  $f = $dir . '/docs/' . $id . '.json';
  if (!is_file($f)) out(404, array('error' => 'introuvable'));
  flock($lock, LOCK_SH); $j = idx_read(); flock($lock, LOCK_UN);
  $m = isset($j['docs'][$id]) ? $j['docs'][$id] : array();
  header('Content-Type: application/json; charset=utf-8');
  header('X-Rev: ' . (isset($m['rev']) ? $m['rev'] : 0));
  readfile($f); exit;
}

if ($a === 'put' && $_SERVER['REQUEST_METHOD'] === 'POST') {
  if (!okid($id)) out(400, array('error' => 'identifiant invalide'));
  $body = file_get_contents('php://input');
  if ($body === false || $body === '') out(400, array('error' => 'contenu vide'));
  $base = isset($_GET['base']) ? (int) $_GET['base'] : 0;
  $force = !empty($_GET['force']);
  flock($lock, LOCK_EX);
  $j = idx_read();
  $cur = isset($j['docs'][$id]) ? $j['docs'][$id] : null;
  $rev = $cur ? (int) $cur['rev'] : 0;
  if ($cur && empty($cur['deleted']) && !$force && $base !== $rev) { flock($lock, LOCK_UN); out(409, array('error' => 'conflit', 'rev' => $rev, 'updated' => $cur['updated'], 'dev' => isset($cur['dev']) ? $cur['dev'] : '')); }
  // historique : on garde la version remplacée quand un autre appareil écrit par-dessus, quand on revient à une
  // ancienne version, et au moins une toutes les 15 minutes (10 dernières + 1 par mois pour les plus anciennes)
  $dev = isset($_GET['dev']) ? substr(preg_replace('/[^A-Za-z0-9]/', '', $_GET['dev']), 0, 20) : '';
  $f = $dir . '/docs/' . $id . '.json';
  if ($cur && empty($cur['deleted']) && is_file($f)) {
    $vd = $dir . '/versions/' . $id; if (!is_dir($vd)) @mkdir($vd, 0700, true);
    $vi = is_file($vd . '/index.json') ? json_decode(file_get_contents($vd . '/index.json'), true) : array(); if (!is_array($vi)) $vi = array();
    $lastAt = 0; foreach ($vi as $v) $lastAt = max($lastAt, (float) $v['saved']);
    $prevDev = isset($cur['dev']) ? $cur['dev'] : '';
    if (!empty($_GET['keep']) || ($dev !== '' && $prevDev !== '' && $dev !== $prevDev) || now_ms() - $lastAt > 30 * 60 * 1000) {
      @copy($f, $vd . '/' . $rev . '.json');
      $vi[] = array('rev' => $rev, 'updated' => (float) $cur['updated'], 'dev' => $prevDev, 'size' => (int) $cur['size'], 'saved' => now_ms());
      $vi = prune_versions($vd, $vi);
      file_put_contents($vd . '/index.json', json_encode($vi));
    }
  }
  file_put_contents($f, $body);
  $meta = array(
    'app' => isset($_GET['app']) ? substr($_GET['app'], 0, 40) : '',
    'name' => isset($_GET['name']) ? (function_exists('mb_substr') ? mb_substr($_GET['name'], 0, 200) : substr($_GET['name'], 0, 200)) : $id,
    'rev' => $rev + 1, 'updated' => now_ms(), 'size' => strlen($body), 'dev' => $dev
  );
  $j['docs'][$id] = $meta; idx_write($j); flock($lock, LOCK_UN);
  out(200, $meta);
}

if ($a === 'del' && $_SERVER['REQUEST_METHOD'] === 'POST') {
  if (!okid($id)) out(400, array('error' => 'identifiant invalide'));
  flock($lock, LOCK_EX);
  $j = idx_read();
  $cur = isset($j['docs'][$id]) ? $j['docs'][$id] : array('app' => '', 'name' => $id, 'rev' => 0);
  @unlink($dir . '/docs/' . $id . '.json');
  $cur['deleted'] = true; $cur['rev'] = (int) $cur['rev'] + 1; $cur['updated'] = now_ms(); $cur['size'] = 0;
  $j['docs'][$id] = $cur; idx_write($j); flock($lock, LOCK_UN);
  out(200, $cur);
}

if ($a === 'putblob' && $_SERVER['REQUEST_METHOD'] === 'POST') {
  if (!okid($id)) out(400, array('error' => 'identifiant invalide'));
  // envoi en morceaux (up = identifiant d'envoi, part / of) : les hébergeurs limitent la taille d'une requête
  $up = isset($_GET['up']) ? preg_replace('/[^a-z0-9]/', '', substr($_GET['up'], 0, 20)) : '';
  $part = isset($_GET['part']) ? (int) $_GET['part'] : 0; $of = isset($_GET['of']) ? (int) $_GET['of'] : 1;
  $dest = $dir . '/blobs/' . $id;
  if ($up !== '' && $of > 1) {
    $tmp = $dest . '.up-' . $up; if ($part === 0) @unlink($tmp);
    $in = fopen('php://input', 'rb'); $o = fopen($tmp, 'ab'); if (!$o) out(500, array('error' => 'écriture impossible sur le serveur'));
    $n = stream_copy_to_stream($in, $o); fclose($o); fclose($in);
    if ($part < $of - 1) out(200, array('ok' => true, 'part' => $part));
    @unlink($dest); if (!@rename($tmp, $dest)) out(500, array('error' => 'écriture impossible sur le serveur'));
    $n = filesize($dest);
  } else {
    $in = fopen('php://input', 'rb'); $o = fopen($dest, 'wb'); $n = stream_copy_to_stream($in, $o); fclose($o); fclose($in);
  }
  flock($lock, LOCK_EX); $j = idx_read();
  $j['blobs'][$id] = array('size' => $n, 'type' => isset($_GET['type']) ? substr($_GET['type'], 0, 60) : '', 'updated' => now_ms());
  idx_write($j); flock($lock, LOCK_UN);
  out(200, $j['blobs'][$id]);
}

if ($a === 'getblob') {
  if (!okid($id)) out(400, array('error' => 'identifiant invalide'));
  $f = $dir . '/blobs/' . $id;
  if (!is_file($f)) out(404, array('error' => 'introuvable'));
  flock($lock, LOCK_SH); $j = idx_read(); flock($lock, LOCK_UN);
  $t = isset($j['blobs'][$id]['type']) && $j['blobs'][$id]['type'] ? $j['blobs'][$id]['type'] : 'application/octet-stream';
  header('Content-Type: ' . $t); header('Content-Length: ' . filesize($f));
  while (ob_get_level()) @ob_end_clean();
  $h = fopen($f, 'rb'); while (!feof($h)) { echo fread($h, 262144); flush(); } fclose($h); exit;
}

if ($a === 'versions') {
  if (!okid($id)) out(400, array('error' => 'identifiant invalide'));
  $vf = $dir . '/versions/' . $id . '/index.json';
  $vi = is_file($vf) ? json_decode(file_get_contents($vf), true) : array();
  out(200, array('items' => is_array($vi) ? $vi : array()));
}
if ($a === 'getver') {
  $v = isset($_GET['v']) ? (int) $_GET['v'] : -1;
  if (!okid($id) || $v < 0) out(400, array('error' => 'identifiant invalide'));
  $p = $dir . '/versions/' . $id . '/' . $v . '.json'; if (!is_file($p)) out(404, array('error' => 'introuvable'));
  header('Content-Type: application/json; charset=utf-8'); while (ob_get_level()) @ob_end_clean(); header('Content-Length: ' . filesize($p)); $h = fopen($p, 'rb'); if ($h) { while (!feof($h)) { echo fread($h, 262144); flush(); } fclose($h); } exit;
}

/* boîte de réception d'un document : photos envoyées depuis le portable (« Envoyer un dessin ») */
function inbox_dir($id) { global $dir; return $dir . '/inbox/' . $id; }
if ($a === 'inbox_put' && $_SERVER['REQUEST_METHOD'] === 'POST') {
  if (!okid($id)) out(400, array('error' => 'identifiant invalide'));
  $d = inbox_dir($id); if (!is_dir($d)) @mkdir($d, 0700, true);
  if (!is_dir($d) || !is_writable($d)) out(500, array('error' => 'dossier de réception impossible à créer sur le serveur'));
  $t = isset($_GET['type']) ? $_GET['type'] : 'image/jpeg';
  $ext = $t === 'image/png' ? 'png' : ($t === 'application/pdf' ? 'pdf' : 'jpg');
  $body = file_get_contents('php://input');
  $n = ($body === false) ? 0 : strlen($body);
  if ($n < 1) out(400, array('error' => 'envoi vide ou trop lourd pour le serveur (' . ini_get('post_max_size') . ' au plus)'));
  // envoi en plusieurs morceaux (les hébergeurs limitent la taille d'une requête) : up = identifiant, part / of
  $up = isset($_GET['up']) ? preg_replace('/[^a-z0-9]/', '', substr($_GET['up'], 0, 20)) : '';
  $part = isset($_GET['part']) ? (int) $_GET['part'] : 0; $of = isset($_GET['of']) ? (int) $_GET['of'] : 1;
  if ($up !== '' && $of > 1) {
    $tmp = $d . '/.up-' . $up; if ($part === 0) @unlink($tmp);
    if (@file_put_contents($tmp, $body, FILE_APPEND) === false) out(500, array('error' => 'écriture impossible sur le serveur'));
    if ($part < $of - 1) out(200, array('ok' => true, 'part' => $part));
    $body = file_get_contents($tmp); @unlink($tmp); $n = strlen($body);
  }
  if ($n < 100) out(400, array('error' => 'image vide'));
  $f = sprintf('%.0f', microtime(true) * 1000) . '-' . substr(md5(uniqid('', true)), 0, 6) . '.' . $ext;
  if (@file_put_contents($d . '/' . $f, $body) !== $n) { @unlink($d . '/' . $f); out(500, array('error' => 'écriture impossible sur le serveur')); }
  $name = isset($_GET['name']) ? preg_replace('/[^\p{L}\p{N} ._-]/u', '', substr($_GET['name'], 0, 80)) : '';
  if ($name !== '') file_put_contents($d . '/' . $f . '.name', $name);
  if (isset($_GET['vx']) && strlen($_GET['vx']) < 4000 && json_decode($_GET['vx']) !== null) file_put_contents($d . '/' . $f . '.vx', $_GET['vx']);
  out(200, array('ok' => true, 'f' => $f, 'size' => $n));
}
if ($a === 'inbox_list') {
  if (!okid($id)) out(400, array('error' => 'identifiant invalide'));
  $d = inbox_dir($id); $l = array();
  if (is_dir($d)) foreach (scandir($d) as $f) { if (!preg_match('/^\d+-[a-f0-9]+\.(jpg|png|pdf)$/', $f)) continue; $nf = $d . '/' . $f . '.name'; $vf = $d . '/' . $f . '.vx';
    $l[] = array('f' => $f, 'size' => filesize($d . '/' . $f), 'at' => (float) $f, 'name' => is_file($nf) ? file_get_contents($nf) : '', 'vx' => is_file($vf) ? json_decode(file_get_contents($vf)) : null); }
  out(200, array('items' => $l));
}
if ($a === 'inbox_diag') {
  $b = $dir . '/inbox'; $o = array('dir' => is_dir($b), 'writable' => is_dir($b) ? is_writable($b) : is_writable($dir), 'post_max_size' => ini_get('post_max_size'), 'upload_max_filesize' => ini_get('upload_max_filesize'), 'php' => PHP_VERSION, 'int' => PHP_INT_SIZE, 'items' => array());
  if (is_dir($b)) foreach (scandir($b) as $d) { if ($d[0] === '.') continue; $o['items'][$d] = is_dir($b . '/' . $d) ? array_values(array_diff(scandir($b . '/' . $d), array('.', '..'))) : 'fichier'; }
  out(200, $o);
}
if ($a === 'inbox_all') {
  // tous les documents qui ont des envois en attente (pour proposer une photo envoyée vers un autre document)
  flock($lock, LOCK_SH); $j = idx_read(); flock($lock, LOCK_UN); $o = array(); $base = $dir . '/inbox';
  if (is_dir($base)) foreach (scandir($base) as $d) { if (!okid($d) || !is_dir($base . '/' . $d)) continue; $n = 0;
    foreach (scandir($base . '/' . $d) as $f) if (preg_match('/^\d+-[a-f0-9]+\.(jpg|png|pdf)$/', $f)) $n++;
    if ($n) $o[$d] = array('n' => $n, 'app' => isset($j['docs'][$d]['app']) ? $j['docs'][$d]['app'] : (strpos($d, 'inbox-') === 0 ? substr($d, 6) : ''), 'name' => isset($j['docs'][$d]['name']) ? $j['docs'][$d]['name'] : $d); }
  out(200, array('docs' => (object) $o));
}
if ($a === 'inbox_get') {
  $f = isset($_GET['f']) ? $_GET['f'] : '';
  if (!okid($id) || !preg_match('/^\d+-[a-f0-9]+\.(jpg|png|pdf)$/', $f)) out(400, array('error' => 'identifiant invalide'));
  $p = inbox_dir($id) . '/' . $f; if (!is_file($p)) out(404, array('error' => 'introuvable'));
  header('Content-Type: ' . (substr($f, -3) === 'png' ? 'image/png' : (substr($f, -3) === 'pdf' ? 'application/pdf' : 'image/jpeg'))); readfile($p); exit;
}
if ($a === 'inbox_del' && $_SERVER['REQUEST_METHOD'] === 'POST') {
  $f = isset($_GET['f']) ? $_GET['f'] : '';
  if (!okid($id) || !preg_match('/^\d+-[a-f0-9]+\.(jpg|png|pdf)$/', $f)) out(400, array('error' => 'identifiant invalide'));
  $p = inbox_dir($id) . '/' . $f; @unlink($p); @unlink($p . '.name'); @unlink($p . '.vx'); @rmdir(inbox_dir($id));
  out(200, array('ok' => true));
}

if ($a === 'prune' && $_SERVER['REQUEST_METHOD'] === 'POST') {
  // nettoie l'historique de tous les documents selon la règle ci-dessus
  flock($lock, LOCK_EX); $freed = 0; $base = $dir . '/versions';
  if (is_dir($base)) foreach (scandir($base) as $d) { if (!okid($d) || !is_file($base . '/' . $d . '/index.json')) continue;
    $vd = $base . '/' . $d; $vi = json_decode(file_get_contents($vd . '/index.json'), true); if (!is_array($vi)) continue;
    $before = 0; foreach (glob($vd . '/*.json') ?: array() as $f) $before += filesize($f);
    $vi = prune_versions($vd, $vi); file_put_contents($vd . '/index.json', json_encode($vi));
    $after = 0; foreach (glob($vd . '/*.json') ?: array() as $f) $after += filesize($f); $freed += $before - $after; }
  flock($lock, LOCK_UN);
  out(200, array('ok' => true, 'freed' => $freed));
}
if ($a === 'usage') {
  // espace utilisé sur le serveur, par type (documents, images/fichiers, historique, boîte de réception)
  function dsize($d) { $n = 0; if (!is_dir($d)) return $n; $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($d, FilesystemIterator::SKIP_DOTS)); foreach ($it as $f) if ($f->isFile()) $n += (float) $f->getSize(); return $n; }
  flock($lock, LOCK_SH); $j = idx_read(); flock($lock, LOCK_UN); $apps = array();
  foreach ($j['docs'] as $d) { if (!empty($d['deleted'])) continue; $k = isset($d['app']) && $d['app'] ? $d['app'] : 'autre'; if (!isset($apps[$k])) $apps[$k] = array('n' => 0, 'size' => 0); $apps[$k]['n']++; $apps[$k]['size'] += (float) (isset($d['size']) ? $d['size'] : 0); }
  out(200, array('docs' => dsize($dir . '/docs'), 'blobs' => dsize($dir . '/blobs'), 'versions' => dsize($dir . '/versions'), 'inbox' => dsize($dir . '/inbox'), 'apps' => (object) $apps));
}

out(400, array('error' => 'action inconnue'));
