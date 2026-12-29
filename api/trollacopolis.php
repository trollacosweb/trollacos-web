<?php
/*
 * Trollacópolis - la ciudad que vive sola. 1 hora real = 1 día en la ciudad (1 turno = 1 hora de la ciudad = 150 s reales).
 * No hay cron: cada vez que alguien entra se simulan de golpe los turnos que han pasado (con tope).
 *   GET  ?accion=estado                          -> todo lo que necesita el mapa
 *   POST ?accion=alcalde {nombre, codigo, impuestos, p_policia, p_mant, p_bomberos, p_sanidad} -> solo el alcalde (administrador)
 * Motor portado de _fuentes/trollacopolis/simulador/sim.js (mismas reglas).
 */
require __DIR__ . '/comun.php';
require __DIR__ . '/correo.php';

const SEG_TURNO = 150;
const TOPE_TURNOS = 24 * 48;      // como mucho 48 días de recuperación de golpe
$FCIUDAD = "$DIR/trollacopolis.php";
$accion = $_GET['accion'] ?? '';
$post = $_SERVER['REQUEST_METHOD'] === 'POST';

$SERV = ['policia' => 'Policía', 'mant' => 'Mantenimiento', 'bomberos' => 'Bomberos', 'sanidad' => 'Sanitarios'];
$SITIO = ['policia' => 'comisaria', 'mant' => 'mant', 'bomberos' => 'bomberos', 'sanidad' => 'salud', 'bar' => 'bar', 'rest' => 'rest', 'gym' => 'gym', 'tienda' => 'tienda', 'oficina' => 'oficinas', 'granja' => 'granja'];
$NOMBRES = ['Paco','Lola','Nacho','Marta','Rober','Inés','Toni','Sara','Kike','Nuria','Javi','Elena','Dani','Rocío','Fer','Laura','Rubén','Alba','Sergio','Clara','Iker','Paula','Hugo','Irene','Mario','Lucía','Óscar','Noa','Adri','Vega','Luis','Carla','Pablo','Eva','Jorge','Ana'];
$OFICIOS = [['policia',4],['mant',3],['bomberos',3],['sanidad',3],['bar',2],['rest',2],['gym',1],['tienda',3],['oficina',6],['granja',5],['parado',4]];

function r() { return mt_rand() / mt_getrandmax(); }
function cl($v, $a = 0, $b = 100) { return max($a, min($b, $v)); }

