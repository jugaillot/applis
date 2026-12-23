<?php
/* À lancer par une tâche planifiée OVH (ligne de commande PHP), par exemple toutes les 15 minutes :
   php push_cron.php  — envoie les rappels Anglais dus. Refusé depuis le web. */
if (php_sapi_name() !== 'cli') { http_response_code(403); exit; }
$dir = getenv('ATELIER_DATA') ? getenv('ATELIER_DATA') : dirname(__DIR__) . '/atelier-data';
require __DIR__ . '/push.php';
echo 'rappels envoyés : ' . push_run() . "\n";
