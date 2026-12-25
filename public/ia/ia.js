// Reconoce la prenda dentro del teléfono: la foto no sale de aquí.
import * as ort from './ort.mjs';
const FILES = [['modelo-0.bin', 22665037], ['modelo-1.bin', 22665037], ['ort.wasm', 11905541]], CACHE = 'armario-ia-1';
let ready = null, cutter = null;
async function load(files, say) {
  const total = files.reduce((s, f) => s + f[1], 0), c = await self.caches?.open(CACHE).catch(() => null), out = []; let done = 0;
  for (const [name, size] of files) {
    const url = new URL(name, import.meta.url).href;
    let r = await c?.match(url).catch(() => null); const hit = !!r; if (!r) r = await fetch(url);
    if (!r.ok) throw Error('descarga');
    const buf = new Uint8Array(size), rd = r.body.getReader(); let n = 0;
    for (;;) { const { done: end, value } = await rd.read(); if (end) break; if (n + value.length > size) throw Error('tamaño'); buf.set(value, n); n += value.length; done += value.length; if (!hit && say) postMessage({ progress: done / total }); }
    if (n !== size) throw Error('incompleto');
    if (!hit) await c?.put(url, new Response(buf)).catch(() => {});
    out.push(buf);
  }
  return out;
}
let wasm = null;
const engine = say => wasm ||= load([FILES[2]], say).then(([w]) => { ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = w; }).catch(e => { wasm = null; throw e; });
const f32 = s => new Float32Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
async function init() {
  const [head, [a, b]] = await Promise.all([fetch(new URL('modelo.json', import.meta.url)).then(r => { if (!r.ok) throw Error('descarga'); return r.json(); }), load(FILES.slice(0, 2), true)]);
  const model = new Uint8Array(a.length + b.length); model.set(a); model.set(b, a.length);
  await engine(true);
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
  return { subs, mats: P('MAT'), pats: P('PAT'), stys: G.STY ? P('STY') : null, necks: G.NECK ? P('NECK') : null };
}
// Separa la prenda del fondo: de 320×320 px a una máscara de 0 a 255
async function mask(px) {
  const ses = await (cutter ||= (async () => { await engine(); const [m] = await load([['recorte.onnx', 4574861]]); return ort.InferenceSession.create(m, { executionProviders: ['wasm'] }); })().catch(e => { cutter = null; throw e; }));
  const M = [.485, .456, .406], S = [.229, .224, .225], N = 320 * 320, t = new Float32Array(3 * N); let top = 1;
  for (let p = 0; p < N * 4; p++) if (p % 4 < 3 && px[p] > top) top = px[p];
  for (let p = 0; p < N; p++) for (let c = 0; c < 3; c++) t[c * N + p] = (px[p * 4 + c] / top - M[c]) / S[c];
  const o = (await ses.run({ [ses.inputNames[0]]: new ort.Tensor('float32', t, [1, 3, 320, 320]) }))[ses.outputNames[0]].data;
  let a = 1e9, b = -1e9; for (let p = 0; p < N; p++) { if (o[p] < a) a = o[p]; if (o[p] > b) b = o[p]; }
  const m = new Uint8Array(N); let on = 0, mid = 0;
  for (let p = 0; p < N; p++) { const r = (o[p] - a) / (b - a || 1), v = Math.min(1, Math.max(0, (r - .25) / .5)); m[p] = v * v * (3 - 2 * v) * 255; if (r > .5) on++; if (r > .15 && r < .85) mid++; }
  // Demasiado borroso: el recorte se comería parte de la prenda, mejor la foto tal cual
  return mid > on * .5 ? m.fill(0) : m;
}
onmessage = async e => { try { postMessage({ id: e.data.id, res: await (e.data.cut ? mask : run)(e.data.px) }); } catch (err) { postMessage({ id: e.data.id, error: String(err?.message || err) }); } };