function ciudad_nueva() {
    global $NOMBRES, $OFICIOS, $SERV;
    $V = []; $n = 0;
    foreach ($OFICIOS as [$of, $c]) for ($i = 0; $i < $c; $i++) {
        $x = r() * 100; $orden = $x < 40 ? 'limpio' : ($x < 55 ? 'glitch' : 'libre');
        $v = vecino($NOMBRES[$n++ % count($NOMBRES)], $of, $orden, false);
        if (isset($SERV[$of])) $v['ini'] = [8, 16, 0][$i % 3];
        $V[] = $v;
    }
    for ($i = 0; $i < 6; $i++) $V[] = vecino('Secuaz ' . ($i + 1), 'secuaz', 'glitch', true);
    foreach ($V as $i => &$v) { $v['id'] = $i; $v['casa'] = $v['secuaz'] ? -1 : $i % 24; } unset($v);
    return ['dia' => 1, 'hora' => 8, 'ts' => time(), 'V' => $V, 'caja' => 6000, 'suciedad' => 30, 'contam' => 45, 'barrioCaos' => 80,
        'm' => ['orden' => 50, 'caos' => 50, 'prosp' => 50, 'feli' => 50, 'contam' => 45], 'hist' => [], 'diario' => [], 'edif' => [],
        'racha' => ['caos' => 0, 'orden' => 0], 'hoy' => dia_nuevo(), 'fuego' => null,
        'cfg' => ['impuestos' => 15, 'p_policia' => 100, 'p_mant' => 100, 'p_bomberos' => 100, 'p_sanidad' => 100]];
}
function vecino($nombre, $oficio, $orden, $secuaz) {
    return ['n' => $nombre, 'of' => $oficio, 'ord' => $orden, 'sec' => $secuaz, 'secuaz' => $secuaz,
        'hon' => $secuaz ? .1 : .35 + r() * .6, 'cur' => .3 + r() * .7, 'soc' => r(),
        'ham' => 30 * r(), 'ene' => 60 + 40 * r(), 'div' => 50 + 30 * r(), 'ami' => 40 + 40 * r(), 'din' => 40 + 60 * r(), 'sal' => 90,
        'carcel' => 0, 'enf' => 0, 'ini' => 8, 'lugar' => 'casa'];
}
function dia_nuevo() { return ['del' => 0, 'pill' => 0, 'inc' => 0, 'apa' => 0, 'enf' => 0, 'cur' => 0, 'ing' => 0, 'pres' => [], 'cob' => []]; }
function noticia(&$C, $t) { array_unshift($C['diario'], ['dia' => $C['dia'], 't' => $t]); $C['diario'] = array_slice($C['diario'], 0, 60); }
function cobertura($C, $s) {
    $pres = $C['hoy']['pres'][$s] ?? 0; $nec = max(1, (int)round(count($C['V']) / 40));
    $extra = 0; foreach ($C['edif'] as $e) if (($e['serv'] ?? null) === $s) $extra += .35;
    return cl($pres / $nec * ($C['cfg']['p_' . $s] / 100) + $extra, 0, 1.5);
}
function turno(&$C) {
    global $SERV, $SITIO;
    $h = $C['hora']; $C['hoy']['pres'] = [];
    foreach ($C['V'] as &$v) {
        $t = ($h - $v['ini'] + 24) % 24; $v['_c'] = $t < 8; $v['_d'] = $t >= 16;
        $v['_t'] = $v['_c'] && !$v['carcel'] && !($v['enf'] > 0) && !in_array($v['of'], ['parado', 'secuaz'], true)
            && r() < (.62 + .33 * $v['cur'] + ($v['ord'] === 'limpio' ? .08 : 0) - ($v['ene'] < 20 ? .3 : 0));
        if ($v['_t']) $C['hoy']['pres'][$v['of']] = ($C['hoy']['pres'][$v['of']] ?? 0) + 1;
    } unset($v);
    foreach ($SERV as $s => $_) $C['hoy']['cob'][$s] = ($C['hoy']['cob'][$s] ?? 0) + cobertura($C, $s) / 24;
    $pol = cobertura($C, 'policia'); $san = cobertura($C, 'sanidad');
    foreach ($C['V'] as &$v) {
        if ($v['carcel'] > 0) { $v['lugar'] = 'carcel'; $v['carcel']--; if (!$v['carcel'] && r() < .15) noticia($C, "{$v['n']} sale de la cárcel con la mitad de monedas y cara de pocos amigos."); continue; }
        $v['ham'] = cl($v['ham'] + 4); $v['div'] = cl($v['div'] - 1.6); $v['ami'] = cl($v['ami'] - .8);
        if ($v['enf'] > 0) { $v['lugar'] = 'salud'; $v['enf'] -= $san > .6 ? 2 : 1; $v['sal'] = cl($v['sal'] - .5); if ($v['enf'] <= 0) { $v['sal'] = 80; $C['hoy']['cur']++; } continue; }
        if ($v['_d']) { $v['lugar'] = $v['sec'] ? 'barrio' : 'casa'; $v['ene'] = cl($v['ene'] + 11); continue; }
        $v['ene'] = cl($v['ene'] - 3.5);
        if ($v['_t']) { $v['lugar'] = $SITIO[$v['of']]; $s = isset($SERV[$v['of']]) ? 11 : ($v['of'] === 'oficina' ? 13 : 9); $v['din'] += $s; $C['hoy']['ing'] += $s; continue; }
        $f = ['limpio' => .12, 'libre' => 1, 'glitch' => 3.2][$v['ord']] * ($v['din'] < 25 ? 2 : 1) * ($v['of'] === 'parado' ? 1.6 : 1) * ($C['barrioCaos'] / 80);
        if (r() < .012 * (1 - $v['hon']) * $f) {
            $v['lugar'] = 'barrio'; $C['hoy']['del']++; $C['suciedad'] = cl($C['suciedad'] + 1.5);
            if (r() < .12 + .45 * $pol) {
                $v['carcel'] = 48; $v['din'] = floor($v['din'] / 2); $v['hon'] = cl($v['hon'] + .06, 0, 1); $C['hoy']['pill']++;
                if (r() < .3) noticia($C, "La policía pilla a {$v['n']} " . ['con un tubo de Glitchina', 'hackeando un cajero', 'en una carrera ilegal', 'con piezas de robot robadas'][mt_rand(0, 3)] . '. 48 horas a la sombra.');
            } else { $v['din'] += 30; $v['hon'] = cl($v['hon'] - .03, 0, 1); }
            continue;
        }
        if ($v['_c'] && !in_array($v['of'], ['parado', 'secuaz'], true)) { $v['lugar'] = 'plaza'; $v['div'] = cl($v['div'] + 2); continue; }
        $v['lugar'] = $v['sec'] ? 'barrio' : (r() < .5 ? 'plaza' : 'playa');
        if ($v['ham'] > 55) { $v['lugar'] = 'casa'; if ($v['din'] > 12 && r() < .6) { $v['lugar'] = 'rest'; $v['din'] -= 12; $C['hoy']['ing'] += 12; } $v['ham'] = cl($v['ham'] - 45); }
        elseif ($v['div'] < 45) {
            $o = $v['soc'] > .5 ? 'bar' : (r() < .5 ? 'gym' : 'tienda');
            if ($o === 'bar' && $v['din'] > 6) { $v['lugar'] = 'bar'; $v['din'] -= 6; $v['div'] += 28; $v['ami'] = cl($v['ami'] + 12); $C['suciedad'] = cl($C['suciedad'] + .15); $C['hoy']['ing'] += 6; }
            elseif ($o === 'gym' && $v['din'] > 4) { $v['lugar'] = 'gym'; $v['din'] -= 4; $v['div'] += 20; $v['sal'] = cl($v['sal'] + 3); $C['hoy']['ing'] += 4; }
            elseif ($v['din'] > 15) { $v['lugar'] = 'tienda'; $v['din'] -= 15; $v['div'] += 22; $C['hoy']['ing'] += 15; }
            else { $v['div'] += 10; $v['ami'] = cl($v['ami'] + 6); }
            $v['div'] = cl($v['div']);
        } elseif ($v['ami'] < 45) { $v['lugar'] = 'plaza'; $v['ami'] = cl($v['ami'] + 15); }
        if (r() < .0015 * (1 + $C['contam'] / 45)) { $v['enf'] = 24; $C['hoy']['enf']++; }
    } unset($v);
    $mant = cobertura($C, 'mant');
    $C['suciedad'] = cl($C['suciedad'] - .55 * $mant + .18);
    $depu = false; foreach ($C['edif'] as $e) if ($e['id'] === 'depu') $depu = true;
    $C['contam'] = cl($C['contam'] + .05 * ($C['barrioCaos'] / 80) - .035 * $mant - ($depu ? .05 : 0));
    if ($C['fuego'] && --$C['fuego']['t'] <= 0) $C['fuego'] = null;
    if (r() < .0028 * (1 + $C['m']['caos'] / 45) * (1.6 - $mant)) {
        $C['hoy']['inc']++; $C['fuego'] = ['sitio' => ['bar', 'tienda', 'oficinas', 'rest', 'garito', 'casa'][mt_rand(0, 5)], 'casa' => mt_rand(0, 23), 't' => 4];
        if (r() < .25 + .7 * cobertura($C, 'bomberos')) { $C['hoy']['apa']++; if (r() < .4) noticia($C, 'Los bomberos apagan un fuego antes de que fuera a más. ¡Aplausos!'); }
        else { $C['caja'] -= 350; noticia($C, 'Incendio sin control: arde un local y la caja del ayuntamiento pierde 350 monedas.'); }
    }
    $C['hora']++;
    if ($C['hora'] === 24) { $C['hora'] = 0; fin_dia($C); }
}
function fin_dia(&$C) {
    global $SERV;
    $H = $C['hoy']; $cfg = $C['cfg']; $pob = count($C['V']);
    $C['caja'] += round($H['ing'] * $cfg['impuestos'] / 100);
    $gasto = 0; foreach ($SERV as $s => $_) { $n = 0; foreach ($C['V'] as $v) if ($v['of'] === $s) $n++; $gasto += $n * 22 * $cfg['p_' . $s] / 100; }
    $C['caja'] -= round($gasto);
    foreach ($C['V'] as &$v) $v['din'] -= $v['din'] * $cfg['impuestos'] / 100 * .15; unset($v);
    $pol = $H['cob']['policia'] ?? 0; $deli = $H['del'] / $pob * 100;
    $lib = array_filter($C['V'], function ($v) { return !$v['carcel']; });
    $sat = 0; foreach ($lib as $v) $sat += (100 - $v['ham']) * .2 + $v['ene'] * .15 + $v['div'] * .3 + $v['ami'] * .2 + min($v['din'], 100) * .15;
    $sat /= max(1, count($lib));
    $raw = ['orden' => cl(40 + 28 * min($pol, 1.2) - $deli * 1.5 - ($C['suciedad'] - 30) * .4),
        'caos' => cl(18 + $deli * 2.2 + ($H['inc'] - $H['apa']) * 12 + $C['barrioCaos'] * .1 + ($H['pill'] < $H['del'] / 2 ? 6 : 0)),
        'prosp' => cl(50 + ($C['caja'] - 6000) / 120), 'feli' => cl($sat - ($C['suciedad'] - 30) * .25 - ($C['contam'] - 45) * .2 - $cfg['impuestos'] * .3 + 4), 'contam' => $C['contam']];
    foreach ($C['m'] as $k => $x) { $x = $x * .7 + $raw[$k] * .3; $C['m'][$k] = $x + (50 - $x) * .03; }
    $C['m']['contam'] = $C['contam'];
    $C['barrioCaos'] = cl($C['barrioCaos'] + ($C['m']['caos'] - 50) * .05 - ($pol - .8) * 1.2, 30, 100);
    $obras = [['comis', 'Comisaría ampliada', 'policia', $C['m']['orden'] < 45, 1500], ['parque', 'Parque nuevo', null, $C['m']['feli'] < 48, 1200],
        ['depu', 'Depuradora del lago', null, $C['contam'] > 58, 2000], ['parque2', 'Plaza con fuente', null, $C['m']['feli'] < 52 && $C['caja'] > 7000, 1000],
        ['negocio', 'Negocio nuevo (+empleo)', null, $C['m']['prosp'] > 60, 1800], ['bomb', 'Parque de bomberos ampliado', 'bomberos', $H['inc'] - $H['apa'] > 0, 1400],
        ['salud', 'Centro de salud ampliado', 'sanidad', $H['enf'] > 2, 1400], ['limpia', 'Camiones de limpieza', 'mant', $C['suciedad'] > 50, 1100]];
    foreach ($obras as [$id, $nom, $serv, $cond, $coste]) {
        $reciente = false; foreach ($C['edif'] as $e) if ($e['id'] === $id && $e['dia'] > $C['dia'] - 10) $reciente = true;
        if ($cond && $C['caja'] > $coste + 1500 && !$reciente) {
            $C['caja'] -= $coste; $C['edif'][] = ['id' => $id, 'nom' => $nom, 'serv' => $serv, 'dia' => $C['dia']];
            if ($id === 'parque' || $id === 'parque2') foreach ($C['V'] as &$v) { $v['div'] = cl($v['div'] + 8); } unset($v);
            if ($id === 'negocio') foreach ($C['V'] as &$v) if ($v['of'] === 'parado') { $v['of'] = 'tienda'; noticia($C, "Abre un negocio nuevo y {$v['n']} deja el paro."); break; } unset($v);
            noticia($C, "El ayuntamiento inaugura: $nom (−$coste monedas).");
            break;
        }
    }
    if ($C['caja'] < 0) noticia($C, 'La caja del ayuntamiento está en números rojos. El alcalde tendrá que subir impuestos o recortar.');
    $C['racha']['caos'] = $C['m']['caos'] > 62 ? $C['racha']['caos'] + 1 : 0;
    $C['racha']['orden'] = $C['m']['orden'] > 66 ? $C['racha']['orden'] + 1 : 0;
    if ($C['racha']['caos'] >= 3) {
        foreach ($C['V'] as &$v) if ($v['of'] === 'parado' && $v['ord'] !== 'glitch') { $v['ord'] = 'glitch'; $v['hon'] *= .6; noticia($C, "Glitch capta a {$v['n']}: el barrio chungo gana un vecino."); break; } unset($v);
        $C['racha']['caos'] = 0;
    }
    if ($C['racha']['orden'] >= 3) {
        $n = 0; foreach ($C['V'] as &$v) if ($v['sec'] && !$v['carcel'] && $n < 2) { $v['carcel'] = 72; $v['din'] = floor($v['din'] / 2); $n++; } unset($v);
        $C['barrioCaos'] = cl($C['barrioCaos'] - 8, 30, 100);
        if ($n) noticia($C, "Redada en el barrio de Glitch: $n secuaces al calabozo.");
        $C['racha']['orden'] = 0;
    }
    if ($H['del'] > 8) noticia($C, "Día movidito: {$H['del']} chanchullos y solo {$H['pill']} detenidos.");
    $C['hist'][] = ['dia' => $C['dia']] + array_map('round', $C['m']) + ['caja' => round($C['caja']), 'del' => $H['del']];
    $C['hist'] = array_slice($C['hist'], -60);
    $C['dia']++; $C['hoy'] = dia_nuevo();
}

