// Descarga un calendario por su enlace iCal: el navegador no puede hacerlo solo,
// porque Google y Apple no permiten leerlo desde otra web.
// No guarda ni registra nada: el enlace llega en cada petición y se olvida.
const HOSTS = [/^calendar\.google\.com$/, /^([a-z0-9-]+\.)*icloud\.com$/, /^outlook\.(live|office365|office)\.com$/];
const KEEP = /^(BEGIN|END|UID|SUMMARY|LOCATION|DTSTART|RRULE|EXDATE|RECURRENCE-ID|STATUS)[;:]/;

export function allowed(raw) {
  try {
    const u = new URL(String(raw).trim().replace(/^webcals?:/i, 'https:'));
    return u.protocol === 'https:' && !u.port && !u.username && HOSTS.some(h => h.test(u.hostname)) ? u : null;
  } catch { return null; }
}
// Solo lo necesario: sin descripciones, asistentes ni eventos ya pasados
export function slim(ics, from) {
  const cut = from.replaceAll('-', ''), out = [];
  for (const m of ics.replace(/\r?\n[ \t]/g, '').matchAll(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g)) {
    const b = m[0].replace(/BEGIN:VALARM[\s\S]*?END:VALARM\r?\n?/g, '').split(/\r?\n/).filter(l => KEEP.test(l));
    const s = b.find(l => l.startsWith('DTSTART'))?.match(/:(\d{8})/)?.[1];
    if (s && (s >= cut || b.some(l => /^(RRULE|RECURRENCE-ID)/.test(l)))) out.push(b.join('\n'));
  }
  return out.join('\n');
}
const fail = (status, error) => Response.json({ error }, { status });

export default async req => {
  if (req.method !== 'POST') return fail(405, 'metodo');
  let body; try { body = await req.json(); } catch { return fail(400, 'peticion'); }
  let u = allowed(body?.url);
  if (!u) return fail(400, 'enlace');
  const from = /^\d{4}-\d\d-\d\d$/.test(body.from) ? body.from : new Date().toISOString().slice(0, 10);
  try {
    let r;
    for (let i = 0; ; i++) {
      r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
      if (r.status < 300 || r.status > 399) break;
      u = allowed(new URL(r.headers.get('location') || '', u).href);
      if (!u || i > 3) return fail(400, 'enlace');
    }
    if (!r.ok) return fail(502, 'acceso');
    const t = await r.text();
    if (!t.includes('BEGIN:VCALENDAR')) return fail(502, 'formato');
    return new Response(slim(t, from), { headers: { 'content-type': 'text/calendar; charset=utf-8', 'cache-control': 'no-store' } });
  } catch { return fail(504, 'red'); }
};
export const config = { path: '/api/calendario' };
