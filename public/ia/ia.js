// Reconoce la prenda dentro del teléfono: la foto no sale de aquí.
import * as ort from './ort.mjs';
const FILES = [['modelo-0.bin', 22665037], ['modelo-1.bin', 22665037], ['ort.wasm', 11905541]], CACHE = 'armario-ia-1';
let ready = null;
async function getAll() {
  const total = FILES.reduce((s, f) => s + f[1], 0), c = await self.caches?.open(CACHE).catch(() => null); let done = 0;
  const out = [];
  for (const [name, size] of FILES) {
    const url = new URL(name, import.meta.url).href;
    let r = await c?.match(url).catch(() => null); const hit = !!r; if (!r) r = await fetch(url);
    if (!r.ok) throw Error('descarga');
    const buf = new Uint8Array(size), rd = r.body.getReader(); let n = 0;
    for (;;) { const { done: end, value } = await rd.read(); if (end) break; if (n + value.length > size) throw Error('tamaño'); buf.set(value, n); n += value.length; done += value.length; if (!hit) postMessage({ progress: done / total }); }
    if (n !== size) throw Error('incompleto');
    if (!hit) await c?.put(url, new Response(buf)).catch(() => {});
    out.push(buf);
  }
  return out;
}
const f32 = s => new Float32Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
async function init() {
  const [head, [a, b, wasm]] = await Promise.all([fetch(new URL('modelo.json', import.meta.url)).then(r => { if (!r.ok) throw Error('descarga'); return r.json(); }), getAll()]);
  const model = new Uint8Array(a.length + b.length); model.set(a); model.set(b, a.length);
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm;
  const ses = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
  const G = {}; for (const k in head.groups) G[k] = [head.groups[k][0], f32(head.groups[k][1])];
  return { ses, C: head.classes, W: f32(head.W), b: head.b, G };
}
const soft = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
const mul = (M, x, k) => Array.from({ length: M.length / 512 }, (_, r) => { let s = 0; for (let i = 0; i < 512; i++) s += M[r * 512 + i] * x[i]; return s * k; });
async function run(px) {
  const { ses, C, W, b, G } = await (ready ||= init().catch(e => { ready = null; throw e; }));
  const M = [.48145466, .4578275, .40821073], S = [.26862954, .26130258, .27577711], N = 224 * 224, t = new Float32Array(3 * N);
  for (let p = 0; p < N; p++) for (let c = 0; c < 3; c++) t[c * N + p] = (px[p * 4 + c] / 255 - M[c]) / S[c];
  const x = (await ses.run({ x: new ort.Tensor('float32', t, [1, 3, 224, 224]) })).e.data;
  const P = g => { const [k, m] = G[g], s = soft(mul(m, x, 100)); return Object.fromEntries(k.map((n, i) => [n, s[i]])); };
  // ¿Complemento o prenda? Se comparan las descripciones de todo a la vez
  const ex = mul(G.EX[1], x, 100), all = soft([...ex, ...C.flatMap(c => mul(G[c][1], x, 100))]), pe = all.slice(0, ex.length), isEx = pe.reduce((a, v) => a + v, 0);
  const subs = {}; if (isEx > .5) G.EX[0].forEach((k, i) => subs[k] = pe[i]);
  else { const pc = soft(mul(W, x, 1).map((v, i) => v + b[i])); C.forEach((c, i) => { const s = P(c); for (const k in s) subs[k] = (subs[k] || 0) + pc[i] * s[k]; }); }
  return { subs, mats: P('MAT'), pats: P('PAT') };
}
onmessage = async e => { try { postMessage({ id: e.data.id, res: await run(e.data.px) }); } catch (err) { postMessage({ id: e.data.id, error: String(err?.message || err) }); } };
