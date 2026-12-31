// Materiales: metal pulido y cepillado, esferas con brillo de sol, cuero, perla, piedra y cristal. Todos reflejan las luces del estudio.
import * as T from './three.module.min.js';
import { lee } from './modelo.js';
const NIV = [[1024, 512], [512, 256], [256, 128], [128, 64], [64, 32], [32, 16], [16, 8]];
const foto = async (u, op = {}) => { const r = await fetch(u); if (!r.ok) throw Error(u); return createImageBitmap(await r.blob(), op); };
/** mapa de luz de un estudio: siete niveles, de nítido a difuso */
export async function traeLuz(h) {
  const b = await foto(`luz/${h}.webp`, { colorSpaceConversion: 'none' }), c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); const tab = new Uint16Array(256).map((_, i) => { const y = (i / 255) ** 2; return T.DataUtils.toHalfFloat(Math.min(y / Math.max(1 - y, .001), 14)); }), uno = T.DataUtils.toHalfFloat(1); let y = 0; const mm = NIV.map(([w, a]) => { const d = x.getImageData(0, y, w, a).data, o = new Uint16Array(w * a * 4); y += a; for (let i = 0; i < o.length; i += 4) { o[i] = tab[d[i]]; o[i + 1] = tab[d[i + 1]]; o[i + 2] = tab[d[i + 2]]; o[i + 3] = uno; } return { data: o, width: w, height: a }; });
  const t = new T.DataTexture(mm[0].data, 1024, 512, T.RGBAFormat, T.HalfFloatType); t.mipmaps = mm; t.generateMipmaps = false; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; return t;
}
export async function traeTex(u, { rep = false, srgb = false } = {}) { const t = new T.Texture(await foto(u, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t; }
export const TIPO = { liso: 0, cepillado: 1, esfera: 2, cuero: 3, malla: 4, pantalla: 5, perla: 6, piedra: 7, gema: 8, sol: 9, perlado: 10, vidrio: 11 };
export const LUZ = `uniform sampler2D tLuzA, tLuzB; uniform float uMez, uExp;
float niv(float r){ return r < .08 ? r * 25. : r < .18 ? 2. + (r - .08) * 10. : r < .35 ? 3. + (r - .18) * 5.88 : r < .6 ? 4. + (r - .35) * 4. : 5. + min((r - .6) * 2.5, 1.); }
vec3 luz(vec3 d, float r){ vec2 u = vec2(.5 + atan(d.x, -d.z) * .15915494, .5 - asin(clamp(d.y, -1., 1.)) * .31830989); float l = niv(r); vec3 a = textureLod(tLuzA, u, l).rgb; if (uMez > .001) a = mix(a, textureLod(tLuzB, u, l).rgb, uMez); return a; }
#ifdef TONO
uniform sampler3D tTono; vec3 revela(vec3 x){ return texture(tTono, clamp((log2(max(x * uExp, 1e-4)) + 10.) / 14., 0., 1.) * .96875 + .015625).rgb; }
#else
vec3 revela(vec3 x){ x = max(x * uExp, 0.); x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return pow(clamp(x, 0., 1.), vec3(1. / 2.2)); }
#endif`;
/** la misma curva de revelado de las fotos (tabla de 32 x 32 x 32), para que el 3D en vivo tenga el mismo tono */
let tono = null; const traeTono = () => tono ||= (async () => { const b = await foto('luz/tono.webp', { colorSpaceConversion: 'none' }), c = document.createElement('canvas'), n = 32, d = new Uint8Array(n * n * n * 4); c.width = n * n; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); const q = x.getImageData(0, 0, n * n, n).data; for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) d.set(q.subarray((j * n * n + k * n) * 4, (j * n * n + k * n + n) * 4), (k * n + j) * n * 4); const t = new T.Data3DTexture(d, n, n, n); t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
const PARTES = 14;
const VC = `attribute vec4 ve; attribute float clase; uniform vec3 uDes[${PARTES}]; uniform float uAng[${PARTES}], uInd; varying vec3 vP, vN, vO; varying vec4 vV; varying vec2 vU; flat varying float vM, vQ;
vec3 gira(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
vec3 lugar(){ float q = floor(clase / 32. + .001); int i = int(q); vQ = q; vM = clase - q * 32.; if (uInd > .5 && vM < .5 && (i == 3 || i > 10)) vM = 20.; return gira(position, uAng[i]) + uDes[i]; }`;
const V = `${VC} void main(){ vec3 o = lugar(); int i = int(vQ); mat3 m = mat3(modelMatrix); vO = position; vV = vec4(ve.x, m * gira(ve.yzw, uAng[i])); vU = uv; vN = normalize(m * gira(normal, uAng[i])); vec4 p = modelMatrix * vec4(o, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
const F = `varying vec3 vP, vN, vO; varying vec4 vV; varying vec2 vU; flat varying float vM, vQ; uniform vec4 uMat[24], uPro[24]; uniform sampler2D tEsf, tPan, tCue; uniform mat4 modelMatrix; uniform float uRd, uAng[${PARTES}], uAlfa, uPieza[${PARTES}]; uniform vec4 uPun[3]; uniform float uEspejo, uSat; uniform vec2 uEsc, uLcd;
${LUZ}
#ifdef TONO
// el estudio es una caja: cada punto ve las luces desde donde está, y el piso se oscurece bajo el producto
const vec3 MN = vec3(-1.68, 0., -1.60), MX = vec3(1.68, 1.895, 1.95), CE = vec3(0., .418, 0.);
vec3 esp(vec3 d, float r){ vec3 i = 1. / (d + 1e-5), m = max((MX - vP) * i, (MN - vP) * i), h = d * min(min(m.x, m.y), m.z) + vP; return luz(normalize(h - CE), r < .08 ? r * .5 : r) * mix(1., .22 + .78 * smoothstep(.1, 1.15, length(h.xz)), smoothstep(.3, .0, h.y)); }
#else
vec3 esp(vec3 d, float r){ return luz(d, r); }
#endif
#ifdef TONO
#define SOL .52
#define VELO .006
#define PROPIO 1.7
// en los huecos la luz rebota y toma el color del material
#define TAPADO rebota(mix(ao, 1., .20), al)
vec3 rebota(float o, vec3 a){ return max(vec3(o), ((o * (2.0404 * a - .3324) + (-4.7951 * a + .6417)) * o + (2.7552 * a + .6903)) * o); }
#else
#define SOL 1.20
#define VELO .03
#define PROPIO 0.
#define TAPADO mix(ao, 1., .06)
#endif
float az(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float rui(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
float seg(vec2 p, vec2 d, float l, float c){ float t = clamp(dot(p, d), -c, l); return length(p - d * t); }
void marco(out vec3 a, out vec3 b){ vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 u = dFdx(vU), v = dFdy(vU); float s = sign(u.x * v.y - u.y * v.x); a = normalize((dx * v.y - dy * u.y) * s + 1e-9); b = normalize((dy * u.x - dx * v.x) * s + 1e-9); }
void main(){
  if (uEspejo > .5 && vP.y > 0.) discard;
  int k = int(vM + .5); vec4 A = uMat[k], B = uPro[k]; vec3 al = A.rgb, N = normalize(vN), v = normalize(cameraPosition - vP); float me = A.a, r = B.x, ao = clamp(vV.x, 0., 1.), so = 1., br = 1.; int t = int(B.y + .5); vec3 c;
#ifndef TONO
  if (k == 12) al = mix(al, uMat[11].rgb * 3.2, .85 * smoothstep(.005, .012, length(fwidth(vO)) * .7)); // puntadas más finas que un píxel: se funden con el cuero
#endif
  if (t == 11) discard;
  if (t == 1) { vec3 a, b; marco(a, b); float e = B.z > 0. ? B.z : 55., w = fwidth(vU.x * e), n = (rui(vec2(vU.x * e, vU.y * .9)) - .5) * (1. - smoothstep(.25, 1.1, w)) + (rui(vec2(vU.x * e * .23, vU.y * .5)) - .5) * .7 * (1. - smoothstep(.25, 1.1, w * .23)); N = normalize(N + a * n * .20); br = 1. + n * .22; }
  else if (t == 3) { vec3 a, b; marco(a, b); vec3 h = texture2D(tCue, vU * uEsc.x).rgb;
    // el canto de la correa va pintado y liso: ahí el dibujo del cuero quedaría estirado
    vec3 px = dFdx(vP), py = dFdy(vP); vec2 ux = dFdx(vU), uy = dFdy(vU); float can = smoothstep(2., 3.4, length(px * uy.y - py * ux.y) / (length(py * ux.x - px * uy.x) + 1e-9)); h = mix(h, vec3(.5, .5, .42), can); al *= 1. - .45 * can; N = normalize(N + (a * (h.x - .5) + b * (h.y - .5)) * uEsc.y); al *= .72 + h.z * .56; r = mix(r + .12, r - .06, h.z); }
  else if (t == 4) { vec3 a, b; marco(a, b); vec2 g = vU * vec2(11., 13.); g.x += step(.5, fract(g.y * .5)) * .5; vec2 f = fract(g) - .5; float fa = 1. - smoothstep(.3, .9, fwidth(vU.x) * 11.); N = normalize(N + (a * (f.x * 1.5 + f.y * .5) - b * (f.y * 1.4 - f.x * .5)) * fa); so *= mix(.82, 1. - smoothstep(.30, .52, max(abs(f.x), abs(f.y))) * .75, fa); }
  float co = max(dot(N, v), 0.), fr = pow(1. - co, 5.), af = min(.22, length(fwidth(N)) * .42); r = max(r, af); vec3 R = reflect(-v, N); float vis = smoothstep(.06, .85, vV.x + dot(vV.yzw, R) * 1.1);
  if (t == 2 || t == 9) {
    vec4 e = t == 2 ? texture2D(tEsf, vU * .5 + .5) : vec4(al, 1.); float s = t == 2 ? clamp((e.a - .5) * 2.05, 0., 1.) : 1.; al = t == 2 ? A.rgb * e.rgb * e.rgb * (e.rgb * .3 + .7) : al; vec2 q = t == 2 ? vU : vO.xy; float l = length(q); vec2 d = q / max(l, 1e-4); vec3 Tn = normalize(mat3(modelMatrix) * vec3(-d.y, d.x, 0.)) * smoothstep(.0, .08, l), Rd = normalize(mat3(modelMatrix) * vec3(d, 0.));
    // brillo de sol: el cepillado radial abre el reflejo hacia los lados
    vec3 E = esp(normalize(R + Tn * .75), .22) + esp(normalize(R - Tn * .75), .22) + esp(normalize(R + Tn * .28 + Rd * .1), .16) * 1.4 + esp(normalize(R - Tn * .28 + Rd * .1), .16) * 1.4; E /= 4.8; float g = dot(E, vec3(.3, .55, .15)); E = mix(vec3(g), E, .55); float gr = 1. + (rui(vec2(atan(d.x, d.y) * 190., l * 3.)) - .5) * .10 * s;
    // sombra de los punteros sobre la esfera
    if (uPun[0].x > 0.) { vec2 p = (t == 2 ? vU * uRd : vO.xy) + vec2(-.028, .052); for (int i = 0; i < 3; i++) { float a = uAng[i + int(uPun[2].w)]; vec2 dd = vec2(-sin(a), cos(a)); float x = seg(p, dd, uPun[i].x, uPun[i].y), w = uPun[i].z; so *= 1. - .50 * (1. - smoothstep(w * .5, w + .035 + float(i) * .012, x)); } }
    vec3 dif = al * (luz(N, 1.) * .95 + .02); c = mix(dif + esp(R, .3) * .025, min(al, .66) * (E * SOL * gr + luz(N, 1.) * .30) + E * VELO, s) * so * (t == 2 ? mix(.55, 1., smoothstep(.0, .6, ao)) : ao);
  } else if (t == 5) {
    vec2 u = vU / uLcd * .5 + .5; float fo = texture2D(tPan, u).r, f2 = texture2D(tPan, u + vec2(-.006, .012)).r; vec3 fd = al * (luz(N, 1.) * .75 + .10) * (.86 + .14 * u.y); c = fd * mix(1., .10, fo) * mix(1., .72, f2 * (1. - fo)) + esp(R, .1) * .03;
  } else if (t == 6) {
    vec3 L = luz(N, 1.); float g = rui(vO.xy * 1.7 + vO.z); c = al * L * (.60 + .4 * ao) * .92 + esp(R, .22) * (.16 + .5 * fr) * vis + esp(R, .03) * .07 * vis; float h = dot(N, v); c *= mix(vec3(1.05, .97, .96), vec3(.95, 1.02, 1.03), smoothstep(.2, .9, h + (g - .5) * .3)); c += al * pow(1. - h, 2.) * L * .22;
  } else if (t == 7) {
    vec2 p = vO.xy * 1.5; float q = B.z; vec3 b = al; if (q < 1.) { float w = p.y * 2.3 + rui(p * 1.3) * 1.9 + rui(p * 3.1 + 4.) * .6; float s = .5 + .5 * sin(w * 5.2); b = mix(al * .28, al * 1.35, smoothstep(.12, .88, s)); b = mix(b, al * .16, smoothstep(.86, .98, .5 + .5 * sin(w * 2.6 + 1.))); } else if (q < 2.) b = al * (.9 + .2 * rui(p * 4.)); else { float w = rui(p * 1.6) * 3. + p.y; b = al * (vec3(.98) + .06 * vec3(sin(w * 4.), sin(w * 4. + 1.6), sin(w * 4. + 3.))); }
    c = b * luz(N, 1.) * (.5 + .5 * ao) + esp(R, .02) * (.05 + .9 * fr) * vis;
  } else if (t == 8) {
    vec3 X = refract(-v, N, .46), M = normalize(floor(X * 3.4 + N * 1.3) + .5 + N * .6); vec3 a = esp(reflect(X, M), .03), b = esp(normalize(M * .8 - v * .3 + X * .4), .05); float ch = pow(az(floor(X.xy * 5. + X.z * 3.) + floor(vO.xy * 9.)), 5.); c = esp(R, .0) * (.10 + .9 * fr) + mix(a, b, .5) * vec3(.80, .83, .88) * (.42 + ch * 2.4) + ch * .35 * luz(N, .5);
  } else {
    if (t == 10) { vec2 p = vO.xy * 5.2; p.x += step(.5, fract(p.y * .5)) * .5; vec2 f = fract(p) - .5; vec2 d = normalize(f + 1e-4); vec3 Tn = normalize(mat3(modelMatrix) * vec3(-d.y, d.x, 0.)); vec3 E = esp(normalize(R + Tn * .55), .2) + esp(normalize(R - Tn * .55), .2); c = al * E * .5 * (.72 + .3 * smoothstep(.62, .2, length(f))) * (.25 + .75 * ao); }
    else if (me > .5) { vec3 Fr = al + (1. - al) * fr * .9; vec3 E; if (t == 1) { vec3 a, b; marco(a, b); E = (esp(R, r) * 1.2 + esp(normalize(R + a * .34), r) + esp(normalize(R - a * .34), r)) / 3.2; } else E = esp(R, r); if (PROPIO > 0.) { float g = dot(E, vec3(.3, .55, .15)); E = mix(E, g * mix(vec3(1.), al, .7) * 1.25, .60 * (1. - smoothstep(.3, 1.4, g))) * (.62 + .38 * smoothstep(.02, .30, g)); } vec3 E2 = esp(normalize(R + N * .6), .4) * .42 + .012; if (PROPIO > 0.) E2 = mix(vec3(dot(E2, vec3(.3, .55, .15))), E2, .30) * PROPIO; E2 *= Fr * (.35 + .65 * ao); c = Fr * mix(E2, E, vis) * br * so * (.62 + .38 * ao); }
    else { float f0 = .042 + .10 * B.w; c = al * luz(N, 1.) * TAPADO * so + esp(R, r) * (f0 + (1. - f0) * fr * (1. - r)) * vis * (t == 3 ? .9 : 1.) * so; }
  }
  c *= uPieza[int(vQ)]; float l = dot(c, vec3(.28, .58, .14)); c = max(mix(vec3(l), c, uSat), 0.); float a = uAlfa; if (uEspejo > .5) a *= .42 * exp(vP.y * 2.6) * (.45 + .55 * pow(1. - abs(v.y), 2.)); gl_FragColor = vec4(revela(c) * a, a); }`;
const FV = `varying vec3 vP, vN, vO; varying vec4 vV; varying vec2 vU; flat varying float vM, vQ; uniform float uAlfa, uEspejo, uPieza[${PARTES}]; ${LUZ}
#ifdef TONO
#define REF .02
#define BASE .024
#else
#define REF .03
#define BASE .035
#endif
#ifdef TONO
// el estudio es una caja: cada punto ve las luces desde donde está, y el piso se oscurece bajo el producto
const vec3 MN = vec3(-1.68, 0., -1.60), MX = vec3(1.68, 1.895, 1.95), CE = vec3(0., .418, 0.);
vec3 esp(vec3 d, float r){ vec3 i = 1. / (d + 1e-5), m = max((MX - vP) * i, (MN - vP) * i), h = d * min(min(m.x, m.y), m.z) + vP; return luz(normalize(h - CE), r < .08 ? r * .5 : r) * mix(1., .22 + .78 * smoothstep(.1, 1.15, length(h.xz)), smoothstep(.3, .0, h.y)); }
#else
vec3 esp(vec3 d, float r){ return luz(d, r); }
#endif
void main(){ if (uEspejo > .5) discard; vec3 N = normalize(vN), v = normalize(cameraPosition - vP); if (dot(N, v) < 0.) N = -N; float f = BASE + .75 * pow(1. - max(dot(N, v), 0.), 5.); vec3 q = reflect(-v, N), e = min(esp(q, REF), vec3(3.2)); e = e * e / (e + .8); vec3 c = revela(e * f * vec3(1.05, 1.2, 1.55)); gl_FragColor = vec4(c * uAlfa * .9, f * .35 * uAlfa); }`;
const VS = `${VC} uniform vec4 uLug; uniform vec2 uSol; varying float vH; void main(){ vec3 p = (modelMatrix * vec4(lugar(), 1.)).xyz; vec2 q = (p.xz + uSol * max(p.y, 0.) - uLug.xy) / uLug.z; vH = exp(-max(p.y, 0.) * 16.); gl_Position = vec4(q.x, -q.y, 0., 1.); }`;
let cuero = null, nada = null; const blanco = () => { if (!nada) { nada = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); nada.needsUpdate = true; } return nada; };
export const COMUN = { tLuzA: { value: null }, tLuzB: { value: null }, uMez: { value: 0 }, uExp: { value: 1 }, uSat: { value: 1.05 }, uEspejo: { value: 0 }, uLug: { value: new T.Vector4(0, 0, 1, 0) }, uSol: { value: new T.Vector2(.25, -.2) } };
const geos = new Map(), texs = new Map(); export const textura = (u, o) => texs.get(u) || texs.set(u, traeTex(u, o)).get(u);
/** separa el cristal del resto para dibujarlo encima */
export function geo(id) { return geos.get(id) || geos.set(id, lee(`modelos/${id}.json`).then(d => { const g = d.geo, I = g.index.array, C = g.attributes.clase.array, a = [], b = []; for (let i = 0; i < I.length; i += 3) (C[I[i]] % 32 === 8 ? b : a).push(I[i], I[i + 1], I[i + 2]); const M = I.constructor, v = b.length ? g.clone() : null; if (v) { for (const k in g.attributes) v.setAttribute(k, g.attributes[k]); v.setIndex(new T.BufferAttribute(new M(b), 1)); v.boundingSphere = g.boundingSphere; } g.setIndex(new T.BufferAttribute(new M(a), 1)); return { g, v, caja: d.caja, pal: d.pal, pun: d.pun }; })).get(id); }
export async function pieza(id, { pal, esfera, rd = 1, pun, esc = [1, .5], lcdT = [1, 1], comun = COMUN, base = 1, ind = 0, estudio = false }) {
  const [G, te, tc, to] = await Promise.all([geo(id), esfera ? textura(`tex/${esfera}.webp`) : null, cuero ||= textura('tex/cuero.webp', { rep: true }).catch(() => blanco()), estudio ? traeTono() : null]), defines = to ? { TONO: 1 } : {};
  pal ||= G.pal; pun ||= G.pun?.length ? G.pun : null; const mat = [], pro = []; for (let i = 0; i < 24; i++) { const p = pal[i] || pal[0]; mat.push(new T.Vector4(...p.c, p.m ? 1 : 0)); pro.push(new T.Vector4(p.r ?? .1, TIPO[p.t || 'liso'], p.z || 0, p.w || 0)); }
  const u = { ...comun, uMat: { value: mat }, uPro: { value: pro }, tEsf: { value: te || blanco() }, tPan: { value: blanco() }, tCue: { value: tc }, uRd: { value: rd }, uAlfa: { value: 1 }, uInd: { value: ind }, uDes: { value: Array.from({ length: PARTES }, () => new T.Vector3()) }, uAng: { value: new Float32Array(PARTES) }, uPieza: { value: new Float32Array(PARTES).fill(1) }, uPun: { value: pun ? [...pun.map(p => new T.Vector4(...p, 0)), ...Array(3 - pun.length).fill().map(() => new T.Vector4(0, 0, 0, 0))] : [0, 1, 2].map(() => new T.Vector4()) }, uEsc: { value: new T.Vector2(...esc) }, uLcd: { value: new T.Vector2(...lcdT) } }; u.uPun.value[2].w = base; if (to) u.tTono = { value: to };
  const premul = { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }, g = new T.Group(), m = new T.Mesh(G.g, new T.ShaderMaterial({ defines, uniforms: u, vertexShader: V, fragmentShader: F, ...premul, transparent: false })); g.add(m); let c = null;
  if (G.v) { c = new T.Mesh(G.v, new T.ShaderMaterial({ defines, uniforms: u, vertexShader: V, fragmentShader: FV, ...premul, transparent: true, depthWrite: false })); c.renderOrder = 5; g.add(c); }
  const s = new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying float vH; void main(){ gl_FragColor = vec4(1., vH, 0., 1.); }', depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor }); g.traverse(o => { o.frustumCulled = false; }); return { g, m, c, u, sombra: s, caja: G.caja, pun };
}
/** pone los punteros en una hora (0 a 12, con decimales). base = primera parte móvil */
export function punteros(u, h, seg, base = 1) { const a = u.uAng.value; a[base] = -(h % 12) / 12 * Math.PI * 2; a[base + 1] = -(h % 1) * Math.PI * 2; a[base + 2] = -seg / 60 * Math.PI * 2; }
