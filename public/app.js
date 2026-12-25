{
const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const { SUBS, CATS, COLORS, OCC, MATS, PATS, SEAS, SHINE, TONES, TONE, FITS, LENS, NECKS } = L, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const framed = window.top !== window;
// Se deduce de la dirección usuario.github.io/repositorio, para no escribirla en el código
const REPO = 'https://github.com' + (location.hostname.endsWith('.github.io') ? '/' + location.hostname.split('.')[0] + '/' + location.pathname.split('/')[1] : '');
const today = () => L.iso(new Date());

// ---------- Datos: todo en IndexedDB, dentro del teléfono ----------
let dbh = null;
const S = { items: [], drafts: [], plans: {}, events: [], trend: null, wx: null, trips: [], outfits: [], favs: [], people: [], set: { lab: 'trabajo', fin: 'casual', temp: '', cal: '', calAt: 0, learned: {}, backupAt: 0 } };
const openDB = () => new Promise((ok, no) => { const r = indexedDB.open('armario', 1); r.onupgradeneeded = () => { r.result.createObjectStore('items', { keyPath: 'id' }); r.result.createObjectStore('kv'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = (st, mode, f) => new Promise((ok, no) => { if (!dbh) return no(Error('sin almacenamiento')); const t = dbh.transaction(st, mode), r = f(t.objectStore(st)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
const trouble = () => toast('No se ha podido guardar en este dispositivo. Revisa el espacio libre.');
const putItem = i => tx('items', 'readwrite', s => s.put(i));
const save = (...ks) => Promise.all(ks.map(k => tx('kv', 'readwrite', s => s.put(S[k], k)))).catch(trouble);

const pic = i => `<img class="pic${i.cut ? ' cut' : ''}" src="${esc(i.cut || i.img)}" alt="" loading="lazy" decoding="async">`;
const mates = i => L.mates(i, S.items), kitName = l => cap(l.map(x => label(x).toLowerCase()).join(', ').replace(/, ([^,]+)$/, ' y $1'));
const label = i => i.name || SUBS[i.sub][1];
const hexOf = i => TONE[i.tones?.[i.color]]?.h || COLORS[i.color]?.[1] || '#999';
const cname = (i, k) => TONE[i.tones?.[k]]?.n || COLORS[k][0];
const ctext = i => L.cols(i).map((k, n) => n ? cname(i, k).toLowerCase() : cname(i, k)).join(', ').replace(/, ([^,]+)$/, ' y $1');
const desc = i => [ctext(i), MATS[i.mat], shiny(i) && SHINE[i.shine][0].toLowerCase(), i.size && 'talla ' + i.size, mates(i).length && 'conjunto'].filter(Boolean).join(', ');
const shiny = i => !!i.shine && i.shine !== 'no' && own(SHINE, i.shine);
const dots = i => L.cols(i).map(k => i.tones?.[k] ? `<i style="background:${TONE[i.tones[k]].h}"></i>` : dot(k)).join('');
const dot = k => `<i style="background:${k === 'multi' ? 'conic-gradient(#c4252c,#ecc53a,#2e7a4d,#2f6fd0,#74489a,#c4252c)' : COLORS[k][1]}"></i>`;

// ---------- Fotos ----------
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function photo(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = await loadImg(u), k = Math.min(1, 640 / Math.max(im.naturalWidth, im.naturalHeight));
    const c = canvas(Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k)), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0, c.width, c.height);
    return { img: c.toDataURL('image/jpeg', .84), auto: '', cut: '', color: 'gris' };
  } finally { URL.revokeObjectURL(u); }
}
// La foto entera dentro de un cuadrado de 224 px, que es lo que lee el modelo
function square(c) {
  const s = canvas(224, 224), x = s.getContext('2d', { willReadFrequently: true }), t = canvas(32, 32), y = t.getContext('2d', { willReadFrequently: true });
  y.drawImage(c, 0, 0, 32, 32); const d = [...y.getImageData(0, 0, 32, 1).data, ...y.getImageData(0, 31, 32, 1).data];
  const med = k => d.filter((_, i) => i % 4 === k).sort((a, b) => a - b)[32];
  x.fillStyle = `rgb(${med(0)},${med(1)},${med(2)})`; x.fillRect(0, 0, 224, 224);
  const k = 224 / Math.max(c.width, c.height), w = c.width * k, h = c.height * k; x.imageSmoothingQuality = 'high'; x.drawImage(c, (224 - w) / 2, (224 - h) / 2, w, h);
  return x.getImageData(0, 0, 224, 224).data;
}
// ---------- Reconocimiento: un proceso aparte, dentro del teléfono ----------
let ia = null, iaN = 0, iaIdle; const wait = new Map(); let onProgress = () => {};
const recognise = px => ask(px).then(L.infer);
function ask(px, cut) {
  clearTimeout(iaIdle);
  if (!ia) {
    ia = new Worker('ia/ia.js', { type: 'module' });
    const drop = () => { ia?.terminate(); ia = null; for (const w of wait.values()) w[1](Error('ia')); wait.clear(); };
    ia.onerror = drop;
    ia.onmessage = ({ data: m }) => { if (m.progress !== undefined) return onProgress(m.progress); const w = wait.get(m.id); if (!w) return; wait.delete(m.id); m.error ? w[1](Error(m.error)) : w[0](m.res); clearTimeout(iaIdle); iaIdle = setTimeout(() => { if (!wait.size) { ia?.terminate(); ia = null; } }, 9e4); };
  }
  return new Promise((ok, no) => { const id = ++iaN; wait.set(id, [ok, no]); ia.postMessage({ id, px, cut }); });
}
// Recorta la prenda con el modelo y mide su color sin contar el fondo. cut vacío = no la distingue bien
async function whiten(src) {
  const im = await loadImg(src), w = im.naturalWidth, h = im.naturalHeight, c = canvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const px = x.getImageData(0, 0, w, h), s = canvas(320, 320), y = s.getContext('2d', { willReadFrequently: true }); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, 320, 320);
  const fallback = () => ({ cut: '', tones: tone(px, null) });
  let m; try { m = await ask(y.getImageData(0, 0, 320, 320).data, true); } catch { return { ...fallback(), err: true }; }
  const k = y.createImageData(320, 320); let on = 0; for (let p = 0; p < m.length; p++) { k.data[p * 4 + 3] = m[p]; if (m[p] > 127) on++; }
  if (on < m.length * .02 || on > m.length * .97) return fallback();
  y.putImageData(k, 0, 0);
  const big = canvas(w, h), z = big.getContext('2d', { willReadFrequently: true }); z.imageSmoothingQuality = 'high'; z.drawImage(s, 0, 0, w, h);
  const a = z.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h); let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let p = 0; p < out.length; p++) { const v = a[p * 4 + 3]; if (v < 200) out[p] = 1; if (v > 40) { const i = p % w, j = (p / w) | 0; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } }
  z.globalCompositeOperation = 'source-in'; z.drawImage(c, 0, 0);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, f = Math.min(1, 560 / Math.max(cw, ch)), o = canvas(Math.round(cw * f), Math.round(ch * f)), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(big, x0, y0, cw, ch, 0, 0, o.width, o.height);
  return { cut: o.toDataURL('image/png'), tones: tone(px, out, [x0, x1, y0, y1]) };
}
const lab = (r, g, b) => { const f = v => (v /= 255) > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92, [R, G, B] = [f(r), f(g), f(b)], t = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116, X = t((.4124 * R + .3576 * G + .1805 * B) / .9505), Y = t(.2126 * R + .7152 * G + .0722 * B), Z = t((.0193 * R + .1192 * G + .9505 * B) / 1.089); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
const LABS = Object.entries(COLORS).filter(([k]) => !['dorado', 'plata', 'multi'].includes(k)).map(([k, c]) => [k, lab(...[1, 3, 5].map(n => parseInt(c[1].slice(n, n + 2), 16)))]);
function tone(im, out, box) {
  const v = {}, { width: w, height: h, data: d } = im;
  // sin recorte, solo el centro, para no contar el fondo
  const [x0, x1, y0, y1] = box || [w * .27, w * .73, h * .22, h * .78].map(Math.round);
  for (let j = y0; j < y1; j += 4) for (let i = x0; i < x1; i += 4) {
    const p = j * w + i; if (out && out[p]) continue;
    const c = lab(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]); let m = 1e9, n; const ch = Math.hypot(c[1], c[2]), tint = ch > 11 && c[0] > 30 && c[0] < 88;
    for (const [k, l] of LABS) { if (tint && (k === 'gris' || k === 'negro' || ch > 16 && k === 'blanco')) continue; const e = Math.hypot((c[0] - l[0]) * .7, c[1] - l[1], c[2] - l[2]); if (e < m) { m = e; n = k; } }
    v[n] = (v[n] || 0) + 1;
  }
  const all = Object.values(v).reduce((a, b) => a + b, 0) || 1; for (const k in v) v[k] /= all;
  return { main: Object.entries(v).sort((a, b) => b[1] - a[1])[0]?.[0] || 'gris', many: L.multi(v), cols: Object.entries(v).filter(x => x[1] >= .12).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]) };
}

// ---------- Planes ----------
let view = 'hoy', sel = today(), picks = null, q = '', F = { cat: [], sub: [], color: [], tone: [], size: [], mat: [], sea: [], pat: [], shine: [], sty: [], cut: [], len: [], neck: [], st: [] }, cache = null, booted = today();
const byId = id => S.items.find(i => i.id === id), pieces = ids => ids.map(byId).filter(Boolean);
const tripOf = d => S.trips.find(t => d >= t.from && d <= t.to), tripDay = d => tripOf(d)?.days.find(x => x.date === d);
const wxOf = d => tripOf(d) ? tripOf(d).wx?.[d] : S.wx?.days[d], hourOf = e => e?.time ? +e.time.slice(0, 2) : e?.hour ?? null, xmas = d => d.slice(5) >= '12-01' || d.slice(5) <= '01-06', hallow = d => ['10-30', '10-31', '11-01'].includes(d.slice(5));
const temp = (d, hour = null) => S.set.temp || (wxOf(d) ? L.band(wxOf(d), hour) : tripDay(d)?.temp) || month(d), month = d => (m => m >= 11 || m <= 3 ? 'frio' : m >= 6 && m <= 9 ? 'calor' : 'templado')(+d.slice(5, 7));
const occOf = e => e.occ !== undefined ? { occ: own(OCC, e.occ) ? e.occ : null, sure: true, alt: [] } : L.classify(e, S.set.learned);
// Fiestas de España. Si en tu calendario ya hay un plan igual ese día, se usa el tuyo
const FEST = {}, festYear = y => FEST[y] ||= L.holidays(y).map(h => ({ ...h, id: 'f' + h.date, time: '', src: 'fest' }));
const festRaw = d => S.set.fest === false ? [] : festYear(+d.slice(0, 4)).filter(h => h.date === d);
const festOf = d => festRaw(d).map(h => { const k = L.norm(h.title).trim(), l = S.set.learned[k]; return { ...h, occ: l === undefined ? h.occ : own(OCC, l) ? l : null }; });
const festEv = d => festOf(d).filter(h => h.occ && !S.events.some(e => e.date === d && (occOf(e).occ === h.occ || L.norm(e.title).includes(L.norm(h.title)))));
const evFind = f => S.events.find(f) || [...new Set([today(), sel].map(d => +d.slice(0, 4)))].flatMap(y => [y, y + 1]).flatMap(festYear).map(h => festOf(h.date)[0]).filter(Boolean).find(f);
const freeDay = d => festRaw(d).some(h => h.nat) || S.events.some(e => e.date === d && /(^|[^a-z])(festivo|vacaciones|dia libre)([^a-z]|$)/.test(L.norm(e.title)));
const evs = d => [...S.events.filter(e => e.date === d), ...festEv(d)].sort((a, b) => a.time < b.time ? -1 : 1);
const dayOcc = d => S.plans[d + '|occ'] || tripDay(d)?.occ || (L.day(d).getDay() % 6 && !freeDay(d) ? S.set.lab : S.set.fin);
function slots(d) {
  return [{ k: d + '|dia', occ: dayOcc(d), title: null }, ...evs(d).map(e => ({ k: d + '|' + e.id, e, ...occOf(e) }))];
}
// Tendencias de la temporada; si llevan más de siete meses sin revisarse, no se usan
const trend = () => S.trend && S.trend.fecha > L.add(today(), -210) ? S.trend : null;
const touch = () => { cache = null; render(); };
function usedOn(d, map) { const u = {}; for (const k in map) { const g = Math.abs(Math.round((L.day(k) - L.day(d)) / 864e5)); if (g && g < 8) for (const id of map[k]) u[id] = Math.max(u[id] || 0, 1 - (g - 1) / 8); } return u; }
// Con quién: 'familia', 'amigos', 'trabajo', el nombre que ponga el calendario o 'p:id' de alguien de «Mi gente»
const PCAT = { familia: 'Familia', pareja: 'Pareja', amigos: 'Amigos', trabajo: 'Trabajo', otros: 'Otros' }, GROUP = { familia: 'la familia', amigos: 'amigos', trabajo: 'el trabajo' };
const person = w => w.startsWith('p:') ? S.people.find(p => 'p:' + p.id === w) : null;
const canon = w => { const p = GROUP[w] || w.startsWith('p:') ? null : S.people.find(p => L.norm(p.n) === L.norm(w)); return p ? 'p:' + p.id : w; };
const whoOf = (title, occ) => L.people(title || '', occ, S.people);
const whoText = who => { const l = [...new Set((who || []).map(canon))].map(w => w.startsWith('p:') ? person(w)?.n : GROUP[w] || w).filter(Boolean); return l.length ? 'con ' + l.join(', ').replace(/, ([^,]+)$/, ' y $1') : ''; };
// Prendas que ya llevaste con esas mismas personas hace menos de tres meses. Solo ropa: calzado, abrigos y complementos se repiten siempre
function dupes(ids, who, d, skip) {
  const ps = new Set((who || []).map(canon).filter(w => !GROUP[w])), out = []; if (!ps.size) return out;
  const near = Object.keys(S.plans).filter(k => k !== skip && S.plans[k].ok && k.slice(0, 10) !== d && k.slice(0, 10) > L.add(d, -90) && k.slice(0, 10) < L.add(d, 90)).sort().reverse();
  for (const i of ids ? pieces(ids) : S.items) if (['arriba', 'abajo', 'entero'].includes(L.cat(i))) for (const k of near) { const p = S.plans[k], w = (p.who || []).map(canon).filter(x => ps.has(x)); if (w.length && p.ids.includes(i.id)) { out.push({ i, who: w, d: k.slice(0, 10) }); break; } }
  return out;
}
const dupeHTML = (ids, who, d, skip) => { const l = dupes(ids, who, d, skip); return l.length ? `<div class="warn" role="status"><b>Ojo, repites en menos de 3 meses</b>${l.map(x => `<span>${esc(label(x.i))}: ${x.d > today() ? 'previsto' : 'lo llevaste'} ${esc(whoText(x.who))} el ${DF(x.d, { day: 'numeric', month: 'long' })}.</span>`).join('')}</div>` : ''; };
// Conjuntos que ya llevaste con alguien de esa lista: con el trabajo, en el último mes; con los demás, en tres meses
function seenBy(who, d) {
  const out = new Set(), mine = new Set(who.map(canon)); if (who.length) for (const k in S.plans) { const p = S.plans[k], x = k.slice(0, 10); if (!p.ok || !p.who || x === d) continue; const g = Math.abs(L.day(x) - L.day(d)) / 864e5; if (p.who.map(canon).some(w => mine.has(w) && g < (w === 'trabajo' || person(w)?.cat === 'trabajo' ? 30 : 90))) out.add(L.baseKey(pieces(p.ids))); }
  return out;
}
function plan(d) {
  if (cache?.[d]) return cache[d];
  cache = {}; const have = new Set(S.items.map(i => i.id)), worn = {}, note = (d, ids) => (worn[d] = worn[d] || []).push(...ids);
  for (const k in S.plans) { const p = S.plans[k]; if (p.ok) note(k.slice(0, 10), p.ids); }
  const start = d < today() ? d : today(), end = L.add(today(), 6);
  const days = []; for (let x = start; x <= end && days.length < 14; x = L.add(x, 1)) days.push(x); if (!days.includes(d)) days.push(d);
  for (const x of days) cache[x] = slots(x).filter(s => s.occ).sort((a, b) => !a.e - !b.e).map(s => {
    const p = S.plans[s.k];
    if (p?.ids && p.ids.every(i => have.has(i))) { if (!p.ok) note(x, p.ids); return { ...s, who: p.who || whoOf(s.e?.title, s.occ), ids: p.ids, ok: p.ok, like: p.like }; }
    const tr = tripOf(x), td = tripDay(x), who = p?.who || whoOf(s.e?.title, s.occ);
    if (!s.e && !p?.n && !p?.no && td?.occ === s.occ && td.ids.length && td.ids.every(i => have.has(i))) { note(x, td.ids); return { ...s, who, ids: td.ids }; }
    const X = { rain: !!wxOf(x) && L.rainy(wxOf(x)), taste: S.set.taste, seen: seenBy(who, x), xmas: xmas(x), hallow: hallow(x) }, used = { ...usedOn(x, worn), ...Object.fromEntries((worn[x] || []).map(i => [i, .7])), ...Object.fromEntries(dupes(null, who, x, s.k).map(u => [u.i.id, 1])) }, ask = li => L.looks(li, s.occ, temp(x, hourOf(s.e)), used, 12, trend(), X);
    // De viaje, solo con lo que va en la maleta
    let list = tr ? ask(S.items.filter(i => tr.list.includes(i.id))) : []; if (!list.length) list = ask(S.items);
    if (p?.no) { const li = list.filter(l => !p.no.includes(L.baseKey(pieces(l.ids)))); if (li.length) list = li; }
    const n = list.length ? (p?.n || 0) % list.length : 0, ids = list[n]?.ids || [];
    note(x, ids); return { ...s, who, ids, n, of: list.length };
  });
  return cache[d];
}

