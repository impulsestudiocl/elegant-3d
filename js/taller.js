// El taller: el mismo reloj de la portada, ahora sobre la mesa del relojero. Cada servicio muestra la pieza que se arregla.
import { $, $$, acota, mezcla, nodo, quieto } from './util.js';
import { TALLER } from './datos.js';
const PI = Math.PI, vertical = matchMedia('(max-width: 819px), (max-aspect-ratio: 1/1)'), SITIO = { 4: -.215, 5: -.215 };
// piezas: 0 cristal, 1 bisel, 2 punteros, 3 esfera, 4 máquina, 5 pila, 6 caja, 7 tapa, 8 corona, 9 y 10 correas, 11 hora, 12 minutero, 13 segundero
const z = (o, x = {}) => ({ ...Object.fromEntries(Object.entries(o).map(([k, a]) => [k, [0, 0, a]])), ...x }), FRENTE = [-.60, -.40, -.10];
const POSE = {
  nada: { d: {}, r: [-.50, -.30, -.08], y: 0, s: 1.10 },
  vidrio: { d: z({ 0: 3.1, 1: 1.7 }), r: FRENTE, y: .075, s: 1, luce: [0, 1] },
  punteros: { d: z({ 2: .75, 11: .38, 12: .58, 13: .82 }, { 0: [2.5, 1.9, 2.5], 1: [2.35, 1.75, 1.9] }), r: [-.46, -.34, -.08], y: .085, s: .96, luce: [2, 11, 12, 13] },
  aplicaciones: { d: z({ 2: 2.5, 11: 2.15, 12: 2.3, 13: 2.55, 3: 1.15 }, { 0: [2.7, 1.7, 3.3], 1: [2.55, 1.55, 2.7] }), r: [-.50, -.34, -.08], y: .10, s: .94, luce: [3] },
  maquina: { d: z({ 0: 5.4, 1: 4.6, 2: 3.7, 11: 3.4, 12: 3.6, 13: 3.8, 3: 2.6, 4: 1.15, 5: 1.0 }), r: FRENTE, y: .135, s: .92, luce: [4] },
  modulo: { d: z({ 0: 3.6, 1: 3.0, 2: 2.3, 11: 2.0, 12: 2.2, 13: 2.4, 3: 1.4 }, { 4: [2.5, -1.5, 1.0], 5: [2.5, -1.5, .9] }), r: [-.55, -.24, -.06], y: .08, s: .92, luce: [4, 5] },
  pila: { d: z({ 5: -1.35 }, { 7: [-2.3, 1.75, -2.3] }), r: [-.52, PI - .36, .10], y: .085, s: .97, luce: [5, 7] },
  correas: { d: { 9: [0, 1.55, .5], 10: [0, -1.55, .5] }, r: [-.42, -.26, -.10], y: .01, s: .92, luce: [9, 10] },
};
export function taller({ estuche, webgl }) {
  const sec = $('#taller'), caja = $('.mesa', sec), lugar = $('.lienzo', sec), base = $('.fondo', sec), otra = $('.fondo.otra', sec), lista = $('#servicios'); let id = null, E = null, visible = false, cuadro = 0, antes = 0, tic = 0, activo = 0, foto = null;
  const e = { x: .64, y: .5, s: 1, z: 0, rx: -.5, ry: -.3, rz: -.08, des: Array.from({ length: 14 }, (_, i) => [0, 0, SITIO[i] || 0]), brillo: new Array(14).fill(1), hora: 0, min: 0, seg: 0, barre: 0, fin: 1, ajuste: 0, luz: 2.6, grano: 0, a1: 0, y1: 0, a2: 0, y2: 0, pista: 0, radio: .8, sombra: 1, dentro: true, solo: true };

  // --- la lista ---
  const F = TALLER.map(t => {
    const agrega = nodo('button', { type: 'button', className: 'agrega', onclick: () => { estuche.taller(t.id); } }), mas = nodo('div', { className: 'mas' }, nodo('div', {}, nodo('p', { textContent: t.texto }), agrega)), b = nodo('button', { type: 'button', className: 'nombre', 'aria-expanded': 'false', onclick: () => elige(id === t.id ? null : t.id) }, t.nombre), li = nodo('li', {}, b, mas); lista.append(li); return { t, li, b, mas, agrega };
  });
  const refresca = () => F.forEach(({ t, agrega, li }) => { const ya = estuche.tieneTaller(t.id); agrega.textContent = ya ? 'Quitar del estuche' : 'Agregar a mi estuche'; li.classList.toggle('ya', ya); });
  function elige(k, foco) {
    id = k; F.forEach(({ t, li, b, mas }) => { const si = t.id === k; li.classList.toggle('abre', si); b.setAttribute('aria-expanded', si); mas.inert = !si; if (si && foco) b.focus(); });
    // joyas, murales y llaves no son parte de este reloj: cambia la foto de la mesa
    const t = TALLER.find(q => q.id === k), s = t?.aparte ? `img/mesa-${k}.webp` : null; if (s !== foto) { foto = s; if (s) { otra.src = s; otra.decode().catch(() => 0).then(() => { if (foto === s) sec.classList.add('aparte'); }); } else sec.classList.remove('aparte'); } despierta();
  }
  // --- el reloj sobre la mesa ---
  const pide = () => { if (!cuadro && visible && E) cuadro = requestAnimationFrame(anda); }, despierta = () => { activo = performance.now() + 260; if (!cuadro) antes = performance.now(); pide(); };
  /** el lienzo cubre la mesa igual que la foto: se calcula en qué punto cae el claro entre las herramientas */
  function sitio() { const w = E.ancho, h = E.alto, k = Math.max(w / 16, h / 9), iw = 16 * k, ih = 9 * k, alto = vertical.matches, u = alto ? .66 : .625, cabe = alto ? 1 : Math.min(1, w / (h * 1.42)); return [((w - iw) * (alto ? .86 : .5) + u * iw) / w + (1 - cabe) * .16, ((h - ih) * .5 + .50 * ih) / h, ih / h * (alto ? 1.10 : 1.02) * cabe]; }
  function anda(t) {
    cuadro = 0; if (!visible) return; const dt = Math.min(t - antes, 90); antes = t; E.muda(lugar); if (!E.mide(caja) || !E.listo) { cuadro = requestAnimationFrame(anda); return; }
    const T = TALLER.find(q => q.id === id), P = POSE[T && !T.aparte ? id : 'nada'], ya = quieto.matches || e.fin === 1, k = ya ? 1 : 1 - Math.exp(-dt / 190), [X, Y, S] = sitio(); let mueve = E.avanza(dt), m = 0; const va = (o, i, x, q = k) => { const d = x - o[i]; m = Math.max(m, Math.abs(d)); o[i] += d * q; };
    va(e, 'x', X, 1); va(e, 'y', Y + P.y); va(e, 's', S * P.s); va(e, 'rx', P.r[0]); va(e, 'ry', P.r[1]); va(e, 'rz', P.r[2]);
    for (let i = 0; i < 14; i++) { const D = P.d[i] || [0, 0, 0], q = ya ? 1 : 1 - Math.exp(-dt / (150 + i * 9)); va(e.des[i], 0, D[0], q); va(e.des[i], 1, D[1], q); va(e.des[i], 2, D[2] + (SITIO[i] || 0), q); va(e.brillo, i, !P.luce ? 1 : P.luce.includes(i) ? 1.12 : .52); }
    const meta = T?.aparte ? 1 : 0; if (quieto.matches) e.fin = meta; else e.fin = acota(e.fin + Math.sign(meta - e.fin) * dt / 420); if (e.fin !== meta) mueve = true;
    // al ajustar los punteros se separan en las 10:09 para que se vean; el resto del tiempo dan la hora
    va(e, 'ajuste', id === 'punteros' ? 1 : 0, ya ? 1 : 1 - Math.exp(-dt / 380)); const d = new Date(); e.hora = mezcla(d.getHours() % 12 + d.getMinutes() / 60, 10.155, e.ajuste); e.min = mezcla(d.getMinutes() + d.getSeconds() / 60, 9.3, e.ajuste); e.seg = mezcla(d.getSeconds(), 36, e.ajuste); e.luz = 2.6 + e.ry * .5; E.dibuja(e); sec.classList.add('viva'); if (dt < 80) E.ritmo(dt); if (mueve || m > .002 || t < activo) pide();
  }
  function conecta(q) { E = q; despierta(); }
  if (webgl) { new IntersectionObserver(q => { visible = q[0].isIntersecting; clearInterval(tic); if (visible) { despierta(); tic = setInterval(() => { if (!document.hidden && !cuadro) { antes = performance.now() - 16; pide(); } }, 1000); } }, { rootMargin: '0px' }).observe(caja); new ResizeObserver(despierta).observe(caja); }
  F.forEach(f => { f.mas.inert = true; }); refresca(); void base; void $$;
  return { elige, refresca, conecta, despierta, get pieza() { return id; }, quieta: () => !cuadro };
}
