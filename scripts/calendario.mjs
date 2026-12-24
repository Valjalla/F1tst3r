// Lee el calendario (enlace iCal en el secreto CALENDARIO_URL) y lo publica CIFRADO.
// La clave sale del propio enlace, que solo conocen GitHub Secrets y el móvil.
// El repositorio es público: nunca escribas aquí el enlace ni los eventos en el registro.
import { webcrypto as C } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const HOSTS = [/^calendar\.google\.com$/, /^([a-z0-9-]+\.)*icloud\.com$/, /^outlook\.(live|office365|office)\.com$/];
const KEEP = /^(UID|SUMMARY|LOCATION|DTSTART|RRULE|EXDATE|RECURRENCE-ID|STATUS)[;:]/;
// Debe coincidir con calKey() en public/app.js
export const clean = u => String(u).trim().replace(/^webcals?:/i, 'https:');
export function allowed(raw) {
  try { const u = new URL(clean(raw)); return u.protocol === 'https:' && !u.port && !u.username && HOSTS.some(h => h.test(u.hostname)) ? u : null; } catch { return null; }
}
export function slim(ics, from) {
  const out = [];
  for (const m of ics.replace(/\r?\n[ \t]/g, '').matchAll(/BEGIN:VEVENT[\s\S]*?END:VEVENT/g)) {
    const b = m[0].replace(/BEGIN:VALARM[\s\S]*?END:VALARM\r?\n?/g, '').split(/\r?\n/).filter(l => KEEP.test(l));
    const s = b.find(l => l.startsWith('DTSTART'))?.match(/:(\d{8})/)?.[1];
    if (s && (s >= from || b.some(l => /^(RRULE|RECURRENCE-ID)/.test(l)))) out.push(['BEGIN:VEVENT', ...b, 'END:VEVENT'].join('\n'));
  }
  return out.join('\n');
}
export async function seal(url, text) {
  const e = new TextEncoder(), h = await C.subtle.digest('SHA-256', e.encode('armario-calendario:' + clean(url)));
  const k = await C.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt']), iv = C.getRandomValues(new Uint8Array(12));
  const body = e.encode(text), pad = new Uint8Array(Math.ceil((body.length + 1) / 4096) * 4096).fill(10); pad.set(body); // relleno: no revela cuántos planes hay
  return Buffer.concat([iv, new Uint8Array(await C.subtle.encrypt({ name: 'AES-GCM', iv }, k, pad))]);
}
export async function read(raw) {
  let u = allowed(raw); if (!u) throw Error('El secreto CALENDARIO_URL no es un enlace de Google, Apple ni Outlook.');
  for (let i = 0; i < 4; i++) {
    let r; try { r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(20000) }); } catch { throw Error('El calendario no responde.'); }
    if (r.status > 299 && r.status < 400) { try { u = allowed(new URL(r.headers.get('location') || '', u).href); } catch { u = null; } if (!u) throw Error('El calendario redirige a un sitio no permitido.'); continue; }
    if (!r.ok) throw Error('El calendario responde con el código ' + r.status + '.');
    const t = await r.text(); if (!t.includes('BEGIN:VCALENDAR')) throw Error('El enlace no devuelve un calendario.');
    return t;
  }
  throw Error('Demasiadas redirecciones.');
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = process.env.CALENDARIO_URL;
  if (!url) console.log('Sin calendario: falta el secreto CALENDARIO_URL.');
  else try {
    const from = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10).replaceAll('-', '');
    await writeFile(process.argv[2], await seal(url, 'X-LEIDO:' + Date.now() + '\n' + slim(await read(url), from)));
    console.log('Calendario cifrado.');
  } catch (e) {
    console.log('::warning::' + e.message);
    // Cada hora: falla y deja la versión anterior. Al subir cambios: publica igualmente.
    if (process.env.GITHUB_EVENT_NAME === 'schedule') process.exit(1);
  }
}
