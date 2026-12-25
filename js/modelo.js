// Lee los modelos comprimidos: posiciones de 16 bits, normales finas y cuánto se tapa la pieza a sí misma en cada punto.
import * as T from './three.module.min.js';
const bytes = async b => new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
export async function lee(url) {
  const r = await fetch(url); if (!r.ok) throw Error(url); const j = await r.json(), b = await bytes(j.d), n = j.v, K = 12, at = (c, i) => b[c * n + i] | b[(K + c) * n + i] << 8, col = Array.from({ length: K }, () => new Int16Array(n));
  for (let c = 0; c < K; c++) { let a = 0; const o = col[c]; for (let i = 0; i < n; i++) { const z = at(c, i); a = a + (z & 1 ? -(z + 1 >> 1) : z >> 1) << 16 >> 16; o[i] = a; } }
  const p = new Float32Array(n * 3), N = new Float32Array(n * 3), uv = new Float32Array(n * 2), v = new Int8Array(n * 4), cl = new Float32Array(n), e = j.e / 32767, u = j.u / 32767; let hx = 0;
  for (let i = 0; i < n; i++) {
    p[i * 3] = col[0][i] * e; p[i * 3 + 1] = col[1][i] * e; p[i * 3 + 2] = col[2][i] * e; let x = col[3][i] / 8191, y = col[4][i] / 8191, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const q = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(q)) * (y >= 0 ? 1 : -1); } const l = Math.hypot(x, y, z); N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l;
    uv[i * 2] = col[5][i] * u; uv[i * 2 + 1] = col[6][i] * u; v[i * 4] = col[7][i] >> 1; v[i * 4 + 1] = col[8][i]; v[i * 4 + 2] = col[9][i]; v[i * 4 + 3] = col[10][i]; cl[i] = col[11][i];
  }
  const m = j.i, o = 2 * K * n, I = n < 65536 ? new Uint16Array(m) : new Uint32Array(m); let a = 0; for (let i = 0; i < m; i++) { const z = b[o + i] | b[o + m + i] << 8 | b[o + 2 * m + i] << 16; a += z & 1 ? -(z + 1 >> 1) : z >> 1; I[i] = a; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('ve', new T.BufferAttribute(v, 4, true)); g.setAttribute('clase', new T.BufferAttribute(cl, 1)); g.setIndex(new T.BufferAttribute(I, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 60); return { geo: g, ...j, d: null };
}