// ---------- Pantallas ----------
const DF = (d, o) => new Intl.DateTimeFormat('es', o).format(L.day(d)), cap = s => s[0].toUpperCase() + s.slice(1);
const ICO = { hoy: 'M12 4a2 2 0 1 1 2 2.4c-1 .4-2 1-2 2.1M12 8.5 3 15.5c-1.3 1-.6 3 1 3h16c1.6 0 2.3-2 1-3Z', armario: 'M4 3h16v17H4ZM12 3v17M9.5 11v2M14.5 11v2M6 20v1.5M18 20v1.5', agenda: 'M4 5h16v15H4ZM4 10h16M8 3v4M16 3v4', ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4' };
const NAMES = { hoy: 'Looks', armario: 'Armario', agenda: 'Agenda', ajustes: 'Ajustes' };
const btn = (a, t, c = '', v = '') => `<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const chip = (a, v, n, on) => `<button type="button" class="chip" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}">${n}</button>`;
const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('');
const OCCN = Object.fromEntries(Object.entries(OCC).map(([k, o]) => [k, o.n]));

function board(s, act = 'swap', v = '') {
  const nth = {};
  const it = s.ids.map(id => S.items.find(i => i.id === id)).filter(Boolean), base = it.find(i => ['entero', 'arriba'].includes(L.cat(i))) || it[0];
  return `<div class="stage" style="--c:${hexOf(base)}">${it.map(i => `<button type="button" class="p-${L.cat(i)} k${nth[L.cat(i)] = (nth[L.cat(i)] ?? -1) + 1}${i.cut ? '' : ' snap'}" data-a="${act}" data-v="${esc(act === 'swap' ? s.k : v || i.id)}" data-i="${esc(i.id)}" aria-label="${{ swap: 'Cambiar', mkpick: 'Quitar' }[act] || 'Ver'} ${esc(label(i))}">${pic(i)}</button>`).join('')}</div>`;
}
const kitNote = ids => { const set = pieces(ids), f = L.kitsIn(set, L.kits(S.items)).full; return f.map(k => `<p class="hot"><b>Conjunto completo:</b> ${esc(kitName(set.filter(i => i.set === k)).toLowerCase())}.</p>`).join(''); };
function lookHTML(s) {
  const o = OCC[s.occ], g = L.gaps(S.items, s.occ), e = s.e;
  const ask = e && !s.sure && s.alt.length ? `<div class="ask"><b>¿Qué tipo de plan es?</b> El calendario no lo aclara.<div class="row">${s.alt.map(k => btn('occ', OCC[k].n, '', e.id + '|' + k)).join('')}</div></div>` : '';
  const title = e ? esc(e.title) : 'Para el día', sub = e ? [e.time, o.n].filter(Boolean).join(' · ') : o.n;
  return `<section class="look"><div class="in"><div class="cap"><h2>${title}</h2><p>${esc(sub)}: ${o.why}. ${btn('pickocc', 'Cambiar', 'occ', s.k)}</p></div>${ask}
  ${s.ids.length ? board(s) + (w => w.length ? `<p class="hot"><b>Se lleva ahora:</b> ${esc(w.join(' y '))}.</p>` : '')(L.chic(s.ids.map(id => S.items.find(i => i.id === id)).filter(Boolean), trend(), s.occ)) : ''}
  ${kitNote(s.ids)}
  ${s.ids.length ? dupeHTML(s.ids, s.who, s.k.slice(0, 10), s.k) : ''}
  ${g.hard.length ? `<p class="note">Para completar el conjunto falta ${g.hard.join(' y ')}. Añade fotos en Armario.</p>` : g.soft.length ? `<p class="note">Con lo que tienes, ${g.soft.join(' y ')} no ${g.soft.length > 1 ? 'llegan' : 'llega'} al nivel de este plan. Es lo más parecido que hay en tu armario.</p>` : ''}
  ${s.ids.length ? `<div class="row acts">${s.ok ? btn('unok', 'Elegido. Deshacer', 'btn line', s.k) : btn('ok', 'Me lo pongo', 'btn pop', s.k) + btn('next', 'Otra propuesta', 'btn line', s.k)}</div>${s.ok ? '' : `<div class="row taste">${chip('like', s.k, 'Me gusta', s.like)}${chip('nope', s.k, 'No me lo pondría')}</div>`}<div class="row mid">${btn('who', whoText(s.who) ? cap(whoText(s.who)) : '¿Con quién?', 'occ', s.k)}${btn('keep', 'Guardar en mis outfits', 'occ', s.k)}</div>${s.ok ? '' : `<div class="row mid">${btn('inspgo', '¿No te convence? Busca inspiración', 'occ', s.k)}</div>`}` : ''}</div></section>`;
}
function wxLine(d) {
  const w = wxOf(d), tr = tripOf(d), where = tr ? tr.dest : S.set.city?.n;
  if (w) return `<p class="wx">${esc(where)}: de ${Math.round(w.min)}° a ${Math.round(w.max)}°${w.snow > 0 ? ', nieve' : L.rainy(w) ? ', lluvia probable' : ''}</p>`;
  return S.set.city || framed || tr ? '' : `<p class="wx">${btn('city', 'Añadir el tiempo de tu ciudad', 'occ')}</p>`;
}
// ---------- Mis outfits ----------
let tab = 'hoy';
const segHTML = () => `<div class="in"><div class="seg">${chip('tab', 'hoy', 'Propuestas', tab === 'hoy')}${chip('tab', 'insp', 'Inspiración', tab === 'insp')}${chip('tab', 'mis', 'Mis outfits' + (S.outfits.length ? ` <small>${S.outfits.length}</small>` : ''), tab === 'mis')}</div></div>`;
// ---------- Inspiración: looks al azar y los favoritos ----------
// k: plan del que se viene, si se viene de una propuesta que no convence
const insp = { list: [], t: '', shown: new Set(), fav: false, k: '' };
const favKey = ids => [...ids].sort().join(), favOf = ids => S.favs.find(f => favKey(f.ids) === favKey(ids));
function ideas() {
  const t = temp(sel), X = { taste: S.set.taste, rain: !!wxOf(sel) && L.rainy(wxOf(sel)), xmas: xmas(sel), hallow: hallow(sel) };
  insp.t = t; insp.list = L.inspire(S.items, t, 4, trend(), X, insp.shown);
  for (const ids of insp.list) insp.shown.add(L.baseKey(pieces(ids))); if (insp.shown.size > 80) insp.shown = new Set([...insp.shown].slice(-40));
}
const inspDay = () => { const e = insp.k.startsWith(sel) && slots(sel).find(s => s.k === insp.k && s.e)?.e; return e ? '«' + e.title + '»' : sel === today() ? 'hoy' : sel === L.add(today(), 1) ? 'mañana' : 'el ' + DF(sel, { weekday: 'long', day: 'numeric' }); };
const heart = on => `<svg viewBox="0 0 24 24" aria-hidden="true"${on ? ' class="on"' : ''}><path d="M12 20S4 15 4 9a4.300 4.300 0 0 1 8-2.200A4.300 4.300 0 0 1 20 9c0 6-8 11-8 11Z"/></svg>`;
const ideaHTML = (ids, n) => `<section class="look"><div class="in">${board({ ids }, 'edit')}${kitNote(ids)}<div class="row acts">${btn('inspwear', 'Me lo pongo', 'btn pop', n)}<button type="button" class="btn line fav" data-a="insplike" data-v="${n}" aria-pressed="${!!favOf(ids)}">${heart(favOf(ids))}${favOf(ids) ? 'En favoritos' : 'Favorito'}</button></div></div></section>`;
function inspHTML() {
  if (insp.t !== temp(sel) || !insp.list.length || insp.list.some(l => l.some(id => !byId(id) || byId(id).wash))) ideas();
  const N = S.favs.length, sub = `<div class="in"><div class="wrap subs">${chip('inspfav', '', 'Ideas', !insp.fav)}${chip('inspfav', '1', 'Favoritos' + (N ? ` <small>${N}</small>` : ''), insp.fav)}</div><p class="hint">«Me lo pongo» lo apunta para ${esc(inspDay())}. ${insp.fav ? '' : 'Van al azar con lo que tienes, según la temperatura y sin pensar en el plan.'}</p></div>`;
  if (insp.fav) return sub + `<div class="in">${N ? `<div class="grid">${[...S.favs].sort((a, b) => b.at - a.at).map(f => `<div class="fit">${pieces(f.ids).length ? board({ ids: f.ids }, 'favsee', f.id) : ''}${btn('favsee', `<b>${esc(cap(pieces(f.ids).filter(i => ['arriba', 'abajo', 'entero'].includes(L.cat(i))).map(i => label(i).toLowerCase()).join(' y ')) || 'Look')}</b>`, '', f.id)}</div>`).join('')}</div>` : `<div class="none"><p>Aún no tienes favoritos. Toca el corazón en las ideas que te gusten y las tendrás aquí para cuando una propuesta no te convenza.</p>${btn('inspfav', 'Ver ideas', 'btn pop')}</div>`}</div>`;
  return insp.list.length ? sub + insp.list.map(ideaHTML).join('') + `<div class="in"><div class="row more">${btn('inspnew', 'Dame otras ideas', 'btn pop')}</div></div>` : sub + '<div class="in"><div class="none"><p>Para crear looks necesito al menos una parte de arriba y una de abajo, o un vestido, que no estén en la lavadora.</p></div></div>';
}
function favSheet(f) {
  const li = pieces(f.ids);
  show('Look favorito', `${li.length ? `<div class="combo">${board({ ids: f.ids }, 'edit')}</div>` : ''}${li.length < f.ids.length ? '<p class="note">Falta alguna prenda que ya no está en tu armario.</p>' : ''}${li.some(i => i.wash) ? '<p class="note">Alguna prenda está en la lavadora.</p>' : ''}
  <p class="hint">«Me lo pongo» lo apunta para ${esc(inspDay())}.</p><div class="row mid">${btn('favoff', 'Quitar de favoritos', 'btn line', f.id)}</div>${li.length ? `<div class="foot row">${btn('favwear', 'Me lo pongo', 'btn pop', f.id)}</div>` : ''}`);
}
// Apunta un look para el día elegido. Si ese día hay varios planes, pregunta para cuál es
let wearing = [];
function wearIdea(ids) {
  wearing = pieces(ids).map(i => i.id); const l = slots(sel).filter(s => s.occ);
  if (insp.k.startsWith(sel) && l.some(s => s.k === insp.k)) return A.weark(insp.k);
  if (l.length < 2) return A.weark(l[0]?.k || sel + '|dia');
  show('¿Para qué te lo pones?', `<div class="ways">${l.map(s => btn('weark', `<b>${s.e ? esc(s.e.title) : 'Para el día'}</b><small>${esc([s.e?.time, OCC[s.occ].n].filter(Boolean).join(' · '))}</small>`, '', s.k)).join('')}</div>`);
}
function misHTML() {
  return `<header><div class="in top"><div><h1>Mis outfits</h1><p>Los looks que creas tú</p></div>${btn('mk', 'Crear', 'btn pop')}</div></header>${segHTML()}<div class="in pad">${S.outfits.length ? `<div class="grid">${[...S.outfits].sort((a, b) => b.at - a.at).map(o => `<div class="fit">${pieces(o.ids).length ? board({ ids: o.ids }, 'outsee', o.id) : ''}${btn('outsee', `<b>${esc(o.n)}</b>`, '', o.id)}</div>`).join('')}</div>` : `<div class="none"><p>Aún no has creado ninguno. Elige tú las prendas, o guarda aquí una propuesta que te guste.</p>${btn('mk', 'Crear mi primer outfit', 'btn pop')}</div>`}</div>`;
}
const V = {
  hoy() {
    if (tab === 'mis') return misHTML();
    const t = today(), days = [...Array(7)].map((_, i) => L.add(t, i));
    const wk = days.map(d => `<button type="button" data-a="day" data-v="${d}" aria-pressed="${d === sel}" class="${evs(d).some(e => occOf(e).occ) ? 'has' : ''}">${DF(d, { weekday: 'short' })}<b>${+d.slice(8)}</b></button>`).join('');
    const head = `<header class="wk"><div class="in"><img class="logo" src="logo.svg" alt="Outfitster" width="60" height="60"><h1>${sel === t ? 'Hoy' : sel === L.add(t, 1) ? 'Mañana' : cap(DF(sel, { weekday: 'long' }))}</h1><p>${cap(DF(sel, { weekday: 'long', day: 'numeric', month: 'long' }))}</p>${festRaw(sel).length ? `<p class="wx">${festRaw(sel).map(h => esc(h.title) + (h.nat ? ', festivo nacional' : '')).join('. ')}</p>` : ''}${wxLine(sel)}<div class="week">${wk}</div></div></header>`;
    if (!S.items.length) return head + (S.drafts.length ? pend() : empty());
    const seg = segHTML(); if (tab === 'insp') return head + seg + pend() + inspHTML();
    const P = plan(sel), main = P.filter(s => s.e), day = P.filter(s => !s.e), minor = slots(sel).filter(s => s.e && !s.occ);
    return head + seg + pend() + [...main, ...day].map(lookHTML).join('') + (minor.length ? `<div class="in">${minor.map(s => `<div class="minor"><span>${esc(s.e.title)}<small>${esc(s.e.time)} Sirve el conjunto del día.</small></span>${btn('pickocc', 'Pide otro', 'occ', s.k)}</div>`).join('')}</div>` : '') + `<div class="in"><div class="row more">${btn('hist', 'Historial', 'btn line')}${btn('trip', 'Preparar maleta', 'btn line')}</div></div>`;
  },
  armario() {
    const n = S.items.length, on = Object.values(F).flat().length;
    if (!n) return `<header><div class="in"><h1>Armario</h1></div></header>` + (S.drafts.length ? pend() : empty());
    const act = Object.entries(F).flatMap(([g, v]) => g === 'cat' ? [] : v.map(k => btn('unf', esc(FN[g].o[k] || k) + ' ×', 'chip on', g + '|' + k)));
    return `<header><div class="in top"><h1>Armario</h1>${picks ? btn('pickoff', 'Cancelar', 'btn line') : btn('pickon', 'Seleccionar', 'btn line')}</div></header>${pend()}<div class="in pad">
    <div class="find"><input type="search" id="q" placeholder="Buscar: jersey azul, lino…" aria-label="Buscar prendas" value="${esc(q)}">${btn('filters', on ? 'Filtros ' + on : 'Filtros', 'btn')}</div>
    <div class="chips">${chip('fall', '', 'Todo', !F.cat.length)}${chip('fcat', 'conjunto', 'Conjuntos', F.cat.includes('conjunto'))}${Object.keys(CATS).map(c => chip('fcat', c, CATS[c], F.cat.includes(c))).join('')}</div>${act.length ? `<div class="wrap act">${act.join('')}</div>` : ''}
    <div id="grid">${grid()}</div></div>${picks ? `<div class="bar">${btn('pickdel', picks.sure ? 'Sí, eliminar ' + picks.ids.size : 'Eliminar ' + picks.ids.size, 'btn danger')}</div>` : ''}`;
  },
  agenda() {
    const F0 = []; for (let d = today(), n = 0; n < 92; n++, d = L.add(d, 1)) F0.push(...festOf(d).filter(h => !S.events.some(e => e.date === d && L.norm(e.title).includes(L.norm(h.title)))));
    const li = [...S.events.filter(e => e.date >= today()), ...F0].sort((a, b) => a.date + a.time < b.date + b.time ? -1 : 1).slice(0, 60);
    return `<header><div class="in top"><div><h1>Agenda</h1><p>${S.set.cal ? (S.set.calAt ? 'Calendario actualizado el ' + new Date(S.set.calAt).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Calendario pendiente de leer') : 'Sin calendario conectado'}</p></div>${btn('newev', 'Añadir plan', 'btn pop')}</div></header><div class="in">
    ${S.set.cal ? `<div class="row" style="padding-top:16px">${btn('sync', 'Leer ahora', 'btn line')}${btn('cal', 'Cambiar enlace', 'x')}</div>` : `<div class="sec"><h2>Conecta tu calendario</h2><p>Google, Apple u Outlook. La app lee los planes y prepara la ropa para cada uno.</p>${btn('cal', 'Conectar calendario', 'btn')}</div>`}
    ${S.trips.filter(t => t.to >= today()).sort((a, b) => a.from < b.from ? -1 : 1).map(t => `<button type="button" class="pend" data-a="tripsee" data-v="${esc(t.id)}"><span><b>Maleta: ${esc(t.dest)}</b><small>${DF(t.from, { day: 'numeric', month: 'short' })} a ${DF(t.to, { day: 'numeric', month: 'short' })}</small></span><em>Ver</em></button>`).join('')}
    ${li.length ? li.map(e => { const o = occOf(e); return `<button type="button" class="ev" data-a="ev" data-v="${esc(e.id)}"><time>${cap(DF(e.date, { weekday: 'short' }))}<b>${+e.date.slice(8)}</b>${DF(e.date, { month: 'short' })}</time><span>${esc(e.title)}<small>${esc([e.time, e.nat && 'Festivo nacional', o.occ ? OCC[o.occ].n + (o.sure ? '' : ' (por confirmar)') : e.src === 'fest' ? !e.nat && 'Fecha señalada' : 'Sin ropa especial'].filter(Boolean).join(' · '))}</small></span></button>`; }).join('') : '<p class="note">No hay planes próximos. Prueba a escribir «Cena de Navidad de empresa el viernes a las 21:00».</p>'}</div>`;
  },
  ajustes() {
    const T = { '': S.set.city ? 'Según el tiempo' : 'Según el mes', frio: 'Frío', templado: 'Templado', calor: 'Calor' };
    return `<header><div class="in"><h1>Ajustes</h1><p>Tus fotos y datos se guardan solo en este dispositivo.</p></div></header><div class="in">
    <div class="sec"><h2>Tu día a día</h2><p>Qué sueles necesitar cuando no hay planes.</p><div class="two"><div><label class="l" for="s-lab">De lunes a viernes</label><select id="s-lab" data-s="lab">${opt(OCCN, S.set.lab)}</select></div><div><label class="l" for="s-fin">Fin de semana</label><select id="s-fin" data-s="fin">${opt(OCCN, S.set.fin)}</select></div></div><fieldset><legend>Temperatura</legend><div class="wrap">${Object.entries(T).map(([k, n]) => btn('temp', n, 'chip', k).replace('>', ` aria-pressed="${S.set.temp === k}">`)).join('')}</div></fieldset></div>
    <div class="sec"><h2>Fiestas de España</h2><p>Las nacionales y otras fechas señaladas, como Nochebuena, Nochevieja o San Valentín, salen solas en tu agenda. En un festivo nacional se usa la ropa de fin de semana. Las de tu comunidad y tu municipio puedes añadirlas como plan, por ejemplo «Festivo el 9 de octubre».</p><div class="wrap">${chip('fest', '1', 'Mostrar', S.set.fest !== false)}${chip('fest', '', 'Ocultar', S.set.fest === false)}</div></div>
    <div class="sec"><h2>El tiempo</h2><p>${S.set.city ? `Previsión de ${esc(S.set.city.n)}${S.wx ? ', actualizada el ' + new Date(S.wx.at).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ', pendiente de leer'}.` : 'Dime tu ciudad y las propuestas tendrán en cuenta la temperatura y la lluvia.'}</p><div class="row">${btn('city', S.set.city ? 'Cambiar ciudad' : 'Elegir ciudad', 'btn')}${S.set.city ? btn('uncity', 'Quitar', 'btn line') : ''}</div></div>
    <div class="sec"><h2>Mi gente</h2><p>Apunta a quien quieras, si quieres, para saber qué te has puesto con cada persona. Te aviso si repites ropa con la misma en menos de 3 meses. Los nombres se guardan solo en este móvil.</p>${Object.entries(PCAT).map(([c, n]) => { const l = S.people.filter(p => p.cat === c); return l.length ? `<p class="full sub">${n}</p><div class="wrap">${l.map(p => btn('psee', esc(p.n), 'chip', p.id)).join('')}</div>` : ''; }).join('')}<div class="row" style="margin-top:14px">${btn('psee', 'Añadir persona', 'btn')}</div></div>
    <div class="sec"><h2>Tus gustos</h2><p>${S.set.taste?.n ? `He aprendido de ${S.set.taste.n === 1 ? '1 respuesta tuya' : S.set.taste.n + ' respuestas tuyas'}. Se guarda solo en este móvil.` : 'Marca «Me gusta» o «No me lo pondría» en las propuestas y acertaré cada vez más.'}</p>${S.set.taste?.n ? btn('untaste', 'Olvidar mis gustos', 'btn line') : ''}</div>
    <div class="sec"><h2>Copia de seguridad</h2><p>${S.set.backupAt ? 'Última copia: ' + new Date(S.set.backupAt).toLocaleDateString('es') + '.' : 'Aún no has hecho ninguna.'} Si borras la app del iPhone se borra tu armario, así que guarda una copia en Archivos de vez en cuando.${S.drafts.length ? ' Lo que está por confirmar no entra en la copia.' : ''}</p><div class="row">${framed ? '' : btn('export', 'Guardar copia', 'btn')}${btn('import', 'Recuperar copia', 'btn line')}</div></div>
    ${(n => n ? `<div class="sec"><h2>Fondo blanco</h2><p>${n === 1 ? 'Hay 1 prenda' : `Hay ${n} prendas`} con la foto antigua. Puedes volver a la original desde la ficha de cada una.</p>${btn('whiteall', 'Poner fondo blanco', 'btn')}</div>` : '')(S.items.filter(i => !i.wb).length)}
    ${(t => t ? `<div class="sec"><h2>Lo que se lleva ahora</h2><p>${esc(t.temporada)}. Revisado el ${DF(t.fecha, { day: 'numeric', month: 'long', year: 'numeric' })}. Las propuestas lo tienen en cuenta.</p><ul class="tr">${t.resumen.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>Fuentes: ${t.fuentes.map(f => `<a href="${esc(f.u)}" target="_blank" rel="noopener noreferrer">${esc(f.n)}</a>`).join(', ')}.</p></div>` : '')(trend())}
    <p class="note" style="padding-bottom:20px">Outfitster 1.17. Tiempo: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a>. El reconocimiento de prendas funciona dentro del móvil, con modelos de código abierto.</p></div>`;
  }
};
const empty = () => `<div class="in empty"><img src="logo.svg" alt="" width="150" height="150"><h2>Tu armario está vacío</h2><p>Haz una foto a cada prenda, extendida sobre un fondo liso. Outfitster reconoce qué es y tú solo lo confirmas. También bolsos, joyas y complementos.</p>${btn('add', 'Añadir la primera', 'btn pop')}</div>`;
// ---------- Filtros ----------
// Las claves llevan decimal para que se muestren en este orden
const STY = { '1.1': 'Deportiva', '2.0': 'Informal', '3.0': 'Arreglado', '4.0': 'De vestir', '4.4': 'Fiesta', '5.0': 'De gala' }, sty = i => L.level(i).toFixed(1), nm = (o, n) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[n]]));
const FN = {
  cat: { n: 'Tipo', o: { ...CATS, conjunto: 'Conjuntos' }, v: i => [L.cat(i), mates(i).length && 'conjunto'].filter(Boolean) }, sub: { n: 'Subtipo', o: nm(SUBS, 1), v: i => [i.sub] }, color: { n: 'Color', o: nm(COLORS, 0), v: i => L.cols(i) }, tone: { n: 'Tono', o: Object.fromEntries(Object.entries(TONE).map(([k, t]) => [k, t.n])), v: i => L.toneList(i) },
  size: { n: 'Talla', get o() { return Object.fromEntries([...new Set(S.items.map(i => i.size).filter(Boolean))].map(k => [' ' + k, k])); }, sort: (a, b) => L.bySize(a.trim(), b.trim()), v: i => i.size ? [' ' + i.size] : [] },
  mat: { n: 'Material', o: MATS, v: i => [i.mat] }, sea: { n: 'Época', o: SEAS, v: i => [...(i.sea || 'pvoi')] }, pat: { n: 'Estampado', o: PATS, v: i => [i.pat || 'liso'] }, shine: { n: 'Brillos', o: nm(SHINE, 0), v: i => [shiny(i) ? i.shine : 'no'] },
  sty: { n: 'Formalidad', o: STY, v: i => [sty(i)] },
  cut: { n: 'Corte', o: FITS, v: i => i.fit ? [i.fit] : [] }, len: { n: 'Largo', o: { corto: 'Corto', medio: 'A la cadera', rodilla: 'Por la rodilla', midi: 'Midi', largo: 'Largo' }, v: i => i.len ? [i.len] : [] }, neck: { n: 'Escote', o: NECKS, v: i => i.neck ? [i.neck] : [] }, st: { n: 'Estado', o: { fav: 'Favoritas', wash: 'Lavando', free: 'Disponibles' }, v: i => [i.fav && 'fav', i.wash ? 'wash' : 'free'].filter(Boolean) }
};
function found(skip) {
  const words = L.norm(q).split(/\s+/).filter(Boolean);
  return S.items.filter(i => Object.entries(F).every(([g, v]) => g === skip || !v.length || FN[g].v(i).some(x => v.includes(x)))
    && (!words.length || (h => { const tk = h.split(/[\s,]+/); return words.every(w => w.length < 3 || /^\d/.test(w) ? tk.includes(w) || tk.some(x => /\d\//.test(x) && x.startsWith(w)) : h.includes(w) || w.length > 3 && w.endsWith('s') && h.includes(w.replace(/e?s$/, ''))); })(L.norm([i.name, SUBS[i.sub][1], CATS[L.cat(i)], ...L.cols(i).map(k => COLORS[k][0]), ...L.toneList(i).map(k => TONE[k].n), MATS[i.mat], PATS[i.pat], i.fit && FITS[i.fit], i.len && LENS[L.cat(i)]?.[i.len], i.neck && 'escote ' + NECKS[i.neck], mates(i).length && 'conjunto', shiny(i) && 'brillo brillos ' + SHINE[i.shine][0], i.size && 'talla ' + i.size, ...[...(i.sea || '')].map(s => SEAS[s])].join(' ')))));
}
// Armario → Conjuntos: cada conjunto junto, y se toca una pieza para abrir su ficha
const kitGrid = () => {
  const ks = [...new Set(found().sort((a, b) => b.at - a.at).map(i => i.set))].map(k => S.items.filter(i => i.set === k));
  return `<div class="row kithd"><p class="count">${ks.length === 1 ? '1 conjunto' : ks.length + ' conjuntos'}</p>${btn('kit', 'Crear conjunto', 'btn pop')}</div>` + (ks.length ? `<div class="grid">${ks.map(l => `<div class="fit kit">${board({ ids: l.map(i => i.id) }, 'edit')}${btn('kit', `<b>${esc(kitName(l))}</b><small>Cambiar</small>`, '', l[0].set)}</div>`).join('')}</div>` : `<div class="none"><p>${q || Object.values(F).flat().length > 1 ? 'Ningún conjunto coincide con lo que buscas.' : 'Junta aquí las prendas que compraste como conjunto, por ejemplo la chaqueta y el pantalón de un traje. Las propondré juntas primero y también sueltas con otras.'}</p></div>`);
};
const grid = () => { if (F.cat.includes('conjunto') && !picks) return kitGrid(); const li = found().sort((a, b) => b.at - a.at); return `<p class="count">${li.length === 1 ? '1 prenda' : li.length + ' prendas'}</p>` + (li.length ? `<div class="grid">${li.map(i => `<button type="button" class="g${i.wash ? ' off' : ''}" data-a="${picks ? 'pick' : 'edit'}" data-v="${esc(i.id)}"${picks ? ` aria-pressed="${picks.ids.has(i.id)}"` : ''}><span class="t" style="--c:${hexOf(i)}">${pic(i)}${i.wash ? '<span class="lock">Lavando</span>' : ''}</span><b>${esc(label(i))}</b><small>${esc(desc(i))}</small></button>`).join('')}</div>` : (c => c && !q && Object.values(F).flat().length === 1 ? `<div class="none"><p>Aún no tienes nada en ${(CATS[c] || 'Conjuntos').toLowerCase()}.</p>${btn('add', 'Añadir fotos', 'btn pop')}</div>` : `<div class="none"><p>Nada coincide con lo que buscas.</p>${btn('fclear', 'Quitar filtros', 'btn line')}</div>`)(F.cat[0])); };
const filterSheet = () => { const top = sheet.open ? sheet.scrollTop : 0;
  show('Filtros', Object.entries(FN).map(([g, f]) => { const c = {}; for (const i of found(g)) for (const x of f.v(i)) c[x] = (c[x] || 0) + 1; const ks = Object.keys(f.o).filter(k => c[k] || F[g].includes(k)); if (f.sort) ks.sort(f.sort); return ks.length ? `<fieldset><legend>${f.n}</legend><div class="wrap">${ks.map(k => chip('ftog', g + '|' + k, `${g === 'color' ? dot(k) : g === 'tone' ? `<i style="background:${TONE[k].h}"></i>` : ''}${esc(f.o[k])} <small>${c[k] || 0}</small>`, F[g].includes(k))).join('')}</div></fieldset>` : ''; }).join('') + `<div class="foot row">${btn('fclear', 'Limpiar', 'btn line')}${btn('close', 'Ver ' + (n => n === 1 ? '1 prenda' : n + ' prendas')(found().length), 'btn')}</div>`); sheet.scrollTop = top; };
function render() {
  if (sel < today()) sel = today();
  main.innerHTML = (framed ? '<div class="flash"><div class="in">Vista previa. Lo que guardes aquí no pasa a la app instalada.</div></div>' : '') + V[view]();
  const cs = $('.chips'), on = cs?.querySelector('[aria-pressed=true]'); if (on) cs.scrollLeft = on.offsetLeft - (cs.clientWidth - on.offsetWidth) / 2;
  const tab = k => `<button type="button" data-a="go" data-v="${k}"${k === view ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>${NAMES[k]}${k === 'armario' && S.drafts.length ? `<u>${S.drafts.length}</u>` : ''}</button>`;
  $('#nav').innerHTML = tab('hoy') + tab('armario') + `<button type="button" class="plus" data-a="add" aria-label="Añadir prenda"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>` + tab('agenda') + tab('ajustes');
}
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3600); };
const show = (title, html) => { sheet.innerHTML = `<div class="in"><div class="hd"><h2>${title}</h2>${btn('close', 'Cerrar', 'x')}</div>${html}</div>`; if (!sheet.open) { lock(); sheet.showModal(); } sheet.scrollTop = 0; };
const close = () => { sheet.close(); unlock(); };
// Con una hoja abierta la página de detrás se queda fija: en el iPhone, si está desplazada, los toques pueden caer donde no toca
let lockY = null;
const lock = () => { if (lockY !== null) return; lockY = scrollY; document.body.style.top = -lockY + 'px'; document.documentElement.classList.add('lock'); };
const unlock = () => { if (lockY === null) return; const y = lockY; lockY = null; document.documentElement.classList.remove('lock'); document.body.style.top = ''; scrollTo(0, y); };

// ---------- Ficha de prenda ----------
let ed = null;
const WARMN = { 1: 'Fresca', 2: 'Normal', 3: 'Abriga' };
const press = (a, o, v) => Object.entries(o).map(([k, n]) => chip(a, k, n, Array.isArray(v) ? v.includes(k) : String(v) === k)).join('');
const shot = i => `<div class="shot" style="--c:${hexOf(i)}">${pic(i)}</div>`;
// Colores (uno o varios), cuál es el principal y, si se quiere, el tono de cada uno
function colorPick(i) {
  const c = L.cols(i), real = c.filter(k => k !== 'multi');
  return `<p class="full note">Marca todos los que tenga. Vuelve a tocar uno para quitarlo.</p>` + Object.entries(COLORS).filter(([k]) => k !== 'multi').map(([k, x]) => chip('ecol', k, dot(k) + x[0], c.includes(k))).join('')
    + (real.length > 1 ? `<p class="full sub">¿Cuál es el principal?</p>` + real.map(k => chip('emain', k, dot(k) + COLORS[k][0], k === i.color)).join('') : '')
    + real.map(k => `<p class="full sub">Tono de ${COLORS[k][0].toLowerCase()} <small>opcional</small></p>` + TONES[k].map(([t, n, h]) => chip('etone', k + '|' + t, `<i style="background:${h}"></i>${n}`, i.tones?.[k] === t)).join('')).join('');
}
// ---------- Combínamelo: conjuntos alrededor de una prenda ----------
let cb = null;
// Si había cambios sin guardar en la ficha y se sale hacia otra pantalla, se guardan para no perderlos
function keepEdit() { const i = L.cleanColors(ed.i), n = S.items.findIndex(x => x.id === i.id); if (!i.sub || n < 0) return null; if (JSON.stringify(i) !== JSON.stringify(S.items[n])) { putItem(i).catch(trouble); S.items[n] = i; cache = null; } return i; }
function combine(id, occ) {
  const i = byId(id), t0 = temp(today()), SE = { frio: 'i', templado: 'po', calor: 'v' }, okT = t => [...SE[t]].some(x => (i.sea || 'pvoi').includes(x)), t = okT(t0) ? t0 : Object.keys(SE).find(okT);
  const far = k => Math.abs(OCC[k].f - i.formal), day = dayOcc(today()); // si la prenda no pega con el plan de hoy, el tipo de plan que mejor le va
  if (!occ) occ = L.sport(i) || i.formal === 1.1 ? 'deporte' : i.formal === L.PARTY && !OCC[day].party ? 'fiesta' : far(day) <= .9 && !OCC[day].sport ? day : ['casual', 'trabajo', 'cenaAmigos', 'cenaElegante', 'gala'].sort((a, b) => far(a) - far(b))[0];
  const w = wxOf(today()), list = L.looks(S.items, occ, t, {}, 12, trend(), { must: i, taste: S.set.taste, rain: t === t0 && !!w && L.rainy(w), xmas: xmas(today()), hallow: hallow(today()) });
  cb = { id, occ, t, now: t === t0, list, n: 0 }; combSheet();
}
function combSheet() {
  const i = byId(cb.id), ids = cb.list[cb.n]?.ids, c = L.cat(i), any = k => S.items.some(x => L.cat(x) === k && !x.wash), need = [];
  if (!ids) { if (c === 'abajo' || c !== 'arriba' && c !== 'entero' && !any('arriba')) need.push('una parte de arriba'); if (c === 'arriba' || c !== 'abajo' && c !== 'entero' && !any('abajo')) need.push('una parte de abajo'); }
  const hot = ids ? L.chic(pieces(ids), trend(), cb.occ) : [], SN = { frio: 'los días de frío', templado: 'los días templados', calor: 'los días de calor' };
  show('Combinar: ' + esc(label(i).toLowerCase()), `<label class="l" for="c-occ">¿Para qué plan?</label><select id="c-occ">${opt(OCCN, cb.occ)}</select>
  ${cb.now ? '' : `<p class="note">Esta prenda es de otra época, así que el conjunto está pensado para ${SN[cb.t]}.</p>`}
  ${ids ? `<div class="combo">${board({ ids }, 'edit')}</div>${hot.length ? `<p class="hot"><b>Se lleva ahora:</b> ${esc(hot.join(' y '))}.</p>` : ''}${kitNote(ids)}${any('calzado') || c === 'calzado' ? '' : '<p class="note">Añade algún calzado para completarlo.</p>'}
  <div class="row mid">${btn('combback', 'Volver a la prenda', 'occ', cb.id)}${btn('combkeep', 'Guardar en mis outfits', 'occ')}</div><div class="foot row">${btn('combnext', 'Otro conjunto', 'btn line')}${btn('combok', 'Me lo pongo hoy', 'btn pop')}</div>`
    : `<p class="note">Para combinarla necesito ${need.join(' y ') || 'más prendas'} en tu armario y que no ${need.length > 1 ? 'estén' : 'esté'} en la lavadora.</p><div class="foot row">${btn('combback', 'Volver a la prenda', 'btn line', cb.id)}</div>`}`);
}
// ---------- Conjuntos: elegir qué prendas van juntas ----------
// kp.me es la prenda de la ficha abierta (puede estar aún sin confirmar); sin ella, se viene del armario
let kp = null;
function kitSheet() {
  const top = sheet.open && $('#kit') ? sheet.scrollTop : 0, me = kp.me && ed?.i, ref = me || byId([...kp.ids][0]), all = S.items.filter(i => i.id !== me?.id), on = all.filter(i => kp.ids.has(i.id)), n = on.length + (me ? 1 : 0);
  // Primero lo que ya va con ella y después lo más parecido en color y material de otro tipo
  const near = i => (kp.first.has(i.id) ? 100 : 0) + (ref && i.id !== ref.id ? (i.color === ref.color ? 4 : 0) + (i.mat === ref.mat ? 2 : 0) + (i.pat === ref.pat ? 1 : 0) + (L.cat(i) !== L.cat(ref) ? 3 : 0) + (['arriba', 'abajo', 'entero', 'encima'].includes(L.cat(i)) ? 2 : 0) : 0);
  if (!kp.order) kp.order = [...all].sort((a, b) => near(b) - near(a) || b.at - a.at).map(i => i.id);
  show(kp.sid ? 'Cambiar conjunto' : 'Crear conjunto', `<div id="kit"><p class="note" style="margin-top:0">${me ? `¿Con qué va ${esc(label(me).toLowerCase())}?` : 'Marca las prendas que van juntas.'} Las propondré primero como conjunto completo, y después también sueltas con otras.</p>
  ${me ? `<div class="minis"><span class="t">${pic(me)}</span>${on.map(i => `<span class="t">${pic(i)}</span>`).join('')}</div>` : ''}
  ${all.length ? `<div class="minis four">${pieces(kp.order).map(i => `<button type="button" data-a="kittog" data-v="${esc(i.id)}" aria-pressed="${kp.ids.has(i.id)}" aria-label="${esc(label(i) + ', ' + ctext(i))}"><span class="t">${pic(i)}</span></button>`).join('')}</div>` : '<p>Aún no hay otras prendas en tu armario. Añade la foto de la otra pieza y podrás unirlas desde cualquiera de las dos.</p>'}</div>
  <div class="foot row">${me ? btn('kitback', 'Volver', 'btn line') : ''}${kp.sid ? btn('kitoff', 'Separar', 'btn line') : ''}<button type="button" class="btn pop" data-a="kitsave"${n < 2 ? ' disabled' : ''}>Guardar</button></div>`);
  sheet.scrollTop = top;
}
// Deja en el conjunto sid justo las prendas de ids
function kitWrite(sid, ids) {
  S.items = S.items.map(i => { const on = ids.has(i.id); if (on ? i.set === sid : i.set !== sid) return i; const { set, ...o } = i, n = on ? { ...o, set: sid } : o; putItem(n).catch(trouble); return n; });
  if (kp.me && ed) { if (ids.has(ed.i.id)) ed.i.set = sid; else delete ed.i.set; }
  cache = null;
}
function kitDone(msg) { const me = kp.me; kp = null; if (me && ed) { ed.open = ''; editor(); } else { close(); touch(); } toast(msg); }
function editor() {
  const i = ed.i, c = ed.cat, cf = ed.conf || {}, subs = Object.fromEntries(Object.entries(SUBS).filter(([, s]) => s[0] === c).map(([k, s]) => [k, s[1]]));
  const R = [['cat', 'Tipo', CATS[c], () => press('ecat', CATS, c) + chip('ecat', 'conjunto', 'Conjunto', mates(i).length)]];
  if (c) R.push(['sub', 'Subtipo', i.sub && SUBS[i.sub][1], () => press('esub', subs, i.sub)]);
  if (i.sub) R.push(['set', 'Conjunto', mates(i).length ? 'Con ' + esc(kitName(mates(i)).toLowerCase()) : '']);
  R.push(['color', L.cols(i).length > 1 ? 'Colores' : 'Color', dots(i) + esc(ctext(i)), () => colorPick(i)]);
  if (i.sub) R.push(['size', 'Talla', esc(i.size || ''), () => `<label class="l full" for="e-size">Escríbela o elige una</label><input type="text" id="e-size" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="Por ejemplo, 32/34" value="${esc(i.size || '')}">` + L.sizes(c, i.sub).map(k => chip('esize', k, k, k === i.size)).join('')]);
  if (i.sub) R.push(['mat', 'Material', MATS[i.mat], () => press('emat', MATS, i.mat)], ['sea', 'Época', i.sea.length === 4 ? 'Todo el año' : [...i.sea].map(s => SEAS[s]).join(', '), () => press('esea', SEAS, [...i.sea])],
    ['pat', 'Estampado', PATS[i.pat], () => press('epat', PATS, i.pat)], ['shine', 'Brillos', SHINE[shiny(i) ? i.shine : 'no'][0], () => press('eshine', nm(SHINE, 0), shiny(i) ? i.shine : 'no')], ['sty', 'Formalidad', STY[sty(i)], () => press('eform', STY, sty(i))],
    ...Object.entries(L.parts(c)).map(([k, o]) => [k, { fit: 'Corte', len: 'Largo', neck: 'Escote' }[k], o[i[k]] || '', () => `<p class="full note">Es opcional. Vuelve a tocar el marcado para quitarlo.</p>` + press('epart', Object.fromEntries(Object.entries(o).map(([v, n]) => [k + '|' + v, n])), k + '|' + i[k])]),
    ['warm', 'Abrigo', WARMN[i.warm], () => press('ewarm', WARMN, i.warm)]);
  const P = {
    shot: shot(i),
    flags: `<div class="row mid">${btn('cut', i.cut ? 'Usar foto original' : 'Poner fondo blanco', 'btn line')}${ed.isNew ? '' : chip('eflag', 'fav', 'Favorita', i.fav) + chip('eflag', 'wash', 'Lavando', i.wash)}</div>${ed.isNew ? '' : `<div class="row mid">${btn('comb', 'Combínamelo', 'btn pop')}</div>`}`,
    hint: ed.isNew ? `<p class="hint">${rev.done + S.drafts.length > 1 ? `<b>${rev.done + 1} de ${rev.done + S.drafts.length}.</b> ` : ''}${ed.fail ? 'No he podido analizar la foto. Elige tú los datos.' : 'He rellenado esto a partir de la foto. Toca lo que no cuadre para cambiarlo.'}</p>` : '<p class="hint">Toca un dato para cambiarlo. Se guarda al cerrar.</p>',
    rows: `<div class="rows">${R.map(([k, n, v, o]) => { const op = ed.open === k; return `<div class="fld"><button type="button" data-a="eopen" data-v="${k}" aria-expanded="${op}"><span>${n}</span><b id="v-${k}">${v || (['size', 'fit', 'len', 'neck', 'set'].includes(k) ? 'Añadir' : 'Elegir')}</b>${cf[k] < ({ mat: .5, pat: .5 }[k] || .6) ? '<em>Compruébalo</em>' : ''}</button>${op ? `<div class="wrap">${o()}</div>` : ''}</div>`; }).join('')}</div>`,
    name: i.sub ? `<label class="l" for="e-name" style="margin-top:18px">Nombre, si quieres</label><input type="text" id="e-name" maxlength="50" autocomplete="off" value="${esc(i.name || '')}">` : '',
    worn: ed.isNew ? '' : wornHTML(i.id),
    kill: ed.isNew ? `<div class="kill">${btn('drop', 'Descartar esta foto', 'btn danger')}</div>` : `<div class="kill">${btn('del', ed.sure ? 'Sí, eliminar para siempre' : 'Eliminar prenda', 'btn danger')}${ed.sure ? btn('delno', 'No eliminar', 'btn line') : ''}</div>`,
    foot: `<div class="foot row">${ed.isNew && S.drafts.length > 1 ? btn('skip', 'Más tarde', 'btn line') : ''}<button type="button" class="btn pop" data-a="esave"${i.sub ? '' : ' disabled'}>${ed.isNew ? 'Confirmar y añadir' : 'Guardar cambios'}</button></div>`
  };
  // Si la ficha ya está en pantalla solo se cambia lo que varía, sin rehacerla: así no salta el desplazamiento ni se pierden toques
  const key = (ed.isNew ? 'n' : 'e') + i.id, live = sheet.open && $('#ed-rows') && $('#ed-rows').dataset.k === key && ed.parts;
  if (live) { for (const k in P) if (k !== 'foot' && (k === 'name' ? !P.name !== !ed.parts.name : P[k] !== ed.parts[k])) $('#ed-' + k).innerHTML = P[k]; if (P.foot !== ed.parts.foot) $('#ed-foot').outerHTML = P.foot.replace('<div', '<div id="ed-foot"'); }
  else show(ed.isNew ? 'Revisa la prenda' : esc(label(i)), Object.keys(P).filter(k => k !== 'foot').map(k => `<div id="ed-${k}" data-k="${esc(key)}">${P[k]}</div>`).join('') + P.foot.replace('<div', '<div id="ed-foot"'));
  ed.parts = P;
}
// ---------- Lote de fotos: primero se guardan, luego se analizan y al final se confirman ----------
// Lo pendiente vive en la base de datos con draft: 1, así que no se pierde al cerrar la app
const job = { reading: 0, busy: false, dl: 0, err: false }, rev = { done: 0, later: new Set() };
const left = () => S.drafts.filter(d => !d.done).length;
const inBatch = () => sheet.open && !!$('#batch');
async function intake(files) {
  job.reading += files.length; rev.done = 0; rev.later.clear(); batchSheet(); let bad = 0;
  navigator.storage?.persist?.().catch(() => {});
  for (const f of files) {
    try {
      const p = await photo(f), d = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), at: Date.now(), draft: 1, ...p };
      await putItem(d); S.drafts.push(d);
    } catch { bad++; }
    job.reading--; batchSheet();
  }
  analyse(); // con todas ya guardadas: si se cierra la app, no se pierde ninguna
  if (bad) toast(bad === 1 ? 'Una foto no se ha podido abrir o guardar.' : bad + ' fotos no se han podido abrir o guardar.');
  if (!S.drafts.length) close();
  render();
}
async function analyse() {
  if (job.busy) return; job.busy = true; job.err = false; let lock = null;
  try { lock = await navigator.wakeLock?.request('screen'); } catch {}
  onProgress = v => { job.dl = v; batchSheet(); };
  for (let d; d = S.drafts.find(x => !x.done);) {
    let g; try { const im = await loadImg(d.img), c = canvas(im.naturalWidth, im.naturalHeight); c.getContext('2d').drawImage(im, 0, 0); g = await recognise(square(c)); }
    catch { job.err = true; break; }
    const wh = await whiten(d.img).catch(() => null);
    if (d.done || !S.drafts.includes(d)) continue;
    const { conf, ...v } = g; Object.assign(d, v, { conf, done: 1 }); if (wh) Object.assign(d, { cut: wh.cut, wb: wh.err ? 0 : 1, color: wh.tones.main, many: wh.tones.many, cols: wh.tones.many ? wh.tones.cols : undefined });
    if (d.mat === 'vaquero' && !d.many && ['azul', 'marino', 'celeste', 'gris'].includes(d.color)) d.color = 'denim';
    if (d.neck) conf.neck = .4; // siempre para comprobar
    if (d.many) conf.color = 0; // propone varios colores: lo confirma la persona
    await putItem(d).catch(trouble); job.dl = 0; batchSheet();
  }
  job.busy = false; lock?.release?.().catch(() => {});
  if (inBatch()) { if (!job.err && !job.reading && !left() && S.drafts.length) review(); else batchSheet(); } else if (!sheet.open) render();
}
// Pantalla del análisis; solo se redibuja si ya está abierta o si se pide
function batchSheet(force) {
  if (!force && sheet.open && !inBatch()) return;
  if (!force && !sheet.open && !job.reading) return;
  if (!force && job.hidden) return;
  if (force) job.hidden = false;
  const rd = job.reading > 0, n = rd ? S.drafts.length : S.drafts.length - left(), all = S.drafts.length + job.reading, top = sheet.scrollTop;
  const msg = rd ? 'Guardando las fotos en el móvil. No cierres la app todavía.' : job.err ? 'No he podido cargar el reconocimiento. Comprueba la conexión y vuelve a intentarlo.' : job.dl && job.dl < 1 ? `Descargando el reconocimiento: ${Math.round(job.dl * 100)} % de 62 MB. Solo se hace la primera vez.` : 'Deja la app abierta mientras tanto. Después confirmas las prendas una a una.';
  show(all === 1 ? 'Analizando la prenda' : rd ? 'Guardando las fotos' : 'Analizando las fotos', `<div id="batch"><p class="big" role="status"><b>${n}</b> de ${all}</p><div class="meter"><i style="width:${all ? Math.round(n / all * 100) : 0}%"></i></div><p class="hint">${msg}</p>
  <div class="thumbs">${S.drafts.map(d => `<span class="${d.done ? 'ok' : ''}"><img${d.cut ? ' class="w"' : ''} src="${esc(d.cut || d.img)}" alt=""></span>`).join('')}${'<span></span>'.repeat(job.reading)}</div></div>
  <div class="foot row">${job.err ? btn('manual', 'Rellenar a mano', 'btn line') + btn('retry', 'Reintentar', 'btn pop') : rd ? '' : n ? btn('review', n === 1 ? 'Revisar la que está lista' : `Revisar ya ${n}`, 'btn pop') : btn('manual', 'Rellenar a mano', 'btn line')}</div>`);
  sheet.scrollTop = top;
}
function review() {
  const d = S.drafts.find(x => x.done && !rev.later.has(x.id));
  if (!d) {
    ed = null; if (left() && !job.err) return batchSheet(true);
    const n = rev.done; rev.done = 0; rev.later.clear(); if (n) view = 'armario'; close(); touch(); if (n) toast(n === 1 ? 'Prenda añadida.' : n + ' prendas añadidas.'); return;
  }
  ed = { isNew: true, i: { ...d }, cat: d.sub ? SUBS[d.sub][0] : d.cat || '', conf: { ...d.conf }, fail: !!d.fail, open: d.sub ? '' : 'cat' };
  editor(); sheet.scrollTop = 0;
}
const pend = () => S.drafts.length ? `<div class="in"><button type="button" class="pend" data-a="pending"><span><b>${S.drafts.length === 1 ? '1 prenda por confirmar' : S.drafts.length + ' prendas por confirmar'}</b><small>${left() ? job.busy ? 'Analizando las fotos…' : 'Faltan fotos por analizar' : S.drafts.length === 1 ? 'Ya está analizada' : 'Ya están analizadas'}</small></span><em>Revisar</em></button></div>` : '';
// Al cerrar la ficha se guardan los cambios hechos en lo que estaba sin confirmar
function keepDraft() { if (!ed?.isNew) return; const n = S.drafts.findIndex(d => d.id === ed.i.id); if (n < 0) return; S.drafts[n] = { ...ed.i, cat: ed.cat, conf: ed.conf }; putItem(S.drafts[n]).catch(trouble); }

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

// ---------- El tiempo: Open-Meteo, solo con la zona aproximada (0,1 grados, unos 10 km) ----------
const net = async u => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(u, { signal: c.signal, referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) throw Error('red'); return await r.json(); } finally { clearTimeout(t); } };
const places = async q => ((await net(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=es`)).results || []).map(x => ({ n: x.name, more: [x.admin1, x.country].filter(Boolean).join(', '), lat: Math.round(x.latitude * 10) / 10, lon: Math.round(x.longitude * 10) / 10 }));
async function forecast({ lat, lon }) {
  const d = (await net(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,precipitation_probability_max,snowfall_sum&timezone=auto&forecast_days=16`)).daily, out = {};
  d.time.forEach((t, i) => { const v = k => d[k]?.[i]; if (!/^\d{4}-\d\d-\d\d$/.test(t) || typeof v('temperature_2m_max') !== 'number' || typeof v('temperature_2m_min') !== 'number') return; const max = v('temperature_2m_max'), min = v('temperature_2m_min'); out[t] = { max, min, amax: v('apparent_temperature_max') ?? max, amin: v('apparent_temperature_min') ?? min, mm: +v('precipitation_sum') || 0, prob: +(v('precipitation_probability_max') ?? 100), snow: +v('snowfall_sum') || 0 }; });
  return out;
}
let wxTry = 0;
async function weather(force) {
  const c = S.set.city; if (!c || framed || !force && (S.wx && Date.now() - S.wx.at < 108e5 || Date.now() - wxTry < 6e5)) return true; wxTry = Date.now();
  try { const days = await forecast(c); if (S.set.city !== c) return true; S.wx = { at: Date.now(), days }; save('wx'); cache = null; if (!sheet.open) render(); return true; } catch { return false; }
}
let found6 = [];
const citySheet = () => show('Tu ciudad', `<label class="l" for="w-q">Ciudad o pueblo</label><div class="find"><input type="search" id="w-q" autocomplete="off" value="">${btn('cityfind', 'Buscar', 'btn')}</div><div id="w-r" role="status"></div><p class="note">La previsión es de Open-Meteo, un servicio gratuito. Recibe el nombre que buscas y la zona aproximada de tu ciudad, además de tu dirección IP como cualquier web. No recibe nada de tu armario ni de tu agenda.</p>`);

// ---------- Historial ----------
const log = () => Object.keys(S.plans).filter(k => S.plans[k].ok && k.slice(0, 10) <= today()).map(k => ({ k, d: k.slice(0, 10), ...S.plans[k] })).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0);
const uses = () => { const u = {}; for (const e of log()) for (const id of new Set(e.ids)) { const x = u[id] ||= { n: 0, last: e.d, days: {} }; if (!x.days[e.d]) { x.days[e.d] = 1; x.n++; } } return u; };
const mini = (li, f) => `<div class="minis">${li.map(i => `<button type="button" data-a="edit" data-v="${esc(i.id)}" aria-label="${esc(label(i))}"><span class="t">${pic(i)}</span>${f ? `<small>${f(i)}</small>` : ''}</button>`).join('')}</div>`;
// Historial de una prenda: cuándo, para qué y con quién
const planName = e => e.t || (own(OCC, e.occ) ? OCC[e.occ].n : 'Sin plan');
let allWorn = false;
function wornHTML(id) {
  const H = log().filter(e => e.ids.includes(id)), c = {}; for (const e of H) for (const w of new Set((e.who || []).map(canon))) { const n = w.startsWith('p:') ? person(w)?.n : GROUP[w] || w; if (n) c[n] = (c[n] || 0) + 1; }
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6), li = allWorn ? H : H.slice(0, 4);
  return `<div class="worn"><h3>Cuándo te la has puesto</h3>${li.map(e => `<p><b>${cap(DF(e.d, { weekday: 'short', day: 'numeric', month: 'long', ...(e.d.slice(0, 4) === today().slice(0, 4) ? {} : { year: 'numeric' }) }))}</b><small>${esc([planName(e), whoText(e.who)].filter(Boolean).join(', '))}</small></p>`).join('')}
  ${H.length > 4 && !allWorn ? btn('wornall', `Ver las ${H.length} veces`, 'occ') : ''}${top.length ? `<p class="note">Con quién: ${esc(top.map(([n, k]) => `${n} (${k})`).join(', '))}.</p>` : ''}
  <div>${btn('wearitem', H.length ? 'Apuntar otro día' : 'Apuntar un día que te la pusiste', 'occ', id)}</div></div>`;
}
// Elegir con quién. wp guarda lo que se está rellenando
let wp = null;
function whoChips() {
  const w = wp.who.map(canon), loose = w.filter(x => !GROUP[x] && !x.startsWith('p:'));
  return `<div class="wrap">${Object.keys(GROUP).map(g => chip('wtog', g, PCAT[g], w.includes(g))).join('')}${S.people.map(p => chip('wtog', 'p:' + p.id, `${esc(p.n)} <small>${PCAT[p.cat]}</small>`, w.includes('p:' + p.id))).join('')}${loose.map(x => chip('wtog', x, esc(x), true)).join('')}</div>
  <details${wp.adding ? ' open' : ''}><summary>Añadir a alguien</summary><div class="two"><div><label class="l" for="p-n">Nombre</label><input type="text" id="p-n" maxlength="30" autocomplete="off"></div><div><label class="l" for="p-c">Categoría</label><select id="p-c">${opt(PCAT, 'amigos')}</select></div></div><div class="row" style="margin-top:12px">${btn('wadd', 'Añadir', 'btn line')}</div><p class="note">El nombre se guarda solo en este móvil.</p></details>`;
}
const whoSheet = () => show('¿Con quién?', `<p class="note" style="margin-top:0">Es opcional. Te aviso si repites ropa con la misma persona en menos de 3 meses.</p>${whoChips()}${wp.k && S.plans[wp.k]?.ids ? dupeHTML(S.plans[wp.k].ids, wp.who, wp.k.slice(0, 10), wp.k) : ''}<div class="foot row">${btn('close', 'Listo', 'btn')}</div>`);
const wearSheet = () => show(wp.head, `<div class="minis">${pieces(wp.ids).map(i => `<span class="t">${pic(i)}</span>`).join('')}</div><label class="l" for="w-date" style="margin-top:18px">Día</label><input type="date" id="w-date" max="${wp.one ? today() : L.add(today(), 6)}" value="${wp.date}"><label class="l" for="w-occ">Para qué</label><select id="w-occ">${opt(OCCN, wp.occ)}</select><label class="l">Con quién <small>opcional</small></label>${whoChips()}${dupeHTML(wp.ids, wp.who, wp.date)}<div class="foot row">${btn('wearok', 'Apuntar', 'btn pop')}</div>`);
const addPerson = (n, cat, id) => { n = n.replace(/\s+/g, ' ').trim().slice(0, 30); if (!n) return null; const same = S.people.find(p => L.norm(p.n) === L.norm(n) && p.id !== id); if (same) { toast(`Ya tienes a ${same.n} en ${PCAT[same.cat]}.`); return same; } let p = S.people.find(p => p.id === id); if (p) Object.assign(p, { n, cat }); else { p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n, cat }; S.people.push(p); } save('people'); return p; };
let pdel = '';
function personSheet(p) {
  const H = p ? log().filter(e => (e.who || []).map(canon).includes('p:' + p.id)) : [];
  show(p ? esc(p.n) : 'Añadir persona', `<div class="two"><div><label class="l" for="p-n">Nombre</label><input type="text" id="p-n" maxlength="30" autocomplete="off" value="${esc(p?.n || '')}"></div><div><label class="l" for="p-c">Categoría</label><select id="p-c">${opt(PCAT, p?.cat || 'familia')}</select></div></div>${p ? `<h3>Lo que te has puesto con ${esc(p.n)}</h3>${H.length ? H.slice(0, 40).map(e => `<div class="day"><p><b>${cap(DF(e.d, { weekday: 'long', day: 'numeric', month: 'long' }))}</b><small>${esc(planName(e))}</small></p>${mini(pieces(e.ids))}</div>`).join('') : '<p class="note">Todavía nada. Cuando apuntes un conjunto, marca con quién ibas.</p>'}` : '<p class="note">El nombre se guarda solo en este móvil.</p>'}
  <div class="foot row">${p ? btn('pdel', pdel === p.id ? 'Sí, eliminar' : 'Eliminar', 'btn line', p.id) : ''}${btn('psave', 'Guardar', 'btn', p?.id || '')}</div>`);
}
// Crear o cambiar un outfit
let mk = null;
const ONE = ['arriba', 'abajo', 'entero', 'encima', 'calzado', 'bolsos'];
function mkSheet() {
  const top = sheet.open ? sheet.scrollTop : 0, have = Object.keys(CATS).filter(c => S.items.some(i => L.cat(i) === c)); if (!have.includes(mk.c)) mk.c = have[0];
  show(mk.id ? 'Cambiar outfit' : 'Crear outfit', `<div class="combo mk">${mk.ids.length ? board({ ids: mk.ids }, 'mkpick') : '<div class="stage blank"><p>Toca abajo las prendas que quieras juntar.</p></div>'}</div>
  <div class="chips">${have.map(c => chip('mkcat', c, CATS[c], c === mk.c)).join('')}</div><div class="minis four">${S.items.filter(i => L.cat(i) === mk.c).sort((a, b) => b.at - a.at).map(i => `<button type="button" data-a="mkpick" data-v="${esc(i.id)}" aria-pressed="${mk.ids.includes(i.id)}" aria-label="${esc(label(i) + ', ' + ctext(i))}"><span class="t">${pic(i)}</span></button>`).join('')}</div>
  <label class="l" for="mk-n" style="margin-top:18px">Nombre</label><input type="text" id="mk-n" maxlength="40" autocomplete="off" placeholder="Cena con amigas" value="${esc(mk.n)}"><div class="foot row">${btn('mksave', 'Guardar outfit', 'btn pop')}</div>`); sheet.scrollTop = top;
}
let odel = '';
function outSheet(o) {
  const set = [...o.ids].sort().join(), H = log().filter(e => [...e.ids].sort().join() === set), li = pieces(o.ids);
  show(esc(o.n), `${li.length ? `<div class="combo">${board({ ids: o.ids }, 'edit')}</div>` : ''}${li.length < o.ids.length ? '<p class="note">Falta alguna prenda que ya no está en tu armario.</p>' : ''}${li.some(i => i.wash) ? '<p class="note">Alguna prenda está en la lavadora.</p>' : ''}
  <p class="hint">${H.length ? `Te lo has puesto ${H.length === 1 ? 'una vez' : H.length + ' veces'}. La última, el ${DF(H[0].d, { day: 'numeric', month: 'long' })}${whoText(H[0].who) ? ' ' + esc(whoText(H[0].who)) : ''}.` : 'Todavía no te lo has puesto.'}</p>
  <div class="row mid">${btn('mked', 'Cambiar', 'btn line', o.id)}${btn('outdel', odel === o.id ? 'Sí, eliminar' : 'Eliminar', 'btn line', o.id)}</div>${li.length ? `<div class="foot row">${btn('wearout', 'Me lo pongo', 'btn pop', o.id)}</div>` : ''}`);
}
function histSheet() {
  const H = log(), u = uses(), top = S.items.filter(i => u[i.id]).sort((a, b) => u[b.id].n - u[a.id].n).slice(0, 5), limit = L.add(today(), -60), month = L.add(today(), -30);
  const idle = S.items.filter(i => u[i.id] ? u[i.id].last < limit : L.iso(new Date(i.at || 0)) < month).sort((a, b) => (u[a.id]?.last || '') < (u[b.id]?.last || '') ? -1 : 1);
  show('Historial', H.length ? `${top.length ? `<h3>Lo que más te pones</h3>${mini(top, i => u[i.id].n === 1 ? '1 vez' : u[i.id].n + ' veces')}` : ''}
  ${idle.length ? `<h3>Hace tiempo que no te pones</h3><p class="note">Más de dos meses sin usar, o más de un mes en el armario sin estrenar.</p>${mini(idle.slice(0, 10), i => u[i.id] ? DF(u[i.id].last, { day: 'numeric', month: 'short' }) : 'Sin usar')}` : ''}
  <h3>Conjuntos</h3>${H.slice(0, 60).map(e => `<div class="day"><p><b>${cap(DF(e.d, { weekday: 'long', day: 'numeric', month: 'long' }))}</b><small>${esc([planName(e), whoText(e.who)].filter(Boolean).join(', '))}</small></p>${mini(pieces(e.ids))}<div class="row">${btn('who', 'Con quién', 'occ', e.k)}${btn('unlog', 'Quitar', 'occ', e.k)}</div></div>`).join('')}`
    : '<p>Todavía no hay nada. Cuando una propuesta te sirva, pulsa «Me lo pongo» y quedará apuntada aquí. Así no repito conjunto con la misma gente y verás qué prendas no usas.</p>');
}

