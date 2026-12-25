// Lógica pura de Armario: sin DOM, sin red. Se puede probar con Node.
const L = (() => {
  // Subtipos: [categoría, nombre, formalidad 1-5, abrigo 1-3, deporte, épocas (p v o i), materiales habituales]
  // Nivel de formalidad «Fiesta»: entre de vestir (4) y de gala (5). Ningún otro valor de serie coincide con él
  const PARTY = 4.4;
  // Nivel «Deportiva» elegido a mano. Es 1.1 y no 1 para no confundirlo con lo que antes se marcó como «Muy informal»
  const SPORTY_F = 1.1;
  const SUBS = {
    camiseta: ['arriba', 'Camiseta manga corta', 1.6, 1, 0, 'pv', 'algodon poliester lino'], camisetaml: ['arriba', 'Camiseta manga larga', 1.9, 2, 0, 'poi', 'algodon punto poliester'],
    tirantes: ['arriba', 'Camiseta de tirantes', 1.4, 1, 0, 'v', 'algodon poliester punto'], top: ['arriba', 'Top', 2.6, 1, 0, 'pv', 'algodon seda poliester encaje'],
    polo: ['arriba', 'Polo', 2.5, 1, 0, 'pv', 'algodon poliester punto'], camisa: ['arriba', 'Camisa manga larga', 3.5, 2, 0, 'pvoi', 'algodon lino vaquero poliester'],
    camisamc: ['arriba', 'Camisa manga corta', 2.6, 1, 0, 'pv', 'algodon lino poliester'], blusa: ['arriba', 'Blusa', 3.5, 1, 0, 'pvo', 'poliester seda gasa algodon'],
    jersey: ['arriba', 'Jersey', 3, 3, 0, 'oi', 'punto algodon'], sudadera: ['arriba', 'Sudadera', 1.2, 3, 0, 'poi', 'algodon poliester'],
    tecnica: ['arriba', 'Camiseta deportiva', 1, 1, 1, 'pvoi', 'poliester algodon'],
    vaquero: ['abajo', 'Vaquero', 2, 2, 0, 'pvoi', 'vaquero'], chino: ['abajo', 'Chino', 3, 2, 0, 'pvoi', 'algodon lino pana'],
    vestir: ['abajo', 'Pantalón de vestir', 4, 2, 0, 'pvoi', 'poliester punto lino algodon'], malla: ['abajo', 'Chándal o jogger', 1, 2, 1, 'poi', 'algodon poliester'],
    leggings: ['abajo', 'Leggings', 1.2, 2, 1, 'poi', 'poliester algodon'], corto: ['abajo', 'Pantalón corto', 1.6, 1, 0, 'v', 'algodon vaquero lino'],
    cortodep: ['abajo', 'Pantalón corto deportivo', 1, 1, 1, 'v', 'poliester algodon'], falda: ['abajo', 'Falda corta', 3, 1, 0, 'pvo', 'algodon poliester vaquero cuero'],
    faldalarga: ['abajo', 'Falda larga', 3.5, 2, 0, 'pvoi', 'poliester algodon seda punto'],
    vestido: ['entero', 'Vestido', 3.4, 1, 0, 'pvo', 'algodon poliester punto lino'], fiesta: ['entero', 'Vestido de fiesta', 4.4, 1, 0, 'pvoi', 'seda poliester terciopelo encaje gasa'],
    mono: ['entero', 'Mono', 3.6, 2, 0, 'pvo', 'algodon poliester vaquero'], traje: ['entero', 'Traje completo', 4.6, 2, 0, 'pvoi', 'punto poliester lino'],
    americana: ['encima', 'Americana o blazer', 4, 2, 0, 'poi', 'poliester punto lino terciopelo'], abrigo: ['encima', 'Abrigo', 4, 3, 0, 'oi', 'punto poliester'],
    gabardina: ['encima', 'Gabardina', 3.8, 2, 0, 'po', 'algodon poliester nailon'], cuero: ['encima', 'Chaqueta de cuero', 2.8, 2, 0, 'po', 'cuero ante'],
    vaquera: ['encima', 'Cazadora vaquera', 2, 2, 0, 'po', 'vaquero'], cazadora: ['encima', 'Cazadora', 2, 2, 0, 'po', 'poliester nailon algodon ante'],
    cardigan: ['encima', 'Cárdigan', 3, 2, 0, 'poi', 'punto algodon'], plumas: ['encima', 'Plumas o parka', 2, 3, 0, 'i', 'nailon poliester'],
    chaleco: ['encima', 'Chaleco', 2.4, 2, 0, 'po', 'nailon punto poliester'],
    zapatillas: ['calzado', 'Zapatillas', 1.8, 2, 0, 'pvoi', 'lona cuero poliester'], running: ['calzado', 'Zapatillas de deporte', 1, 2, 1, 'pvoi', 'poliester'],
    zapatos: ['calzado', 'Zapatos de vestir', 4.2, 2, 0, 'pvoi', 'cuero ante'], mocasines: ['calzado', 'Mocasines', 3.5, 2, 0, 'pvo', 'cuero ante'],
    botas: ['calzado', 'Botas o botines', 3.2, 3, 0, 'oi', 'cuero ante'], tacones: ['calzado', 'Tacones', 4.5, 1, 0, 'pvoi', 'cuero ante seda'],
    sandalias: ['calzado', 'Sandalias', 2, 1, 0, 'v', 'cuero lona'],
    bolso: ['bolsos', 'Bolso de mano', 3.4, 1, 0, 'pvoi', 'cuero lona nailon'], bandolera: ['bolsos', 'Bandolera', 2.8, 1, 0, 'pvoi', 'cuero nailon lona'],
    shopper: ['bolsos', 'Bolso grande o tote', 2.6, 1, 0, 'pvoi', 'cuero lona algodon'], mochila: ['bolsos', 'Mochila', 1.6, 1, 0, 'pvoi', 'nailon lona cuero'],
    clutch: ['bolsos', 'Bolso de fiesta', 4.4, 1, 0, 'pvoi', 'seda cuero terciopelo'], rinonera: ['bolsos', 'Riñonera', 1.4, 1, 0, 'pvoi', 'nailon cuero lona'], maletin: ['bolsos', 'Maletín', 3.8, 1, 0, 'pvoi', 'cuero nailon lona'],
    collar: ['joyeria', 'Collar', 3.6, 1, 0, 'pvoi', 'oro plata perlas'], pendientes: ['joyeria', 'Pendientes', 3.6, 1, 0, 'pvoi', 'oro plata perlas'], pulsera: ['joyeria', 'Pulsera', 3.2, 1, 0, 'pvoi', 'oro plata perlas cuero'],
    anillo: ['joyeria', 'Anillo', 3.4, 1, 0, 'pvoi', 'oro plata'], reloj: ['joyeria', 'Reloj', 3.2, 1, 0, 'pvoi', 'plata cuero oro'], broche: ['joyeria', 'Broche', 3.8, 1, 0, 'pvoi', 'oro plata perlas'], joya: ['joyeria', 'Otra joya', 3.8, 1, 0, 'pvoi', 'oro plata perlas'],
    cinturon: ['extra', 'Cinturón', 3, 1, 0, 'pvoi', 'cuero lona'], bufanda: ['extra', 'Bufanda', 3, 3, 0, 'oi', 'punto'], panuelo: ['extra', 'Pañuelo o fular', 3.4, 1, 0, 'pvoi', 'seda algodon gasa'],
    gorro: ['extra', 'Gorro', 1.8, 3, 0, 'i', 'punto'], gorra: ['extra', 'Gorra', 1.3, 1, 0, 'pv', 'algodon poliester'], sombrero: ['extra', 'Sombrero', 3, 1, 0, 'pv', 'paja punto'],
    guantes: ['extra', 'Guantes', 3, 3, 0, 'i', 'punto cuero'], gafas: ['extra', 'Gafas', 2.6, 1, 0, 'pvoi', 'acetato metal'], corbata: ['extra', 'Corbata', 4.8, 1, 0, 'pvoi', 'seda poliester'], pajarita: ['extra', 'Pajarita', 5, 1, 0, 'pvoi', 'seda terciopelo'],
    medias: ['extra', 'Medias o calcetines', 3, 2, 0, 'poi', 'algodon nailon punto'], pelo: ['extra', 'Adorno de pelo', 3.2, 1, 0, 'pvoi', 'seda metal terciopelo'], paraguas: ['extra', 'Paraguas', 3, 1, 0, 'po', 'nailon']
  };
  const CATS = { arriba: 'Parte de arriba', abajo: 'Parte de abajo', entero: 'De una pieza', encima: 'Abrigos y chaquetas', calzado: 'Calzado', bolsos: 'Bolsos', joyeria: 'Joyería', extra: 'Complementos' };
  const MATS = { algodon: 'Algodón', punto: 'Lana o punto', poliester: 'Poliéster', vaquero: 'Tela vaquera', lino: 'Lino', cuero: 'Cuero', ante: 'Ante', seda: 'Seda o satén', gasa: 'Gasa', encaje: 'Encaje', pana: 'Pana', terciopelo: 'Terciopelo', nailon: 'Nailon', lona: 'Lona', oro: 'Oro o dorado', plata: 'Plata o acero', perlas: 'Perlas o cuentas', metal: 'Metal', acetato: 'Acetato o plástico', paja: 'Paja' };
  const PATS = { liso: 'Liso', rayas: 'Rayas', cuadros: 'Cuadros', flores: 'Flores', lunares: 'Lunares', estampado: 'Dibujo o texto', animal: 'Animal print', navideno: 'Navideño', camuflaje: 'Camuflaje', gallo: 'Pata de gallo', rombos: 'Rombos', espiga: 'Espiga', geometrico: 'Geométrico', tropical: 'Tropical', cachemira: 'Cachemira', etnico: 'Étnico', abstracto: 'Abstracto', tiedye: 'Tie dye', degradado: 'Degradado', bloques: 'Bloques de color', corazones: 'Corazones', estrellas: 'Estrellas', frutas: 'Frutas', halloween: 'Halloween', bordado: 'Bordado', logo: 'Logo repetido' };
  // Brillos: [nombre, cuánto brilla de 0 a 1]
  const SHINE = { no: ['Sin brillos', 0], toque: ['Un toque de brillo', .5], satinado: ['Satinado', .4], glitter: ['Purpurina o hilo brillante', .9], metal: ['Metalizado', .9], pedreria: ['Pedrería o strass', .9], lentejuelas: ['Lentejuelas', 1] };
  const glow = i => SUBS[i.sub][0] === 'joyeria' || !Object.hasOwn(SHINE, i.shine || 'no') ? 0 : SHINE[i.shine || 'no'][1];
  // Estilos: uno o varios por prenda. No es lo mismo que la formalidad (formal, de 1 a 5)
  const STYLES = { clasico: 'Clásico', minimalista: 'Minimalista', elegante: 'Elegante', romantico: 'Romántico', boho: 'Boho', urbano: 'Urbano', deportivo: 'Deportivo', rockero: 'Rockero', preppy: 'Preppy', vintage: 'Vintage', coquette: 'Coquette', sexy: 'Sexy', y2k: 'Y2K' };
  // Corte, largo y escote: opcionales
  const FITS = { ajustado: 'Ajustado', recto: 'Recto', ancho: 'Oversize o ancho', vuelo: 'Con vuelo o campana' };
  const LONG = { corto: 'Corto o mini', rodilla: 'Por la rodilla', midi: 'Midi o tobillero', largo: 'Largo' };
  const LENS = { arriba: { corto: 'Corto o crop', medio: 'A la cadera', largo: 'Largo' }, abajo: LONG, entero: LONG, encima: { corto: 'Corto', medio: 'A la cadera', rodilla: 'Por la rodilla', largo: 'Largo' } };
  const NECKS = { redondo: 'Redondo', pico: 'De pico', cuadrado: 'Cuadrado', barco: 'Barco', corazon: 'Corazón', camisero: 'Cuello camisero', alto: 'Cuello alto', halter: 'Halter', hombros: 'Hombros al aire', palabra: 'Palabra de honor', pronunciado: 'Escote pronunciado', espalda: 'Espalda al aire' };
  // Pistas de estilo de cada subtipo, material, estampado, brillo, corte y escote
  const HINT = {
    sub: { camiseta: 'urbano 1 minimalista .8', camisetaml: 'minimalista 1 urbano .5', tirantes: 'urbano .8 minimalista .8', top: 'sexy 1 y2k .6', polo: 'preppy 2 clasico 1', camisa: 'clasico 2', camisamc: 'clasico .9 vintage .7', blusa: 'romantico 1.2 clasico 1', jersey: 'clasico 1.2 preppy .8', sudadera: 'urbano 2 deportivo .6', tecnica: 'deportivo 3',
      vaquero: 'urbano 1 clasico .9', chino: 'preppy 1.6 clasico 1.2', vestir: 'clasico 2 elegante 1.2', malla: 'deportivo 2.2 urbano 1.6', leggings: 'deportivo 2', corto: 'urbano 1', cortodep: 'deportivo 3', falda: 'coquette .9 y2k .6', faldalarga: 'romantico 1 boho .9', vestido: 'romantico 1.1', fiesta: 'elegante 2.5 sexy 1', mono: 'elegante .9 minimalista .9', traje: 'elegante 2 clasico 2',
      americana: 'clasico 2 elegante 1.2', abrigo: 'clasico 2 elegante 1', gabardina: 'clasico 2.4', cuero: 'rockero 3', vaquera: 'urbano 1.2 vintage 1', cazadora: 'urbano 1.6', cardigan: 'preppy 1 vintage .8', plumas: 'urbano 1.4 deportivo .8', chaleco: 'preppy 1',
      zapatillas: 'urbano 1.6 minimalista .6', running: 'deportivo 3', zapatos: 'clasico 2 elegante 1.2', mocasines: 'preppy 2 clasico 1.5', botas: 'rockero 1.2 clasico .8', tacones: 'elegante 2 sexy 1', sandalias: 'boho 1.2',
      bolso: 'clasico 1.5 elegante .8', bandolera: 'clasico .9 urbano .8', shopper: 'minimalista 1.2', mochila: 'urbano 1.6 deportivo .8', clutch: 'elegante 2.5', rinonera: 'urbano 2 deportivo .8', maletin: 'clasico 2',
      collar: 'elegante 1 clasico .8', pendientes: 'elegante 1 clasico .8', pulsera: 'clasico .8 boho .7', anillo: 'clasico .9', reloj: 'clasico 1.4', broche: 'vintage 1.4', joya: 'elegante 1',
      cinturon: 'clasico 1', bufanda: 'clasico 1', panuelo: 'clasico 1 vintage .8', gorro: 'urbano 1.3', gorra: 'urbano 2 deportivo 1', sombrero: 'boho 1.5', guantes: 'clasico 1', gafas: 'clasico .8 urbano .8', corbata: 'clasico 2 elegante 1.5', pajarita: 'elegante 2.5', medias: 'clasico 1', pelo: 'coquette 1.8 romantico .8', paraguas: 'clasico .8' },
    mat: { encaje: 'romantico 1.2 sexy 1 coquette .7', seda: 'elegante 1.1 sexy .5', terciopelo: 'elegante 1 vintage .7', ante: 'boho 1', pana: 'vintage 1.2', lino: 'minimalista .7 boho .6', gasa: 'romantico 1', paja: 'boho 1', perlas: 'clasico .8 coquette .6', plata: 'minimalista .5' },
    pat: { flores: 'romantico 1.3 boho .5', lunares: 'vintage 1.1 coquette .6', cuadros: 'preppy .9', rayas: 'preppy .5 clasico .4', gallo: 'clasico 1.3', rombos: 'preppy 1.4', espiga: 'clasico 1.2', animal: 'sexy 1.2 rockero .7', camuflaje: 'urbano 1.6', tropical: 'vintage .7 boho .5', cachemira: 'boho 1.6 vintage .8', etnico: 'boho 2.4', tiedye: 'boho 1.4 y2k .6', estampado: 'urbano 1', logo: 'urbano 1 y2k .9', corazones: 'coquette 1.8', estrellas: 'y2k 1.2', bordado: 'boho 1.2', geometrico: 'vintage .9', liso: 'minimalista .3' },
    shine: { satinado: 'elegante .6', glitter: 'elegante .6 y2k .8', metal: 'y2k 1.4', pedreria: 'elegante .8 coquette .5', lentejuelas: 'elegante .8 sexy .6' },
    fit: { ajustado: 'sexy .7', ancho: 'urbano .8', vuelo: 'romantico .5' }, neck: { alto: 'clasico .5 minimalista .5', corazon: 'coquette .7 sexy .5', halter: 'sexy .9', hombros: 'romantico .6 sexy .5', palabra: 'sexy .7 elegante .5', pronunciado: 'sexy 1.4', espalda: 'sexy 1.2' }
  };
  for (const g in HINT) for (const k in HINT[g]) { const w = HINT[g][k].split(' '); HINT[g][k] = w.flatMap((x, i) => i % 2 ? [] : [[x, +w[i + 1]]]); }
  // Cuánto ve el modelo cada estilo de media en miles de fotos: hace falta para no proponer siempre los mismos
  const USUAL = { clasico: .046, minimalista: .037, romantico: .025, boho: .022, urbano: .067, deportivo: .143, rockero: .065, preppy: .079, vintage: .161, coquette: .041, sexy: .022, elegante: .015, y2k: .279 };
  // Propone uno o dos estilos. seen: lo que ha visto el modelo en la foto, si se tiene
  function guess(i, seen) {
    const s = {}, add = (k, v) => { s[k] = (s[k] || 0) + v; }, c = SUBS[i.sub][0];
    if (SUBS[i.sub][4] && i.sub !== 'malla') return ['deportivo'];
    for (const g in HINT) for (const [k, v] of HINT[g][i[g]] || []) add(k, v);
    if (i.mat === 'cuero' && ['arriba', 'abajo', 'entero', 'encima'].includes(c)) add('rockero', 1.2);
    if (i.formal === SPORTY_F) add('deportivo', 2);
    if (i.color === 'rosa') { add('coquette', .5); add('romantico', .3); }
    if ((i.pat || 'liso') === 'liso' && ['blanco', 'beige', 'gris', 'negro'].includes(i.color)) add('minimalista', .5);
    if (i.len === 'corto' && c === 'arriba') { add('y2k', 1); add('sexy', .4); }
    for (const k in seen || {}) if (seen[k] > .25 && seen[k] > USUAL[k] * 4) add(k, 1.5 * seen[k]);
    const l = Object.entries(s).sort((a, b) => b[1] - a[1]); if (!l.length) return ['clasico'];
    return l.filter(([, v], n) => !n || v >= 1.2 && v >= l[0][1] * .65).slice(0, 2).map(x => x[0]);
  }
  // Los estilos que ha marcado la persona o, si no ha marcado, los que se deducen de la ficha
  const styles = i => Array.isArray(i.styles) && i.styles.length ? i.styles : guess(i);
  const SEAS = { p: 'Primavera', v: 'Verano', o: 'Otoño', i: 'Invierno' };
  // Tallas habituales de cada tipo; también se puede escribir otra
  const ABC = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'], nums = (a, b, s) => Array.from({ length: (b - a) / s + 1 }, (_, i) => String(a + i * s));
  const sizes = (c, sub) => sub === 'cinturon' ? nums(75, 115, 5) : sub === 'anillo' ? nums(8, 24, 1) : c === 'bolsos' || c === 'joyeria' || c === 'extra' ? ['Única', 'S', 'M', 'L'] : c === 'calzado' ? nums(35, 47, 1) : c === 'abajo' ? [...ABC, ...nums(32, 52, 2)] : c === 'arriba' ? ABC : [...ABC, ...nums(34, 58, 2)];
  const cleanSize = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 12).toUpperCase().replace(/^(U|UNICA|ÚNICA|TU|ONE SIZE)$/, 'Única');
  const bySize = (a, b) => { const i = ABC.indexOf(a), j = ABC.indexOf(b); return (i < 0) - (j < 0) || (i >= 0 ? i - j : parseFloat(a) - parseFloat(b) || (a < b ? -1 : 1)); };
  // ¿Varios colores repartidos, sin uno que mande? votos: {color: proporción}
  function multi(v) {
    const e = Object.entries(v).sort((a, b) => b[1] - a[1]), big = e.filter(x => x[1] >= .08), hue = big.filter(x => COLORS[x[0]][2] !== null).map(x => COLORS[x[0]][2]), far = [];
    for (const h of hue) if (far.every(g => Math.min(Math.abs(h - g), 360 - Math.abs(h - g)) > 40)) far.push(h);
    return e.length > 0 && e[0][1] < .55 && big.length >= 3 && far.length >= 2;
  }
  // Valores por defecto de una prenda según su subtipo y su material
  function defaults(sub, mat) {
    const [, , f, w, , s] = SUBS[sub], c = SUBS[sub][0]; let formal = f, warm = w, sea = s;
    if (f !== PARTY && ['seda', 'terciopelo', 'encaje'].includes(mat)) formal = Math.min(5, f + .5);
    if (c === 'arriba' || c === 'entero' || c === 'abajo') {
      if (mat === 'lino' || mat === 'gasa') { warm = 1; sea = 'pv'; }
      if (['punto', 'pana', 'terciopelo'].includes(mat) && w > 1) { warm = Math.min(3, w + 1); sea = 'oi'; }
    }
    return { formal, warm, sea };
  }
  // El escote solo se propone cuando se ve muy claro: cuello alto o de pico
  const neckOf = (c, n) => { const k = ['alto', 'pico'].find(k => n?.[k] > .9); return k && c === 'arriba' ? { neck: k } : {}; };
  // De las probabilidades del modelo a una ficha propuesta, con lo seguro que está de cada dato
  function infer(r) {
    const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0], tot = o => Object.values(o).reduce((a, b) => a + b, 0);
    const [sub, ps] = top(r.subs), pri = SUBS[sub][6].split(' '), m = {};
    for (const k in MATS) { const n = pri.indexOf(k), p = ['metal', 'acetato', 'paja'].includes(k) ? (n === 0 ? .5 : 0) : r.mats[k] || 0; m[k] = Math.pow(p, .5) * (n < 0 ? .08 : [1, .6, .45, .35, .3][n]); }
    const [mat, pm] = top(m), pt = { ...r.pats, liso: (r.pats.liso || 0) * 2.5 }, c = {};
    // Los estampados añadidos después solo se proponen cuando el modelo lo ve muy claro, y siempre para comprobar
    const BASE = ['liso', 'rayas', 'cuadros', 'flores', 'lunares', 'estampado'], sum = tot(pt); let [pat, pp] = top(pt); const extra = !BASE.includes(pat);
    if (extra && pp / sum < .9) [pat, pp] = top(Object.fromEntries(Object.entries(pt).filter(([k]) => BASE.includes(k))));
    for (const k in r.subs) c[SUBS[k][0]] = (c[SUBS[k][0]] || 0) + r.subs[k];
    return { sub, mat, pat, ...defaults(sub, mat), conf: { cat: c[SUBS[sub][0]] / tot(r.subs), sub: ps / tot(r.subs), mat: pm / tot(m), pat: extra ? Math.min(.45, pp / sum) : pp / sum }, ...neckOf(SUBS[sub][0], r.necks), vibe: r.stys };
  }
  // Colores: [nombre, hex, tono o null si es neutro]
  const COLORS = {
    negro: ['Negro', '#1c1b1d', null], gris: ['Gris', '#8b8b8f', null], blanco: ['Blanco', '#f3f2ee', null],
    beige: ['Beige', '#d3bf9f', null], marron: ['Marrón', '#6f4a30', null], marino: ['Azul marino', '#1f2a4a', null],
    denim: ['Azul vaquero', '#4f6d92', null], azul: ['Azul', '#2f6fd0', 215], celeste: ['Celeste', '#a9cbe8', 205], turquesa: ['Turquesa', '#45b5b0', 178],
    verde: ['Verde', '#2e7a4d', 145], oliva: ['Oliva', '#6b6b3a', 60], amarillo: ['Amarillo', '#ecc53a', 46],
    naranja: ['Naranja', '#e07b30', 25], rojo: ['Rojo', '#c4252c', 358], burdeos: ['Burdeos', '#6a1a2c', 346],
    rosa: ['Rosa', '#eba5ba', 342], morado: ['Morado', '#74489a', 272], lila: ['Lila', '#c0a5dc', 268], dorado: ['Dorado', '#c39a45', 41], plata: ['Plateado', '#bfc3c9', null], multi: ['Multicolor', '#b795b4', null]
  };
  // Tonos de cada color, opcionales: [clave, nombre, hex]
  const TONES = {
    negro: [['negropuro', 'Negro intenso', '#0b0b0c'], ['carbon', 'Negro carbón', '#2b2b2e'], ['negrolavado', 'Negro lavado', '#45454a']],
    gris: [['perla', 'Gris perla', '#d3d3d6'], ['grisclaro', 'Gris claro', '#b5b5b9'], ['grisjaspe', 'Gris jaspeado', '#9a9a9f'], ['grisazul', 'Gris azulado', '#7d8894'], ['marengo', 'Gris marengo', '#55565c'], ['antracita', 'Gris antracita', '#38393e']],
    blanco: [['blancopuro', 'Blanco puro', '#ffffff'], ['blancoroto', 'Blanco roto', '#f6f1e7'], ['marfil', 'Marfil', '#f5ecd7'], ['crudo', 'Crudo', '#ebe2cd']],
    beige: [['crema', 'Crema', '#efe0c2'], ['arena', 'Arena', '#dcc7a1'], ['nude', 'Nude', '#e2c0a6'], ['topo', 'Topo', '#a79682'], ['caqui', 'Caqui claro', '#b8a77c'], ['camel', 'Camel', '#c1935a']],
    marron: [['tostado', 'Tostado', '#a9764a'], ['cuero', 'Cuero', '#9a5b32'], ['caramelo', 'Caramelo', '#a8662b'], ['canela', 'Canela', '#9c5a3c'], ['chocolate', 'Chocolate', '#4a2c1d'], ['cafe', 'Café', '#5b3d2b']],
    marino: [['marinooscuro', 'Marino oscuro', '#141c33'], ['marinoclasico', 'Marino clásico', '#1f2a4a'], ['tinta', 'Azul tinta', '#26385f']],
    denim: [['denimclaro', 'Vaquero claro', '#a3bcd6'], ['denimmedio', 'Vaquero medio', '#5f81a8'], ['denimoscuro', 'Vaquero oscuro', '#2f435f'], ['denimgris', 'Vaquero grisáceo', '#73818f']],
    azul: [['azulelectrico', 'Azul eléctrico', '#1f4fe0'], ['azulklein', 'Azul klein', '#0a2fa8'], ['cobalto', 'Azul cobalto', '#1c4fae'], ['petroleo', 'Azul petróleo', '#1f5a70'], ['acero', 'Azul acero', '#4f7cab']],
    celeste: [['bebe', 'Azul bebé', '#c5dff2'], ['cielo', 'Azul cielo', '#93c4ec'], ['hielo', 'Azul hielo', '#dcecf5'], ['empolvadoazul', 'Azul empolvado', '#a5bacb']],
    turquesa: [['aguamarina', 'Aguamarina', '#8fd8cc'], ['menta', 'Verde menta', '#a9e2c6'], ['turquesaintenso', 'Turquesa intenso', '#12a5a3'], ['pato', 'Azul pato', '#13737a']],
    verde: [['esmeralda', 'Verde esmeralda', '#0f8a5b'], ['botella', 'Verde botella', '#14452f'], ['pino', 'Verde pino', '#26543f'], ['hierba', 'Verde hierba', '#4a9a3c'], ['salvia', 'Verde salvia', '#a0b397'], ['pistacho', 'Verde pistacho', '#b9d38a'], ['lima', 'Verde lima', '#b3d334']],
    oliva: [['olivaclaro', 'Oliva claro', '#8d8d55'], ['militar', 'Verde militar', '#55573a'], ['musgo', 'Verde musgo', '#5f6b32']],
    amarillo: [['mantequilla', 'Amarillo mantequilla', '#f7e7a6'], ['limon', 'Amarillo limón', '#f5e13c'], ['canario', 'Amarillo canario', '#ffd91a'], ['mostaza', 'Mostaza', '#c9962a'], ['ocre', 'Ocre', '#b98536']],
    naranja: [['melocoton', 'Melocotón', '#f6b893'], ['coral', 'Coral', '#f2735c'], ['mandarina', 'Mandarina', '#f28522'], ['teja', 'Teja', '#b5532f'], ['terracota', 'Terracota', '#bd6446']],
    rojo: [['rojovivo', 'Rojo vivo', '#e3141f'], ['cereza', 'Rojo cereza', '#a8122a'], ['carmin', 'Carmín', '#b3152f'], ['rojocoral', 'Rojo coral', '#e8483f'], ['ladrillo', 'Rojo ladrillo', '#9e3527']],
    burdeos: [['vino', 'Rojo vino', '#5b1326'], ['granate', 'Granate', '#7c1c2b'], ['ciruela', 'Ciruela', '#5a1f3a'], ['frambuesa', 'Frambuesa', '#a31d4c']],
    rosa: [['palo', 'Rosa palo', '#eccfcd'], ['rosabebe', 'Rosa bebé', '#f8d2de'], ['empolvado', 'Rosa empolvado', '#d9a9a8'], ['chicle', 'Rosa chicle', '#f78fc0'], ['fucsia', 'Fucsia', '#e0218a'], ['fresa', 'Rosa fresa', '#ea4f7f'], ['salmon', 'Salmón', '#f6a08f'], ['maquillaje', 'Rosa maquillaje', '#e8bba9'], ['rosamalva', 'Malva rosado', '#c48aa0']],
    morado: [['berenjena', 'Berenjena', '#3f1f3f'], ['violeta', 'Violeta', '#6a35b1'], ['purpura', 'Púrpura', '#7d2a86'], ['uva', 'Uva', '#553063']],
    lila: [['lavanda', 'Lavanda', '#cdbfe8'], ['malva', 'Malva', '#b794b8'], ['lilaclaro', 'Lila claro', '#dfd0ee'], ['glicinia', 'Glicinia', '#a58ad0']],
    dorado: [['oroamarillo', 'Oro amarillo', '#d1a63c'], ['ororosa', 'Oro rosa', '#d5a08c'], ['bronce', 'Bronce', '#8f6a3a'], ['champan', 'Champán', '#e3d0a5']],
    plata: [['plataclara', 'Plata clara', '#d5d8dc'], ['acerocolor', 'Acero', '#a4a9b0'], ['plomo', 'Plomo', '#7c8087']]
  };
  const TONE = Object.fromEntries(Object.entries(TONES).flatMap(([c, l]) => l.map(([k, n, h]) => [k, { n, h, c }])));
  // Colores de una prenda: el primero es el principal
  const cols = i => i.cols?.length > 1 ? i.cols : [i.color];
  // Qué se puede precisar en cada tipo de prenda
  const parts = c => LENS[c] ? { fit: FITS, len: LENS[c], ...(c === 'arriba' || c === 'entero' ? { neck: NECKS } : {}) } : {};
  // Deja colores y tonos coherentes antes de guardar
  function cleanColors(i) {
    const { cols: c, tones: t, ...o } = i, l = [...new Set(Array.isArray(c) ? c : [])].filter(k => k !== 'multi' && Object.hasOwn(COLORS, k)).slice(0, 8);
    if (l.length) o.color = l[0]; if (l.length > 1) o.cols = l;
    const n = Object.fromEntries(Object.entries(t || {}).filter(([k, x]) => cols(o).includes(k) && Object.hasOwn(TONE, x) && TONE[x].c === k)); if (Object.keys(n).length) o.tones = n;
    if ('set' in o && !/^s\w{1,24}$/.test(o.set)) delete o.set;
    // Estilo, corte, largo y escote: solo valores conocidos y que tengan sentido en ese tipo
    if ('styles' in o) { const l = [...new Set(Array.isArray(o.styles) ? o.styles : [])].filter(k => Object.hasOwn(STYLES, k)).slice(0, 4); if (l.length) o.styles = l; else delete o.styles; }
    const p = parts(Object.hasOwn(SUBS, o.sub || '') ? SUBS[o.sub][0] : ''); for (const k of ['fit', 'len', 'neck']) if (k in o && !(p[k] && Object.hasOwn(p[k], o[k] || ''))) delete o[k];
    return o;
  }
  const toneList = i => cols(i).map(k => i.tones?.[k]).filter(Boolean);
  // Ocasiones: formalidad ideal (f), texto (why) y su código de vestimenta.
  // si / no: filtros de prenda que suman o restan; tr: cuánto cuentan las tendencias (1 si no se dice)
  const CLARO = ['celeste', 'rosa', 'lila', 'turquesa', 'amarillo', 'verde', 'azul', 'naranja'], NOCHE = ['negro', 'marino', 'burdeos', 'verde', 'morado', 'dorado', 'plata', 'rojo'];
  const RICO = { mat: ['terciopelo', 'seda', 'encaje'] }, NOVIA = [{ cat: ['entero'], color: ['blanco', 'beige'], v: 6 }, { sub: ['falda', 'faldalarga'], color: ['blanco'], v: 4 }];
  const SPORTY = { sub: ['zapatillas', 'running', 'sudadera', 'gorra', 'gorro', 'mochila', 'rinonera', 'vaquero', 'vaquera'], v: 2 }, DIBUJO = { pat: ['estampado', 'camuflaje', 'tiedye', 'tropical', 'frutas', 'halloween', 'logo'], v: 1 }, PUNTO = { sub: ['jersey', 'cardigan', 'camiseta', 'camisetaml', 'polo'], v: 1.5 };
  const OCC = {
    navEmpresa: { n: 'Cena de Navidad de empresa', f: 3.8, fest: 1, why: 'arreglado y con un solo detalle festivo, sin llegar a gala', si: [RICO], no: [SPORTY] },
    nochebuena: { n: 'Nochebuena', f: 3.6, fest: 1, why: 'especial y cómodo, con colores profundos o terciopelo', si: [RICO, { color: ['burdeos', 'verde', 'morado', 'rojo'] }], no: [SPORTY] },
    navFamilia: { n: 'Navidad o Reyes en familia', f: 3.3, fest: 1, why: 'especial pero cómodo para una sobremesa larga', si: [{ mat: ['punto', 'terciopelo'] }] },
    navAmigos: { n: 'Navidad con amigos', f: 2.8, fest: 1, why: 'informal con algún guiño navideño' },
    nochevieja: { n: 'Nochevieja', f: 4.4, tr: .5, fest: 1, why: 'la noche para brillar, con negro, metalizados o satén', si: [RICO, { color: ['negro', 'dorado', 'plata'] }], no: [SPORTY, PUNTO] },
    bodaDia: { n: 'Boda de día', f: 4.4, tr: .5, why: 'de invitado, con color y sin blanco, que es de la novia', si: [{ color: CLARO }], no: [...NOVIA, SPORTY, PUNTO, DIBUJO, { cat: ['entero', 'arriba'], color: ['negro'], v: .7 }] },
    bodaNoche: { n: 'Boda de tarde o noche', f: 4.8, tr: .5, why: 'formal, con tonos intensos o brillo y sin blanco, que es de la novia', si: [{ color: NOCHE }, RICO], no: [...NOVIA, SPORTY, PUNTO, DIBUJO, { sub: ['sombrero'], v: 3 }] },
    boda: { n: 'Boda', f: 4.7, tr: .5, why: 'de invitado, formal y sin blanco, que es de la novia', no: [...NOVIA, SPORTY, PUNTO, DIBUJO] },
    ceremonia: { n: 'Bautizo o comunión', f: 3.9, why: 'arreglado de día, con tonos suaves y sin excesos', si: [{ color: [...CLARO, 'beige'] }], no: [SPORTY, DIBUJO, { sub: ['fiesta', 'pajarita'], v: 1.5 }] },
    graduacion: { n: 'Graduación', f: 4.1, tr: .5, why: 'elegante, para salir bien en las fotos', no: [SPORTY, PUNTO, DIBUJO] },
    despedida: { n: 'Despedida de soltero o soltera', f: 2.8, why: 'cómodo y con ganas de fiesta' },
    gala: { n: 'Gala o cóctel', f: 4.6, tr: .5, why: 'formal de noche', si: [{ color: NOCHE }, RICO], no: [SPORTY, PUNTO, DIBUJO] },
    cenaElegante: { n: 'Cena elegante', f: 3.9, why: 'arreglado, de restaurante', si: [RICO], no: [SPORTY] },
    cita: { n: 'Cita', f: 3.3, why: 'cuidado, sin parecer disfrazado' },
    cenaAmigos: { n: 'Cena o copas con amigos', f: 2.7, why: 'informal con buena pinta' },
    comidaFamilia: { n: 'Comida familiar', f: 2.7, why: 'cómodo y cuidado' },
    fiesta: { n: 'Cumpleaños o fiesta', f: 3.1, why: 'con ganas de fiesta' },
    discoteca: { n: 'Discoteca', f: 3, why: 'de noche y cómodo para bailar', si: [{ color: ['negro', 'plata', 'dorado', 'rojo'] }, { sub: ['top', 'cuero'] }, { mat: ['seda', 'cuero'] }], no: [{ sub: ['maletin', 'shopper'], v: 2 }] },
    opera: { n: 'Ópera, ballet o estreno', f: 4, tr: .5, why: 'elegante de noche', si: [{ color: NOCHE }, RICO], no: [SPORTY, PUNTO, DIBUJO] },
    espectaculo: { n: 'Teatro o espectáculo', f: 3, why: 'cuidado y cómodo para estar sentado' },
    concierto: { n: 'Concierto o festival', f: 2.2, why: 'cómodo para estar de pie, con algo de actitud', si: [{ sub: ['cuero', 'vaquera', 'botas', 'zapatillas', 'bandolera', 'rinonera'] }], no: [{ sub: ['tacones', 'maletin', 'shopper'], v: 2 }] },
    entrevista: { n: 'Entrevista o presentación', f: 4.1, tr: .4, why: 'profesional y sobrio', si: [{ color: ['marino', 'gris', 'blanco', 'celeste', 'negro'] }], no: [SPORTY, DIBUJO, { sub: ['fiesta', 'top', 'sandalias'], v: 2 }] },
    trabajo: { n: 'Trabajo', f: 3, why: 'de oficina, sin corbata' },
    funeral: { n: 'Funeral', f: 4, sober: 1, tr: 0, why: 'sobrio y oscuro' },
    deporte: { n: 'Deporte', f: 1, sport: 1, tr: 0, why: 'ropa técnica' },
    aireLibre: { n: 'Campo, montaña o barbacoa', f: 1.6, tr: .5, why: 'cómodo, para moverte y que se pueda manchar', si: [{ sub: ['zapatillas', 'botas', 'vaquero', 'mochila', 'gorra'] }], no: [{ sub: ['tacones', 'zapatos', 'clutch', 'maletin'], v: 3 }, { mat: ['seda', 'encaje', 'terciopelo'], v: 1.5 }] },
    playa: { n: 'Playa o piscina', f: 1.4, tr: .5, why: 'fresco y ligero', si: [{ sub: ['sandalias', 'corto', 'tirantes', 'sombrero', 'shopper', 'gafas'] }, { mat: ['lino'] }], no: [{ sub: ['tacones', 'zapatos', 'botas', 'clutch', 'maletin'], v: 3 }] },
    viaje: { n: 'Viaje', f: 2, why: 'cómodo para el trayecto y por capas', si: [{ sub: ['zapatillas', 'mochila', 'bandolera', 'cardigan', 'sudadera'] }], no: [{ sub: ['tacones', 'clutch'], v: 3 }] },
    casual: { n: 'Informal', f: 2, why: 'cómodo para el día a día' }
  };
  // Cuánto encajan los brillos en cada ocasión
  const BRI = { nochevieja: 1.4, discoteca: 1.1, fiesta: .8, gala: .8, despedida: .6, navEmpresa: .5, nochebuena: .5, navAmigos: .5, bodaNoche: .5, opera: .4, concierto: .4, cenaElegante: .3, boda: .2, navFamilia: .2, cita: .2, cenaAmigos: .1, bodaDia: -.6, ceremonia: -.7, comidaFamilia: -.4, casual: -.6, playa: -.6, viaje: -.9, trabajo: -1.1, entrevista: -1.6, deporte: -1.6, aireLibre: -1.6, funeral: -4 };
  for (const k in OCC) { OCC[k].bri = BRI[k] || 0; OCC[k].key = k; OCC[k].party = { fiesta: 1.8, discoteca: 1.6, despedida: 1, nochevieja: .6, gala: -.6, opera: -.3 }[k] || 0; }
  for (const k of ['navFamilia', 'navAmigos', 'navEmpresa', 'nochebuena']) OCC[k].nav = { navFamilia: 1, navAmigos: 1.4, navEmpresa: -.3, nochebuena: .2 }[k];

  // ---------- Fiestas de España: las nacionales y otras fechas señaladas. Se calculan aquí, sin internet ----------
  function easter(y) { // domingo de Resurrección
    const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114;
    return iso(new Date(y, (n / 31 | 0) - 1, n % 31 + 1));
  }
  // {date, title, nat: festivo nacional, occ: ropa que pide, hour}
  function holidays(y) {
    const E = easter(y), F = (md, title, nat, occ = null, hour) => ({ date: md.length > 5 ? md : y + '-' + md, title, nat: !!nat, occ, hour });
    let mom = y + '-05-01'; while (day(mom).getDay()) mom = add(mom, 1);
    return [F('01-01', 'Año Nuevo', 1, 'navFamilia'), F('01-05', 'Noche de Reyes', 0), F('01-06', 'Día de Reyes', 1, 'navFamilia'), F('02-14', 'San Valentín', 0, 'cita', 21), F('03-19', 'Día del Padre', 0), F(add(E, -3), 'Jueves Santo', 0), F(add(E, -2), 'Viernes Santo', 1), F(E, 'Domingo de Resurrección', 0),
      F('05-01', 'Día del Trabajador', 1), F(mom, 'Día de la Madre', 0), F('06-23', 'Noche de San Juan', 0), F('08-15', 'Asunción de la Virgen', 1), F('10-12', 'Fiesta Nacional de España', 1), F('10-31', 'Halloween', 0), F('11-01', 'Todos los Santos', 1), F('12-06', 'Día de la Constitución', 1), F('12-08', 'Inmaculada Concepción', 1),
      F('12-24', 'Nochebuena', 0, 'nochebuena', 21), F('12-25', 'Navidad', 1, 'navFamilia'), F('12-31', 'Nochevieja', 0, 'nochevieja', 21)].sort((a, b) => a.date < b.date ? -1 : 1);
  }
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const has = (t, words) => words.some(w => new RegExp('(^|[^a-z0-9])' + w + '($|[^a-z0-9])').test(t));
  const W = {
    empresa: ['empresa', 'trabajo', 'curro', 'oficina', 'equipo', 'departamento', 'dpto', 'companer[oa]s', 'jef[ea]s?', 'corporativ[oa]', 'clientes?', 'work', 'office', 'team', 'company', 'feina'],
    familia: ['famili[a-z]*', 'padres', 'suegr[oa]s?', 'abuel[oa]s?', 'yay[oa]s?', 'ti[oa]s?', 'prim[oa]s?', 'herman[oa]s?', 'cunad[oa]s?', 'mama', 'papa', 'family', 'en casa'],
    amigos: ['amig[oa]s?', 'colegas?', 'chic[oa]s', 'cole', 'uni', 'universidad', 'pandilla', 'cuadrilla', 'friends', 'amigo invisible', 'amics'],
    navidad: ['navidad', 'navide[nñ][oa]s?', 'nadal', 'christmas', 'xmas', 'reyes', 'nochebuena', 'noche buena'],
    comer: ['cenas?', 'comidas?', 'almuerzo', 'dinner', 'lunch', 'sopar', 'dinar', 'brunch', 'restaurante', 'tapas', 'copas', 'afterwork']
  };
  // Devuelve {occ, sure, alt[]}: occ null = no afecta a la ropa
  function classify(ev, learned = {}) {
    const t = norm(ev.title + ' ' + (ev.place || '')), key = norm(ev.title).trim();
    if (learned[key] !== undefined) return { occ: learned[key] || null, sure: true, alt: [] };
    const d = ev.date || '', md = d.slice(5), hour = ev.time ? +ev.time.slice(0, 2) : null;
    const emp = has(t, W.empresa), fam = has(t, W.familia), ami = has(t, W.amigos), eat = has(t, W.comer);
    const R = (occ, sure = true, alt = []) => ({ occ, sure, alt });
    if (has(t, ['funeral', 'entierro', 'tanatorio', 'velatorio'])) return R('funeral');
    if (has(t, ['despedida de solter[oa]s?'])) return R('despedida');
    if (has(t, ['bodas?', 'wedding'])) {
      if (has(t, ['aniversario', 'bodas de (plata|oro)'])) return R('cenaElegante');
      if (has(t, ['prueba', 'regalo', 'lista', 'invitacion(es)?', 'preparativos', 'organizar', 'pagar', 'comprar'])) return R(null, false, ['casual', 'bodaDia', 'bodaNoche']);
      return hour === null ? R('boda', false, ['bodaDia', 'bodaNoche']) : R(hour >= 6 && hour < 17 ? 'bodaDia' : 'bodaNoche');
    }
    if (has(t, ['bautizos?', 'comunion(es)?', 'confirmacion de [a-z]+', 'bateig', 'comunio'])) return R('ceremonia');
    if (has(t, ['graduacion', 'orla', 'graduation'])) return R('graduacion');
    if (has(t, ['nochevieja', 'noche vieja', 'fin de ano', 'cotillon', 'new year.?s eve', 'cap d.any'])) return R('nochevieja');
    if (has(t, ['gala', 'black tie', 'etiqueta', 'coctel', 'cocktail'])) return R('gala');
    if (has(t, W.navidad) || (eat && ['12-24', '12-25', '01-01', '01-06'].includes(md) && !emp)) {
      if (emp) return R('navEmpresa');
      if (ami) return R('navAmigos');
      if (has(t, ['nochebuena', 'noche buena']) || md === '12-24' && !(hour < 18 && hour !== null)) return R('nochebuena');
      if (fam || has(t, ['nochebuena', 'noche buena', 'reyes']) || ['12-24', '12-25', '01-01', '01-06'].includes(md)) return R('navFamilia');
      if (eat || has(t, ['fiesta', 'party', 'celebracion'])) return R('navEmpresa', false, ['navEmpresa', 'navFamilia', 'navAmigos']);
      return R(null, false, ['navEmpresa', 'navFamilia', 'navAmigos']);
    }
    if (eat && md === '12-31') return R('nochevieja');
    if (has(t, ['gimnasio', 'gym', 'yoga', 'pilates', 'padel', 'tenis', 'futbol', 'running', 'correr', 'crossfit', 'spinning', 'entren[a-z]*', 'natacion'])) return R('deporte');
    if (has(t, ['entrevista', 'presentacion', 'conferencia', 'ponencia', 'interview', 'juicio', 'defensa (del?|de la)? ?(tfg|tfm|tesis)'])) return R('entrevista');
    if (has(t, ['discoteca', 'clubbing', 'salir de fiesta'])) return R('discoteca');
    if (has(t, ['cumple', 'cumpleanos', 'aniversario', 'fiesta', 'party', 'birthday', 'baby shower', 'halloween', 'carnaval', 'verbena', 'feria'])) return R('fiesta');
    if (has(t, ['opera', 'ballet', 'estreno', 'premiere'])) return R('opera');
    if (has(t, ['conciertos?', 'festival', 'concert'])) return R('concierto');
    if (has(t, ['teatro', 'musical', 'monologo', 'circo', 'theatre'])) return R('espectaculo');
    if (has(t, ['pedida de mano'])) return R('cenaElegante');
    if (has(t, ['san valentin'])) return R('cita');
    if (has(t, ['cita romantica', 'cita con', 'date night']) && !has(t, ['medic[oa]', 'doctora?', 'dentista'])) return R('cita', false, ['cita', 'casual']);
    if (eat) {
      if (emp) return R('cenaElegante');
      if (has(t, ['elegante', 'estrella michelin', 'gastronomic[oa]', 'degustacion'])) return R('cenaElegante');
      if (ami || has(t, ['tapas', 'copas', 'afterwork', 'brunch'])) return R('cenaAmigos');
      if (fam) return R('comidaFamilia');
      return R(hour !== null && hour < 18 ? 'comidaFamilia' : 'cenaAmigos', false, ['cenaAmigos', 'cenaElegante', 'comidaFamilia', 'cita']);
    }
    if (has(t, ['playa', 'piscina', 'beach'])) return R('playa');
    if (has(t, ['barbacoa', 'bbq', 'picnic', 'excursion', 'senderismo', 'montana', 'camping', 'casa rural', 'calcotada'])) return R('aireLibre');
    if (has(t, ['viaje', 'vuelo', 'aeropuerto', 'ave a', 'tren a', 'flight'])) return R('viaje');
    if (has(t, ['reunion', 'meeting', 'cliente', 'comite', 'junta'])) return R('trabajo');
    return R(null, false, ['casual', 'trabajo', 'cenaAmigos', 'cenaElegante', 'fiesta']);
  }

  const clash = (a, b) => {
    if (a === 'multi' || b === 'multi') { const o = a === 'multi' ? b : a; return o === 'multi' ? -1.6 : COLORS[o][2] === null ? 0.4 : -0.6; }
    if (a === b) return a === 'denim' ? -0.6 : 0.35;
    const [x, y] = [a, b].sort();
    if (x === 'marino' && y === 'negro' || x === 'marron' && y === 'negro') return -0.5;
    const h = COLORS[a][2], k = COLORS[b][2];
    if (h === null || k === null) return 0.3;
    const d = Math.min(Math.abs(h - k), 360 - Math.abs(h - k));
    return d < 35 ? 0.1 : d > 145 ? -0.3 : -1;
  };
  // Entre dos prendas con uno o varios colores: pesa el principal, y suma que una repita un color de la otra
  function match(x, y) {
    const m = clash(x.color, y.color); if (!(x.cols?.length > 1 || y.cols?.length > 1)) return m;
    const a = cols(x), b = cols(y); let all = 0; for (const p of a) for (const q of b) all += clash(p, q);
    return m * .65 + all / (a.length * b.length) * .35 + (a.some(p => b.includes(p)) ? .5 : 0);
  }
  const FEST = ['rojo', 'burdeos', 'verde', 'dorado', 'plata'];
  // Ropa de deporte: por su subtipo, salvo que se haya marcado como informal o más
  const sport = i => !!SUBS[i.sub][4] && !(i.formal >= 2);
  // Nivel que se enseña, de 1 a 5. El más bajo, «Deportiva», es solo para el deporte: una sudadera o una gorra son informales
  const level = i => i.formal === PARTY ? PARTY : i.formal === SPORTY_F || i.formal < 1.5 && SUBS[i.sub][4] ? SPORTY_F : Math.min(5, Math.max(2, Math.round(i.formal)));
  const cat = i => SUBS[i.sub][0];
  const NOW = { frio: 'i', templado: 'po', calor: 'v' };
  const WARM = { frio: 2.7, templado: 1.9, calor: 1 };

  // ¿Cumple la prenda un filtro como {cat: [...], color: [...]}? Tiene que cumplir todo lo que nombre
  const KEYS = { cat: i => SUBS[i.sub][0], sub: i => i.sub, color: i => i.color, mat: i => i.mat, pat: i => i.pat };
  // any: vale también un color secundario
  const is = (i, q, any) => { for (const k in KEYS) if (q[k] && !(any && k === 'color' ? cols(i).some(c => q[k].includes(c)) : q[k].includes(KEYS[k](i)))) return false; return true; };

  // ---------- Tendencias: public/tendencias.json, que se revisa solo cada cierto tiempo ----------
  const TREND = { subs: SUBS, colores: COLORS, mats: MATS, pats: PATS, tonos: TONE }, OF = { cat: CATS, sub: SUBS, color: COLORS, mat: MATS, pat: PATS }, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  // Deja solo lo que la app entiende; null si no sirve
  function trends(j) {
    if (!j || !/^\d{4}-\d\d-\d\d$/.test(j.fecha)) return null;
    const v = x => Math.min(1, Math.max(0, +x || 0)), txt = (x, n) => String(x ?? '').slice(0, n), arr = x => Array.isArray(x) ? x : [], T = { fecha: j.fecha, temporada: txt(j.temporada, 40), resumen: arr(j.resumen).slice(0, 5).map(x => txt(x, 200)) };
    for (const g in TREND) T[g] = Object.fromEntries(Object.entries(j[g] || {}).filter(([k]) => own(TREND[g], k)).map(([k, x]) => [k, v(x)]));
    const q = f => { const e = Object.entries(f || {}); return e.length && e.every(([k, l]) => own(OF, k) && Array.isArray(l) && l.length && l.every(x => own(OF[k], x))) ? Object.fromEntries(e) : null; };
    T.combos = arr(j.combos).slice(0, 30).map(c => ({ n: txt(c?.n, 60), a: q(c?.a), b: q(c?.b), v: v(c?.v) })).filter(c => c.n && c.a && c.b);
    T.fuentes = arr(j.fuentes).slice(0, 12).filter(f => /^https:\/\//.test(f?.u)).map(f => ({ n: txt(f.n, 40), u: txt(f.u, 400) }));
    return T;
  }
  // Lo actual que es una prenda suelta, de 0 a 1,2
  const hot = (i, T) => Math.min(1.2, (T.subs[i.sub] || 0) + (T.colores[i.color] || 0) + Math.max(0, ...toneList(i).map(k => T.tonos[k] || 0)) + (T.mats[i.mat] || 0) * (['cuero', 'vaquera'].includes(i.sub) ? 0 : 1) + (i.pat === 'liso' ? 0 : T.pats[i.pat] || 0));
  const combosIn = (set, T) => T.combos.filter(c => set.some(x => is(x, c.a, true) && set.some(y => y !== x && is(y, c.b, true)))).sort((a, b) => b.v - a.v);
  // Por qué un conjunto va con la temporada, para contarlo en pantalla
  function chic(set, T, occKey) {
    if (!T || OCC[occKey]?.tr === 0) return [];
    const c = combosIn(set, T).slice(0, 2).map(x => x.n); if (c.length) return c;
    const e = {}; for (const i of set) for (const [g, k, n] of [...toneList(i).map(t => ['tonos', t, () => 'el tono ' + TONE[t].n.toLowerCase()]), ['colores', i.color, () => 'el color ' + COLORS[i.color][0].toLowerCase()], ['mats', i.mat, () => MATS[i.mat].toLowerCase()], ['subs', i.sub, () => SUBS[i.sub][1].toLowerCase()], ['pats', i.pat, () => PATS[i.pat].toLowerCase()]]) { const v = T[g][k] || 0; if (v >= .4) e[n()] = v; }
    return Object.entries(e).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  }

  // ---------- El tiempo ----------
  // De la previsión de un día a frío, templado o calor; de noche pesa más la mínima
  function band(w, hour = null) {
    const k = hour !== null && (hour >= 20 || hour < 7) ? .3 : .7, t = w.amax * k + w.amin * (1 - k);
    return t < 13 ? 'frio' : t < 22 ? 'templado' : 'calor';
  }
  const rainy = w => w.snow > 0 || w.prob >= 50 && w.mm >= 1;
  function wet(i) {
    if (i.sub === 'sandalias' || i.mat === 'ante' && ['calzado', 'encima', 'bolsos'].includes(cat(i))) return -2.5;
    if (cat(i) === 'calzado' && i.mat === 'lona') return -1.2;
    return { botas: 1.2, gabardina: 1.6, plumas: .8 }[i.sub] || 0;
  }

  // ---------- Gustos: i = prenda, c = pareja de colores, p = conjunto, f = más o menos formal según el plan ----------
  const MAIN = ['arriba', 'abajo', 'entero', 'encima'], two = (a, b) => [a, b].sort().join('+'), lim = (v, m) => Math.max(-m, Math.min(m, v));
  const base = set => set.filter(i => ['arriba', 'abajo', 'entero'].includes(cat(i)));
  const baseKey = set => base(set).map(i => i.id).sort().join('+');
  const hues = set => { const m = set.filter(i => MAIN.includes(cat(i))), out = new Set(); for (let a = 0; a < m.length; a++) for (let b = a + 1; b < m.length; b++) out.add(two(m[a].color, m[b].color)); return [...out]; };
  // que: 'si' me gusta, 'puesto', 'no', 'color', 'prenda' (con id), 'mucho' muy arreglado, 'poco' muy informal
  function taste(old, set, occKey, que, id) {
    const t = { i: { ...old?.i }, c: { ...old?.c }, p: { ...old?.p }, f: { ...old?.f }, s: { ...old?.s }, n: (old?.n || 0) + 1 }, add = (o, k, v, m) => { o[k] = Math.round(lim((o[k] || 0) + v, m) * 100) / 100; };
    const k = baseKey(set);
    if (que === 'si' || que === 'puesto') { const w = que === 'si' ? 1 : .4; add(t.p, k, w, 2); for (const h of hues(set)) add(t.c, h, .4 * w, 1.6); for (const i of set) add(t.i, i.id, .15 * w, 1); for (const k of new Set(base(set).flatMap(styles))) add(t.s, k, .1 * w, 1); }
    if (que === 'no') { for (const x of new Set(base(set).flatMap(styles))) add(t.s, x, -.05, 1); add(t.p, k, -4, 6); for (const h of hues(set)) add(t.c, h, -.2, 2); }
    if (que === 'color') { add(t.p, k, -3, 6); for (const h of hues(base(set).length > 1 ? base(set) : set)) add(t.c, h, -1, 2); }
    if (que === 'prenda' && id) add(t.i, id, -1.5, 4);
    if (que === 'mucho' || que === 'poco') { add(t.f, occKey, que === 'mucho' ? -.3 : .3, 1); add(t.p, k, -1, 6); }
    return t;
  }

  // Escotes y largos poco apropiados para según qué plan
  const BARE = ['halter', 'palabra', 'pronunciado', 'espalda', 'hombros'], COVER = { entrevista: 1.8, funeral: 1.8, trabajo: 1.1, ceremonia: .5 };
  const bare = (i, occ) => (COVER[occ] || 0) * ((BARE.includes(i.neck) ? 1 : 0) + (i.len === 'corto' ? (cat(i) === 'encima' ? 0 : .8) : 0));
  // Puntos por estilo: el que se pide manda; los favoritos y lo aprendido solo inclinan la balanza
  const LOUD = { arriba: 2.4, abajo: 2.1, entero: 2.4, encima: 1.8, calzado: 2, bolsos: 1.2, joyeria: .9, extra: .9 };
  function vibe(i, o, X) {
    const l = X.st?.get(i) || styles(i), k = o.sober || o.sport ? .2 : 1; let s = 0;
    if (X.style && l.includes(X.style)) s += LOUD[cat(i)] * (i.styles?.length ? 1.1 : 1);
    if (!X.style && X.favs?.length && l.some(x => X.favs.includes(x))) s += .6;
    if (!X.style && X.taste?.s) s += Math.max(...l.map(x => X.taste.s[x] || 0)) * .5;
    return s * k;
  }
  function fit(i, o, temp, used, T, X = {}) {
    let s = -Math.pow(Math.abs(i.formal - o.f), 1.5) * 1.1;
    if (X.style && o.f < 3.8 && !o.sober && !o.sport && (X.st?.get(i) || styles(i)).includes(X.style)) s *= .4; // en planes sin protocolo, el estilo pedido pesa más que lo arreglado que sea
    const c = cat(i), w = i.warm - WARM[temp];
    s -= Math.abs(w) * (c === 'arriba' || c === 'encima' ? 0.6 : ['extra', 'bolsos', 'joyeria'].includes(c) ? 0.1 : 0.35);
    if (i.sea && ![...NOW[temp]].some(x => i.sea.includes(x))) s -= c === 'calzado' || c === 'encima' ? 3 : 2;
    if (temp === 'frio' && ['sandalias', 'corto', 'cortodep'].includes(i.sub)) s -= 3;
    if (temp === 'calor' && i.warm === 3) s -= 2;
    if (sport(i) !== !!o.sport && !(o.sport && i.formal === SPORTY_F)) s -= o.sport ? 2 : X.style === 'deportivo' && o.f <= 2.9 && !o.sober ? .8 : 5;
    if (i.formal === PARTY) s += o.party;
    s += vibe(i, o, X) - bare(i, o.key);
    if (o.sober) s += cols(i).every(k => ['negro', 'marino', 'gris'].includes(k)) ? 0.8 : i.color === 'blanco' && c === 'arriba' ? 0 : -3;
    for (const q of o.si || []) if (is(i, q, true)) s += .6;
    for (const q of o.no || []) if (is(i, q)) s -= q.v;
    if (T) s += hot(i, T) * .8 * (o.tr ?? 1);
    const g = glow(i); if (g) s += g * o.bri;
    if (i.pat === 'navideno') s += o.nav ?? (X.xmas && o.f <= 3 && !o.sport ? .2 : -5);
    if (i.pat === 'halloween' && !X.hallow) s -= 4;
    if (X.rain) s += wet(i);
    if (X.taste) s += X.taste.i?.[i.id] || 0;
    if (i.fav) s += 0.4;
    s -= (used[i.id] || 0) * ({ arriba: 2.4, entero: 2.4, abajo: 1, encima: 0.2, calzado: 0.25, extra: 0.3, bolsos: 0.2, joyeria: 0.3 }[c]);
    return s;
  }
  // ---------- Conjuntos: prendas que se compraron juntas y comparten el campo set ----------
  // Las prendas con las que va; vacío si no tiene pareja
  const mates = (i, items) => i.set ? items.filter(x => x.set === i.set && x.id !== i.id) : [];
  // Conjuntos que se pueden llevar enteros ahora: id -> tipos de prenda que lo completan
  function kits(items) {
    const all = new Map(), out = new Map(); for (const i of items) if (i.set) all.set(i.set, [...(all.get(i.set) || []), i]);
    for (const [k, l] of all) { const need = new Set(l.map(cat)); if (need.size > 1 && [...need].every(c => l.some(i => cat(i) === c && !i.wash))) out.set(k, { need: [...need], l: l.filter(i => !i.wash) }); }
    return out;
  }
  // De un conjunto de ropa: qué conjuntos lleva enteros (full) y cuáles a medias (split)
  function kitsIn(set, K) {
    const full = [], split = []; if (!K.size) return { full, split };
    const one = set.some(i => cat(i) === 'entero');
    for (const k of new Set(set.map(i => i.set))) { const q = K.get(k); if (!q) continue; const got = new Set(set.filter(i => i.set === k).map(cat)); (needs(q, one).every(c => got.has(c)) ? full : split).push(k); }
    return { full, split };
  }
  // Con un vestido no hacen falta las piezas de arriba y abajo, y al revés
  const needs = (q, one) => { const n = q.need, two = n.includes('arriba') || n.includes('abajo'); return !two || !n.includes('entero') ? n : n.filter(c => one ? c !== 'arriba' && c !== 'abajo' : c !== 'entero'); };
  // used: {idPrenda: 0..1} según lo reciente que sea su último uso; T: tendencias
  // X.must: prenda que tiene que salir sí o sí
  // X: {rain: llueve, taste: gustos, seen: conjuntos ya llevados con la misma gente}
  function looks(items, occKey, temp, used = {}, want = 12, T = null, X = {}) {
    X = { ...X };
    const shift = X.taste?.f?.[occKey] || 0, o = shift ? { ...OCC[occKey], f: OCC[occKey].f + shift } : OCC[occKey], own2 = X.taste || X.seen, st = new Map(items.map(i => [i, styles(i)])), by = {}, tr = (T ? o.tr ?? 1 : 0) * (X.style ? .35 : 1); // si se pide un estilo, manda más que la moda
    // Qué lado de cada combinación de moda cumple cada prenda, calculado una sola vez
    const A = new Map(), B = new Map(); if (tr) for (const i of items) for (const [m, k] of [[A, 'a'], [B, 'b']]) m.set(i, T.combos.reduce((n, c, j) => is(i, c[k], true) ? n | 1 << j : n, 0));
    const duo = set => { let m = 0, v = 0; for (const x of set) if (A.get(x)) for (const y of set) if (x !== y) m |= A.get(x) & B.get(y); for (let j = 0; m; j++, m >>>= 1) if (m & 1) v += T.combos[j].v; return Math.min(v, 2) * tr; };
    X.st = st; for (const c in CATS) by[c] = [];
    const must = X.must, mc = must && cat(must);
    for (const i of items) if (must && cat(i) === mc ? i.id === must.id : !i.wash) by[cat(i)].push({ i, s: fit(i, o, temp, used, tr ? T : null, X) });
    for (const c in by) by[c].sort((a, b) => b.s - a.s || (a.i.id < b.i.id ? -1 : 1));
    // Las piezas de un conjunto entran siempre a concurso, para poder proponerlo entero
    const K = kits(must ? items.filter(i => cat(i) !== mc || i.id === must.id).map(i => i.id === must.id ? { ...i, wash: false } : i) : items), top = (c, n) => K.size ? by[c].filter((x, j) => j < n || K.has(x.i.set)) : by[c].slice(0, n);
    const bases = [];
    if (mc !== 'entero') for (const a of top('arriba', 14)) for (const b of top('abajo', 14)) bases.push([a, b]);
    if (mc !== 'arriba' && mc !== 'abajo') for (const e of top('entero', 12)) bases.push([e, { i: null, s: e.s }]); // una pieza cuenta como dos
    const shoes = by.calzado.length ? top('calzado', 8) : [{ i: null, s: -3 }], out = [];
    // kit: conjunto que hay que completar con su chaqueta o sus complementos; vacío, elección libre
    const build = (b, z, kit, skip) => {
      const set = [...b, z].filter(x => x.i).map(x => x.i), want = kit ? needs(K.get(kit), !b[1].i) : [];
      let s = b[0].s + b[1].s + z.s * 1.1 + pairs(set, o);
      let best = null;
      const coat = want.includes('encima'); for (const e of coat ? by.encima.filter(x => x.i.set === kit) : by.encima.slice(0, 8)) {
        if (skip?.has(e.i.set) && e.i !== must) continue;
        if (!coat && mc !== 'encima' && set[0].sub === 'traje' && e.i.sub !== 'abrigo') continue;
        const v = e.s + pairs([...set, e.i], o) - pairs(set, o) + (temp === 'frio' ? 4 : temp === 'templado' ? 0.8 : -3);
        if ((v > 0 || coat || mc === 'encima') && (!best || v > best.v)) best = { v, i: e.i };
      }
      if (best) { set.push(best.i); s += Math.min(best.v, 2); }
      // Un bolso, una joya y un complemento como mucho, y solo si suman
      for (const g of o.sport && !kit ? [mc].filter(c => ['bolsos', 'joyeria', 'extra'].includes(c)) : ['bolsos', 'joyeria', 'extra']) {
        let ex = null;
        const own = want.includes(g); for (const e of own ? by[g].filter(x => x.i.set === kit) : by[g].slice(0, 12)) {
          if (skip?.has(e.i.set) && e.i !== must) continue; const k = e.i.sub;
          if (g === mc || own) { ex = { v: 0, i: e.i }; break; }
          if ((k === 'corbata' || k === 'pajarita') && (o.f < 4 || !['camisa', 'traje'].includes(set[0].sub))) continue;
          if (['bufanda', 'gorro', 'guantes'].includes(k) && temp !== 'frio' || k === 'paraguas' && !X.rain) continue;
          if (k === 'medias' && (temp === 'calor' || !set.some(i => ['vestido', 'fiesta', 'falda', 'faldalarga'].includes(i.sub)))) continue;
          if (o.sober && g === 'joyeria' && k !== 'reloj') continue;
          const v = e.s + (k === 'paraguas' ? 4 : 1.4) + pairs([...set, e.i], o) - pairs(set, o);
          if (v > 0 && (!ex || v > ex.v)) ex = { v, i: e.i };
        }
        if (ex) { set.push(ex.i); s += Math.min(ex.v, 0.5); }
      }
      if (tr) s += duo(set);
      s += shape(set, X.style) + accord(set, st);
      if (own2) { const k = baseKey(set); if (X.taste) { s += X.taste.p?.[k] || 0; for (const h of hues(set)) s += X.taste.c?.[h] || 0; } if (X.seen?.has(k)) s -= 4; }
      const q = kitsIn(set, K); s += q.full.length * 1.5 - q.split.length * 1.5;
      out.push({ s, ids: set.map(x => x.id), ...q });
    };
    const LATE = ['encima', 'bolsos', 'joyeria', 'extra'];
    for (const b of bases) for (const z of shoes) {
      if (!K.size) { build(b, z, ''); continue; }
      const set = [...b, z].filter(x => x.i).map(x => x.i), one = !b[1].i, whole = new Set();
      for (const [k, q] of K) { const n = needs(q, one), late = n.filter(c => LATE.includes(c)); if (late.length && (late.length < n.length || must?.set === k) && n.every(c => late.includes(c) || set.some(i => i.set === k && cat(i) === c))) { whole.add(k); build(b, z, k); } }
      build(b, z, '', whole); // y la misma base sin la pieza del conjunto
    }
    out.sort((a, b) => b.s - a.s);
    // Variedad: cada propuesta nueva debe diferenciarse de las anteriores
    const pick = [];
    while (pick.length < want && out.length) {
      let bi = -1, bs = -1e9;
      for (let k = 0; k < out.length; k++) {
        const c = out[k]; if (c.s < bs) break;
        let p = 0;
        for (const q of pick) {
          const same = q.ids.slice(0, 2).filter(x => c.ids.slice(0, 2).includes(x)).length;
          p += same === 2 ? 5 : same ? 0.9 : 0;
        }
        if (c.s - p > bs) { bs = c.s - p; bi = k; }
      }
      // Antes de proponer una pieza suelta de un conjunto, se propone el conjunto entero, salvo que encaje mucho peor con el plan
      for (const k of out[bi].split) if (!pick.some(p => p.full.includes(k))) { const j = out.findIndex(c => c.full.includes(k)); if (j >= 0 && out[j].s > out[bi].s - 8) { bi = j; break; } }
      pick.push(out.splice(bi, 1)[0]);
    }
    return pick;
  }
  // Equilibrio de volúmenes: algo ancho pide algo ajustado al lado
  const volume = i => i.fit || (i.sub === 'leggings' ? 'ajustado' : ''), WIDE = ['ancho', 'vuelo'];
  function shape(set, style) {
    const g = c => set.find(i => cat(i) === c), a = g('arriba'), b = g('abajo'), e = g('encima'), x = a && volume(a), y = b && volume(b); let s = 0;
    if (x && y) { if (x === 'ajustado' && WIDE.includes(y) || y === 'ajustado' && WIDE.includes(x)) s += .8; else if (WIDE.includes(x) && WIDE.includes(y)) s -= style === 'urbano' ? .1 : 1.1; else if (x === 'ajustado' && y === 'ajustado') s -= .2; }
    if (a?.len === 'corto' && WIDE.includes(y)) s += .3; if (a?.len === 'largo' && ['rodilla', 'midi'].includes(b?.len)) s -= .5;
    if (e && volume(e) === 'ajustado' && (x === 'ancho' || g('entero') && volume(g('entero')) === 'ancho')) s -= .9; // una chaqueta ceñida no cabe sobre algo oversize
    return s;
  }
  // Que las prendas hablen el mismo idioma: suma compartir estilo y resta mezclar deporte con lo delicado
  const FAR = { deportivo: ['elegante', 'romantico', 'coquette', 'sexy'], urbano: ['elegante'] };
  function accord(set, st) {
    const m = set.filter(i => MAIN.includes(cat(i)) || cat(i) === 'calzado').map(i => st.get(i)); let s = 0;
    for (let a = 0; a < m.length; a++) for (let b = a + 1; b < m.length; b++) { if (m[a].some(k => m[b].includes(k))) s += .15; else if (m[a].every(k => m[b].every(q => FAR[k]?.includes(q) || FAR[q]?.includes(k)))) s -= .3; }
    return s;
  }
  // Cuántas prendas del conjunto son del estilo pedido, sin contar complementos
  const styled = (set, k) => { const m = set.filter(i => MAIN.includes(cat(i)) || cat(i) === 'calzado'); return { n: m.filter(i => styles(i).includes(k)).length, of: m.length }; };
  function pairs(set, o) {
    let s = 0, pat = 0; const hues = new Set(), twin = (i, n) => i.set && set.findIndex(x => x.set === i.set) < n; // la segunda pieza de un conjunto no cuenta como otro estampado
    for (let a = 0; a < set.length; a++) {
      if (!twin(set[a], a) && (set[a].pat && !['liso', 'bordado'].includes(set[a].pat) || set[a].color === 'multi' || cols(set[a]).length > 2)) pat++;
      if (COLORS[set[a].color][2] !== null) hues.add(set[a].color);
      for (let b = a + 1; b < set.length; b++) {
        if (set[a].set && set[a].set === set[b].set) { s += .3; continue; }
        s += match(set[a], set[b]) * 0.6;
        s -= Math.max(0, Math.abs(set[a].formal - set[b].formal) - 1.3) * 0.5;
      }
    }
    const sh = set.filter((i, n) => glow(i) >= .5 && !twin(i, n)).length; if (sh > 1) s -= (sh - 1) * 1.2; // un solo detalle brillante
    if (pat > 1) s -= (pat - 1) * 1.6;
    if (hues.size > 2) s -= (hues.size - 2) * 1.2;
    if (o.fest && set.some(i => cols(i).some(k => FEST.includes(k)))) s += 1.4;
    return s;
  }
  // ---------- Con quién: para no repetir conjunto con la misma gente ----------
  // persons: [{id, n}] que ha apuntado la persona; salen como 'p:id'
  function people(title, occKey, persons = []) {
    const t = norm(title), out = new Set(), known = persons.filter(p => p.n && has(t, [norm(p.n).replace(/[^a-z0-9 ]/g, '.')]));
    for (const p of known) out.add('p:' + p.id);
    if (has(t, W.empresa) || ['trabajo', 'navEmpresa'].includes(occKey)) out.add('trabajo');
    if (has(t, W.familia) || ['nochebuena', 'navFamilia', 'comidaFamilia'].includes(occKey)) out.add('familia');
    if (has(t, W.amigos) || ['cenaAmigos', 'navAmigos'].includes(occKey) && !/ con /.test(' ' + t)) out.add('amigos');
    const m = title.match(/(?:^|\s)con\s+((?:[A-ZÁÉÍÓÚÑ][\p{L}]+(?:\s*,\s*|\s+y\s+|\s+e\s+)?)+)/u);
    if (m) for (const x of m[1].split(/\s*,\s*|\s+y\s+|\s+e\s+/)) { const w = x.trim().split(' ')[0]; if (w && !known.some(p => norm(p.n).split(' ')[0] === norm(w))) out.add(w); }
    return [...out];
  }

  // ---------- Maleta ----------
  // days: [{date, occ, temp, rain}]. Elige un conjunto por día intentando llevar pocas prendas
  function pack(items, days, T, X = {}) {
    const bag = new Map(), out = [], COST = { arriba: .5, abajo: 1.8, entero: 1, calzado: 4, encima: 5, bolsos: 2.5, joyeria: 1, extra: .8 }, by = new Map(items.map(i => [i.id, i]));
    for (const d of days) {
      let best = null; const XD = { ...X, rain: d.rain, xmas: d.xmas };
      const pool = [...looks(items, d.occ, d.temp, {}, 24, T, XD)];
      // también se prueba solo con lo que ya va en la maleta
      if (bag.size) pool.push(...looks(items.filter(i => bag.has(i.id)), d.occ, d.temp, {}, 12, T, XD));
      for (const l of pool) {
        let s = l.s; for (const id of l.ids) { const c = cat(by.get(id)), n = bag.get(id) || 0; if (!n) s -= COST[c]; else if (c === 'arriba' || c === 'entero') s -= 3 * n; else if (c === 'abajo') s -= .5 * n; }
        if (out.some(o => baseKey(o.ids.map(i => by.get(i))) === baseKey(l.ids.map(i => by.get(i))))) s -= 3;
        if (!best || s > best.s) best = { s, ids: l.ids };
      }
      const ids = best?.ids || []; for (const id of ids) bag.set(id, (bag.get(id) || 0) + 1);
      out.push({ ...d, ids });
    }
    const order = Object.keys(CATS), list = [...bag.keys()].sort((a, b) => order.indexOf(cat(by.get(a))) - order.indexOf(cat(by.get(b))));
    const n = new Set(days.map(d => d.date).filter(Boolean)).size, basics = [`Ropa interior (${n + 1})`, `Calcetines o medias (${n + 1})`, 'Pijama', 'Neceser', 'Cargador del móvil', 'Documentación'];
    if (days.some(d => d.rain) && !list.some(id => by.get(id).sub === 'paraguas')) basics.push('Paraguas');
    if (days.some(d => d.occ === 'playa')) basics.push('Bañador', 'Toalla', 'Crema solar'); else if (days.some(d => d.temp === 'calor')) basics.push('Crema solar');
    return { days: out, list, basics };
  }
  // Qué falta para poder vestir esa ocasión como es debido
  function gaps(items, occKey) {
    const o = OCC[occKey], av = items.filter(i => !i.wash), of = c => av.filter(i => cat(i) === c), g = [];
    if (!of('entero').length) { if (!of('arriba').length) g.push('una parte de arriba'); if (!of('abajo').length) g.push('una parte de abajo'); }
    if (!of('calzado').length) g.push('calzado');
    const soft = [];
    const main = [...of('arriba'), ...of('entero')], sh = of('calzado');
    const max = a => Math.max(...a.map(i => i.formal));
    if (o.f >= 3 && main.length && max(main) < o.f - 1) soft.push('la ropa');
    if (o.f >= 3 && sh.length && max(sh) < o.f - 1) soft.push('el calzado');
    if (o.sport && !av.some(sport)) soft.push('la ropa de deporte');
    return { hard: g, soft };
  }

  // ---------- Fechas y calendario ----------
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
  const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  const mk = (title, date, time, place, src) => ({ id: 'e' + hash(norm(title) + date + (time || '')), title, date, time: time || '', place: place || '', src });
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DOW = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  const valid = (y, m, d) => { const x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === d ? iso(x) : null; };
  // Busca fecha y hora en un texto; devuelve también el texto sin ellas
  function when(txt, today) {
    let t = txt, date = null, time = '', m;
    const cut = r => { t = t.replace(r, ' '); };
    if (m = t.match(/(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d)(?::\d\d(?:\.\d+)?)?\s*(Z|[+-]\d\d:?\d\d)?)?/)) {
      if (m[6] === 'Z') { const d = new Date(m[0].replace(' ', 'T')); date = iso(d); time = p2(d.getHours()) + ':' + p2(d.getMinutes()); }
      else { date = valid(+m[1], +m[2], +m[3]); time = m[4] ? m[4] + ':' + m[5] : ''; }
      cut(m[0]); return { date, time, rest: t };
    }
    if (m = t.match(/(?:a las? )?\b(\d{1,2})[:.](\d\d)(?::\d\d)?\s*(?:h\b|([ap])\.?\s?m\.?)?/i)) {
      let h = +m[1]; if (m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0);
      if (h < 24 && +m[2] < 60) { time = p2(h) + ':' + m[2]; cut(m[0]); }
    } else if (m = t.match(/\ba las? (\d{1,2})\b|\b(\d{1,2}) ?h\b/i)) { const h = +(m[1] || m[2]); if (h < 24) { time = p2(h) + ':00'; cut(m[0]); } }
    const y0 = +today.slice(0, 4), next = (mo, d) => { const a = valid(y0, mo, d); return a && a < add(today, -30) ? valid(y0 + 1, mo, d) : a; };
    if (m = t.match(/\b(\d{1,2})[\/](\d{1,2})(?:[\/](\d{2,4}))?\b/)) { date = m[3] ? valid(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2], +m[1]) : next(+m[2], +m[1]); if (date) cut(m[0]); }
    if (!date && (m = t.match(/\b(?:el )?(\d{1,2}) (?:de )?(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*\.?(?:,? (?:de |del )?(\d{4}))?/i))) { const mo = MES.indexOf(m[2].toLowerCase()) + 1; date = m[3] ? valid(+m[3], mo, +m[1]) : next(mo, +m[1]); if (date) cut(m[0]); }
    if (!date) {
      if (m = t.match(/\bpasado ma[nñ]ana\b/i)) { date = add(today, 2); cut(m[0]); }
      else if (m = t.match(/\b(ma[nñ]ana)\b/i)) { date = add(today, 1); cut(m[0]); }
      else if (m = t.match(/\b(hoy|esta noche)\b/i)) { date = today; cut(m[0]); }
      else if (m = t.match(/\b(?:el |este )?(domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)\b/i)) { const n = (DOW.indexOf(norm(m[1])) - day(today).getDay() + 7) % 7; date = add(today, n); cut(m[0]); }
    } else t = t.replace(/\b(domingo|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)\b,?/i, ' ');
    return { date, time, rest: t };
  }
  const tidy = s => s.replace(/\s+/g, ' ').replace(/^[\s,;:|·-]+|[\s,;:|·-]+$/g, '').replace(/\s+(el|a|de|a las?)$/i, '');
  // Una línea por evento: «Título | fecha | lugar», o texto libre con una fecha
  function parseText(txt, today, src = 'texto') {
    const ok = [], bad = [];
    for (const line of txt.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const f = line.split('|').map(s => s.trim());
      if (f.length > 1) { const w = when(f[1], today); if (w.date && f[0]) { ok.push(mk(f[0], w.date, w.time, f[2], src)); continue; } }
      const w = when(line, today), title = tidy(w.rest);
      w.date && title ? ok.push(mk(title, w.date, w.time, '', src)) : bad.push(line.trim());
    }
    return { ok, bad };
  }
  function parseICS(txt, from, to) {
    const out = [], lines = txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
    const un = s => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1');
    const dt = v => {
      const m = v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z)?)?/); if (!m) return null;
      if (m[6]) { const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])); return [iso(d), p2(d.getHours()) + ':' + p2(d.getMinutes())]; }
      return [m[1] + '-' + m[2] + '-' + m[3], m[4] ? m[4] + ':' + m[5] : ''];
    };
    let e = null, depth = 0; const evs = [];
    for (const l of lines) {
      if (l === 'BEGIN:VEVENT') { e = { ex: [] }; depth = 0; continue; }
      if (!e) continue;
      if (l === 'END:VEVENT') { evs.push(e); e = null; continue; }
      if (l.startsWith('BEGIN:')) { depth++; continue; } if (l.startsWith('END:')) { depth--; continue; }
      if (depth) continue;
      const m = l.match(/^([A-Z-]+)((?:;[^:;=]+=(?:"[^"]*"|[^:;]*))*):(.*)$/); if (!m) continue;
      const [, k, , v] = m;
      if (k === 'SUMMARY') e.title = un(v); else if (k === 'LOCATION') e.place = un(v); else if (k === 'DTSTART') e.s = dt(v);
      else if (k === 'RRULE') e.r = Object.fromEntries(v.split(';').map(x => x.split('='))); else if (k === 'EXDATE') for (const x of v.split(',')) { const d = dt(x); if (d) e.ex.push(d[0]); }
      else if (k === 'UID') e.uid = v; else if (k === 'RECURRENCE-ID') e.rid = dt(v)?.[0]; else if (k === 'STATUS') e.st = v;
    }
    for (const o of evs) if (o.rid) for (const b of evs) if (b.uid === o.uid && b.r) b.ex.push(o.rid);
    for (const e of evs) {
      if (!e.title || !e.s || e.st === 'CANCELLED') continue;
      const [d0, t] = e.s, put = d => { if (d >= from && d <= to && !e.ex.includes(d)) out.push(mk(e.title, d, t, e.place, 'ics')); };
      if (!e.r) { put(d0); continue; }
      const until = e.r.UNTIL ? dt(e.r.UNTIL)?.[0] : null, every = +(e.r.INTERVAL || 1), max = +(e.r.COUNT || 0);
      const s = day(d0), wd = (e.r.BYDAY || '').split(',').filter(Boolean), DD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
      const mon = x => { const y = new Date(x); y.setDate(y.getDate() - (y.getDay() + 6) % 7); return y; };
      let n = 0;
      for (let x = new Date(s), g = 0; g < 20000; g++, x.setDate(x.getDate() + 1)) {
        const d = iso(x); if (d > to || until && d > until || max && n >= max) break;
        const days = Math.round((x - s) / 864e5), months = (x.getFullYear() - s.getFullYear()) * 12 + x.getMonth() - s.getMonth();
        let hit = false;
        if (e.r.FREQ === 'DAILY') hit = days % every === 0;
        else if (e.r.FREQ === 'WEEKLY') hit = Math.round((mon(x) - mon(s)) / 6048e5) % every === 0 && (wd.length ? wd.includes(DD[x.getDay()]) : x.getDay() === s.getDay());
        else if (e.r.FREQ === 'MONTHLY') {
          const nth = (e.r.BYDAY || '').match(/^(-?\d)([A-Z]{2})$/);
          hit = months % every === 0 && (nth ? DD[x.getDay()] === nth[2] && (+nth[1] > 0 ? Math.ceil(x.getDate() / 7) === +nth[1] : new Date(x.getFullYear(), x.getMonth(), x.getDate() + 7).getMonth() !== x.getMonth()) : x.getDate() === s.getDate());
        } else if (e.r.FREQ === 'YEARLY') hit = months % (12 * every) === 0 && x.getDate() === s.getDate();
        if (hit) { n++; put(d); }
      }
    }
    return out;
  }
  return { sport, level, PARTY, mates, kits, kitsIn, STYLES, FITS, LENS, NECKS, parts, guess, styles, styled, SHINE, glow, holidays, TONES, TONE, cols, cleanColors, toneList, trends, chic, band, rainy, taste, baseKey, people, pack, sizes, cleanSize, bySize, multi, MATS, PATS, SEAS, defaults, infer, SUBS, CATS, COLORS, OCC, norm, classify, looks, gaps, cat, iso, day, add, mk, when, parseText, parseICS };
})();
if (typeof module !== 'undefined') module.exports = L;
