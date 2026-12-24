// Lógica pura de Armario: sin DOM, sin red. Se puede probar con Node.
const L = (() => {
  // Subtipos: [categoría, nombre, formalidad 1-5, abrigo 1-3, dibujo, deporte]
  const SUBS = {
    camiseta: ['arriba', 'Camiseta', 1.5, 1, 'tee'], top: ['arriba', 'Top', 2.5, 1, 'top'],
    polo: ['arriba', 'Polo', 2.5, 1, 'tee'], camisa: ['arriba', 'Camisa', 3.5, 2, 'shirt'],
    blusa: ['arriba', 'Blusa', 3.5, 1, 'shirt'], jersey: ['arriba', 'Jersey', 3, 3, 'knit'],
    sudadera: ['arriba', 'Sudadera', 1, 3, 'knit'], tecnica: ['arriba', 'Camiseta deportiva', 1, 1, 'tee', 1],
    vaquero: ['abajo', 'Vaquero', 2, 2, 'pants'], chino: ['abajo', 'Chino', 3, 2, 'pants'],
    vestir: ['abajo', 'Pantalón de vestir', 4, 2, 'pants'], falda: ['abajo', 'Falda', 3.5, 1, 'skirt'],
    corto: ['abajo', 'Pantalón corto', 1.5, 1, 'shorts'], malla: ['abajo', 'Malla o chándal', 1, 2, 'pants', 1],
    vestido: ['entero', 'Vestido', 3.5, 1, 'dress'], fiesta: ['entero', 'Vestido de fiesta', 4.8, 1, 'dress'],
    mono: ['entero', 'Mono', 3.8, 2, 'jump'], traje: ['entero', 'Traje completo', 4.6, 2, 'suit'],
    americana: ['encima', 'Americana o blazer', 4, 2, 'blazer'], abrigo: ['encima', 'Abrigo', 4, 3, 'coat'],
    cazadora: ['encima', 'Cazadora', 2, 2, 'jacket'], cardigan: ['encima', 'Cárdigan', 3, 2, 'jacket'],
    plumas: ['encima', 'Plumas o parka', 2, 3, 'coat'],
    zapatillas: ['calzado', 'Zapatillas', 1.8, 2, 'sneaker'], zapatos: ['calzado', 'Zapatos de vestir', 4.2, 2, 'shoe'],
    mocasines: ['calzado', 'Mocasines', 3.5, 2, 'shoe'], botas: ['calzado', 'Botas o botines', 3.2, 3, 'boot'],
    tacones: ['calzado', 'Tacones', 4.5, 1, 'heel'], sandalias: ['calzado', 'Sandalias', 2, 1, 'heel'],
    running: ['calzado', 'Zapatillas de deporte', 1, 2, 'sneaker', 1],
    bolso: ['extra', 'Bolso', 3, 1, 'bag'], corbata: ['extra', 'Corbata', 4.8, 1, 'tie'],
    cinturon: ['extra', 'Cinturón', 3, 1, 'belt'], bufanda: ['extra', 'Bufanda', 3, 3, 'scarf'], joya: ['extra', 'Joya o reloj', 4, 1, 'jewel']
  };
  const CATS = { arriba: 'Parte de arriba', abajo: 'Parte de abajo', entero: 'De una pieza', encima: 'Encima', calzado: 'Calzado', extra: 'Complementos' };
  // Colores: [nombre, hex, tono o null si es neutro]
  const COLORS = {
    negro: ['Negro', '#1c1b1d', null], gris: ['Gris', '#8b8b8f', null], blanco: ['Blanco', '#f3f2ee', null],
    beige: ['Beige', '#d3bf9f', null], marron: ['Marrón', '#6f4a30', null], marino: ['Azul marino', '#1f2a4a', null],
    denim: ['Azul vaquero', '#4f6d92', null], azul: ['Azul', '#2f6fd0', 215], celeste: ['Celeste', '#a9cbe8', 205],
    verde: ['Verde', '#2e7a4d', 145], oliva: ['Oliva', '#6b6b3a', 60], amarillo: ['Amarillo', '#ecc53a', 46],
    naranja: ['Naranja', '#e07b30', 25], rojo: ['Rojo', '#c4252c', 358], burdeos: ['Burdeos', '#6a1a2c', 346],
    rosa: ['Rosa', '#eba5ba', 342], morado: ['Morado', '#74489a', 272], dorado: ['Dorado', '#c39a45', 41], plata: ['Plateado', '#bfc3c9', null]
  };
  // Ocasiones: formalidad ideal, texto y matiz festivo
  const OCC = {
    navEmpresa: { n: 'Cena de Navidad de empresa', f: 3.8, fest: 1, why: 'arreglado y con un toque festivo, sin llegar a gala' },
    navFamilia: { n: 'Navidad en familia', f: 3.3, fest: 1, why: 'especial pero cómodo para una sobremesa larga' },
    navAmigos: { n: 'Navidad con amigos', f: 2.8, fest: 1, why: 'informal con algún guiño navideño' },
    nochevieja: { n: 'Nochevieja', f: 4.4, fest: 1, why: 'la noche más arreglada del año' },
    boda: { n: 'Boda o ceremonia', f: 4.7, why: 'de invitado, formal' },
    gala: { n: 'Gala o cóctel', f: 4.6, why: 'formal de noche' },
    cenaElegante: { n: 'Cena elegante', f: 3.9, why: 'arreglado, de restaurante' },
    cita: { n: 'Cita', f: 3.3, why: 'cuidado, sin parecer disfrazado' },
    cenaAmigos: { n: 'Cena o copas con amigos', f: 2.7, why: 'informal con buena pinta' },
    comidaFamilia: { n: 'Comida familiar', f: 2.7, why: 'cómodo y cuidado' },
    fiesta: { n: 'Cumpleaños o fiesta', f: 3.1, why: 'con ganas de fiesta' },
    espectaculo: { n: 'Teatro o concierto', f: 3, why: 'cómodo para estar sentado o de pie' },
    entrevista: { n: 'Entrevista o presentación', f: 4.1, why: 'profesional y sobrio' },
    trabajo: { n: 'Trabajo', f: 3, why: 'de oficina, sin corbata' },
    funeral: { n: 'Funeral', f: 4, sober: 1, why: 'sobrio y oscuro' },
    deporte: { n: 'Deporte', f: 1, sport: 1, why: 'ropa técnica' },
    casual: { n: 'Informal', f: 2, why: 'cómodo para el día a día' }
  };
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
    if (has(t, ['bodas?', 'bautizo', 'comunion', 'graduacion', 'wedding'])) return R('boda');
    if (has(t, ['nochevieja', 'noche vieja', 'fin de ano', 'cotillon', 'new year.?s eve', 'cap d.any'])) return R('nochevieja');
    if (has(t, ['gala', 'black tie', 'etiqueta', 'coctel', 'cocktail'])) return R('gala');
    if (has(t, W.navidad) || (eat && (md === '12-24' || md === '12-25') && !emp)) {
      if (emp) return R('navEmpresa');
      if (ami) return R('navAmigos');
      if (fam || has(t, ['nochebuena', 'noche buena', 'reyes']) || ['12-24', '12-25', '01-06'].includes(md)) return R('navFamilia');
      if (eat || has(t, ['fiesta', 'party', 'celebracion'])) return R('navEmpresa', false, ['navEmpresa', 'navFamilia', 'navAmigos']);
      return R(null, false, ['navEmpresa', 'navFamilia', 'navAmigos']);
    }
    if (eat && md === '12-31') return R('nochevieja');
    if (has(t, ['gimnasio', 'gym', 'yoga', 'pilates', 'padel', 'tenis', 'futbol', 'running', 'correr', 'crossfit', 'spinning', 'entren[a-z]*', 'natacion'])) return R('deporte');
    if (has(t, ['entrevista', 'presentacion', 'conferencia', 'ponencia', 'interview'])) return R('entrevista');
    if (has(t, ['cumple', 'cumpleanos', 'aniversario', 'fiesta', 'party', 'birthday'])) return R('fiesta');
    if (has(t, ['teatro', 'opera', 'concierto', 'musical', 'ballet', 'monologo'])) return R('espectaculo');
    if (has(t, ['cita romantica', 'cita con', 'san valentin', 'date night']) && !has(t, ['medic[oa]', 'doctora?', 'dentista'])) return R('cita', false, ['cita', 'casual']);
    if (eat) {
      if (emp) return R('cenaElegante');
      if (has(t, ['elegante', 'estrella michelin', 'gastronomic[oa]', 'degustacion'])) return R('cenaElegante');
      if (ami || has(t, ['tapas', 'copas', 'afterwork', 'brunch'])) return R('cenaAmigos');
      if (fam) return R('comidaFamilia');
      return R(hour !== null && hour < 18 ? 'comidaFamilia' : 'cenaAmigos', false, ['cenaAmigos', 'cenaElegante', 'comidaFamilia', 'cita']);
    }
    if (has(t, ['reunion', 'meeting', 'cliente', 'comite', 'junta'])) return R('trabajo');
    return R(null, false, ['casual', 'trabajo', 'cenaAmigos', 'cenaElegante', 'fiesta']);
  }

  const clash = (a, b) => {
    if (a === b) return a === 'denim' ? -0.6 : 0.35;
    const [x, y] = [a, b].sort();
    if (x === 'marino' && y === 'negro' || x === 'marron' && y === 'negro') return -0.5;
    const h = COLORS[a][2], k = COLORS[b][2];
    if (h === null || k === null) return 0.3;
    const d = Math.min(Math.abs(h - k), 360 - Math.abs(h - k));
    return d < 35 ? 0.1 : d > 145 ? -0.3 : -1;
  };
  const FEST = ['rojo', 'burdeos', 'verde', 'dorado', 'plata'];
  const sport = i => !!SUBS[i.sub][5];
  const cat = i => SUBS[i.sub][0];
  const WARM = { frio: 2.7, templado: 1.9, calor: 1 };

  function fit(i, o, temp, used) {
    let s = -Math.pow(Math.abs(i.formal - o.f), 1.5) * 1.1;
    const c = cat(i), w = i.warm - WARM[temp];
    s -= Math.abs(w) * (c === 'arriba' || c === 'encima' ? 0.6 : c === 'extra' ? 0.1 : 0.35);
    if (temp === 'frio' && (i.sub === 'sandalias' || i.sub === 'corto')) s -= 4;
    if (temp === 'calor' && i.warm === 3) s -= 2;
    if (sport(i) !== !!o.sport) s -= o.sport ? 2 : 5;
    if (o.sober) s += ['negro', 'marino', 'gris'].includes(i.color) ? 0.8 : i.color === 'blanco' && c === 'arriba' ? 0 : -3;
    if (i.fav) s += 0.4;
    s -= (used[i.id] || 0) * ({ arriba: 2.4, entero: 2.4, abajo: 1, encima: 0.2, calzado: 0.25, extra: 0.1 }[c]);
    return s;
  }
  // used: {idPrenda: 0..1} según lo reciente que sea su último uso
  function looks(items, occKey, temp, used = {}, want = 12) {
    const o = OCC[occKey], by = {};
    for (const c in CATS) by[c] = [];
    for (const i of items) if (!i.wash) by[cat(i)].push({ i, s: fit(i, o, temp, used) });
    for (const c in by) by[c].sort((a, b) => b.s - a.s || (a.i.id < b.i.id ? -1 : 1));
    const bases = [];
    for (const a of by.arriba.slice(0, 14)) for (const b of by.abajo.slice(0, 14)) bases.push([a, b]);
    for (const e of by.entero.slice(0, 12)) bases.push([e, { i: null, s: e.s }]); // una pieza cuenta como dos
    const shoes = by.calzado.length ? by.calzado.slice(0, 8) : [{ i: null, s: -3 }], out = [];
    for (const b of bases) for (const z of shoes) {
      const set = [...b, z].filter(x => x.i).map(x => x.i);
      let s = b[0].s + b[1].s + z.s * 1.1 + pairs(set, o);
      let best = null;
      for (const e of by.encima.slice(0, 8)) {
        if (set[0].sub === 'traje' && e.i.sub !== 'abrigo') continue;
        const v = e.s + pairs([...set, e.i], o) - pairs(set, o) + (temp === 'frio' ? 4 : temp === 'templado' ? 0.8 : -3);
        if (v > 0 && (!best || v > best.v)) best = { v, i: e.i };
      }
      if (best) { set.push(best.i); s += Math.min(best.v, 2); }
      let ex = null;
      for (const e of by.extra) {
        if (e.i.sub === 'corbata' && (o.f < 4 || !['camisa', 'traje'].includes(set[0].sub))) continue;
        if (o.sport || e.i.sub === 'bufanda' && temp !== 'frio') continue;
        const v = e.s + 1.2 + pairs([...set, e.i], o) - pairs(set, o);
        if (v > 0 && (!ex || v > ex.v)) ex = { v, i: e.i };
      }
      if (ex) { set.push(ex.i); s += Math.min(ex.v, 0.8); }
      out.push({ s, ids: set.map(x => x.id) });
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
      pick.push(out.splice(bi, 1)[0]);
    }
    return pick;
  }
  function pairs(set, o) {
    let s = 0, pat = 0; const hues = new Set();
    for (let a = 0; a < set.length; a++) {
      if (set[a].pattern) pat++;
      if (COLORS[set[a].color][2] !== null) hues.add(set[a].color);
      for (let b = a + 1; b < set.length; b++) {
        s += clash(set[a].color, set[b].color) * 0.6;
        s -= Math.max(0, Math.abs(set[a].formal - set[b].formal) - 1.3) * 0.5;
      }
    }
    if (pat > 1) s -= (pat - 1) * 1.6;
    if (hues.size > 2) s -= (hues.size - 2) * 1.2;
    if (o.fest && set.some(i => FEST.includes(i.color))) s += 1.4;
    return s;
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
  return { SUBS, CATS, COLORS, OCC, norm, classify, looks, gaps, cat, iso, day, add, mk, when, parseText, parseICS };
})();
if (typeof module !== 'undefined') module.exports = L;
