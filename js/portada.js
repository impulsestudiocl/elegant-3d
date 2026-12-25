// La portada: el reloj parte desarmado, se arma al bajar, mira de frente y su minutero abre la vitrina.
import { $, acota, mezcla, quieto, suave } from './util.js';
const TAU = Math.PI * 2;

// Piezas: 0 cristal, 1 bisel, 2 punteros, 3 esfera, 4 máquina, 5 pila, 6 caja, 7 tapa, 8 corona, 9 y 10 correas, 11 hora, 12 minutero, 13 segundero
export const LEJOS = [[0, 0, 4.55], [0, 0, 3.60], [0, 0, 2.05], [0, 0, 1.30], [0, 0, -.15], [.95, -.75, -.95], [0, 0, -2.05], [0, 0, -3.35], [1.05, 0, -2.05], [0, 1.0, -2.15], [0, -1.0, -2.15], [0, 0, 2.05], [0, 0, 2.38], [0, 0, 2.72]];
const LADO = { 9: [4.4, .5, -3.4], 10: [1.7, -1.5, -2.8] }; // en vertical las correas se apartan para no tapar el título
const SITIO = { 4: -.215, 5: -.215 }; // dónde queda cada una ya puesta
// cuándo entra cada pieza (0 = empieza a armarse, 1 = reloj listo)
const ENTRA = [[.46, .78], [.52, .82], [.34, .64], [.22, .54], [.06, .38], [.14, .46], [.00, .30], [.00, .34], [.62, .86], [.66, .98], [.66, .98], [.32, .62], [.35, .64], [.38, .66]];
export const PASOS = [.38, .46, .66, .82, .98]; // máquina, pila, esfera y punteros, cristal, correa

