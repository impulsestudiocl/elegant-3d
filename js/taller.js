// El taller: el reloj sobre la mesa. Al elegir un arreglo se abre justo en esa parte. Son fotos y cuadros ya hechos, no 3D en vivo.
import { $, nodo, quieto } from './util.js';
import { TALLER } from './datos.js';
import { libro } from './libro.js';
const CUADROS = 14, vertical = matchMedia('(max-width: 819px) and (max-aspect-ratio: 5/4), (max-aspect-ratio: 1/1)');

export function taller({ estuche }) {
  const sec = $('#taller'), caja = $('.mesa', sec), sobre = $('.sobre', sec), foto = $('img', sobre), lienzo = $('canvas', sobre), x = lienzo.getContext('2d'), otra = $('.fondo.otra', sec), lista = $('#servicios'), libros = new Map(); let id = null, abierta = null, vez = 0, aparte = null;

  // ───── la lista ─────
  const F = TALLER.map(t => {
    const agrega = nodo('button', { type: 'button', className: 'agrega', onclick: () => estuche.taller(t.id) }), mas = nodo('div', { className: 'mas' }, nodo('div', {}, nodo('p', { textContent: t.texto }), agrega)), b = nodo('button', { type: 'button', className: 'nombre', 'aria-expanded': 'false', onclick: () => elige(id === t.id ? null : t.id) }, t.nombre), li = nodo('li', {}, b, mas); mas.inert = true; lista.append(li); return { t, li, b, mas, agrega };
  });
  const refresca = () => F.forEach(({ t, agrega, li }) => { const ya = estuche.tieneTaller(t.id); agrega.textContent = ya ? 'Quitar del estuche' : 'Agregar a mi estuche'; li.classList.toggle('ya', ya); });
  function elige(k) {
    id = k; F.forEach(({ t, li, b, mas }) => { const si = t.id === k; li.classList.toggle('abre', si); b.setAttribute('aria-expanded', si); mas.inert = !si; });
    // joyas, murales y llaves no son parte de este reloj: cambia la foto de la mesa
    const t = TALLER.find(q => q.id === k), s = t?.aparte ? `img/mesa-${k}.webp` : null; if (s !== aparte) { aparte = s; if (s) { otra.src = s; otra.decode().catch(() => 0).then(() => { if (aparte === s) sec.classList.add('aparte'); }); } else sec.classList.remove('aparte'); }
    pasa(t && !t.aparte ? k : null);
  }

  // ───── abrir y cerrar el reloj ─────
  const trae = k => { if (!libros.has(k)) { const l = libro(`cuadros/taller-${k}.json`, CUADROS); libros.set(k, l); l.trae().catch(() => libros.delete(k)); } return libros.get(k); };
  const fija = k => { foto.src = `cuadros/taller-${k || 'nada'}.webp`; return foto.decode().catch(() => 0); };
  function corre(l, de, a, yo) {
    return new Promise(fin => { const t0 = performance.now(), dura = 620; (function anda(t) { if (yo !== vez) return fin(false); const k = Math.min(1, Math.max(0, t - t0) / dura), f = l.cuadro(de + (a - de) * k); if (f) { if (lienzo.width !== f.width) { lienzo.width = f.width; lienzo.height = f.height; } x.clearRect(0, 0, lienzo.width, lienzo.height); x.drawImage(f, 0, 0); sobre.classList.add('anda'); } if (k < 1) requestAnimationFrame(anda); else fin(true); })(t0); });
  }
  async function pasa(k) {
    if (k === abierta) return; const yo = ++vez, era = abierta; abierta = k; if (k) trae(k);
    if (!quieto.matches) { if (era && libros.has(era)) { if (!await corre(libros.get(era), CUADROS - 1, 0, yo)) return; } if (k) { const l = trae(k); for (let i = 0; i < 60 && !l.listo; i++) await new Promise(r => setTimeout(r, 50)); if (yo !== vez || !await corre(l, 0, CUADROS - 1, yo)) return; } }
    await fija(k); if (yo === vez) sobre.classList.remove('anda');
  }
  /** la foto del reloj cae siempre en el claro que dejan las herramientas, aunque la mesa se recorte */
  function mide() { const w = caja.clientWidth, h = caja.clientHeight; if (!w) return; const k = Math.max(w / 16, h / 9), iw = 16 * k, ih = 9 * k, alto = vertical.matches, u = alto ? .66 : .625, cabe = alto ? 1 : Math.min(1, w / (h * 1.42)), S = ih * (alto ? 1.10 : 1.02) * cabe; sobre.style.setProperty('--x', `${(w - iw) * (alto ? .86 : .5) + u * iw + (1 - cabe) * .16 * w}px`); sobre.style.setProperty('--y', `${h / 2}px`); sobre.style.setProperty('--w', `${S}px`); }
  new ResizeObserver(mide).observe(caja); mide(); refresca(); return { elige, refresca };
}
