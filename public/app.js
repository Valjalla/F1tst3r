{
const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const { SUBS, CATS, COLORS, OCC } = L, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const framed = window.top !== window;
// Se deduce de la dirección usuario.github.io/repositorio, para no escribirla en el código
const REPO = 'https://github.com' + (location.hostname.endsWith('.github.io') ? '/' + location.hostname.split('.')[0] + '/' + location.pathname.split('/')[1] : '');
const today = () => L.iso(new Date());

// ---------- Datos: todo en IndexedDB, dentro del teléfono ----------
let dbh = null;
const S = { items: [], plans: {}, events: [], set: { lab: 'trabajo', fin: 'casual', temp: '', cal: '', calAt: 0, learned: {}, backupAt: 0 } };
const openDB = () => new Promise((ok, no) => { const r = indexedDB.open('armario', 1); r.onupgradeneeded = () => { r.result.createObjectStore('items', { keyPath: 'id' }); r.result.createObjectStore('kv'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = (st, mode, f) => new Promise((ok, no) => { if (!dbh) return no(Error('sin almacenamiento')); const t = dbh.transaction(st, mode), r = f(t.objectStore(st)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
const trouble = () => toast('No se ha podido guardar en este dispositivo. Revisa el espacio libre.');
const putItem = i => tx('items', 'readwrite', s => s.put(i));
const save = (...ks) => Promise.all(ks.map(k => tx('kv', 'readwrite', s => s.put(S[k], k)))).catch(trouble);

// ---------- Dibujos ----------
const D = {
  tee: 'M35 22 50 28 65 22 90 38 80 56 71 51V104H29V51L20 56 10 38Z', top: 'M35 20V34Q50 48 65 34V20L70 21 73 48V92H27V48L30 21Z',
  shirt: 'M36 18 50 26 64 18 84 30 92 84 80 87 73 54V108H27V54L20 87 8 84 16 30Z', knit: 'M36 20Q50 30 64 20L85 31 94 88 80 91 73 56V102H27V56L20 91 6 88 15 31Z',
  pants: 'M30 12H70L78 118H57L50 44 43 118H22Z', shorts: 'M28 30H72L80 86H54L50 58 46 86H20Z', skirt: 'M34 22H66L84 98Q50 108 16 98Z',
  dress: 'M36 10V24Q50 36 64 24V10L69 11 70 40 63 54 84 116Q50 124 16 116L37 54 30 40 31 11Z', jump: 'M34 8 50 24 66 8 72 34 67 52 78 120H57L50 70 43 120H22L33 52 28 34Z',
  suit: 'M36 6 50 34 64 6 82 16 89 62 78 65 73 40V66H69L72 122H54L50 74 46 122H28L31 66H27V40L22 65 11 62 18 16Z',
  blazer: 'M36 16 50 58 64 16 85 27 93 90 80 93 74 56V106H54L50 98 46 106H26V56L20 93 7 90 15 27Z', coat: 'M36 8 50 40 64 8 84 18 92 80 80 83 74 48 78 120H22L26 48 20 83 8 80 16 18Z',
  jacket: 'M34 24Q50 32 66 24L86 34 93 86 80 90 74 58V96H26V58L20 90 7 86 14 34Z',
  sneaker: 'M10 60 34 56 52 40 62 46Q66 62 88 68 94 72 92 84H10Z', shoe: 'M12 56Q26 60 40 48L54 60Q86 64 92 80H44L40 76V84H12Z',
  boot: 'M22 24H54V62Q86 66 90 88H42L38 82V90H22Z', heel: 'M14 40Q34 44 50 66 64 80 90 80 92 88 84 90H58Q38 84 26 62L22 92H16Z',
  bag: 'M20 50H80L88 104H12ZM34 50Q34 22 50 22 66 22 66 50H60Q60 28 50 28 40 28 40 50Z', tie: 'M42 14H58L54 28 63 92 50 110 37 92 46 28Z',
  belt: 'M8 54H64V50H92V78H64V74H8ZM70 56V72H86V56Z', scarf: 'M30 20H50V108H30ZM54 20H72V88H54Z', jewel: 'M42 14H58V40A20 20 0 0 1 58 78V106H42V78A20 20 0 0 1 42 40Z'
};
const DET = { shirt: 'M50 26V108M36 18 44 36 50 26 56 36 64 18', blazer: 'M50 58V98M36 16 32 40 50 58 68 40 64 16M34 82H42M58 82H66', suit: 'M50 34V66M36 6 33 24 50 40 67 24 64 6', coat: 'M50 40V120M36 8 31 30 50 46 69 30 64 8M32 82H42M58 82H68', jacket: 'M50 30V96M26 90H74', knit: 'M27 94H73M36 24Q50 36 64 24', pants: 'M30 20H70', jump: 'M33 52H67', dress: 'M37 54H63', skirt: 'M34 28H66', shorts: 'M28 37H72', sneaker: 'M10 76H92M46 48 54 54M42 52 50 58', shoe: 'M40 48Q38 60 26 62', tee: 'M37 23Q50 36 63 23', bag: 'M16 70H84', boot: 'M22 84H40', tie: 'M46 28H54' };
const draw = (sub, color) => { const k = SUBS[sub][4], h = COLORS[color][1], dark = parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5), 16) < 330;
  return `<svg class="pic cut" viewBox="0 0 100 128" aria-hidden="true"><path d="${D[k]}" fill="${h}" fill-rule="evenodd" stroke="#24131a" stroke-opacity=".28" stroke-width="1.2" stroke-linejoin="round"/><path d="${DET[k] || ''}" fill="none" stroke="${dark ? '#fff' : '#24131a'}" stroke-opacity=".4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
const pic = i => i.img ? `<img class="pic${i.cut ? ' cut' : ''}" src="${esc(i.cut || i.img)}" alt="">` : draw(i.sub, i.color);
const label = i => i.name || `${SUBS[i.sub][1]}, ${COLORS[i.color][0].toLowerCase()}`;

// ---------- Fotos ----------
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function photo(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = await loadImg(u), k = Math.min(1, 640 / Math.max(im.naturalWidth, im.naturalHeight));
    const c = canvas(Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k)), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, c.width, c.height);
    const img = c.toDataURL('image/jpeg', .84), cut = cutout(c, x);
    return { img, auto: cut?.url || '', cut: cut?.url || '', color: cut?.color || tone(x.getImageData(0, 0, c.width, c.height), null) };
  } finally { URL.revokeObjectURL(u); }
}
// Quita un fondo liso entrando desde los bordes; si no lo ve claro, no toca la foto
function cutout(c, x) {
  const { width: w, height: h } = c, im = x.getImageData(0, 0, w, h), d = im.data, N = w * h, edge = [];
  for (let i = 0; i < w; i += 3) edge.push(i, (h - 1) * w + i);
  for (let j = 0; j < h; j += 3) edge.push(j * w, j * w + w - 1);
  const med = k => { const a = edge.map(p => d[p * 4 + k]).sort((m, n) => m - n); return a[a.length >> 1]; };
  const B = [med(0), med(1), med(2)], far = p => Math.hypot(d[p * 4] - B[0], d[p * 4 + 1] - B[1], d[p * 4 + 2] - B[2]);
  if (edge.filter(p => far(p) < 48).length < edge.length * .75) return null;
  const out = new Uint8Array(N), q = new Int32Array(N); let a = 0, b = 0;
  const push = (p, r) => { if (!out[p] && far(p) < 62 && (r < 0 || Math.abs(d[p * 4] - d[r * 4]) + Math.abs(d[p * 4 + 1] - d[r * 4 + 1]) + Math.abs(d[p * 4 + 2] - d[r * 4 + 2]) < 34)) { out[p] = 1; q[b++] = p; } };
  for (const p of edge) push(p, -1);
  while (a < b) { const p = q[a++], i = p % w; if (i) push(p - 1, p); if (i < w - 1) push(p + 1, p); if (p >= w) push(p - w, p); if (p < N - w) push(p + w, p); }
  if (b < N * .12 || b > N * .9) return null;
  const color = tone(im, out);
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let p = 0; p < N; p++) {
    if (out[p]) { d[p * 4 + 3] = 0; continue; }
    const i = p % w, j = (p / w) | 0; let n = 0;
    if (i && out[p - 1]) n++; if (i < w - 1 && out[p + 1]) n++; if (j && out[p - w]) n++; if (j < h - 1 && out[p + w]) n++;
    if (n) d[p * 4 + 3] = n > 2 ? 0 : 130;
    if (n < 3) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  }
  x.putImageData(im, 0, 0);
  const o = canvas(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0);
  return { url: o.toDataURL('image/png'), color };
}
const lab = (r, g, b) => { const f = v => (v /= 255) > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92, [R, G, B] = [f(r), f(g), f(b)], t = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116, X = t((.4124 * R + .3576 * G + .1805 * B) / .9505), Y = t(.2126 * R + .7152 * G + .0722 * B), Z = t((.0193 * R + .1192 * G + .9505 * B) / 1.089); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
const LABS = Object.entries(COLORS).filter(([k]) => k !== 'dorado' && k !== 'plata').map(([k, c]) => [k, lab(...[1, 3, 5].map(n => parseInt(c[1].slice(n, n + 2), 16)))]);
function tone(im, out) {
  const v = {}, { width: w, height: h, data: d } = im;
  for (let j = (h * .15) | 0; j < h * .85; j += 5) for (let i = (w * .2) | 0; i < w * .8; i += 5) {
    const p = j * w + i; if (out && out[p]) continue;
    const c = lab(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]); let m = 1e9, n;
    for (const [k, l] of LABS) { const e = Math.hypot((c[0] - l[0]) * .7, c[1] - l[1], c[2] - l[2]); if (e < m) { m = e; n = k; } }
    v[n] = (v[n] || 0) + 1;
  }
  return Object.entries(v).sort((a, b) => b[1] - a[1])[0]?.[0] || 'gris';
}

// ---------- Planes ----------
let view = 'hoy', sel = today(), filter = '', cache = null, booted = today();
const temp = d => S.set.temp || (m => m >= 11 || m <= 3 ? 'frio' : m >= 6 && m <= 9 ? 'calor' : 'templado')(+d.slice(5, 7));
const occOf = e => e.occ !== undefined ? { occ: own(OCC, e.occ) ? e.occ : null, sure: true, alt: [] } : L.classify(e, S.set.learned);
const evs = d => S.events.filter(e => e.date === d).sort((a, b) => a.time < b.time ? -1 : 1);
const dayOcc = d => S.plans[d + '|occ'] || (L.day(d).getDay() % 6 ? S.set.lab : S.set.fin);
function slots(d) {
  return [{ k: d + '|dia', occ: dayOcc(d), title: null }, ...evs(d).map(e => ({ k: d + '|' + e.id, e, ...occOf(e) }))];
}
const touch = () => { cache = null; render(); };
function usedOn(d, map) { const u = {}; for (const k in map) { const g = Math.abs(Math.round((L.day(k) - L.day(d)) / 864e5)); if (g && g < 8) for (const id of map[k]) u[id] = Math.max(u[id] || 0, 1 - (g - 1) / 8); } return u; }
function plan(d) {
  if (cache?.[d]) return cache[d];
  cache = {}; const have = new Set(S.items.map(i => i.id)), worn = {}, note = (d, ids) => (worn[d] = worn[d] || []).push(...ids);
  for (const k in S.plans) { const p = S.plans[k]; if (p.ok) note(k.slice(0, 10), p.ids); }
  const start = d < today() ? d : today(), end = L.add(today(), 6);
  const days = []; for (let x = start; x <= end && days.length < 14; x = L.add(x, 1)) days.push(x); if (!days.includes(d)) days.push(d);
  for (const x of days) cache[x] = slots(x).filter(s => s.occ).map(s => {
    const p = S.plans[s.k];
    if (p?.ids && p.ids.every(i => have.has(i))) { if (!p.ok) note(x, p.ids); return { ...s, ids: p.ids, ok: p.ok }; }
    const list = L.looks(S.items, s.occ, temp(x), usedOn(x, worn)), n = list.length ? (p?.n || 0) % list.length : 0, ids = list[n]?.ids || [];
    note(x, ids); return { ...s, ids, n, of: list.length };
  });
  return cache[d];
}

// ---------- Pantallas ----------
const DF = (d, o) => new Intl.DateTimeFormat('es', o).format(L.day(d)), cap = s => s[0].toUpperCase() + s.slice(1);
const ICO = { hoy: 'M12 4a2 2 0 1 1 2 2.4c-1 .4-2 1-2 2.1M12 8.5 3 15.5c-1.3 1-.6 3 1 3h16c1.6 0 2.3-2 1-3Z', armario: 'M4 3h16v17H4ZM12 3v17M9.5 11v2M14.5 11v2M6 20v1.5M18 20v1.5', agenda: 'M4 5h16v15H4ZM4 10h16M8 3v4M16 3v4', ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4' };
const NAMES = { hoy: 'Looks', armario: 'Armario', agenda: 'Agenda', ajustes: 'Ajustes' };
const btn = (a, t, c = '', v = '') => `<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('');
const OCCN = Object.fromEntries(Object.entries(OCC).map(([k, o]) => [k, o.n]));

function board(s) {
  const it = s.ids.map(id => S.items.find(i => i.id === id)).filter(Boolean), of = c => it.filter(i => L.cat(i) === c);
  const tile = i => `<button type="button" data-a="swap" data-v="${esc(s.k)}" data-i="${esc(i.id)}" aria-label="Cambiar ${esc(label(i))}">${pic(i)}</button>`;
  const l = [...of('arriba'), ...of('abajo'), ...of('entero')], r = [...of('encima'), ...of('calzado'), ...of('extra')], cls = ['', 'n1', 'n2', 'n3'];
  return `<div class="board"><div class="col ${cls[l.length]}">${l.map(tile).join('')}</div><div class="col ${cls[r.length]}">${r.map(tile).join('')}</div></div>`;
}
function lookHTML(s) {
  const o = OCC[s.occ], g = L.gaps(S.items, s.occ), e = s.e;
  const ask = e && !s.sure && s.alt.length ? `<div class="ask"><b>¿Qué tipo de plan es?</b> El calendario no lo aclara.<div class="row">${s.alt.map(k => btn('occ', OCC[k].n, '', e.id + '|' + k)).join('')}</div></div>` : '';
  const title = e ? esc(e.title) : 'Para el día', sub = e ? [e.time, o.n].filter(Boolean).join(' · ') : o.n;
  return `<section class="look"><div class="in"><div class="cap"><div><h2>${title}</h2><p>${esc(sub)}: ${o.why}.</p></div>${btn('pickocc', 'Cambiar plan', 'occ', s.k)}</div>${ask}
  ${s.ids.length ? board(s) : ''}
  ${g.hard.length ? `<p class="note">Para completar el conjunto falta ${g.hard.join(' y ')}. Añade fotos en Armario.</p>` : g.soft.length ? `<p class="note">Con lo que tienes, ${g.soft.join(' y ')} se ${g.soft.length > 1 ? 'quedan' : 'queda'} corto para este plan. Es lo más parecido que hay en tu armario.</p>` : ''}
  ${s.ids.length ? `<div class="row acts">${s.ok ? btn('unok', 'Elegido. Deshacer', 'btn line', s.k) : btn('ok', 'Me lo pongo', 'btn pop', s.k) + btn('next', 'Otra propuesta', 'btn line', s.k)}</div>` : ''}</div></section>`;
}
const V = {
  hoy() {
    const t = today(), days = [...Array(7)].map((_, i) => L.add(t, i));
    const wk = days.map(d => `<button type="button" data-a="day" data-v="${d}" aria-pressed="${d === sel}" class="${evs(d).some(e => occOf(e).occ) ? 'has' : ''}">${DF(d, { weekday: 'short' })}<b>${+d.slice(8)}</b></button>`).join('');
    const head = `<header><div class="in"><img class="logo" src="logo.svg" alt="Fitster" width="64" height="64"><h1>${sel === t ? 'Hoy' : sel === L.add(t, 1) ? 'Mañana' : cap(DF(sel, { weekday: 'long' }))}</h1><p>${cap(DF(sel, { weekday: 'long', day: 'numeric', month: 'long' }))}</p><div class="week">${wk}</div></div></header>`;
    if (!S.items.length) return head + empty();
    const P = plan(sel), main = P.filter(s => s.e), day = P.filter(s => !s.e), minor = slots(sel).filter(s => s.e && !s.occ);
    return head + [...main, ...day].map(lookHTML).join('') + (minor.length ? `<div class="in">${minor.map(s => `<div class="minor"><span>${esc(s.e.title)}<small>${esc(s.e.time)} Sirve el conjunto del día.</small></span>${btn('pickocc', 'Pide otro', 'occ', s.k)}</div>`).join('')}</div>` : '');
  },
  armario() {
    const cs = Object.keys(CATS).filter(c => S.items.some(i => L.cat(i) === c)), n = S.items.length; if (filter && !cs.includes(filter)) filter = '';
    const li = S.items.filter(i => !filter || L.cat(i) === filter).sort((a, b) => b.at - a.at);
    return `<header><div class="in top"><div><h1>Armario</h1><p>${n === 1 ? '1 prenda' : n + ' prendas'}</p></div>${btn('add', 'Añadir fotos', 'btn pop')}</div></header>` + (n ? `<div class="in" style="padding-top:16px"><div class="chips">${btn('filter', 'Todo', 'chip').replace('>', ` aria-pressed="${!filter}">`)}${cs.map(c => btn('filter', CATS[c], 'chip', c).replace('>', ` aria-pressed="${filter === c}">`)).join('')}</div><div class="grid">${li.map(i => `<button type="button" class="g${i.wash ? ' off' : ''}" data-a="edit" data-v="${esc(i.id)}"><span class="t">${pic(i)}${i.wash ? '<span class="lock">Lavando</span>' : ''}</span>${esc(label(i))}</button>`).join('')}</div></div>` : empty());
  },
  agenda() {
    const li = S.events.filter(e => e.date >= today()).sort((a, b) => a.date + a.time < b.date + b.time ? -1 : 1).slice(0, 60);
    return `<header><div class="in top"><div><h1>Agenda</h1><p>${S.set.cal ? (S.set.calAt ? 'Calendario actualizado el ' + new Date(S.set.calAt).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Calendario pendiente de leer') : 'Sin calendario conectado'}</p></div>${btn('newev', 'Añadir plan', 'btn pop')}</div></header><div class="in">
    ${S.set.cal ? `<div class="row" style="padding-top:16px">${btn('sync', 'Leer ahora', 'btn line')}${btn('cal', 'Cambiar enlace', 'x')}</div>` : `<div class="sec"><h2>Conecta tu calendario</h2><p>Google, Apple u Outlook. La app lee los planes y prepara la ropa para cada uno.</p>${btn('cal', 'Conectar calendario', 'btn')}</div>`}
    ${li.length ? li.map(e => { const o = occOf(e); return `<button type="button" class="ev" data-a="ev" data-v="${esc(e.id)}"><time>${cap(DF(e.date, { weekday: 'short' }))}<b>${+e.date.slice(8)}</b>${DF(e.date, { month: 'short' })}</time><span>${esc(e.title)}<small>${esc([e.time, o.occ ? OCC[o.occ].n + (o.sure ? '' : ' (por confirmar)') : 'Sin ropa especial'].filter(Boolean).join(' · '))}</small></span></button>`; }).join('') : '<p class="note">No hay planes próximos. Prueba a escribir «Cena de Navidad de empresa el viernes a las 21:00».</p>'}</div>`;
  },
  ajustes() {
    const T = { '': 'Según el mes', frio: 'Frío', templado: 'Templado', calor: 'Calor' };
    return `<header><div class="in"><h1>Ajustes</h1><p>Tus fotos y datos se guardan solo en este dispositivo.</p></div></header><div class="in">
    <div class="sec"><h2>Tu día a día</h2><p>Qué sueles necesitar cuando no hay planes.</p><div class="two"><div><label class="l" for="s-lab">De lunes a viernes</label><select id="s-lab" data-s="lab">${opt(OCCN, S.set.lab)}</select></div><div><label class="l" for="s-fin">Fin de semana</label><select id="s-fin" data-s="fin">${opt(OCCN, S.set.fin)}</select></div></div><fieldset><legend>Temperatura</legend><div class="wrap">${Object.entries(T).map(([k, n]) => btn('temp', n, 'chip', k).replace('>', ` aria-pressed="${S.set.temp === k}">`)).join('')}</div></fieldset></div>
    <div class="sec"><h2>Copia de seguridad</h2><p>${S.set.backupAt ? 'Última copia: ' + new Date(S.set.backupAt).toLocaleDateString('es') + '.' : 'Aún no has hecho ninguna.'} Si borras la app del iPhone se borra tu armario, así que guarda una copia en Archivos de vez en cuando.</p><div class="row">${framed ? '' : btn('export', 'Guardar copia', 'btn')}${btn('import', 'Recuperar copia', 'btn line')}</div></div>
    ${S.items.some(i => i.demo) ? `<div class="sec"><h2>Ropa de ejemplo</h2><p>Quítala cuando tengas tus propias prendas.</p>${btn('undemo', 'Quitar ejemplos', 'btn line')}</div>` : ''}<p class="note" style="padding-bottom:20px">Fitster 1.0</p></div>`;
  }
};
const empty = () => `<div class="in empty"><svg viewBox="0 0 210 120" aria-hidden="true"><path d="M10 14H200" stroke="var(--dim)" stroke-width="4" stroke-linecap="round"/>${[['shirt', 'celeste', 20], ['dress', 'burdeos', 78], ['blazer', 'marino', 136]].map(([k, c, x]) => `<path d="M${x + 25} 14v9" stroke="var(--dim)" stroke-width="2"/><g transform="translate(${x} 16) scale(.5 .72)"><path d="${D[k]}" fill="${COLORS[c][1]}"/></g>`).join('')}</svg><h2>Empieza por diez prendas</h2><p>Haz una foto a cada una sobre un fondo liso, como la cama o una pared. Con ropa de arriba, de abajo y calzado ya salen conjuntos.</p><div class="row">${btn('add', 'Añadir fotos', 'btn')}${btn('demo', 'Probar con ejemplos', 'btn line')}</div></div>`;
function render() {
  if (sel < today()) sel = today();
  main.innerHTML = (framed ? '<div class="flash"><div class="in">Vista previa para probar la app. Guarda aquí solo pruebas: tu armario de verdad irá en la app instalada.</div></div>' : '') + V[view]();
  $('#nav').innerHTML = Object.keys(V).map(k => `<button type="button" data-a="go" data-v="${k}"${k === view ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>${NAMES[k]}</button>`).join('');
}
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3600); };
const show = (title, html) => { sheet.innerHTML = `<div class="in"><div class="hd"><h2>${title}</h2>${btn('close', 'Cerrar', 'x')}</div>${html}</div>`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
const close = () => sheet.close();

// ---------- Ficha de prenda ----------
let ed = null, queue = [], total = 0;
const FORM = { 1: 'Muy informal', 2: 'Informal', 3: 'Arreglado', 4: 'De vestir', 5: 'De gala' }, WARMN = { 1: 'Fresca', 2: 'Normal', 3: 'Abriga' };
const press = (a, o, v, c = 'chip') => Object.entries(o).map(([k, n]) => btn(a, n, c, k).replace('>', ` aria-pressed="${String(v) === k}">`)).join('');
function editor() {
  const top = sheet.open ? sheet.scrollTop : 0, i = ed.i, c = ed.cat;
  show(ed.isNew ? (total > 1 ? `Prenda ${total - queue.length} de ${total}` : 'Nueva prenda') : 'Editar prenda', `
  <div class="photo"><div class="t">${i.img || i.sub ? pic(i) : ''}</div><div class="row">${i.auto ? btn('cut', i.cut ? 'Ver foto original' : 'Quitar fondo', 'btn line') : `<p class="note" style="margin:0">${i.img ? 'Con un fondo liso la app recorta la prenda sola.' : 'Ilustración de ejemplo.'}</p>`}</div></div>
  <fieldset><legend>¿Qué es?</legend><div class="wrap">${press('ecat', CATS, c)}</div>${c ? `<div class="wrap" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)">${press('esub', Object.fromEntries(Object.entries(SUBS).filter(([, s]) => s[0] === c).map(([k, s]) => [k, s[1]])), i.sub)}</div>` : ''}</fieldset>
  <fieldset><legend>Color principal: ${COLORS[i.color][0].toLowerCase()}</legend><div class="sws">${Object.entries(COLORS).map(([k, x]) => `<button type="button" class="sw" data-a="ecol" data-v="${k}" style="background:${x[1]}" aria-label="${x[0]}" aria-pressed="${k === i.color}"></button>`).join('')}</div></fieldset>
  ${i.sub ? `<details${ed.more ? ' open' : ''}><summary>Más detalles</summary><fieldset><legend>Cómo de arreglada</legend><div class="wrap">${press('eform', FORM, Math.min(5, Math.max(1, Math.round(i.formal))))}</div></fieldset><fieldset><legend>Abrigo</legend><div class="wrap">${press('ewarm', WARMN, i.warm)}</div></fieldset><fieldset><legend>Otros</legend><div class="wrap">${[['pattern', 'Estampada'], ['fav', 'Favorita'], ['wash', 'Lavando']].map(([k, n]) => btn('eflag', n, 'chip', k).replace('>', ` aria-pressed="${!!i[k]}">`)).join('')}</div></fieldset><fieldset><label class="l" for="e-name">Nombre, si quieres</label><input type="text" id="e-name" maxlength="50" value="${esc(i.name || '')}"></fieldset></details>` : ''}
  <div class="foot row">${ed.isNew ? (total > 1 ? btn('skip', 'Saltar', 'btn line') : '') : btn('del', ed.sure ? 'Sí, eliminar' : 'Eliminar', 'btn line')}<button type="button" class="btn" data-a="esave"${i.sub ? '' : ' disabled'}>${queue.length ? 'Guardar y seguir' : 'Guardar'}</button></div>`);
  sheet.scrollTop = top; const de = sheet.querySelector('details'); if (de) de.ontoggle = () => { if (ed) ed.more = de.open; };
}
async function nextPhoto() {
  const f = queue.shift(); if (!f) { ed = null; close(); touch(); return; }
  show('Preparando la foto', '<p>Un momento…</p>');
  try { const p = await photo(f); ed = { isNew: true, cat: '', i: { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), at: Date.now(), ...p } }; editor(); }
  catch { toast('No se ha podido leer una de las fotos.'); nextPhoto(); }
}

// ---------- Calendario ----------
const CALERR = { falta: 'GitHub aún no publica tu calendario. Guarda este mismo enlace como secreto y vuelve a probar en unos minutos.', clave: 'Este enlace no coincide con el que guardaste en GitHub. Copia el mismo en los dos sitios.' };
// La clave sale del enlace. Debe coincidir con seal() en scripts/calendario.mjs
const calKey = async u => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('armario-calendario:' + u.trim().replace(/^webcals?:/i, 'https:'))), 'AES-GCM', false, ['decrypt']);
const merge = (src, list) => { const keep = S.events.filter(e => e.src !== src && e.date >= L.add(today(), -30)), old = Object.fromEntries(S.events.map(e => [e.id, e])), ids = new Set(keep.map(e => e.id)); for (const e of list) if (!ids.has(e.id)) { ids.add(e.id); keep.push(old[e.id]?.occ !== undefined ? { ...e, occ: old[e.id].occ } : e); } S.events = keep; };
let syncing = false;
async function sync(url = S.set.cal) {
  if (syncing) return ''; syncing = true;
  try {
    const r = await fetch('calendario.bin?' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return CALERR.falta;
    const b = new Uint8Array(await r.arrayBuffer()); let ics;
    try { ics = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await calKey(url), b.slice(12))); } catch { return CALERR.clave; }
    merge('cal', L.parseICS(ics, today(), L.add(today(), 60)).map(e => ({ ...e, src: 'cal' })));
    S.set.cal = url; S.set.calAt = +ics.match(/^X-LEIDO:(\d+)/)?.[1] || Date.now(); S.set.calTry = Date.now(); await save('events', 'set'); return '';
  } catch { return framed ? 'La conexión funciona en la app instalada, no en esta vista previa.' : 'Sin conexión. Se mantienen los planes ya leídos.'; } finally { syncing = false; }
}
const calSheet = () => show('Conectar calendario', `<label class="l" for="c-url">Enlace del calendario (.ics)</label><input type="url" id="c-url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://calendar.google.com/calendar/ical/…" value="${esc(S.set.cal)}"><p class="note" id="c-msg" role="status">Este enlace es como una contraseña de lectura: no lo compartas. </p>
  <details open><summary>Google Calendar</summary><ol><li>En un ordenador, abre calendar.google.com.</li><li>Pasa por encima de tu calendario, a la izquierda, pulsa los tres puntos y entra en «Configurar y compartir».</li><li>Baja hasta «Integrar el calendario» y copia la «Dirección secreta en formato iCal».</li><li>Guárdala en GitHub como se explica abajo y pégala también aquí arriba.</li></ol></details>
  <details><summary>Calendario de Apple</summary><ol><li>En la app Calendario, toca «Calendarios» y la «i» del que quieras.</li><li>Activa «Calendario público» y copia el enlace. Quien tenga ese enlace podrá ver los eventos.</li><li>Guárdalo en GitHub como se explica abajo y pégalo también aquí arriba.</li></ol></details>
  <details><summary>Outlook</summary><p>En la web de Outlook: Configuración, Calendario, Calendarios compartidos, Publicar un calendario. Copia el enlace ICS.</p></details>
  <details open><summary>Guardarlo en GitHub</summary><ol><li>Abre <a href="${REPO}/settings/secrets/actions/new" target="_blank" rel="noopener">secretos del repositorio</a>.</li><li>En «Name» escribe CALENDARIO_URL y en «Secret» pega el enlace. Guarda.</li><li>GitHub lo lee cada hora, más o menos, y lo publica cifrado. Solo se abre con tu enlace.</li></ol></details>
  <details><summary>Tengo un archivo .ics</summary>${btn('icsfile', 'Elegir archivo', 'btn line')}</details>
  <div class="foot row">${S.set.cal ? btn('uncal', 'Desconectar', 'btn line') : ''}${btn('calsave', 'Conectar', 'btn')}</div>`);
const evSheet = e => show(e ? 'Plan' : 'Nuevo plan', e ? `<h3>${esc(e.title)}</h3><p class="note" style="margin:4px 0 0">${esc([cap(DF(e.date, { weekday: 'long', day: 'numeric', month: 'long' })), e.time, e.place].filter(Boolean).join(' · '))}</p><fieldset><label class="l" for="v-occ">Tipo de plan</label><select id="v-occ" data-ev="${esc(e.id)}"><option value="">Sin ropa especial</option>${opt(OCCN, occOf(e).occ)}</select></fieldset><p class="note">La próxima vez que aparezca un plan con este nombre, usará el mismo tipo.</p>${e.src === 'mano' ? `<div class="foot row">${btn('evdel', 'Eliminar plan', 'btn line', e.id)}</div>` : ''}`
  : `<label class="l" for="n-txt">Escríbelo como lo dirías</label><textarea id="n-txt" placeholder="Cena de Navidad de empresa el viernes a las 21:00"></textarea><p class="note" id="n-msg" role="status">Incluye la fecha. Puedes poner varios planes, uno por línea.</p><div class="foot row">${btn('nsave', 'Añadir', 'btn')}</div>`);

// ---------- Ejemplos ----------
const DEMO = [['camisa', 'blanco'], ['camisa', 'celeste'], ['jersey', 'burdeos'], ['jersey', 'beige'], ['camiseta', 'negro'], ['camiseta', 'blanco'], ['sudadera', 'gris'], ['blusa', 'verde'], ['vaquero', 'denim'], ['chino', 'beige'], ['vestir', 'negro'], ['falda', 'negro'], ['vestido', 'burdeos'], ['abrigo', 'marino'], ['americana', 'negro'], ['cazadora', 'marron'], ['zapatillas', 'blanco'], ['zapatos', 'negro'], ['botas', 'marron'], ['bufanda', 'rojo']];
async function demo() {
  S.items.push(...DEMO.map(([sub, color], n) => ({ id: 'demo' + n, demo: 1, at: n, sub, color, formal: SUBS[sub][2], warm: SUBS[sub][3] })));
  for (const i of S.items) if (i.demo) await putItem(i).catch(() => {});
}

// ---------- Acciones ----------
const planFor = k => plan(k.slice(0, 10)).find(s => s.k === k);
const learn = (e, occ) => { e.occ = occ; S.set.learned[L.norm(e.title).trim()] = occ; delete S.plans[e.date + '|' + e.id]; save('events', 'set', 'plans'); };
const A = {
  go(v) { view = v; if (v === 'hoy') sel = today(); render(); scrollTo(0, 0); }, day(v) { sel = v; render(); }, filter(v) { filter = v; render(); }, close() { close(); },
  add() { $('#file').click(); }, icsfile() { $('#ics').click(); }, import() { $('#backup').click(); },
  async demo() { await demo(); touch(); },
  async undemo() { for (const i of S.items.filter(i => i.demo)) await tx('items', 'readwrite', s => s.delete(i.id)).catch(trouble); S.items = S.items.filter(i => !i.demo); touch(); },
  next(k) { const s = planFor(k); S.plans[k] = { n: s.n === undefined ? 1 : s.n + 1 }; if (s.of === 1) toast('Con estas prendas solo sale un conjunto.'); save('plans'); touch(); },
  ok(k) { S.plans[k] = { ids: planFor(k).ids, ok: true }; save('plans'); touch(); toast('Apuntado. No lo repetiré en unos días.'); },
  unok(k) { S.plans[k] = { ids: S.plans[k].ids }; save('plans'); touch(); },
  swap(k, b) {
    const i = S.items.find(x => x.id === b.dataset.i), c = L.cat(i), li = S.items.filter(x => L.cat(x) === c && !x.wash && x.id !== i.id);
    show('Cambiar por', `${li.length ? `<div class="grid" style="margin:0">${li.map(x => `<button type="button" class="g" data-a="swapto" data-v="${esc(k)}" data-i="${esc(i.id)}" data-j="${esc(x.id)}"><span class="t">${pic(x)}</span>${esc(label(x))}</button>`).join('')}</div>` : '<p>No tienes otra prenda de este tipo disponible.</p>'}${c === 'encima' || c === 'extra' ? `<div class="foot row"><button type="button" class="btn line" data-a="swapto" data-v="${esc(k)}" data-i="${esc(i.id)}" data-j="">Quitar del conjunto</button></div>` : ''}`);
  },
  swapto(k, b) { S.plans[k] = { ids: planFor(k).ids.map(x => x === b.dataset.i ? b.dataset.j : x).filter(Boolean), ok: S.plans[k]?.ok }; save('plans'); close(); touch(); },
  occ(v) { const [id, o] = v.split('|'); learn(S.events.find(e => e.id === id), o); touch(); },
  pickocc(k) { const e = S.events.find(e => k.endsWith('|' + e.id)); if (e) return evSheet(e); const d = k.slice(0, 10); show('Plan del día', `<label class="l" for="d-occ">¿Para qué te vistes?</label><select id="d-occ" data-day="${d}">${opt(OCCN, dayOcc(d))}</select>`); },
  temp(v) { S.set.temp = v; save('set'); touch(); },
  edit(v) { const i = S.items.find(x => x.id === v); ed = { i: { ...i }, cat: L.cat(i) }; sheet.scrollTop = 0; total = 0; editor(); },
  ecat(v) { ed.cat = v; if (ed.i.sub && SUBS[ed.i.sub][0] !== v) delete ed.i.sub; editor(); },
  esub(v) { Object.assign(ed.i, { sub: v, formal: SUBS[v][2], warm: SUBS[v][3] }); editor(); },
  ecol(v) { ed.i.color = v; editor(); }, eform(v) { ed.i.formal = +v; editor(); }, ewarm(v) { ed.i.warm = +v; editor(); }, eflag(v) { ed.i[v] = !ed.i[v]; editor(); },
  cut() { ed.i.cut = ed.i.cut ? '' : ed.i.auto; editor(); }, skip() { nextPhoto(); },
  async esave() {
    const i = { ...ed.i }, fresh = ed.isNew; if (!i.sub) return;
    try { await putItem(i); } catch { return trouble(); }
    const n = S.items.findIndex(x => x.id === i.id); n < 0 ? S.items.push(i) : S.items[n] = i; cache = null;
    if (fresh) { navigator.storage?.persist?.().catch(() => {}); return nextPhoto(); }
    ed = null; close(); touch();
  },
  async del() { if (!ed.sure) { ed.sure = true; return editor(); } const id = ed.i.id; try { await tx('items', 'readwrite', s => s.delete(id)); } catch { return trouble(); } S.items = S.items.filter(x => x.id !== id); ed = null; close(); touch(); },
  ev(v) { evSheet(S.events.find(e => e.id === v)); }, newev() { evSheet(); }, cal() { calSheet(); },
  evdel(v) { S.events = S.events.filter(e => e.id !== v); save('events'); close(); touch(); },
  nsave() {
    const r = L.parseText($('#n-txt').value, today(), 'mano'), m = $('#n-msg');
    if (r.ok.length) { const ids = new Set(S.events.map(e => e.id)); S.events.push(...r.ok.filter(e => !ids.has(e.id))); save('events'); cache = null; }
    if (r.bad.length || !r.ok.length) { $('#n-txt').value = r.bad.join('\n'); m.textContent = 'No encuentro la fecha. Prueba con «Cena con amigos el 28 de diciembre a las 21:00».'; render(); return; }
    close(); const d = r.ok[0].date; if (d >= today() && d <= L.add(today(), 6)) { view = 'hoy'; sel = d; } touch(); toast('Plan añadido para el ' + DF(d, { weekday: 'long', day: 'numeric', month: 'long' }) + '.');
  },
  async calsave(_, b) { const u = $('#c-url').value.trim(), m = $('#c-msg'); if (!u) return m.textContent = 'Pega primero el enlace.'; b.disabled = true; m.textContent = 'Leyendo el calendario…'; const e = await sync(u); b.disabled = false; if (e) return m.textContent = e; close(); touch(); const n = S.events.filter(e => e.src === 'cal').length; toast(n === 1 ? '1 plan leído.' : n + ' planes leídos.'); },
  async sync() { const e = await sync(); touch(); toast(e || 'Calendario al día.'); },
  uncal() { S.set.cal = ''; S.set.calAt = 0; S.events = S.events.filter(e => e.src !== 'cal'); save('set', 'events'); close(); touch(); },
  async export() {
    const { cal, ...set } = S.set, f = new File([JSON.stringify({ app: 'armario', v: 1, items: S.items, plans: S.plans, events: S.events, set })], `fitster-${today()}.json`, { type: 'application/json' });
    try { if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } S.set.backupAt = Date.now(); save('set'); render(); }
    catch (e) { if (e.name !== 'AbortError') toast('No se ha podido guardar la copia.'); }
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && own(A, b.dataset.a)) A[b.dataset.a](b.dataset.v, b); });
document.addEventListener('input', e => { if (e.target.id === 'e-name') ed.i.name = e.target.value.trim(); });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.s) { S.set[t.dataset.s] = t.value; save('set'); touch(); }
  if (t.dataset.ev) { learn(S.events.find(x => x.id === t.dataset.ev), t.value); close(); touch(); }
  if (t.dataset.day) { S.plans[t.dataset.day + '|occ'] = t.value; delete S.plans[t.dataset.day + '|dia']; save('plans'); close(); touch(); }
  if (t.id === 'file') { queue = [...t.files]; total = queue.length; t.value = ''; if (total) nextPhoto(); }
  if (t.id === 'ics' && t.files[0]) { const li = L.parseICS(await t.files[0].text(), today(), L.add(today(), 60)); t.value = ''; merge('ics', li); save('events'); close(); touch(); toast(li.length ? li.length + ' planes leídos.' : 'El archivo no tiene planes en los próximos 60 días.'); }
  if (t.id === 'backup' && t.files[0]) {
    try {
      const j = JSON.parse(await t.files[0].text()); t.value = ''; if (j.app !== 'armario') throw 0;
      const okImg = s => typeof s === 'string' && /^data:image\/(png|jpeg);base64,[\w+/=]+$/.test(s) ? s : '';
      const it = j.items.filter(i => typeof i.id === 'string' && own(SUBS, i.sub) && own(COLORS, i.color)).map(i => ({ ...i, formal: +i.formal || 3, warm: +i.warm || 2, img: okImg(i.img), cut: okImg(i.cut), auto: okImg(i.auto) }));
      for (const i of it) { await putItem(i); const n = S.items.findIndex(x => x.id === i.id); n < 0 ? S.items.push(i) : S.items[n] = i; }
      Object.assign(S.plans, j.plans); const ids = new Set(S.events.map(e => e.id)); S.events.push(...j.events.filter(e => !ids.has(e.id) && /^\d{4}-\d\d-\d\d$/.test(e.date))); Object.assign(S.set.learned, j.set?.learned);
      await save('plans', 'events', 'set'); touch(); toast(it.length + ' prendas recuperadas.');
    } catch { t.value = ''; toast('Ese archivo no es una copia de Fitster.'); }
  }
});
sheet.addEventListener('close', () => { if (ed || queue.length) { ed = null; queue = []; touch(); } });
sheet.addEventListener('click', e => { if (e.target === sheet) close(); });

// ---------- Arranque y actualización automática ----------
let ver = null;
async function fresh() {
  if (document.visibilityState !== 'visible') return;
  if (booted !== today()) { booted = today(); sel = booted; cache = null; if (!sheet.open) render(); }
  if (framed) return;
  if (S.set.cal && Date.now() - (S.set.calTry || 0) > 9e5) { const e = await sync(); if (!e) { cache = null; if (!sheet.open) render(); } }
  try { const v = (await (await fetch('version.json', { cache: 'no-store' })).json()).v; if (ver === null) ver = v; else if (v !== ver && !sheet.open) location.reload(); } catch {}
}
(async () => {
  try {
    dbh = await openDB(); S.items = await tx('items', 'readonly', s => s.getAll());
    for (const k of ['plans', 'events', 'set']) { const v = await tx('kv', 'readonly', s => s.get(k)); if (v) S[k] = k === 'set' ? { ...S.set, ...v } : v; }
  } catch { toast('Este navegador no deja guardar datos. Los cambios se perderán al cerrar.'); }
  if (framed && !S.items.length) { await demo(); if (!S.events.length) S.events = L.parseText('Cena de Navidad | ' + today() + ' 21:00\nCena de Navidad de empresa | ' + L.add(today(), 2) + ' 21:30\nCena de Navidad con las amigas | ' + L.add(today(), 4) + ' 21:00', today(), 'mano').ok; }
  render(); fresh();
  document.addEventListener('visibilitychange', fresh); setInterval(fresh, 6e5);
  if (!framed && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
}
