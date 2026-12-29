<?php
// =============================================================================
// Live-Präsentation: Zwischenstation zwischen iPad (baukasten.html) und Zuschauern (live.html)
// =============================================================================
// Ein Raum ist ein Ordner mit kleinen Dateien, eine pro Wert (Blatt, Ausschnitt, Handschrift, Zeiger, Bilder).
// Jede Änderung bekommt eine laufende Nummer. Zuschauer fragen «was ist neu seit Nummer N?» und warten kurz, falls nichts da ist.
//   POST ?a=neu                    → { raum, schluessel }        schluessel: nur wer ihn hat, darf schreiben
//   POST ?a=schreiben&raum=…       { schluessel, werte: { name: Wert oder null } } → { zuschauer }
//   POST ?a=ende&raum=…            { schluessel }                löscht den Raum
//   GET  ?a=lesen&raum=…&seit=N&ich=…  → { seit, werte } oder 404, wenn es den Raum nicht (mehr) gibt
// Nach DAUER ohne neuen Wert ist ein Raum nicht mehr abrufbar; gelöscht wird er beim nächsten Aufruf.
// Die Ordner liegen im Zwischenspeicher des Servers, ausserhalb der Website.

declare(strict_types=1);
const AN = false;   // zurzeit ausgeschaltet, siehe README «Live teilen»
const DAUER = 3 * 3600, RAEUME = 40, WERT_MAX = 6000000, RAUM_MAX = 40000000, WARTEN = 8.0, WARTENDE = 5;
const ZEICHEN = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';   // ohne 0 O 1 I L
const NAME = '/^(blatt|sicht|zeiger|strich|hand:(blatt|\d{1,3})|bild:[a-z0-9]{10})$/';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
if (!AN) { http_response_code(410); echo '{"fehler":"aus"}'; exit; }

function antwort(array $x, int $code = 200): never { http_response_code($code); echo json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function basis(): string {
    $d = sys_get_temp_dir() . '/live-' . substr(md5(__DIR__), 0, 12);
    if (!is_dir($d) && !@mkdir($d, 0700) && !is_dir($d)) antwort(['fehler' => 'speicher'], 500);
    return $d;
}
function weg(string $d): void { foreach (glob($d . '/*') ?: [] as $f) @unlink($f); @rmdir($d); }
function frisch(string $d): bool { clearstatcache(); $t = @filemtime($d . '/index'); return $t !== false && $t > time() - DAUER; }
function aufraeumen(): int { $n = 0; foreach (glob(basis() . '/*', GLOB_ONLYDIR) ?: [] as $d) { if (frisch($d)) $n++; else weg($d); } return $n; }
function raum(): string {
    $r = (string)($_GET['raum'] ?? '');
    if (!preg_match('/^[' . ZEICHEN . ']{6}$/', $r)) antwort(['fehler' => 'raum'], 404);
    $d = basis() . '/' . $r; if (!frisch($d)) { if (is_dir($d)) weg($d); antwort(['fehler' => 'raum'], 404); }
    return $d;
}
function datei(string $d, string $name): string { return $d . '/w-' . str_replace(':', '_', $name); }
function eingabe(): array {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_LIVE'] ?? '') !== '1') antwort(['fehler' => 'anfrage'], 400);   // eigener Kopf: fremde Seiten können nicht hierher schreiben
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > WERT_MAX + 1000000) antwort(['fehler' => 'gross'], 413);
    $x = json_decode((string)file_get_contents('php://input'), true); return is_array($x) ? $x : [];
}
function pruefen(array $index, array $x): void { if (!hash_equals($index['schluessel'], hash('sha256', (string)($x['schluessel'] ?? '')))) antwort(['fehler' => 'schluessel'], 403); }

switch ($_GET['a'] ?? '') {
case 'neu':
    eingabe(); if (aufraeumen() >= RAEUME) antwort(['fehler' => 'voll'], 503);
    do { $r = ''; for ($i = 0; $i < 6; $i++) $r .= ZEICHEN[random_int(0, strlen(ZEICHEN) - 1)]; } while (!@mkdir(basis() . '/' . $r, 0700));
    $s = bin2hex(random_bytes(16));
    file_put_contents(basis() . "/$r/index", json_encode(['schluessel' => hash('sha256', $s), 'nr' => 0, 'werte' => new stdClass]));
    antwort(['raum' => $r, 'schluessel' => $s]);

case 'schreiben':
    $x = eingabe(); $d = raum(); $h = fopen($d . '/index', 'r+'); flock($h, LOCK_EX);
    $index = json_decode((string)stream_get_contents($h), true); pruefen($index, $x);
    foreach (is_array($x['werte'] ?? null) ? $x['werte'] : [] as $name => $wert) {
        if (!preg_match(NAME, (string)$name)) antwort(['fehler' => 'name'], 400);
        $text = json_encode($wert, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); if (strlen($text) > WERT_MAX) antwort(['fehler' => 'gross'], 413);
        $index['gross'][$name] = strlen($text); if (array_sum($index['gross']) > RAUM_MAX) antwort(['fehler' => 'gross'], 413);
        file_put_contents(datei($d, $name), $text); $index['werte'][$name] = ++$index['nr'];
    }
    $text = json_encode($index); rewind($h); fwrite($h, $text); ftruncate($h, strlen($text)); fflush($h); touch($d . '/index'); flock($h, LOCK_UN);
    $n = 0; foreach (glob($d . '/z-*') ?: [] as $z) if (@filemtime($z) > time() - 20) $n++;
    antwort(['zuschauer' => $n]);

case 'ende':
    $x = eingabe(); $d = raum(); pruefen(json_decode((string)file_get_contents($d . '/index'), true), $x); weg($d); antwort(['ok' => true]);

case 'lesen':
    $d = raum(); $seit = max(0, (int)($_GET['seit'] ?? 0)); $ich = (string)($_GET['ich'] ?? '');
    if (preg_match('/^[a-z0-9]{10}$/', $ich) && (is_file("$d/z-$ich") || count(glob("$d/z-*") ?: []) < 100)) @touch("$d/z-$ich");
    $platz = null;   // nur wenige Anfragen dürfen warten, damit der Server frei bleibt. Die übrigen fragen einfach öfter.
    for ($i = 0; $i < WARTENDE && !$platz; $i++) { $p = @fopen("$d/p-$i", 'c'); if ($p && flock($p, LOCK_EX | LOCK_NB)) $platz = $p; }
    $bis = microtime(true) + ($platz ? WARTEN : 0);
    while (true) {
        $h = @fopen($d . '/index', 'r'); if (!$h) antwort(['fehler' => 'raum'], 404);
        flock($h, LOCK_SH); $index = json_decode((string)stream_get_contents($h), true); $neu = [];
        if ($index['nr'] > $seit) foreach ($index['werte'] as $name => $nr) if ($nr > $seit) $neu[] = json_encode((string)$name) . ':' . file_get_contents(datei($d, (string)$name));
        flock($h, LOCK_UN); fclose($h);
        if ($neu || $index['nr'] < $seit || microtime(true) >= $bis) { echo '{"seit":' . $index['nr'] . ',"wartet":' . ($platz ? 'true' : 'false') . ',"werte":{' . implode(',', $neu) . '}}'; exit; }
        usleep(40000);
    }
}
antwort(['fehler' => 'anfrage'], 400);
