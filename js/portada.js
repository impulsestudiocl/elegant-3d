// La portada: el reloj parte desarmado, se arma al bajar, se pone en hora y su minutero abre la vitrina.
// No hay 3D en vivo: son fotos hechas en Blender (carpeta cuadros/) dibujadas en un lienzo simple. Por eso no se pega.
import { $, acota, mezcla, nodo, quieto, suave } from './util.js';
import { libro } from './libro.js';

const TAU = Math.PI * 2, CUADROS = 56, FIN = .655, ALTO = 11.082;    // FIN: en qué punto del recorrido el reloj ya está armado. ALTO: medidas del reloj que caben en la pantalla
export const PASOS = [.38, .46, .66, .82, .98], ARMADO = [.03, .54];  // cuándo se nombra cada parte: máquina, pila, esfera, vidrio, correa
const ABRE = .835, ABIERTA = .985, HORA_FOTO = [10, 8.5, 34], ARRIBA = -470;   // la hora que marca el reloj en las fotos, y a qué altura del eje parte la foto de cada puntero
export const TERMINACIONES = {
  oro: ['Dorado', 'linear-gradient(140deg,#ffe9b4,#c98a35 48%,#7d4c14 62%,#f3c878)'], acero: ['Plateado', 'linear-gradient(140deg,#ffffff,#a9b0bb 48%,#5a6472 62%,#eef2f7)'], negro: ['Negro', 'linear-gradient(140deg,#5a5a60,#17171a 48%,#000 62%,#3c3c42)'],
};

/** curva suave que pasa por varios puntos [p, valor] sin pasarse de largo */
function pista(K) {
  const n = K.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0])); m.push(0); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(0);
  return p => { if (p <= K[0][0]) return K[0][1]; if (p >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (p > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (p - K[i][0]) / h, a = t * t * (3 - 2 * t); return K[i][1] * (1 - a) + K[i + 1][1] * a + h * (t * (1 - t) ** 2 * m[i] - t * t * (1 - t) * m[i + 1]); };
}
// dónde va el reloj y qué tan grande, en pantalla ancha y en celular
const PC = { modo: 'pc', foto: [1100, 880], x: pista([[0, .69], [.30, .67], [.52, .625], [.64, .5], [1, .5]]), y: pista([[0, .525], [.34, .535], [.64, .515], [.80, .5], [1, .5]]), s: pista([[0, 1.05], [.34, 1.22], [.56, 1.62], [.70, 1.66], [.82, 4.05], [1, 4.05]]), rayos: 1 };
const CEL = { modo: 'cel', foto: [600, 960], x: pista([[0, .52], [.4, .5], [1, .5]]), y: pista([[0, .552], [.34, .52], [.60, .455], [.70, .455], [.83, .5], [1, .5]]), s: pista([[0, .55], [.34, .74], [.60, .98], [.70, 1], [.82, 2.9], [1, 2.9]]), rayos: .58 };

const foto = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return createImageBitmap(await r.blob()); };

