// El reloj de la casa en vivo: un solo lienzo que usan la portada y el taller.
// Primero se dibuja el reloj en una textura; después se junta con el fondo, las letras y el barrido del minutero.
import * as T from './three.module.min.js';
import { pieza, punteros, traeLuz } from './materia.js';
import { CASA } from './acabados.js';
import { acota, mezcla, quieto } from './util.js';

const PARTES = 14, CAMPO = 26, LEJOS = 24, ALTO = 2 * LEJOS * Math.tan(CAMPO / 2 * Math.PI / 180); // alto visible, en unidades del reloj
export const PUN = [[.86, .22, .07], [1.24, .24, .05], [1.3, .36, .015]];

const MEZCLA = `
uniform sampler2D tR, tT, tN; uniform vec2 uR; uniform vec3 uC, uA[3], uB[3], uLu; uniform vec4 uTx; uniform float uOn, uBa, uFi, uGr, uPi, uRe, uSo; varying vec2 s;
vec4 bic(sampler2D t, vec2 u, float l){ vec2 z = vec2(textureSize(t, int(l))), p = u * z - .5, f = fract(p), q = 1. - f; p -= f; vec2 a = q * q * q / 6., d = f * f * f / 6., b = (4. - 6. * f * f + 3. * f * f * f) / 6., c = 1. - a - b - d, g = a + b, h = c + d, i = (p + b / g - .5) / z, j = (p + d / h + 1.5) / z;
  return g.y * (g.x * textureLod(t, i, l) + h.x * textureLod(t, vec2(j.x, i.y), l)) + h.y * (g.x * textureLod(t, vec2(i.x, j.y), l) + h.x * textureLod(t, j, l)); }
float haz(float a, float c, float k){ float q = cos(a - c); return pow(q * q, k); }
void main(){
  // en el taller el fondo es la foto de la mesa: aquí solo van el reloj, su sombra y su brillo
  if (uSo > .5) { vec4 w = texture2D(tR, s), b1 = bic(tR, s, 3.), b2 = bic(tR, s, 5.); vec3 g = max(b1.rgb - b1.a * .56, 0.) * .45 + max(b2.rgb - b2.a * .42, 0.) * .45; float so = bic(tR, s + vec2(-.012, .024), 3.).a * .40 + bic(tR, s + vec2(-.030, .058), 5.).a * .60; float al = w.a + (1. - w.a) * .74 * smoothstep(0., 1., so) * uRe; gl_FragColor = vec4(w.rgb + g * (1. - w.rgb * .6), al) * (1. - uFi); return; }
  vec2 x = s * uR, p = x - uC.xy; float d = length(p), r = d / uR.y, an = atan(p.y, p.x), t = an * .15915494;
  // rayas finas que salen del centro, como el cepillado de una esfera
  float lod = max(log2(3072. / (6.2832 * max(d, 1.))), 0.), st = textureLod(tN, vec2(t * 6., r * .020), lod).r - .5, s2 = textureLod(tN, vec2(t * 2., r * .009 + .37), max(lod - 1.6, 0.)).g - .5; st = st * .75 + s2 * .85;
  float on = smoothstep(uOn, uOn - .10, r), bo = exp(-pow((r - uOn) * 16., 2.)) * step(.001, uOn) * step(uOn, 1.9);
  vec3 a0 = mix(uA[0], uB[0], on), a1 = mix(uA[1], uB[1], on), a2 = mix(uA[2], uB[2], on);
  float h = haz(an, uLu.x, 4.) * .22 + haz(an, uLu.x + .06, 34.) * .50 + haz(an, uLu.x - .10, 190.) * .42 + haz(an, uLu.y, 12.) * .16 + haz(an, uLu.y + .12, 90.) * .26;
  vec3 c = mix(a2, a1, exp(-r * r * 1.7) * .97 + .03) * (1. + st * .45); c += a0 * h * (1. + st * 1.15) * (exp(-r * 1.9) * .62 + .035) + a0 * exp(-r * r * 9.) * .07; c += a0 * bo * .55;
  // pista de minutos grabada, enorme, alrededor del reloj
  float px = 1. / uR.y, ri = uPi, mi = abs(fract(an * 9.5493 + .5) - .5) / 9.5493 * r, ho = abs(fract(an * 1.90986 + .5) - .5) / 1.90986 * r; float an1 = smoothstep(px * 1.4, 0., abs(r - ri)) + smoothstep(px * 1.4, 0., abs(r - ri - .036)); float ra = smoothstep(px * 1.3, 0., mi - px * .4) * step(ri + .008, r) * step(r, ri + .028), pa = smoothstep(px * 1.6, 0., ho - .0045) * step(ri - .05, r) * step(r, ri + .036); float re = haz(an, uLu.x + .3, 10.) + haz(an, uLu.y, 20.) * .6 + .10;
  c += (an1 * .55 + ra * .8) * a0 * re * uGr; c = mix(c, a0 * (.22 + re * 1.5), pa * .8 * uGr);
  // sombra del reloj sobre el fondo
  float so = bic(tR, s + vec2(-.012, .030), 4.).a * .45 + bic(tR, s + vec2(-.026, .060), 6.).a * .55; c *= 1. - .78 * smoothstep(0., 1., so) * uRe;
  // letras: las grandes y las escritas a mano, como piezas de metal puestas sobre la esfera
  vec2 u1 = vec2(s.x, s.y - uTx.y), u2 = vec2(s.x, s.y - uTx.w); vec4 m1 = texture2D(tT, u1), m2 = texture2D(tT, u2); float sa = bic(tT, u1 + vec2(-.002, .006), 3.).r * uTx.x, sb = max(bic(tT, u1 + vec2(-.0015, .004), 2.).g * uTx.x, 0.), sc = bic(tT, u2 + vec2(-.002, .006), 3.).b * uTx.z;
  vec2 e = vec2(1.2, -1.2) / uR; float bi = texture2D(tT, u1 - e).r - texture2D(tT, u1 + e).r, bs = texture2D(tT, u1 - e).g - texture2D(tT, u1 + e).g, bd = texture2D(tT, u2 - e).b - texture2D(tT, u2 + e).b; float fo = haz(an, uLu.x + .05, 5.) * .55 + haz(an, uLu.x - .03, 90.) * .9 + haz(an, uLu.y, 24.) * .45;
  vec3 cr = vec3(.90, .77, .58), or = vec3(.88, .56, .20); c *= 1. - .62 * max(sa, sc); c = mix(c, cr * (.70 + fo * .60) + bi * .34, m1.r * uTx.x); c = mix(c, cr * (.30 + fo * .95) + bd * .30, m2.b * uTx.z * .92); c *= 1. - .70 * sb * (1. - m1.g); c = mix(c, or * (.72 + fo * 1.7) + bs * .35, m1.g * uTx.x);
  c *= 1. - .30 * smoothstep(.45, 1.15, length((s - .5) * vec2(1.25, 1.05)));
  c = pow(max(c, 0.), vec3(1. / 2.2)); c = c * (1. + .0) ;
  vec4 w = texture2D(tR, s); vec4 b1 = bic(tR, s, 3.), b2 = bic(tR, s, 5.); c = c * (1. - w.a) + w.rgb; vec3 gl = max(b1.rgb - b1.a * .56, 0.) * .55 + max(b2.rgb - b2.a * .42, 0.) * .60; c += gl * (1. - c * .6);
  c += (texture2D(tN, x / 512. + uLu.z).b - .5) * .022; float al = 1.;
  // el minutero abre la página: detrás de él queda la vitrina
  if (uBa > .0001) { float g = atan(p.x, p.y); g = g < 0. ? g + 6.28318 : g; float l = d * cos(g - uBa), k = d * sin(g - uBa), an2 = uC.z * .0625 * clamp(1. - (l / uC.z - .12) / 1.24, 0., 1.), q = l > 0. ? smoothstep(-.4, 1.2, -k - an2) : 1.; float ab = g < uBa ? q : 0.; if (p.y > 0. && g < 1.5708) ab *= smoothstep(-.5, .8, p.x);
    ab *= smoothstep(uC.z * .080, uC.z * .080 + 1.5, d); float lejos = l > 0. ? max(-k - an2, 0.) : 9999.; float som = .62 * exp(-lejos / (uR.y * .045)) + .40 * exp(-max(p.x, 0.) / (uR.y * .03)) * step(0., p.y) * step(g, 1.5708); som = min(som, .75);
    float ray = exp(-abs(k) * 1.1) * step(uC.z * 1.30, l) + exp(-abs(k) * .09) * .20 * step(0., l); c += vec3(1., .80, .48) * ray * (1. - ab); vec3 cl = vec3(1., .82, .52) * exp(-abs(k) * 1.0) * step(uC.z * 1.30, l); c = mix(c, cl, ab); al = mix(1., som, ab); }
  al *= 1. - uFi; c *= 1. - uFi; gl_FragColor = vec4(c, al);
}`;