// ---------- Maleta ----------
const PLANS = ['trabajo', 'cenaElegante', 'cenaAmigos', 'playa', 'aireLibre', 'deporte', 'concierto', 'opera', 'bodaDia', 'bodaNoche', 'nochevieja', 'discoteca'];
const tripForm = () => show('Preparar maleta', `<label class="l" for="t-dest">¿Adónde vas?</label><input type="text" id="t-dest" autocomplete="off" maxlength="60" placeholder="Lisboa">
  <div class="two"><div><label class="l" for="t-from">Salida</label><input type="date" id="t-from" min="${today()}" value="${L.add(today(), 1)}"></div><div><label class="l" for="t-to">Vuelta</label><input type="date" id="t-to" min="${today()}" value="${L.add(today(), 3)}"></div></div>
  <label class="l" for="t-occ">Los días normales</label><select id="t-occ">${opt(OCCN, 'casual')}</select>
  <fieldset><legend>¿Algún plan más?</legend><div class="wrap">${PLANS.map(k => chip('tplan', k, OCC[k].n)).join('')}</div></fieldset>
  <label class="l" for="t-temp">Temperatura</label><select id="t-temp"><option value="">Según la previsión</option><option value="frio">Frío</option><option value="templado">Templado</option><option value="calor">Calor</option></select>
  <p class="note" id="t-msg" role="status">Los planes de tu agenda en esas fechas se añaden solos. El destino se busca en Open-Meteo para saber el tiempo, que llega hasta 16 días.</p><div class="foot row">${btn('tripmake', 'Preparar', 'btn')}</div>`);