export function portada({ caja, seccion, alPaso }) {
  const lienzo = $('#reloj', caja), x = lienzo.getContext('2d'), marco = $('.reloj', caja), fondo = $('.rayos', caja), vertical = matchMedia('(max-width: 819px) and (max-aspect-ratio: 5/4), (max-aspect-ratio: 1/1)');
  let C = vertical.matches ? CEL : PC, tinte = 'oro', L = null, piezas = null, inicio = $('img', marco), rayo = $('img', fondo);
  const fija = document.createElement('canvas'); let W = 0, H = 0, q = 1, p = -1, meta = 0, cuadro = 0, antes = 0, visible = false, sucio = true, empujado = 0, mx = 0, qx = 0; const t0 = performance.now();

  // ───── bajar las fotos ─────
  const pide = () => { if (!cuadro && visible) { antes ||= performance.now(); cuadro = requestAnimationFrame(anda); } }, toca = () => { sucio = true; pide(); };
  function carga() {
    L?.cierra(); const mio = L = libro(`cuadros/${tinte}-${C.modo}.json`, CUADROS); L.alLlegar(toca); L.trae().then(toca).catch(e => console.warn('No llegaron los cuadros', e));
    const k = tinte; Promise.all(['caja', 'hora', 'min', 'seg'].map(n => foto(`cuadros/${k}-${n}.webp`))).then(([caja, hora, min, seg]) => { if (mio === L || k === tinte) { piezas = { caja, hora, min, seg, sombras: [hora, min].map(sombra) }; toca(); } }).catch(e => console.warn('No llegó el reloj de frente', e));
  }
  /** la sombra de un puntero: su misma forma, negra y borrosa. Se hace una sola vez */
  function sombra(b) { const c = document.createElement('canvas'), chico = document.createElement('canvas'), m = 24, w = c.width = b.width + m * 2, h = c.height = b.height + m * 2; chico.width = Math.ceil(w / 12); chico.height = Math.ceil(h / 12); const z = chico.getContext('2d'), y = c.getContext('2d'); z.imageSmoothingQuality = y.imageSmoothingQuality = 'high'; z.drawImage(b, m / 12, m / 12, b.width / 12, b.height / 12); y.drawImage(chico, 0, 0, w, h); /* achicar y agrandar difumina igual en todos los navegadores */ y.globalCompositeOperation = 'source-in'; y.fillStyle = '#000'; y.fillRect(0, 0, c.width, c.height); c.margen = m; return c; }

  // ───── medidas ─────
  function mide() {
    const w = caja.clientWidth, h = caja.clientHeight, cel = vertical.matches, k = Math.min(devicePixelRatio || 1, cel ? 2 : 1.5, Math.sqrt((cel ? 1.0e6 : 1.9e6) / (w * h))); if (w === W && h === H && k === q || !w) return; W = w; H = h; q = k; lienzo.width = Math.round(w * k); lienzo.height = Math.round(h * k); sucio = true;
    const n = cel ? CEL : PC; if (n !== C) { C = n; if (L) { carga(); pinta('cambia'); } }
  }
  const leer = () => { const a = seccion.offsetHeight - caja.offsetHeight; meta = a > 0 ? acota(-seccion.getBoundingClientRect().top / a) : 0; if (p < 0) p = meta; };

  // ───── cada cuadro ─────
  function anda(t) {
    cuadro = 0; if (!visible) return; const dt = Math.min(t - antes, 200); antes = t; mide(); leer(); const era = p;
    p = quieto.matches ? meta : mezcla(p, meta, 1 - Math.exp(-dt / 80)); if (Math.abs(meta - p) < .0004) p = meta; qx += (mx - qx) * (1 - Math.exp(-dt / 260));
    if (p !== era || sucio) { alPaso(p); pinta(); } else if (p < .08) pinta('flota');
    if (p !== meta || p < .08 && !quieto.matches) pide(); else antes = 0;
  }
  function lugar() {
    const s = quieto.matches ? 0 : (performance.now() - t0) / 1000, vivo = 1 - suave(.02, .10, p), bajo = C === CEL ? acota((770 - H) / 130) * (1 - suave(.08, .40, p)) : 0;   // celular corto: más chico y más abajo, para no tapar el texto
    return { cx: (C.x(p) + bajo * .03) * W + qx * 14 * vivo, cy: (C.y(p) + bajo * .042) * H + Math.sin(s * .9) * H * .007 * vivo, e: 1 - bajo * .17, giro: Math.min(p, ABRE - .008) * 1.5 + Math.sin(s * .22) * .07 * vivo };
  }
  function pinta(que) {
    if (!W) return; const { cx, cy, e, giro } = lugar(), [fw, fh] = C.foto, ah = H * e, aw = ah * fw / fh, barre = p >= ABRE - .008, crece = 1 + suave(.66, .82, p) * .9;
    const lejos = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)), er = Math.max(3 * H * C.rayos, lejos * 2.04) * crece;
    if (!barre) for (const i of fondo.children) i.style.transform = `translate(${cx - 800}px, ${cy - 800}px) scale(${er / 1600}) rotate(${giro}rad)`;
    const reposo = p < .0015 || !L?.listo; if (reposo) for (const i of marco.querySelectorAll('img')) if (i.naturalWidth) i.style.transform = `translate(${cx - aw / 2}px, ${cy - ah / 2}px) scale(${aw / i.naturalWidth})`;
    caja.classList.toggle('anda', !reposo); caja.classList.toggle('barre', barre && !reposo); if (reposo || que === 'flota' && p < .0015) { sucio = !L?.listo && p > .0015; return; }
    sucio = false; x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, W, H); const b = quieto.matches ? 0 : acota((p - ABRE) / (ABIERTA - ABRE)), sale = quieto.matches ? suave(.80, .92, p) : suave(ABIERTA, 1, p); if (p >= 1) return;
    x.globalAlpha = quieto.matches ? 1 - sale : 1;
    if (b < 1) {
      // mientras el minutero barre, el reloj no se mueve: el fondo y la caja se dibujan una vez y se reutilizan
      if (barre && piezas) { const clave = [tinte, C.modo, lienzo.width, lienzo.height, rayo.src].join(); if (fija.clave !== clave) { fija.clave = clave; fija.width = lienzo.width; fija.height = lienzo.height; const y = fija.getContext('2d', { alpha: false }), l = 1700 * medida(e); y.setTransform(q, 0, 0, q, cx * q, cy * q); y.rotate(giro); y.drawImage(rayo, -er / 2, -er / 2, er, er); y.rotate(-giro); y.drawImage(piezas.caja, -l / 2, -l / 2, l, l); } x.drawImage(fija, 0, 0, W, H); losPunteros(cx, cy, medida(e), b); }
      else if (barre) { x.save(); x.translate(cx, cy); x.rotate(giro); x.drawImage(rayo, -er / 2, -er / 2, er, er); x.restore(); }
      const f = barre ? null : L.cuadro(p / FIN * (CUADROS - 1)), k = p > FIN ? C.s(p) / C.s(FIN) : 1; if (f && k < 2.2) x.drawImage(f, cx - aw * k / 2, cy - ah * k / 2, aw * k, ah * k);
      if (p >= FIN && piezas && !barre) deFrente(cx, cy, e, b);
    }
    if (b > 0) abre(cx, cy, e, b, sale);
    x.globalAlpha = 1;
  }
  /** el reloj armado: la caja es una sola foto grande y los punteros giran encima */
  const medida = e => 5.6 * C.s(p) * H * e / ALTO / 1700;             // píxeles de pantalla por cada píxel de la foto de frente
  function puntero(b, a, k, cx, cy, corre = 0) { const m = b.margen || 0; x.save(); x.translate(cx - corre * .5, cy + corre); x.rotate(a); x.drawImage(b, -(b.width / 2) * k, (ARRIBA - m) * k, b.width * k, b.height * k); x.restore(); }
  function angulos(b) {
    const d = new Date(), j = suave(FIN, .705, p), k = suave(.72, .825, p), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60, [h0, m0, s0] = HORA_FOTO;
    // primero se pone en hora y, al acercarse, los punteros corren hasta las 12
    const hh = mezcla(mezcla(h0 + m0 / 60, h < h0 - 6 ? h + 12 : h, j), 12, k) + b, mm = mezcla(mezcla(m0, m < m0 ? m + 60 : m, j), m < m0 ? 120 : 60, k) + b * 60, ss = mezcla(mezcla(s0, s + 60, j), 120, k) + b * 60; return [hh / 12 * TAU, mm / 60 * TAU, ss / 60 * TAU];
  }
  function deFrente(cx, cy, e, b) {
    const k = medida(e), l = 1700 * k; x.drawImage(piezas.caja, cx - l / 2, cy - l / 2, l, l); losPunteros(cx, cy, k, b);
  }
  function losPunteros(cx, cy, k, b) {
    const [ah, am, as] = angulos(b), c = 26 * k, [sh, sm] = piezas.sombras; const a = x.globalAlpha; x.globalAlpha = a * .5; puntero(sh, ah, k, cx, cy, c); if (!b) puntero(sm, am, k, cx, cy, c); x.globalAlpha = a; puntero(piezas.hora, ah, k, cx, cy); if (!b) { puntero(piezas.min, am, k, cx, cy); } puntero(piezas.seg, as, k, cx, cy);
  }
  /** el minutero abre la vitrina: borra la portada detrás de él, como un abanico */
  function abre(cx, cy, e, b, sale) {
    const R = Math.hypot(W, H) * 1.3, a = b * TAU, k = medida(e); x.globalAlpha = 1;
    if (b < 1) {
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + a); x.closePath(); x.fill(); x.globalCompositeOperation = 'source-over';
      const n = H * .07, g = x.createLinearGradient(0, 0, n, 0); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.save(); x.translate(cx, cy); if (a < Math.PI * 1.5) x.fillRect(0, -R, n, R); x.rotate(a); x.scale(-1, 1); if (a > .1) x.fillRect(0, -R, n, R); x.restore();
    }
    // el filo de luz que sigue al minutero hasta el borde
    x.globalAlpha = 1 - sale; x.save(); x.translate(cx, cy); x.rotate(a); const f = x.createLinearGradient(0, -R * .7, 0, 0); f.addColorStop(0, 'rgba(255,226,164,.0)'); f.addColorStop(.35, 'rgba(255,214,140,.95)'); f.addColorStop(1, 'rgba(255,236,196,1)'); x.fillStyle = f; x.fillRect(-1.1, -R, 2.2, R - 400 * k); x.restore(); if (piezas) puntero(piezas.min, a, k, cx, cy); x.globalAlpha = 1;
  }

  // ───── terminaciones ─────
  async function viste(n) {
    if (n === tinte) return; tinte = n; const i = nodo('img', { alt: '', className: 'entra', style: 'opacity:0' }), r = nodo('img', { alt: '', width: 1600, height: 1600, style: 'opacity:0' }); i.src = `cuadros/${n}-${C.modo}.webp`; r.src = `img/rayos-${n}.webp`; await Promise.all([i.decode(), r.decode()]).catch(() => 0); if (tinte !== n) return;
    const vi = inicio, vr = rayo; marco.append(i); fondo.append(r); inicio = i; rayo = r; pinta(); requestAnimationFrame(() => { i.style.opacity = r.style.opacity = 1; vi.classList.add('entra'); vi.style.opacity = 0; setTimeout(() => { vi.closest('picture') && vi.previousElementSibling?.remove(); vi.remove(); vr.remove(); }, 800); }); carga(); pide();
  }

  // ───── cuándo trabajar ─────
  const despierta = () => { if (!visible) return; pide(); };
  new IntersectionObserver(k => { visible = k[0].isIntersecting && !document.hidden; if (visible) { antes = 0; toca(); } }).observe(caja);
  document.addEventListener('visibilitychange', () => { const r = seccion.getBoundingClientRect(); visible = !document.hidden && r.height > 0 && r.bottom > 0 && r.top < innerHeight; antes = 0; toca(); });
  addEventListener('scroll', despierta, { passive: true }); addEventListener('resize', () => { mide(); toca(); }); setInterval(() => { if (p >= FIN && p < .84 && piezas) toca(); }, 1000);
  if (matchMedia('(hover: hover)').matches && !quieto.matches) addEventListener('pointermove', k => { mx = k.clientX / innerWidth * 2 - 1; }, { passive: true });
  inicio.decode?.().catch(() => 0).finally(() => { mide(); leer(); toca(); setTimeout(carga, 60); }); mide(); leer(); void empujado;
  return { viste, despierta: toca, get p() { return p; }, get listo() { return !!L?.listo && !!piezas; } };
}