/** textura de ruido: rayas finas (r), gruesas (g) y grano (b) */
function ruido() { const N = 512, d = new Uint8Array(N * N * 4); for (let i = 0; i < d.length; i += 4) { d[i] = Math.random() * 256; d[i + 1] = Math.random() * 256; d[i + 2] = Math.random() * 256; d[i + 3] = 255; } const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }

export async function escenario(lienzo) {
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', stencil: false, depth: false });
  r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false; r.setClearColor(0, 0);
  const comun = { tLuzA: { value: null }, tLuzB: { value: null }, uMez: { value: 0 }, uExp: { value: 1.05 }, uSat: { value: 1.06 }, uEspejo: { value: 0 }, uLug: { value: new T.Vector4() }, uSol: { value: new T.Vector2() } };
  const esc = new T.Scene(), cam = new T.PerspectiveCamera(CAMPO, 1, 4, 60), grupo = new T.Group(); cam.position.z = LEJOS; esc.add(grupo);
  const v3 = () => [0, 1, 2].map(() => new T.Vector3()), u = { tR: { value: null }, tT: { value: null }, tN: { value: ruido() }, uR: { value: new T.Vector2(1, 1) }, uC: { value: new T.Vector3() }, uA: { value: v3() }, uB: { value: v3() }, uLu: { value: new T.Vector3() }, uTx: { value: new T.Vector4() }, uOn: { value: 0 }, uBa: { value: 0 }, uFi: { value: 0 }, uGr: { value: 1 }, uPi: { value: .8 }, uRe: { value: 1 }, uSo: { value: 0 } };
  const escF = new T.Scene(), camF = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), plano = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'varying vec2 s; void main(){ s = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: MEZCLA })); plano.frustumCulled = false; escF.add(plano);
  // --- tamaño y nitidez: se adapta sola si el equipo no alcanza ---
  let W = 0, H = 0, q = 1, calidad = 1, RT = null, ventana = null, lentos = 0;
  function mide(caja) {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return false; const cel = w < 820, tope = (cel ? 1.25e6 : 2.1e6) * calidad, k = Math.min(devicePixelRatio || 1, cel ? 2 : 1.6, Math.sqrt(tope / (w * h)));
    if (w === W && h === H && Math.abs(k - q) < .001) return true; W = w; H = h; q = k; r.setPixelRatio(q); r.setSize(W, H, false); const a = lienzo.width, b = lienzo.height; RT?.dispose(); RT = new T.WebGLRenderTarget(a, b, { samples: calidad > .7 ? 4 : 2, type: T.UnsignedByteType, depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); u.tR.value = RT.texture; u.uR.value.set(a, b); cam.aspect = W / H; cam.updateProjectionMatrix(); ventana?.(); return true;
  }
  /** lleva el lienzo a otra parte de la página: la portada y el taller comparten el mismo reloj */
  function muda(lugar) { if (lienzo.parentNode === lugar) return; lugar.append(lienzo); W = 0; }
  /** vigila el ritmo: si varios cuadros seguidos salen lentos, baja la resolución */
  function ritmo(dt) { if (dt > 46 && dt < 260) { if (++lentos > 22 && calidad > .34) { calidad *= .74; lentos = 0; W = 0; } } else lentos = Math.max(0, lentos - .4); }
  // --- terminaciones ---
  const luces = new Map(), luz = n => { if (!luces.has(n)) luces.set(n, traeLuz(n)); return luces.get(n); }; let P = [], actual = null, cambio = null;
  const pone = (pal, k = 1, pal2 = pal) => { for (const o of P) for (let i = 0; i < 24; i++) { const a = pal[i] || pal[0], b = pal2[i] || pal2[0], m = o.u.uMat.value[i], n = o.u.uPro.value[i]; m.set(mezcla(a.c[0], b.c[0], k), mezcla(a.c[1], b.c[1], k), mezcla(a.c[2], b.c[2], k), b.m ? 1 : 0); n.x = mezcla(a.r, b.r, k); } };
  const colores = (d, f) => f.forEach((c, i) => d.value[i].set(...c));
  async function viste(id, ya) {
    const c = CASA[id], t = await luz(c.luz); if (!actual || ya || quieto.matches) { actual = c; cambio = null; comun.tLuzA.value = comun.tLuzB.value = t; comun.uMez.value = 0; colores(u.uA, c.fondo); colores(u.uB, c.fondo); u.uOn.value = 0; pone(c.pal); return; }
    if (cambio) { colores(u.uA, cambio.c.fondo); comun.tLuzA.value = cambio.t; actual = cambio.c; } cambio = { c, t, k: 0 }; comun.tLuzB.value = t; colores(u.uB, c.fondo);
  }
  function avanza(dt) { if (!cambio) return false; cambio.k = Math.min(1, cambio.k + dt / 1150); const k = cambio.k, e = 1 - (1 - k) ** 3; u.uOn.value = e * 1.9; const m = acota(k * 2.6); comun.uMez.value = m * m * (3 - 2 * m); pone(actual.pal, comun.uMez.value, cambio.c.pal); if (k === 1) { const c = cambio.c; comun.tLuzA.value = cambio.t; comun.uMez.value = 0; actual = c; cambio = null; colores(u.uA, c.fondo); u.uOn.value = 0; pone(c.pal); } return true; }
  // --- letras: se copian del texto real de la página, con su misma posición y tamaño ---
  const hoja = document.createElement('canvas'); let tTex = null;
  function letras(L) {
    if (!W) return; const k = Math.min(q, 1.5); hoja.width = Math.round(W * k); hoja.height = Math.round(H * k); const x = hoja.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, hoja.width, hoja.height); x.globalCompositeOperation = 'lighter'; x.textBaseline = 'alphabetic';
    for (const { t, x: a, y, f, c } of L) { x.font = f(k); x.fillStyle = c; x.fillText(t, a * k, y * k + x.measureText(t).fontBoundingBoxAscent); }
    tTex?.dispose(); tTex = new T.CanvasTexture(hoja); tTex.generateMipmaps = true; tTex.minFilter = T.LinearMipmapLinearFilter; tTex.anisotropy = 2; u.tT.value = tTex;
  }
  // --- dibujo ---
  const eje = new T.Vector3();
  /** e: dónde está el reloj, cuánto está desarmado y qué hora marca */
  function dibuja(e) {
    const VX = ALTO * W / H; grupo.position.set((e.x - .5) * VX, (.5 - e.y) * ALTO, e.z || 0); grupo.rotation.set(e.rx, e.ry, e.rz, 'XYZ'); grupo.scale.setScalar(e.s);
    for (const o of P) { const D = o.u.uDes.value; for (let i = 0; i < PARTES; i++) D[i].set(...e.des[i]); const a = o.u.uAng.value; a[11] = -e.hora / 12 * Math.PI * 2; a[12] = -e.min / 60 * Math.PI * 2; a[13] = -e.seg / 60 * Math.PI * 2; o.u.uPieza.value.set(e.brillo); o.u.uPun.value[0].x = e.des[11][2] - e.des[3][2] > .03 ? 0 : PUN[0][0]; if (o.dentro) o.g.visible = e.dentro; }
    r.setRenderTarget(RT); r.clear(); r.render(esc, cam); r.setRenderTarget(null);
    // centro de la esfera en la pantalla, para el brillo de sol y el barrido
    eje.set(0, 0, .19).applyMatrix4(grupo.matrixWorld).project(cam); const pr = LEJOS / (LEJOS - (e.z || 0) - .19 * e.s); u.uC.value.set((eje.x * .5 + .5) * lienzo.width, (eje.y * .5 + .5) * lienzo.height, lienzo.height / ALTO * e.s * pr);
    u.uLu.value.set(e.luz, e.luz + 1.42 + Math.sin(e.luz * 1.7) * .1, e.grano); u.uTx.value.set(e.a1, e.y1, e.a2, e.y2); u.uBa.value = e.barre; u.uFi.value = e.fin; u.uGr.value = e.pista; u.uPi.value = e.radio; u.uRe.value = e.sombra; u.uSo.value = e.solo ? 1 : 0; r.clear(); r.render(escF, camF);
  }
  async function trae(id) { const o = await pieza(id, { pal: CASA.oro.pal, pun: PUN, esc: [.7, .55], comun, base: 11, ind: 1 }); o.dentro = id === 'maquina'; P.push(o); if (actual) pone(actual.pal); grupo.add(o.g); await r.compileAsync(esc, cam).catch(() => 0); }
  return { r, mide, muda, ritmo, viste, avanza, letras, dibuja, trae, lienzo, luz, alMedir: f => { ventana = f; }, get ancho() { return W; }, get alto() { return H; }, get listo() { return P.length > 0 && !!comun.tLuzA.value; }, get entero() { return P.length > 1 && !!comun.tLuzA.value; } };
}
export { punteros };