function tripSheet(t) {
  const top = sheet.open ? sheet.scrollTop : 0, all = [...t.list.filter(byId), ...t.basics], n = all.filter(x => t.done[x]).length, TN = { frio: 'frío', templado: 'templado', calor: 'calor' };
  const row = (k, name, img = '') => `<label class="ck"><input type="checkbox" data-trip="${esc(t.id)}" data-k="${esc(k)}"${t.done[k] ? ' checked' : ''}>${img}<span>${name}</span></label>`;
  show('Maleta: ' + esc(t.dest), `<p class="note" style="margin-top:0">${cap(DF(t.from, { day: 'numeric', month: 'long' }))} a ${DF(t.to, { day: 'numeric', month: 'long' })}. ${esc(t.note)} <span id="t-n">${n} de ${all.length} en la maleta.</span></p>
  <h3>Qué llevar</h3>${pieces(t.list).map(i => row(i.id, `${esc(label(i))}<small>${esc(desc(i))}</small>`, `<span class="t">${pic(i)}</span>`)).join('')}${t.basics.map(b => row(b, esc(b))).join('')}
  <h3>Qué ponerte</h3>${t.days.map(d => `<div class="day"><p><b>${d.date ? cap(DF(d.date, { weekday: 'long', day: 'numeric' })) : 'Para el plan'}</b><small>${esc(d.title || OCC[d.occ].n)}, ${TN[d.temp]}${d.rain ? ', lluvia' : ''}</small></p>${d.ids.length ? mini(pieces(d.ids)) : '<p class="note">Faltan prendas para este plan.</p>'}</div>`).join('')}
  <div class="foot row">${btn('tripdel', 'Eliminar maleta', 'btn line', t.id)}${btn('close', 'Listo', 'btn')}</div>`); sheet.scrollTop = top;
}

