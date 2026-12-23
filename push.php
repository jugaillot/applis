<?php
/* Rappels Anglais : notifications « push » envoyées par le serveur (sans contenu : le texte vient de sw.js).
   Utilisé par api.php (abonnement, test) et par push_cron.php (envoi à l'heure choisie). */
function b64u($s) { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function push_dir() { global $dir; return $dir; }
function vapid_keys() {
  $f = push_dir() . '/vapid.json';
  $j = is_file($f) ? json_decode(@file_get_contents($f), true) : null;
  if (is_array($j) && !empty($j['pem']) && !empty($j['pub'])) return $j;
  $k = openssl_pkey_new(array('curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC));
  if (!$k) return null;
  openssl_pkey_export($k, $pem); $d = openssl_pkey_get_details($k);
  $x = str_pad($d['ec']['x'], 32, "\0", STR_PAD_LEFT); $y = str_pad($d['ec']['y'], 32, "\0", STR_PAD_LEFT);
  $j = array('pem' => $pem, 'pub' => b64u("\x04" . $x . $y));
  file_put_contents($f, json_encode($j)); @chmod($f, 0600);
  return $j;
}
function der_to_raw($der) {   // signature ECDSA DER -> r || s (64 octets)
  $o = 2; if (ord($der[1]) & 0x80) $o += ord($der[1]) & 0x7f;
  $rl = ord($der[$o + 1]); $r = substr($der, $o + 2, $rl); $o += 2 + $rl;
  $sl = ord($der[$o + 1]); $s = substr($der, $o + 2, $sl);
  $r = ltrim($r, "\0"); $s = ltrim($s, "\0");
  return str_pad($r, 32, "\0", STR_PAD_LEFT) . str_pad($s, 32, "\0", STR_PAD_LEFT);
}
function vapid_jwt($endpoint, $keys) {
  $p = parse_url($endpoint); $aud = $p['scheme'] . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '');
  $data = b64u(json_encode(array('typ' => 'JWT', 'alg' => 'ES256'))) . '.' . b64u(json_encode(array('aud' => $aud, 'exp' => time() + 43200, 'sub' => 'mailto:rappels@rdutemps.fr')));
  openssl_sign($data, $sig, $keys['pem'], OPENSSL_ALGO_SHA256);
  return $data . '.' . b64u(der_to_raw($sig));
}
/* envoie un push vide ; renvoie le code HTTP (201 = accepté, 404 / 410 = abonnement mort) */
function push_send($endpoint) {
  $keys = vapid_keys(); if (!$keys) return 0;
  $ch = curl_init($endpoint);
  curl_setopt_array($ch, array(CURLOPT_POST => true, CURLOPT_POSTFIELDS => '', CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
    CURLOPT_HTTPHEADER => array('Authorization: vapid t=' . vapid_jwt($endpoint, $keys) . ', k=' . $keys['pub'], 'TTL: 7200', 'Urgency: normal', 'Content-Length: 0')));
  curl_exec($ch); $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  return $code;
}
function subs_read() { $f = push_dir() . '/push.json'; $j = is_file($f) ? json_decode(@file_get_contents($f), true) : null; return is_array($j) ? $j : array(); }
function subs_write($j) { file_put_contents(push_dir() . '/push.json', json_encode($j, JSON_UNESCAPED_UNICODE), LOCK_EX); }
/* avancement du jour d'un joueur (document synchronisé reglages.anglais) : secondes et objectif en minutes */
function player_today($pid, $day) {
  $f = push_dir() . '/docs/reglages.anglais.json'; $j = is_file($f) ? json_decode(@file_get_contents($f), true) : null;
  if (is_string($j)) $j = json_decode($j, true);
  if (!is_array($j) || empty($j['players'])) return null;
  foreach ($j['players'] as $p) if (isset($p['id']) && $p['id'] === $pid) {
    return array('sec' => isset($p['time'][$day]) ? (float) $p['time'][$day] : 0, 'goal' => isset($p['goal']['d']) ? (float) $p['goal']['d'] : 0);
  }
  return null;
}
/* passe sur tous les abonnements : envoie ce qui est dû (appelé par push_cron.php) */
function push_run() {
  $subs = subs_read(); $sent = 0; $changed = false;
  foreach ($subs as $k => &$s) {
    if (empty($s['on']) || empty($s['times'])) continue;
    try { $tz = new DateTimeZone(!empty($s['tz']) ? $s['tz'] : 'UTC'); } catch (Exception $e) { $tz = new DateTimeZone('UTC'); }
    $now = new DateTime('now', $tz); $day = $now->format('Y-m-d'); $nm = (int) $now->format('H') * 60 + (int) $now->format('i');
    if (!isset($s['sent']) || !is_array($s['sent'])) $s['sent'] = array();
    foreach ($s['sent'] as $sk => $_) if (strpos($sk, $day) !== 0) { unset($s['sent'][$sk]); $changed = true; }
    foreach ($s['times'] as $t) {
      if (!preg_match('/^(\d{1,2}):(\d{2})$/', $t, $m)) continue;
      $tm = (int) $m[1] * 60 + (int) $m[2]; $key = $day . ' ' . $t;
      if ($nm < $tm || $nm - $tm > 120 || isset($s['sent'][$key])) continue;
      $s['sent'][$key] = 1; $changed = true;
      if (!empty($s['player'])) { $pt = player_today($s['player'], $day); if ($pt && $pt['goal'] > 0 && $pt['sec'] >= $pt['goal'] * 60) continue; }   // objectif du jour déjà atteint : pas de rappel
      $code = push_send($s['endpoint']); $sent++;
      if ($code === 404 || $code === 410) { $s['dead'] = 1; break; }
    }
  }
  unset($s);
  foreach ($subs as $k => $s) if (!empty($s['dead'])) { unset($subs[$k]); $changed = true; }
  if ($changed) subs_write($subs);
  file_put_contents(push_dir() . '/push-cron.txt', (string) time());
  return $sent;
}
