// El estudio en vivo: repite la cámara, la luz y la pose de cada foto, así el producto "despierta" sin saltos.
// Solo dibuja cuando algo cambia: mientras nadie lo toca no gasta nada.
import * as T from './three.module.min.js';
import { COMUN, pieza, punteros, traeLuz } from './materia.js';
import { PRODUCTOS } from './datos.js';
const G = Math.PI / 180, U = 1 / 4.4, PISO = .66, TAN = .18; // TAN: media altura de la foto vista por el lente de 100 mm
// exposición, color y hacia dónde cae la sombra en cada mundo (medido contra las fotos)
export const LUCES = { grafito: [1.04, 1.05], noche: [1.06, 1.08], vino: [1.08, 1.08], miel: [1.08, 1.05], botella: [1.08, 1.06], crema: [1.05, 1.05] };
let R = null, max = [0, 0]; const cam = new T.PerspectiveCamera(20, 1, .5, 12), luces = new Map(), hechas = new Map();
cam.position.set(0, (5 - PISO) * U, 17.5 * U); cam.lookAt(0, (2.55 - PISO) * U, 0);
export const hayWebgl = () => { try { return 'DecompressionStream' in window && 'createImageBitmap' in window && !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
export const luzDe = m => luces.get(m) || luces.set(m, traeLuz(m)).get(m);
export const hora = () => { const d = new Date(); return { h: d.getHours() % 12 + d.getMinutes() / 60 + d.getSeconds() / 3600, s: d.getSeconds() }; };
/** prende el motor sobre un lienzo de la página */
export function motor(lienzo) {
  if (R) return R; R = new T.WebGLRenderer({ canvas: lienzo || document.createElement('canvas'), antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', stencil: false }); R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false; R.setClearColor(0, 0); R.setPixelRatio(1);
  R.somRT = new T.WebGLRenderTarget(256, 256, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); R.nivel = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); R.esc = new T.Scene(); R.escP = new T.Scene();
  // sombra de contacto sobre la tarima redonda
  R.piso = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { t: { value: R.somRT.texture }, f: { value: 1 }, k: { value: 1 } }, vertexShader: 'varying vec2 v; varying vec3 q; void main(){ v = uv; vec4 p = modelMatrix * vec4(position, 1.); q = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: 'uniform sampler2D t; uniform float f; varying vec2 v; varying vec3 q; vec2 n(vec2 p, float l){ float r = exp2(l) / 256.; vec2 s = textureLod(t, p, l).rg * 2.; for (int i = 0; i < 8; i++){ float a = float(i) * .785 + .3; s += textureLod(t, p + vec2(cos(a), sin(a)) * r * 1.1, l).rg; } return s / 10.; } void main(){ vec2 A = n(v, 1.6), B = n(v, 3.2); float a = A.r * .14 + B.r * .32 + n(v, 4.6).r * .34; a = 1. - (1. - a) * (1. - min(A.g * .75 + B.g * .5, .9)); a = min(a, .92) * smoothstep(.672, .655, length(q.xz)) * f; gl_FragColor = vec4(vec3(.008, .005, .004) * a, a); }' })); R.piso.frustumCulled = false; R.escP.add(R.piso); return R;
}
// --- pantalla digital: la hora se dibuja con segmentos ---
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
function digito(x, n, X, Y, w, h, g) { const y = h / 2, t = g / 2, S = { a: [0, 0, 1, 0], d: [0, h, 1, 0], g: [0, y, 1, 0], f: [0, 0, 0, 1], e: [0, y, 0, 1], b: [w, 0, 0, 1], c: [w, y, 0, 1] }; for (const s of SEG[n]) { const [a, b, dx] = S[s], l = dx ? w : y, m = g * .12; x.save(); x.translate(X + a - b * .06, Y + b); if (!dx) x.transform(0, 1, 1, -.06, 0, 0); x.beginPath(); x.moveTo(m, 0); x.lineTo(m + t, -t); x.lineTo(l - m - t, -t); x.lineTo(l - m, 0); x.lineTo(l - m - t, t); x.lineTo(m + t, t); x.fill(); x.restore(); } }
const pant = {}; function pantalla(tipo) {
  const d = new Date(), k = tipo + d.getSeconds() + '-' + d.getMinutes(), p = pant[tipo] ||= (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.colorSpace = T.NoColorSpace; return { c, t }; })(); if (p.k === k) return p.t; p.k = k;
  const x = p.c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff'; x.textBaseline = 'middle'; const D = ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SA'][d.getDay()], dd = v => [Math.floor(v / 10), v % 10], [h1, h2] = dd(d.getHours()), [m1, m2] = dd(d.getMinutes()), [s1, s2] = dd(d.getSeconds()), F = (t, n) => { x.font = `700 ${t}px Hanken, sans-serif`; x.fillText(D, ...n); };
  if (tipo === 'casio') { F(58, [178, 48]); const [a, b] = dd(d.getDate()); if (a) digito(x, a, 388, 24, 26, 48, 9); digito(x, b, 432, 24, 26, 48, 9); if (h1) digito(x, h1, 34, 102, 56, 118, 17); digito(x, h2, 116, 102, 56, 118, 17); x.fillRect(196, 132, 15, 17); x.fillRect(192, 178, 15, 17); digito(x, m1, 236, 102, 56, 118, 17); digito(x, m2, 318, 102, 56, 118, 17); digito(x, s1, 400, 142, 34, 78, 12); digito(x, s2, 452, 142, 34, 78, 12); }
  else { F(92, [40, 132]); if (h1) digito(x, h1, 210, 70, 48, 116, 16); digito(x, h2, 280, 70, 48, 116, 16); x.fillRect(346, 100, 13, 14); x.fillRect(343, 146, 13, 14); digito(x, m1, 376, 70, 48, 116, 16); digito(x, m2, 446, 70, 48, 116, 16); }
  p.t.needsUpdate = true; return p.t;
}
/** trae un producto con su color, en la misma pose y tamaño que en la foto */
export function trae(id, color = 0) {
  const k = `${id}/${color}`; if (hechas.has(k)) return hechas.get(k); const p = PRODUCTOS.find(q => q.id === id), c = p.colores[color] || p.colores[0];
  const h = (async () => {
    motor(); const [o, luz] = await Promise.all([pieza(p.modelo, { pal: c.pal, esfera: c.esfera, rd: p.rd, pun: p.pun, esc: p.esc || [.6, .6], lcdT: p.lcdT, estudio: true }), luzDe(p.mundo)]), pos = o.m.geometry.attributes.position, m = new T.Matrix4().makeRotationY(p.giro * G).multiply(new T.Matrix4().makeRotationX(-p.incl * G)).multiply(new T.Matrix4().makeRotationZ(p.ladeo * G)), v = new T.Vector3(), a = new T.Vector3(1e9, 1e9, 1e9), b = a.clone().negate();
    for (let i = 0; i < pos.count; i += 2) { v.fromBufferAttribute(pos, i).applyMatrix4(m); a.min(v); b.max(v); }
    const e = Math.min(p.alto / (b.y - a.y), p.ancho / (b.x - a.x)) * U; o.base = new T.Matrix4().makeTranslation(-e * (a.x + b.x) / 2, -e * a.y, -e * (a.z + b.z) / 2).multiply(new T.Matrix4().makeScale(e, e, e)).multiply(m); o.p = p; o.luz = luz; o.g.matrixAutoUpdate = false; o.lcd = p.lcd; return o;
  })(); hechas.set(k, h); h.catch(() => hechas.delete(k)); return h;
}
const giraY = new T.Matrix4();
/**
 * dibuja el producto. f: alto que tendría la foto completa, cx y cy: dónde cae su centro (todo en píxeles del lienzo)
 */
function pinta(o, { w, h, f, cx, cy, giro = 0, t = hora(), destino = null }) {
  const r = R, [ex, sa] = LUCES[o.p.mundo]; COMUN.tLuzA.value = COMUN.tLuzB.value = o.luz; COMUN.uMez.value = 0; COMUN.uExp.value = ex; COMUN.uSat.value = sa; COMUN.uSol.value.set(.14, .22); COMUN.uEspejo.value = 0;
  cam.fov = 2 * Math.atan(TAN * h / f) / G; cam.aspect = w / h; cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h); cam.updateMatrixWorld();
  o.g.matrix.multiplyMatrices(giraY.makeRotationY(giro), o.base); o.g.matrixWorldNeedsUpdate = true; if (o.p.pun && !o.p.fijo) punteros(o.u, t.h, t.s); if (o.lcd) o.u.tPan.value = pantalla(o.lcd);
  r.esc.clear(); r.esc.add(o.g); const rad = 1.1, mat = o.m.material; COMUN.uLug.value.set(0, 0, rad, 0); r.setRenderTarget(r.somRT); r.clear(); o.m.material = o.sombra; if (o.c) o.c.visible = false; r.render(r.esc, r.nivel); o.m.material = mat; if (o.c) o.c.visible = true;
  r.setRenderTarget(destino); r.clear(); r.piso.scale.set(rad, 1, rad); r.piso.updateMatrixWorld(); r.render(r.escP, cam); r.clearDepth(); r.render(r.esc, cam); r.setRenderTarget(null); r.esc.clear();
}
// solo los últimos ocho productos quedan en la memoria del video; el resto vuelve a subir si se abre de nuevo
const usados = []; const usa = o => { const i = usados.indexOf(o); if (i === 0) return; if (i > 0) usados.splice(i, 1); usados.unshift(o); if (usados.length > 8) { const v = usados.pop(); if (!usados.some(q => q.p.modelo === v.p.modelo)) { v.m.geometry.dispose(); v.c?.geometry.dispose(); v.u.tEsf.value.dispose(); } } };
/** dibuja en el lienzo de la página, a su tamaño */
export function dibuja(o, op) { usa(o); if (max[0] !== op.w || max[1] !== op.h) { max = [op.w, op.h]; R.setSize(op.w, op.h, false); } pinta(o, op); }
/** deja listos los materiales para que el primer giro no se trabe */
export async function calienta(o) { motor(); R.esc.add(o.g); await R.compileAsync(R.esc, cam).catch(() => 0); R.esc.clear(); }
// --- foto chica de un color que no está fotografiado, para la lista del estuche ---
const minis = new Map(), QUIETA = { h: 10.155, s: 36 }; let turno = Promise.resolve();
export function miniatura(id, color) {
  const k = `${id}/${color}`; if (!minis.has(k)) minis.set(k, turno = turno.catch(() => 0).then(async () => {
    const o = await trae(id, color), w = 192, h = 240, rt = new T.WebGLRenderTarget(w, h, { samples: 4, depthBuffer: true }), d = new Uint8Array(w * h * 4); pinta(o, { w, h, f: h, cx: w / 2, cy: h / 2, t: QUIETA, destino: rt }); await R.readRenderTargetPixelsAsync(rt, 0, 0, w, h, d); rt.dispose();
    const c = document.createElement('canvas'), x = c.getContext('2d'), im = new ImageData(w, h); c.width = w; c.height = h; for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const a = ((h - 1 - y) * w + i) * 4, b = (y * w + i) * 4, q = d[a + 3] || 1; im.data[b] = Math.min(255, d[a] * 255 / q); im.data[b + 1] = Math.min(255, d[a + 1] * 255 / q); im.data[b + 2] = Math.min(255, d[a + 2] * 255 / q); im.data[b + 3] = d[a + 3]; } x.putImageData(im, 0, 0); return c.toDataURL('image/webp', .9);
  })); return minis.get(k);
}