// ---------- Acciones ----------
const planFor = k => plan(k.slice(0, 10)).find(s => s.k === k);
const learn = (e, occ) => { e.occ = occ; S.set.learned[L.norm(e.title).trim()] = occ; delete S.plans[e.date + '|' + e.id]; save('events', 'set', 'plans'); };
const A = {
  go(v) { view = v; if (v === 'hoy' && !sheet.open) tab = 'hoy'; picks = null; if (v === 'hoy') sel = today(); render(); scrollTo(0, 0); }, day(v) { sel = v; insp.k = ''; render(); }, close() { close(); },
  add() { show('Añadir al armario', `<div class="ways">${btn('gallery', '<b>Elegir de la galería</b><small>Una o muchas a la vez. Las analizo todas y luego las confirmas una a una.</small>')}${btn('camera', '<b>Hacer una foto</b><small>De una prenda, un bolso, una joya o un complemento.</small>')}</div><p class="hint">Mejor una sola prenda en cada foto, sobre un fondo liso.</p>`); },
  gallery() { $('#file').click(); }, camera() { $('#cam').click(); },
  pending() { rev.done = 0; rev.later.clear(); if (left() && !job.busy) analyse(); if (S.drafts.some(d => d.done)) review(); else batchSheet(true); }, review() { review(); }, retry() { analyse(); batchSheet(true); },
  async drop() { const id = ed.i.id; try { await tx('items', 'readwrite', s => s.delete(id)); } catch { return trouble(); } S.drafts = S.drafts.filter(d => d.id !== id); ed = null; review(); }, icsfile() { $('#ics').click(); }, import() { $('#backup').click(); },
  next(k) { const s = planFor(k); S.plans[k] = { n: s.n === undefined ? 1 : s.n + 1, no: S.plans[k]?.no, who: S.plans[k]?.who }; if (s.of === 1) toast('Con estas prendas solo sale un conjunto.'); save('plans'); touch(); },
  ok(k) {
    const s = planFor(k); if (!S.plans[k]?.lk) S.set.taste = L.taste(S.set.taste, pieces(s.ids), s.occ, 'puesto');
    S.plans[k] = { ids: s.ids, ok: true, lk: 1, like: s.like, t: s.e?.title || '', occ: s.occ, who: s.who || [] }; save('plans', 'set'); touch(); toast('Apuntado en tu historial. No lo repetiré en unos días.');
  },
  like(k) { const s = planFor(k); if (s.like) return; S.set.taste = L.taste(S.set.taste, pieces(s.ids), s.occ, 'si'); S.plans[k] = { ...S.plans[k], ids: s.ids, like: 1 }; save('plans', 'set'); touch(); toast('Anotado. Te propondré más conjuntos así.'); },
  nope(k) {
    const s = planFor(k), w = (q, t) => `<button type="button" class="btn line" data-a="nay" data-v="${esc(k)}" data-q="${q}">${t}</button>`;
    show('¿Qué no te convence?', `<div class="ways">${w('color', 'Los colores juntos')}${w('mucho', 'Es demasiado arreglado')}${w('poco', 'Es demasiado informal')}${w('no', 'El conjunto en general')}</div><h3>O una prenda en concreto</h3><div class="minis">${pieces(s.ids).map(i => `<button type="button" data-a="nay" data-v="${esc(k)}" data-q="prenda" data-i="${esc(i.id)}" aria-label="${esc(label(i))}"><span class="t">${pic(i)}</span></button>`).join('')}</div>`);
  },
  nay(k, b) { const s = planFor(k), set = pieces(s.ids); S.set.taste = L.taste(S.set.taste, set, s.occ, b.dataset.q, b.dataset.i); S.plans[k] = { no: [...(S.plans[k]?.no || []), L.baseKey(set)].slice(-12), who: S.plans[k]?.who }; save('plans', 'set'); close(); touch(); toast('Entendido. Aquí tienes otra propuesta.'); },
  untaste() { S.set.taste = null; save('set'); touch(); toast('Empiezo de cero con tus gustos.'); },
  inspgo(k) { insp.k = k; insp.fav = false; tab = 'insp'; render(); scrollTo(0, 0); }, inspfav(v) { insp.fav = !!v; render(); },
  inspnew() { ideas(); render(); $('.subs')?.scrollIntoView({ block: 'center' }); },
  insplike(n) {
    const ids = insp.list[+n], f = favOf(ids);
    if (f) S.favs = S.favs.filter(x => x !== f); else { S.favs.push({ id: 'l' + Date.now().toString(36), ids: [...ids], at: Date.now() }); S.set.taste = L.taste(S.set.taste, pieces(ids), 'casual', 'si'); save('set'); cache = null; }
    save('favs'); render(); toast(f ? 'Quitado de favoritos.' : 'Guardado en favoritos.');
  },
  inspwear(n) { wearIdea(insp.list[+n]); }, favwear(v) { wearIdea(S.favs.find(f => f.id === v).ids); }, favsee(v) { favSheet(S.favs.find(f => f.id === v)); },
  favoff(v) { S.favs = S.favs.filter(f => f.id !== v); save('favs'); close(); render(); toast('Quitado de favoritos.'); },
  weark(k) {
    const s = slots(sel).find(s => s.k === k) || { occ: dayOcc(sel) }, set = pieces(wearing); S.set.taste = L.taste(S.set.taste, set, s.occ, 'puesto');
    S.plans[k] = { ids: wearing, ok: true, lk: 1, t: s.e?.title || '', occ: s.occ, who: S.plans[k]?.who || whoOf(s.e?.title, s.occ) }; save('plans', 'set');
    const d = inspDay(); insp.k = ''; tab = 'hoy'; close(); touch(); scrollTo(0, 0); toast(`Apuntado para ${d}.`);
  },
  tab(v) { insp.k = ''; tab = v; render(); scrollTo(0, 0); },
  who(k) {
    const back = sheet.open, p = S.plans[k], who = p?.who || (p?.ok ? [] : planFor(k)?.who) || [];
    wp = { k, who: [...who], render: whoSheet, save() { S.plans[k] = { ...S.plans[k], who: wp.who }; save('plans'); cache = null; if (!back) render(); } }; whoSheet();
  },
  wtog(v) { const w = wp.who.map(canon); wp.who = w.includes(v) ? w.filter(x => x !== v) : [...w, v]; wp.save?.(); const t = sheet.scrollTop; wp.render(); sheet.scrollTop = t; },
  wadd() { const p = addPerson($('#p-n').value, $('#p-c').value); if (!p) return toast('Escribe primero el nombre.'); wp.adding = true; const w = wp.who.map(canon); wp.who = [...new Set([...w, 'p:' + p.id])]; wp.save?.(); const t = sheet.scrollTop; wp.render(); sheet.scrollTop = t; },
  psee(v) { pdel = ''; personSheet(S.people.find(p => p.id === v)); },
  psave(v) { if (!addPerson($('#p-n').value, $('#p-c').value, v)) return toast('Escribe primero el nombre.'); close(); touch(); },
  pdel(v) { if (pdel !== v) { pdel = v; return personSheet(S.people.find(p => p.id === v)); } S.people = S.people.filter(p => p.id !== v); for (const k in S.plans) if (S.plans[k].who?.includes('p:' + v)) S.plans[k].who = S.plans[k].who.filter(w => w !== 'p:' + v); save('people', 'plans'); close(); touch(); toast('Persona eliminada.'); },
  wornall() { allWorn = true; editor(); },
  wearitem(id) { const i = byId(id); keepEdit(); wp = { head: 'Apuntar un día', one: true, ids: [id], date: today(), occ: 'casual', who: [], render: wearSheet, back: id }; ed = null; wearSheet(); },
  wearout(id) { const o = S.outfits.find(o => o.id === id); wp = { head: esc(o.n), ids: pieces(o.ids).map(i => i.id), date: today(), occ: dayOcc(today()), who: [], t: '', render: wearSheet }; wearSheet(); },
  wearok() {
    const d = wp.date; if (!/^\d{4}-\d\d-\d\d$/.test(d) || d > (wp.one ? today() : L.add(today(), 6))) return toast('Elige un día válido.');
    const day = !wp.one && d >= today(); S.plans[day ? d + '|dia' : d + '|m' + Date.now().toString(36)] = { ids: wp.ids, ok: true, lk: 1, t: '', occ: wp.occ, who: wp.who }; if (day) S.plans[d + '|occ'] = wp.occ; save('plans'); cache = null; toast('Apuntado en tu historial.');
    if (wp.back) { render(); return A.edit(wp.back); } close(); if (day) { tab = 'hoy'; sel = d; } touch();
  },
  mk() { if (!S.items.length) return toast('Añade antes algunas prendas.'); mk = { n: '', ids: [], c: 'arriba' }; mkSheet(); }, mkcat(v) { mk.c = v; mkSheet(); }, mked(v) { const o = S.outfits.find(o => o.id === v); mk = { id: o.id, n: o.n, ids: pieces(o.ids).map(i => i.id), c: 'arriba' }; mkSheet(); sheet.scrollTop = 0; },
  mkpick(v) {
    const i = byId(v), c = L.cat(i), same = mk.ids.filter(x => L.cat(byId(x)) === c); mk.c = c;
    if (mk.ids.includes(v)) mk.ids = mk.ids.filter(x => x !== v);
    else { if (same.length >= 3) return toast('Como mucho, tres de este tipo.'); const out = ONE.includes(c) ? [c, ...(c === 'entero' ? ['arriba', 'abajo'] : c === 'arriba' || c === 'abajo' ? ['entero'] : [])] : []; mk.ids = [...mk.ids.filter(x => !out.includes(L.cat(byId(x)))), v];
      // Si es de un conjunto, entra también el resto, siempre que ese hueco esté libre
      const k = mates(i).filter((x, n, l) => !mk.ids.some(y => L.cat(byId(y)) === L.cat(x)) && l.findIndex(y => L.cat(y) === L.cat(x)) === n && !(L.cat(x) === 'entero' && mk.ids.some(y => ['arriba', 'abajo'].includes(L.cat(byId(y))))) && !(['arriba', 'abajo'].includes(L.cat(x)) && mk.ids.some(y => L.cat(byId(y)) === 'entero'))); if (k.length) { mk.ids.push(...k.map(x => x.id)); toast('He añadido también el resto del conjunto. Tócalo si quieres quitarlo.'); }
    }
    const o = Object.keys(CATS); mk.ids.sort((a, b) => o.indexOf(L.cat(byId(a))) - o.indexOf(L.cat(byId(b)))); mkSheet();
  },
  mksave() {
    if (mk.ids.length < 2) return toast('Elige al menos dos prendas.'); let o = S.outfits.find(o => o.id === mk.id); const n = mk.n.trim() || o?.n || 'Outfit ' + (S.outfits.length + 1);
    if (o) Object.assign(o, { n, ids: mk.ids }); else { o = { id: 'o' + Date.now().toString(36), n, ids: mk.ids, at: Date.now() }; S.outfits.push(o); S.set.taste = L.taste(S.set.taste, pieces(o.ids), 'casual', 'si'); }
    save('outfits', 'set'); view = 'hoy'; tab = 'mis'; close(); touch(); toast('Outfit guardado.');
  },
  outsee(v) { odel = ''; outSheet(S.outfits.find(o => o.id === v)); }, outdel(v) { if (odel !== v) { odel = v; return outSheet(S.outfits.find(o => o.id === v)); } S.outfits = S.outfits.filter(o => o.id !== v); save('outfits'); close(); touch(); toast('Outfit eliminado.'); },
  keep(k) { mk = { n: '', ids: [...planFor(k).ids], c: 'arriba' }; mkSheet(); },
  hist() { histSheet(); }, unlog(k) { if (/\|m/.test(k)) delete S.plans[k]; else S.plans[k] = { ids: S.plans[k].ids }; save('plans'); cache = null; render(); histSheet(); },
  city() { citySheet(); $('#w-q').focus(); },
  async cityfind(_, b) {
    const v = $('#w-q').value.trim(), r = $('#w-r'); if (v.length < 2) return; b.disabled = true; r.innerHTML = '<p class="note">Buscando…</p>';
    try { found6 = await places(v); r.innerHTML = found6.length ? found6.map((c, i) => btn('cityset', `<b>${esc(c.n)}</b><small>${esc(c.more)}</small>`, 'ev one', String(i))).join('') : '<p class="note">No la encuentro. Prueba con otra forma de escribirla.</p>'; } catch { r.innerHTML = `<p class="note">${framed ? 'El tiempo funciona en la app instalada, no en esta vista previa.' : 'Sin conexión con el servicio del tiempo. Vuelve a intentarlo.'}</p>`; }
    b.disabled = false;
  },
  async cityset(v) { const { more, ...c } = found6[+v]; S.set.city = c; S.set.temp = ''; S.wx = null; save('set', 'wx'); close(); touch(); toast(await weather(true) ? `Ya tengo en cuenta el tiempo de ${c.n}.` : 'Ciudad guardada. Leeré la previsión cuando haya conexión.'); },
  uncity() { S.set.city = null; S.wx = null; save('set', 'wx'); touch(); },
  trip() { if (!S.items.length) return toast('Añade antes algunas prendas.'); tripForm(); }, tripsee(v) { tripSheet(S.trips.find(t => t.id === v)); }, tplan(_, b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); },
  tripdel(v) { S.trips = S.trips.filter(t => t.id !== v); save('trips'); close(); touch(); toast('Maleta eliminada.'); },
  async tripmake(_, b) {
    const dest = $('#t-dest').value.trim(), from = $('#t-from').value, to = $('#t-to').value, manual = $('#t-temp').value, occ = $('#t-occ').value, m = $('#t-msg');
    const extra = [...sheet.querySelectorAll('[data-a=tplan][aria-pressed=true]')].map(x => x.dataset.v);
    if (!dest) return m.textContent = 'Escribe primero el destino.'; if (!from || !to || to < from) return m.textContent = 'La vuelta tiene que ser igual o posterior a la salida.'; if (to > L.add(from, 20)) return m.textContent = 'Preparo maletas de hasta 21 días.';
    b.disabled = true; m.textContent = 'Preparando la maleta…'; let wx = {}, name = dest, note = '';
    try { const c = (await places(dest))[0]; if (c) { name = c.n; note = `Previsión de ${c.n}, ${c.more}.`; wx = await forecast(c); } else note = 'No encuentro ese destino, así que uso la temperatura habitual del mes.'; } catch { note = 'Sin previsión del tiempo: uso la temperatura habitual del mes.'; wx = {}; }
    const dates = []; for (let d = from; d <= to; d = L.add(d, 1)) dates.push(d);
    const got = dates.filter(d => wx[d]); if (Object.keys(wx).length && !got.length) note = 'Aún no hay previsión para esas fechas: uso la temperatura habitual del mes.'; else if (got.length && got.length < dates.length) note += ' Solo cubre los primeros días.'; if (manual) note = 'Temperatura elegida por ti.';
    const T = (d, h) => manual || (wx[d] ? L.band(wx[d], h) : got.length ? L.band(wx[got[got.length - 1]], h) : month(d)), day = (d, o, more = {}) => ({ date: d, occ: o, temp: T(d, more.h ?? null), rain: !!wx[d] && L.rainy(wx[d]), xmas: xmas(d), ...more });
    const days = dates.map((d, i) => day(d, dates.length > 1 && (!i || i === dates.length - 1) ? 'viaje' : occ));
    for (const d of dates) for (const e of evs(d)) { const o = occOf(e).occ; if (o && o !== 'viaje') days.push({ ...day(d, o, { h: hourOf(e) }), date: '', title: e.title }); }
    for (const o of extra) days.push({ ...day(dates[dates.length >> 1], o), date: '' });
    const k = L.pack(S.items.filter(i => !i.wash), days, trend(), { taste: S.set.taste });
    const t = { id: 'v' + Date.now().toString(36), dest: name, from, to, note, wx: manual ? {} : Object.fromEntries(got.map(d => [d, wx[d]])), ...k, done: {} };
    S.trips = S.trips.filter(x => x.to >= L.add(today(), -60)).concat(t); save('trips'); cache = null; render(); if (sheet.open) { sheet.scrollTop = 0; tripSheet(t); sheet.scrollTop = 0; }
  },
  unok(k) { S.plans[k] = { ids: S.plans[k].ids, who: S.plans[k].who, lk: 1, like: S.plans[k].like }; save('plans'); touch(); },
  swap(k, b) {
    const i = S.items.find(x => x.id === b.dataset.i), c = L.cat(i), li = S.items.filter(x => L.cat(x) === c && !x.wash && x.id !== i.id);
    show('Cambiar por', `${li.length ? `<div class="grid" style="margin:0">${li.map(x => `<button type="button" class="g" data-a="swapto" data-v="${esc(k)}" data-i="${esc(i.id)}" data-j="${esc(x.id)}"><span class="t" style="--c:${hexOf(x)}">${pic(x)}</span><b>${esc(label(x))}</b><small>${esc(desc(x))}</small></button>`).join('')}</div>` : '<p>No tienes otra opción de este tipo.</p>'}${['encima', 'extra', 'bolsos', 'joyeria'].includes(c) ? `<div class="foot row"><button type="button" class="btn line" data-a="swapto" data-v="${esc(k)}" data-i="${esc(i.id)}" data-j="">Quitar del conjunto</button></div>` : ''}`);
  },
  swapto(k, b) { S.plans[k] = { ...S.plans[k], like: 0, ids: planFor(k).ids.map(x => x === b.dataset.i ? b.dataset.j : x).filter(Boolean) }; save('plans'); close(); touch(); },
  occ(v) { const [id, o] = v.split('|'); learn(evFind(e => e.id === id), o); touch(); },
  pickocc(k) { const e = evFind(e => k.endsWith('|' + e.id)); if (e) return evSheet(e); const d = k.slice(0, 10); show('Plan del día', `<label class="l" for="d-occ">¿Para qué te vistes?</label><select id="d-occ" data-day="${d}">${opt(OCCN, dayOcc(d))}</select>`); },
  fest(v) { S.set.fest = !!v; save('set'); touch(); },
  temp(v) { S.set.temp = v; save('set'); touch(); },
  edit(v) { allWorn = false; const i = S.items.find(x => x.id === v); ed = { i: { ...i, sea: i.sea || 'pvoi', pat: i.pat || 'liso', mat: i.mat || SUBS[i.sub][6].split(' ')[0] }, cat: L.cat(i), open: '' }; editor(); sheet.scrollTop = 0; },
  kit(sid) { const l = S.items.filter(i => i.set === sid && sid); ed = null; kp = { me: '', sid: l.length > 1 ? sid : '', ids: new Set(l.map(i => i.id)), first: new Set(l.map(i => i.id)) }; kitSheet(); sheet.scrollTop = 0; },
  kitpick() { if (!ed.i.sub) return toast('Elige primero qué pieza es esta.'); const l = mates(ed.i); kp = { me: ed.i.id, sid: l.length ? ed.i.set : '', ids: new Set(l.map(i => i.id)), first: new Set(l.map(i => i.id)) }; kitSheet(); sheet.scrollTop = 0; },
  kittog(v) { const i = byId(v); if (kp.ids.has(v)) kp.ids.delete(v); else for (const x of [i, ...mates(i)]) if (x.id !== kp.me) kp.ids.add(x.id); kitSheet(); },
  kitback() { kp = null; editor(); },
  kitoff() { kitWrite(kp.sid, new Set()); kitDone('Ya no van juntas. Las prendas siguen en tu armario.'); },
  kitsave() { const ids = new Set([...kp.ids, ...(kp.me ? [kp.me] : [])]); if (ids.size < 2) return; kitWrite(kp.sid || 's' + Date.now().toString(36), ids); kitDone('Conjunto guardado. Lo propondré completo primero.'); },
  eopen(v) {
    if (v === 'set') return A.kitpick();
    ed.open = ed.open === v ? '' : v; editor(); if (!ed.open) return;
    // que se vea lo que se acaba de abrir, sin quedar tapado por el botón de guardar
    const f = $('#v-' + v).closest('.fld'), a = f.getBoundingClientRect(), b = sheet.getBoundingClientRect(), over = a.bottom - (b.bottom - 96); if (over > 0) sheet.scrollTop += Math.min(over, a.top - b.top - 12);
  },
  ecat(v) { if (v === 'conjunto') return A.kitpick(); for (const k of ['fit', 'len', 'neck']) if (ed.cat !== v) delete ed.i[k]; ed.cat = v; delete ed.conf?.cat; if (ed.i.sub && SUBS[ed.i.sub][0] !== v) delete ed.i.sub; ed.open = ed.i.sub ? '' : 'sub'; editor(); },
  esub(v) { const m = SUBS[v][6].split(' '), i = ed.i; if (!m.includes(i.mat)) i.mat = m[0]; Object.assign(i, { sub: v, pat: i.pat || 'liso' }, L.defaults(v, i.mat)); delete ed.conf?.sub; ed.open = ''; editor(); },
  esize(v) { ed.i.size = ed.i.size === v ? '' : v; ed.open = ''; editor(); },
  ecol(v) {
    const i = ed.i, c = L.cols(i).filter(k => k !== 'multi'), n = c.includes(v) ? c.filter(k => k !== v) : [...c, v]; delete ed.conf?.color;
    if (!n.length) return toast('Tiene que quedar al menos un color.'); if (n.length > 8) return toast('Con ocho colores es suficiente.');
    i.cols = n; i.color = n[0]; editor();
  },
  emain(v) { ed.i.cols = [v, ...L.cols(ed.i).filter(k => k !== v)]; ed.i.color = v; delete ed.conf?.color; editor(); },
  etone(v) { const [k, t] = v.split('|'), o = { ...ed.i.tones }; if (o[k] === t) delete o[k]; else o[k] = t; ed.i.tones = o; editor(); },
  async comb() {
    const i = keepEdit(); if (!i) return; ed = null; combine(i.id); render();
  },
  combnext() { if (cb.list.length < 2) return toast('Con estas prendas solo sale un conjunto.'); cb.n = (cb.n + 1) % cb.list.length; combSheet(); }, combback(v) { A.edit(v); },
  combkeep() { mk = { n: '', ids: [...cb.list[cb.n].ids], c: 'arriba' }; mkSheet(); },
  combok() {
    const ids = cb.list[cb.n].ids, d = today(); S.set.taste = L.taste(S.set.taste, pieces(ids), cb.occ, 'puesto');
    S.plans[d + '|occ'] = cb.occ; S.plans[d + '|dia'] = { ids, ok: true, lk: 1, t: '', occ: cb.occ, who: whoOf('', cb.occ) }; save('plans', 'set'); view = 'hoy'; sel = d; close(); touch(); scrollTo(0, 0); toast('Apuntado como conjunto de hoy.');
  }, emat(v) { ed.i.mat = v; delete ed.conf?.mat; Object.assign(ed.i, L.defaults(ed.i.sub, v)); ed.open = ''; editor(); },
  esea(v) { const s = ed.i.sea.includes(v) ? ed.i.sea.replace(v, '') : ed.i.sea + v; if (s) ed.i.sea = [...'pvoi'].filter(x => s.includes(x)).join(''); editor(); },
  epat(v) { ed.i.pat = v; delete ed.conf?.pat; ed.open = ''; editor(); }, eshine(v) { if (v === 'no') delete ed.i.shine; else ed.i.shine = v; ed.open = ''; editor(); }, epart(v) { const [k, x] = v.split('|'); if (ed.i[k] === x) delete ed.i[k]; else ed.i[k] = x; delete ed.conf?.[k]; ed.open = ''; editor(); }, eform(v) { ed.i.formal = +v; ed.open = ''; editor(); }, ewarm(v) { ed.i.warm = +v; ed.open = ''; editor(); }, eflag(v) { ed.i[v] = !ed.i[v]; editor(); },
  async cut(_, b) {
    const i = ed.i; if (i.cut) { i.auto = i.cut; i.cut = ''; } else if (i.auto) { i.cut = i.auto; i.auto = ''; }
    else { b.disabled = true; b.textContent = 'Recortando…'; const w = await whiten(i.img).catch(() => ({ err: true })); if (w.err) toast('No he podido cargar el recorte. Comprueba la conexión.'); else { i.wb = 1; if (w.cut) i.cut = w.cut; else toast('No distingo bien la prenda del fondo en esta foto.'); } if (ed?.i !== i) return; }
    editor();
  },
  async whiteall(_, b) {
    const li = S.items.filter(i => !i.wb); let n = 0, ok = 0; b.disabled = true;
    for (const i of li) { b.textContent = `Preparando ${++n} de ${li.length}`; const w = await whiten(i.img).catch(() => ({ err: true })); if (w.err) { toast('No he podido cargar el recorte. Comprueba la conexión.'); break; } if (!S.items.includes(i)) continue; i.wb = 1; if (w.cut) { i.cut = w.cut; i.auto = ''; ok++; } await putItem(i).catch(trouble); }
    if (ok) toast(ok === 1 ? '1 prenda con fondo blanco.' : ok + ' prendas con fondo blanco.'); else if (li.length && li.every(i => i.wb)) toast('No distingo bien la prenda del fondo en esas fotos. Se quedan como estaban.'); if (!sheet.open) render();
  }, skip() { keepDraft(); rev.later.add(ed.i.id); ed = null; review(); },
  manual() { for (const d of S.drafts) if (!d.done) { Object.assign(d, { done: 1, fail: 1 }); putItem(d).catch(trouble); } job.err = false; review(); }, delno() { ed.sure = false; editor(); },
  filters() { filterSheet(); }, fall() { F.cat = []; F.sub = []; render(); }, fcat(v) { F.cat = F.cat.includes(v) ? [] : [v]; F.sub = F.sub.filter(s => !F.cat.length || F.cat.includes(SUBS[s][0])); render(); },
  ftog(v) { const [g, k] = v.split('|'); F[g] = F[g].includes(k) ? F[g].filter(x => x !== k) : [...F[g], k]; render(); filterSheet(); }, unf(v) { const [g, k] = v.split('|'); F[g] = F[g].filter(x => x !== k); render(); },
  fclear() { for (const g in F) F[g] = []; q = ''; close(); render(); },
  pickon() { picks = { ids: new Set() }; render(); }, pickoff() { picks = null; render(); }, pick(v) { picks.sure = false; picks.ids.has(v) ? picks.ids.delete(v) : picks.ids.add(v); render(); },
  async pickdel() { if (!picks.ids.size) return toast('Toca las prendas que quieras eliminar.'); if (!picks.sure) { picks.sure = true; return render(); } const ids = [...picks.ids]; try { for (const id of ids) { await tx('items', 'readwrite', s => s.delete(id)); S.items = S.items.filter(x => x.id !== id); } picks = null; toast(ids.length === 1 ? 'Prenda eliminada.' : ids.length + ' prendas eliminadas.'); } catch { trouble(); } touch(); },
  async esave() {
    const { draft, done, conf, many, fail, cat, ...raw } = ed.i, i = L.cleanColors(raw), fresh = ed.isNew; if (!i.sub) return; if (fresh) i.at = Date.now();
    try { await putItem(i); } catch { return trouble(); }
    const n = S.items.findIndex(x => x.id === i.id); n < 0 ? S.items.push(i) : S.items[n] = i; cache = null;
    if (fresh) { rev.done++; S.drafts = S.drafts.filter(d => d.id !== i.id); ed = null; return review(); }
    ed = null; close(); touch();
  },
  async del() { if (!ed.sure) { ed.sure = true; return editor(); } const id = ed.i.id; try { await tx('items', 'readwrite', s => s.delete(id)); } catch { return trouble(); } S.items = S.items.filter(x => x.id !== id); ed = null; close(); touch(); toast('Prenda eliminada.'); },
  ev(v) { evSheet(evFind(e => e.id === v)); }, newev() { evSheet(); }, cal() { calSheet(); },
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
    const { cal, ...set } = S.set, f = new File([JSON.stringify({ app: 'armario', v: 1, items: S.items, plans: S.plans, events: S.events, trips: S.trips, outfits: S.outfits, favs: S.favs, people: S.people, set })], `outfitster-${today()}.json`, { type: 'application/json' });
    try { if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } S.set.backupAt = Date.now(); save('set'); render(); }
    catch (e) { if (e.name !== 'AbortError') toast('No se ha podido guardar la copia.'); }
  }
};
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'w-q') { e.preventDefault(); A.cityfind('', $('[data-a=cityfind]')); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && own(A, b.dataset.a)) A[b.dataset.a](b.dataset.v, b); });
document.addEventListener('input', e => { if (e.target.id === 'mk-n') mk.n = e.target.value; if (e.target.id === 'e-name') ed.i.name = e.target.value.trim(); if (e.target.id === 'e-size') { ed.i.size = L.cleanSize(e.target.value); $('#v-size').textContent = ed.i.size || 'Añadir'; } if (e.target.id === 'q') { q = e.target.value; $('#grid').innerHTML = grid(); } });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.trip) { const tr = S.trips.find(x => x.id === t.dataset.trip); tr.done[t.dataset.k] = t.checked; save('trips'); const all = [...tr.list.filter(byId), ...tr.basics]; $('#t-n').textContent = `${all.filter(x => tr.done[x]).length} de ${all.length} en la maleta.`; }
  if (t.id === 'w-date' && t.value) { wp.date = t.value; const y = sheet.scrollTop; wearSheet(); sheet.scrollTop = y; } if (t.id === 'w-occ') wp.occ = t.value;
  if (t.id === 'c-occ') return combine(cb.id, t.value);
  if (t.dataset.s) { S.set[t.dataset.s] = t.value; save('set'); touch(); }
  if (t.dataset.ev) { learn(evFind(x => x.id === t.dataset.ev), t.value); close(); touch(); }
  if (t.dataset.day) { S.plans[t.dataset.day + '|occ'] = t.value; delete S.plans[t.dataset.day + '|dia']; save('plans'); close(); touch(); }
  if (t.id === 'file' || t.id === 'cam') { const f = [...t.files]; t.value = ''; if (f.length) { close(); job.hidden = false; setTimeout(() => intake(f)); } }
  if (t.id === 'ics' && t.files[0]) { const li = L.parseICS(await t.files[0].text(), today(), L.add(today(), 60)); t.value = ''; merge('ics', li); save('events'); close(); touch(); toast(li.length ? li.length + ' planes leídos.' : 'El archivo no tiene planes en los próximos 60 días.'); }
  if (t.id === 'backup' && t.files[0]) {
    try {
      const j = JSON.parse(await t.files[0].text()); t.value = ''; if (j.app !== 'armario') throw 0;
      const okImg = s => typeof s === 'string' && /^data:image\/(png|jpeg);base64,[\w+/=]+$/.test(s) ? s : '';
      const it = j.items.filter(i => typeof i.id === 'string' && own(SUBS, i.sub) && own(COLORS, i.color) && okImg(i.img)).map(L.cleanColors).map(i => ({ ...i, sea: /^[pvoi]{1,4}$/.test(i.sea) ? i.sea : SUBS[i.sub][5], size: L.cleanSize(i.size), formal: +i.formal || 3, warm: +i.warm || 2, img: okImg(i.img), cut: okImg(i.cut), auto: okImg(i.auto) }));
      for (const i of it) { await putItem(i); const n = S.items.findIndex(x => x.id === i.id); n < 0 ? S.items.push(i) : S.items[n] = i; }
      Object.assign(S.plans, j.plans); const ids = new Set(S.events.map(e => e.id)); S.events.push(...j.events.filter(e => !ids.has(e.id) && /^\d{4}-\d\d-\d\d$/.test(e.date))); Object.assign(S.set.learned, j.set?.learned);
      const nums = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => Number.isFinite(v))), g = j.set?.taste; if (g && !S.set.taste?.n) S.set.taste = { i: nums(g.i), c: nums(g.c), p: nums(g.p), f: nums(g.f), n: +g.n || 0 };
      const dd = /^\d{4}-\d\d-\d\d$/, have = new Set(S.trips.map(t => t.id)); S.trips.push(...(j.trips || []).filter(t => !have.has(t.id) && dd.test(t.from) && dd.test(t.to) && Array.isArray(t.list) && Array.isArray(t.basics) && Array.isArray(t.days) && t.done && t.days.every(d => own(OCC, d.occ) && Array.isArray(d.ids) && (!d.date || dd.test(d.date)))));
      const c = j.set?.city; if (!S.set.city && c && Number.isFinite(c.lat) && Number.isFinite(c.lon)) S.set.city = { n: String(c.n), lat: c.lat, lon: c.lon };
      for (const [k, f] of [['outfits', o => typeof o.n === 'string' && Array.isArray(o.ids) && o.ids.every(x => typeof x === 'string')], ['favs', o => Array.isArray(o.ids) && o.ids.every(x => typeof x === 'string')], ['people', p => typeof p.n === 'string' && own(PCAT, p.cat)]]) { const ids = new Set(S[k].map(x => x.id)); S[k].push(...(j[k] || []).filter(x => typeof x?.id === 'string' && !ids.has(x.id) && f(x))); }
      await save('plans', 'events', 'set', 'trips', 'outfits', 'favs', 'people'); touch(); toast(it.length + ' prendas recuperadas.');
    } catch { t.value = ''; toast('Ese archivo no es una copia de Outfitster.'); }
  }
});
sheet.addEventListener('close', () => { if (sheet.open) return; unlock(); if ($('#batch')) job.hidden = true; if (ed && !ed.isNew && !ed.gone) keepEdit(); keepDraft(); if (ed || S.drafts.length) { ed = null; touch(); } });
sheet.addEventListener('click', e => { if (e.target === sheet) close(); });