/** curva suave que pasa por varios puntos [p, valor] sin pasarse de largo */
function pista(K) {
  const n = K.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0])); m.push(0); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(0);
  return p => { if (p <= K[0][0]) return K[0][1]; if (p >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (p > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (p - K[i][0]) / h, a = t * t * (3 - 2 * t); return K[i][1] * (1 - a) + K[i + 1][1] * a + h * (t * (1 - t) ** 2 * m[i] - t * t * (1 - t) * m[i + 1]); };
}
// recorrido de la cámara: en pantalla ancha y en vertical
const ANCHA = { x: pista([[0, .69], [.30, .67], [.52, .625], [.64, .5], [1, .5]]), y: pista([[0, .525], [.34, .535], [.64, .515], [.80, .5], [1, .5]]), s: pista([[0, 1.05], [.34, 1.22], [.56, 1.62], [.70, 1.66], [.83, 4.05], [1, 4.15]]), rx: pista([[0, .27], [.34, .22], [.64, 0], [1, 0]]), ry: pista([[0, -.90], [.34, -.70], [.52, -.40], [.65, 0], [1, 0]]), rz: pista([[0, -.15], [.4, -.05], [.64, 0], [1, 0]]) };
const ALTA = { x: pista([[0, .52], [.4, .5], [1, .5]]), y: pista([[0, .552], [.34, .52], [.60, .455], [.70, .455], [.83, .5], [1, .5]]), s: pista([[0, .55], [.34, .74], [.60, .98], [.70, 1], [.83, 2.9], [1, 3.0]]), rx: pista([[0, .66], [.34, .46], [.64, 0], [1, 0]]), ry: pista([[0, -.56], [.34, -.44], [.52, -.28], [.65, 0], [1, 0]]), rz: pista([[0, .20], [.4, .08], [.64, 0], [1, 0]]) };
export const ARMADO = [.03, .54], BARRE = [.835, .985];

export function portada({ E, caja, seccion, alPaso }) {
  const lugar = $('.lienzo', caja);
  const cel = () => E.ancho < 820 || E.alto > E.ancho * 1.05, e = { des: Array.from({ length: 14 }, () => [0, 0, 0]), brillo: new Array(14).fill(1), grano: 0, dentro: true, z: 0, pista: 1, radio: .8, sombra: 1 };
  let meta = 0, p = -1, cuadro = 0, antes = 0, visible = false, mx = 0, my = 0, qx = 0, qy = 0, entra = quieto.matches ? 1 : 0, activo = 0, t0 = performance.now();
  const leer = () => { const a = seccion.offsetHeight - caja.offsetHeight; meta = a > 0 ? acota(-seccion.getBoundingClientRect().top / a) : 0; if (p < 0) { p = meta; if (p > .02) entra = 1; } };
  const pide = () => { if (!cuadro && visible) cuadro = requestAnimationFrame(anda); };
  const despierta = () => { if (p >= 1) { leer(); if (meta >= 1) return; } activo = performance.now() + 500; pide(); };

  function anda(t) {
    cuadro = 0; if (!visible) return; const dt = Math.min(t - antes, 400); leer(); if (p >= 1 && meta >= 1) return alPaso(1); E.muda(lugar);
    // en reposo basta con la mitad de los cuadros: el reloj apenas flota
    const quietito = t > activo && Math.abs(meta - p) < .0004 && entra === 1; if (quietito && dt < 30) return pide(); antes = t; if (dt < 260 && E.listo) E.ritmo(quietito ? Math.max(dt - 16, 0) : dt); if (!E.mide(caja)) return pide();
    p = quieto.matches ? meta : mezcla(p, meta, 1 - Math.exp(-dt / 85)); if (Math.abs(meta - p) < .0003) p = meta; const k2 = 1 - Math.exp(-dt / 260); qx += (mx - qx) * k2; qy += (my - qy) * k2; const vistiendo = E.avanza(dt); if (vistiendo) activo = t + 100;
    if (E.entero || E.listo && (meta > .012 || caja.classList.contains('viva'))) { /* la foto espera al reloj completo, salvo que ya estés bajando */ if (entra < 1) entra = Math.min(1, entra + dt / 2400); cuadra(t); E.dibuja(e); caja.classList.add('viva'); }
    alPaso(p); if (p >= 1 && meta >= 1) return; if (quieto.matches && meta === p && !vistiendo) { setTimeout(pide, 1000); return; } pide();
  }
  function cuadra(t) {
    const C = cel() ? ALTA : ANCHA, s = (t - t0) / 1000, vivo = quieto.matches ? 0 : 1 - suave(.50, .66, p), llega = 1 - (1 - entra) ** 3, /* al aparecer, la luz da una vuelta */ a = acota((p - ARMADO[0]) / (ARMADO[1] - ARMADO[0]));
    const bajo = C === ALTA ? acota((770 - E.alto) / 130) * (1 - suave(.08, .40, p)) : 0; // pantallas cortas: más chico y más abajo, para no tapar el texto
    e.x = C.x(p) + bajo * .03; e.y = C.y(p) + bajo * .042 + Math.sin(s * .9) * .007 * vivo; e.s = (1 - bajo * .17) * (quieto.matches ? Math.min(C.s(p), C.s(.7)) : C.s(p)); e.rx = C.rx(p) + qy * .10 * vivo; e.ry = C.ry(p) + (qx * .17 + Math.sin(s * .55) * .03) * vivo; e.rz = C.rz(p) + Math.sin(s * .4) * .012 * vivo;
    for (let i = 0; i < 14; i++) { const [b, c] = ENTRA[i], k = acota((a - b) / (c - b)), f = 1 - k * k * k * (k * (k * 6 - 15) + 10),  q = f, L = (C === ALTA && LADO[i]) || LEJOS[i], D = e.des[i]; D[0] = L[0] * q; D[1] = L[1] * q; D[2] = L[2] * q + (SITIO[i] || 0) + Math.sin(s * .8 + i * 1.3) * .045 * f * vivo; e.brillo[i] = 1; }
    e.dentro = a < .84;
    // las manecillas: la hora de verdad, y al acercarse corren hasta las 12
    const d = new Date(), h0 = d.getHours() % 12 + d.getMinutes() / 60, m0 = d.getMinutes() + d.getSeconds() / 60, s0 = d.getSeconds(), k = suave(.665, .825, p), b = acota((p - BARRE[0]) / (BARRE[1] - BARRE[0])); e.hora = mezcla(h0, 12, k) + b; e.min = mezcla(m0, 60 * (m0 > 40 ? 2 : 1), k) + b * 60; e.seg = mezcla(s0, 60, k) + b * 60;
    e.barre = quieto.matches ? 0 : b * TAU; e.fin = quieto.matches ? suave(.80, .90, p) : suave(.985, 1, p);
    e.luz = 2.35 + qx * .55 * (1 - k) - qy * .2 + p * 2.3 + Math.sin(s * .23) * .10 * (quieto.matches ? 0 : 1) + (1 - llega) * -1.6; e.grano = quieto.matches ? 0 : Math.random();
    e.a1 = 1 - suave(.045, .19, p); e.y1 = p * .55; e.a2 = suave(.50, .615, p) * (1 - suave(.69, .755, p)); e.y2 = (1 - suave(.48, .66, p)) * -.05 + suave(.69, .78, p) * .03;
    e.pista = 1 - suave(.66, .78, p); e.radio = cel() ? .43 : .80; e.sombra = 1 - suave(.70, .82, p);
  }
  new IntersectionObserver(q => { visible = q[0].isIntersecting && !document.hidden; if (visible) { antes = performance.now() - 40; pide(); } }).observe(caja);
  document.addEventListener('visibilitychange', () => { const r = seccion.getBoundingClientRect(); visible = !document.hidden && r.bottom > 0 && r.top < innerHeight; if (visible) { antes = performance.now() - 40; pide(); } });
  addEventListener('scroll', despierta, { passive: true }); if (matchMedia('(hover: hover)').matches && !quieto.matches) addEventListener('pointermove', q => { mx = q.clientX / innerWidth * 2 - 1; my = q.clientY / innerHeight * 2 - 1; if (visible) despierta(); }, { passive: true });
  leer(); return { despierta, get p() { return p; } };
}