// Abrir, ponerse al día y guardar
$fl = fopen("$DIR/.cerrojo-trollacopolis", 'c'); flock($fl, LOCK_EX);
$C = leer_json($FCIUDAD, []);
if (!$C || !isset($C['V'])) { $C = ciudad_nueva(); noticia($C, '¡Nace Trollacópolis! Los vecinos estrenan ciudad… y Glitch ya ha montado su barrio.'); guardar_json($FCIUDAD, $C); }
$pend = (int)floor((time() - $C['ts']) / SEG_TURNO);
if ($pend > 0) {
    $n = min($pend, TOPE_TURNOS);
    for ($i = 0; $i < $n; $i++) turno($C);
    $C['ts'] += $pend * SEG_TURNO;
    guardar_json($FCIUDAD, $C);
}

if ($accion === 'alcalde' && $post) {
    $in = entrada();
    $us = leer_json("$DIR/porra.php", ['usuarios' => []])['usuarios'];
    $nombre = strtoupper(trim((string)($in['nombre'] ?? '')));
    $u = $us[$nombre] ?? null;
    $hc = $u ? hash_hmac('sha256', $nombre . '|' . strtoupper(trim((string)($in['codigo'] ?? ''))), $SECRETO) : '';
    $ok = $u && (hash_equals($u['h'], $hc) || in_array($hc, $u['hx'] ?? [], true));
    $em = ($ok && !empty($u['ev'])) ? email_descifrar($u['em'] ?? '') : null;
    if (!$ok || !es_admin_email($em)) { flock($fl, LOCK_UN); responder(['error' => 'alcalde', 'mensaje' => 'Solo el alcalde puede tocar esto.'], 403); }
    $C['cfg']['impuestos'] = (int)cl((int)($in['impuestos'] ?? 15), 5, 35);
    foreach (['policia', 'mant', 'bomberos', 'sanidad'] as $s) $C['cfg']['p_' . $s] = (int)cl((int)($in['p_' . $s] ?? 100), 40, 160);
    noticia($C, "El alcalde firma un decreto: impuestos al {$C['cfg']['impuestos']} % y nuevos presupuestos.");
    guardar_json($FCIUDAD, $C);
}
flock($fl, LOCK_UN);

if ($accion === 'estado' || $accion === 'alcalde') {
    $V = array_map(function ($v) { return ['id' => $v['id'], 'n' => $v['n'], 'of' => $v['of'], 'l' => $v['lugar'], 'c' => $v['casa'], 'o' => $v['ord'],
        'h' => round($v['ham']), 'e' => round($v['ene']), 'd' => round($v['div']), 'a' => round($v['ami']), 'm' => round($v['din']), 's' => round($v['sal']), 'j' => $v['carcel'] ? 1 : 0, 'x' => $v['enf'] > 0 ? 1 : 0]; }, $C['V']);
    responder(['ok' => true, 'dia' => $C['dia'], 'hora' => $C['hora'], 'frac' => round((time() - $C['ts']) / SEG_TURNO, 3), 'seg_turno' => SEG_TURNO,
        'm' => array_map('round', $C['m']), 'caja' => round($C['caja']), 'barrio' => round($C['barrioCaos']), 'V' => $V,
        'diario' => array_slice($C['diario'], 0, 20), 'edif' => $C['edif'], 'fuego' => $C['fuego'], 'cfg' => $C['cfg'], 'hist' => array_slice($C['hist'], -30)]);
}
responder(['error' => 'accion'], 400);