// ---------- Arranque y actualización automática ----------
let ver = null;
async function fresh() {
  if (document.visibilityState !== 'visible') return;
  if (booted !== today()) { booted = today(); sel = booted; cache = null; if (!sheet.open) render(); }
  if (framed) return;
  weather();
  if (S.set.cal && Date.now() - (S.set.calTry || 0) > 9e5) { const e = await sync(); if (!e) { cache = null; if (!sheet.open) render(); } }
  try { const v = (await (await fetch('version.json', { cache: 'no-store' })).json()).v; if (ver === null) ver = v; else if (v !== ver && !sheet.open) { try { sessionStorage.setItem('outfitster-directo', '1'); } catch {} location.reload(); } } catch {}
}
(async () => {
  try {
    dbh = await openDB(); S.items = await tx('items', 'readonly', s => s.getAll());
    for (const k of ['plans', 'events', 'set', 'wx', 'trips', 'outfits', 'favs', 'people']) { const v = await tx('kv', 'readonly', s => s.get(k)); if (v) S[k] = k === 'set' ? { ...S.set, ...v } : v; }
  } catch { toast('Este navegador no deja guardar datos. Los cambios se perderán al cerrar.'); }
  // Versiones anteriores guardaban ropa de ejemplo: fuera
  for (const i of S.items.filter(i => i.demo || !i.img)) await tx('items', 'readwrite', s => s.delete(i.id)).catch(() => {});
  S.items = S.items.filter(i => !i.demo && i.img);
  // Los estilos (rockero, boho…) se quitaron en la 1.16: fuera lo que quedara guardado
  if (S.set.styles || S.set.taste?.s) { delete S.set.styles; if (S.set.taste) delete S.set.taste.s; save('set'); }
  if (Object.keys(S.plans).some(k => k.endsWith('|sty'))) { for (const k in S.plans) if (k.endsWith('|sty')) delete S.plans[k]; save('plans'); }
  S.drafts = S.items.filter(i => i.draft); S.items = S.items.filter(i => !i.draft);
  S.trend = L.trends(await tx('kv', 'readonly', s => s.get('trend')).catch(() => null));
  render(); fresh(); if (left()) analyse();
  fetch('tendencias.json').then(r => r.json()).then(j => { const t = L.trends(j); if (!t || JSON.stringify(t) === JSON.stringify(S.trend)) return; S.trend = t; save('trend'); cache = null; if (!sheet.open) render(); }).catch(() => {});
  document.addEventListener('visibilitychange', fresh); setInterval(fresh, 6e5);
  if (!framed && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
}
