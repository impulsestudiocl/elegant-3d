// La ficha: la foto de la tienda en grande, con lupa. El 3D se carga solo si alguien lo pide.
import { $, $$, acota, nodo, quieto } from './util.js';
import { PRODUCTOS, TIENDA, mesDe, producto, seVende, titulo, whatsapp } from './datos.js';
import { etiqueta, fotoChica } from './catalogo.js';

const ICONO = { tienda: 'M3 9l2-5h14l2 5M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M9.5 20v-6h5v6', caja: 'M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9', escudo: 'M12 3l8 3v6c0 4.6-3.2 7.8-8 9-4.8-1.2-8-4.4-8-9V6zM8.6 12l2.4 2.4 4.4-4.6', reloj: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.4l3 1.8' };
const icono = n => { const s = nodo('span', { innerHTML: `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${ICONO[n]}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` }); return s.firstChild; };

export function ficha({ meter, comprar, derechos, avisa, vistos, hay3d }) {
  const d = $('#ficha'), esc = $('.escenario', d), foto = $('.foto', d), velo = $('.velo', d), mano = $('.mano', d), pista = $('.pista', d), bFoto = $('#ver-foto'), b3d = $('#ver-3d'); let p = null, vez = 0, visor = null, L = [], alCerrar = () => {}, barrido = 0, zoom = null;

  // ───── llenar la ficha ─────
  function pon(q, toca3d = false) {
    p = q; vez++; clearTimeout(barrido); visor?.pausa(); acerca(false); esc.classList.remove('en-3d', 'barriendo', 'cargando'); bFoto.setAttribute('aria-pressed', 'true'); b3d.setAttribute('aria-pressed', 'false'); b3d.disabled = false; b3d.textContent = 'Ver en 3D'; $('.modo', d).hidden = !(p.en3d && hay3d()); pista.textContent = '';
    const F = p.fotos?.length ? p.fotos : [[p.id, 4, 5]], ruta = f => p.foto && f[0] === p.id && !p.fotos ? p.foto : `fotos/${f[0]}.webp`, muestra = f => { const yo = vez, chica = p.foto || `fotos/${p.id}-t.webp`; velo.src = chica; foto.src = f === F[0] ? chica : ruta(f); foto.alt = `Foto de la tienda: ${titulo(p)}`; const g = new Image(); g.src = ruta(f); g.decode().then(() => { if (yo === vez) foto.src = g.src; }).catch(() => 0); };
    muestra(F[0]); $('.miniaturas', d).replaceChildren(...F.length > 1 ? F.map((f, i) => nodo('button', { type: 'button', 'aria-label': `Foto ${i + 1}`, 'aria-pressed': String(!i), onclick: e => { acerca(false); $$('.miniaturas button', d).forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); muestra(f); } }, nodo('img', { src: ruta(f), alt: '', loading: 'lazy' }))) : []); mano.setAttribute('aria-label', `Foto de ${titulo(p)}. Enter para acercarla`);
    $('.de-marca', d).textContent = p.marca || ''; $('#t-ficha').textContent = p.nombre; const e = etiqueta(p); $('.panel .etiqueta', d).replaceWith(e); const vende = seVende(p);
    $('.visto', d).textContent = p.stock === 0 ? 'Se agotó. Pregúntanos si vuelve o si hay uno parecido.' : p.confirmado ? (p.stock === 1 ? 'Queda uno.' : 'Disponible en la tienda.') : p.visto ? `Es el precio de su etiqueta en ${mesDe(p.visto)}. Al comprar, la tienda lo confirma.` : 'En la foto no se ve la etiqueta. Te decimos el precio por WhatsApp.';
    $('#comprar').hidden = $('#guardar').hidden = !vende; const w = $('#preguntar'), q2 = p.stock === 0 ? '¿Les va a llegar de nuevo?' : p.desde ? '¿Qué modelos tienen y a qué precio?' : '¿Qué precio tiene y les queda?'; w.hidden = vende; w.textContent = p.stock === 0 || p.desde ? 'Preguntar por WhatsApp' : 'Preguntar precio por WhatsApp'; w.href = whatsapp(`Hola, vi en la página: ${titulo(p)}. ${q2}`);
    $('dl', d).replaceChildren(...p.datos.map(([a, b]) => nodo('div', {}, nodo('dt', { textContent: a }), nodo('dd', { textContent: b }))));
    const garantia = nodo('button', { type: 'button', textContent: '10 días para arrepentirte y 6 meses de garantía', onclick: derechos }); $('.promesas', d).replaceChildren(...[['tienda', 'Retiro sin costo en Mall Pumay, local 1901'], TIENDA.envio && vende ? ['caja', 'O te lo mandamos por pagar a tu casa'] : null, p.tipo === 'relojes' ? ['reloj', 'Al retirarlo te ajustamos la correa'] : null, ['escudo', garantia]].filter(Boolean).map(([i, t]) => nodo('li', {}, icono(i), nodo('span', {}, t))));
    $('#post').hidden = !p.post; if (p.post) $('#post').href = `https://www.instagram.com/p/${p.post}/`; const c = $('#consulta'); c.hidden = !vende; c.href = whatsapp(`Hola, tengo una consulta por: ${titulo(p)}.`);
    const T = PRODUCTOS.filter(x => x !== p && x.tipo === p.tipo), cerca = x => (x.marca && x.marca === p.marca ? 2 : 0) + (x.tonos || []).filter(t => p.tonos?.includes(t)).length + (p.precio && x.precio ? 1.6 - Math.min(1.6, Math.abs(x.precio - p.precio) / p.precio) : 0) + (seVende(x) ? .6 : 0); $('.otros', d).hidden = !T.length; $('.otros ul', d).replaceChildren(...T.sort((a, b) => cerca(b) - cerca(a)).slice(0, 4).map(x => nodo('li', {}, nodo('button', { type: 'button', 'aria-label': titulo(x), onclick: () => cambia(x.id) }, fotoChica(x), x.nombre))));
    $('.panel', d).scrollTop = 0; d.scrollTop = 0; const i = L.indexOf(p.id); for (const n of [-1, 1]) { const x = producto(L[(i + n + L.length) % L.length]); if (x) new Image().src = `fotos/${x.id}-t.webp`; } if (toca3d) en3d();
  }

  // ───── foto ↔ 3D: el minutero barre y deja ver lo que hay detrás ─────
  function barre(a3d, fin) { esc.classList.add('barriendo'); void esc.offsetWidth; esc.classList.toggle('en-3d', a3d); clearTimeout(barrido); barrido = setTimeout(() => { esc.classList.remove('barriendo'); fin?.(); }, quieto.matches ? 30 : 980); }
  async function en3d() {
    if (!p.en3d || !hay3d() || esc.classList.contains('en-3d') || esc.classList.contains('cargando')) return; const yo = vez; acerca(false); esc.classList.add('cargando'); bFoto.setAttribute('aria-pressed', 'false'); b3d.setAttribute('aria-pressed', 'true');
    try { visor ||= (await import('./visor.js')).visor({ esc, mano, pista }); if (yo !== vez) return; await visor.prepara(p); if (yo !== vez || !d.open) return; esc.classList.remove('cargando'); mano.setAttribute('aria-label', `${titulo(p)} en 3D. Gíralo con las flechas`); visor.despierta(); barre(true, () => { if (yo === vez) visor.saluda(); }); }
    catch (e) { console.error(e); if (yo !== vez) return; esc.classList.remove('cargando'); b3d.setAttribute('aria-pressed', 'false'); bFoto.setAttribute('aria-pressed', 'true'); b3d.disabled = true; b3d.textContent = '3D no disponible'; }
  }
  function enFoto() { if (esc.classList.contains('cargando')) { vez++; esc.classList.remove('cargando'); } else if (esc.classList.contains('en-3d')) barre(false, () => visor?.pausa()); bFoto.setAttribute('aria-pressed', 'true'); b3d.setAttribute('aria-pressed', 'false'); pista.textContent = ''; mano.setAttribute('aria-label', `Foto de ${titulo(p)}. Enter para acercarla`); }
  bFoto.onclick = enFoto; b3d.onclick = en3d; const modo3d = () => esc.classList.contains('en-3d');

  // ───── lupa sobre la foto: se acerca donde tocas y se recorre arrastrando ─────
  function acerca(v, e) { if (v && e) { const r = esc.getBoundingClientRect(); zoom = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; } else if (v) zoom = { x: .5, y: .5 }; else zoom = null; esc.classList.toggle('lupa', !!zoom); mueve(); }
  const mueve = () => { foto.style.transform = zoom ? `translate(${(.5 - zoom.x) * 150}%, ${(.5 - zoom.y) * 150}%) scale(2.5)` : ''; };
  let toque = null; mano.addEventListener('pointerdown', e => { if (modo3d() || e.button) return; toque = { x: e.clientX, y: e.clientY, z: zoom && { ...zoom }, m: 0 }; try { mano.setPointerCapture(e.pointerId); } catch { /* ya se soltó */ } });
  mano.addEventListener('pointermove', e => { if (modo3d()) return; const r = esc.getBoundingClientRect(); if (toque) toque.m = Math.max(toque.m, Math.abs(e.clientX - toque.x) + Math.abs(e.clientY - toque.y)); if (!zoom) return; if (e.pointerType === 'mouse') zoom = { x: acota((e.clientX - r.left) / r.width), y: acota((e.clientY - r.top) / r.height) }; else if (toque?.z) zoom = { x: acota(toque.z.x - (e.clientX - toque.x) / r.width / 1.5), y: acota(toque.z.y - (e.clientY - toque.y) / r.height / 1.5) }; mueve(); });
  mano.addEventListener('pointerup', e => { if (modo3d() || !toque) return; const t = toque, dx = e.clientX - t.x; toque = null; if (t.m < 8) acerca(!zoom, e); else if (!zoom && Math.abs(dx) > 60 && e.pointerType !== 'mouse') otro(dx < 0 ? 1 : -1); }); mano.addEventListener('pointercancel', () => { toque = null; });
  mano.addEventListener('keydown', e => { if (!modo3d() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); acerca(!zoom); } });

  // ───── moverse, comprar y cerrar ─────
  function cambia(id) { const q = producto(id); if (!q) return; history.replaceState(history.state, '', `#${id}`); pon(q, modo3d()); $('#t-ficha').focus({ preventScroll: true }); }
  const otro = n => { const i = L.indexOf(p.id); cambia(L[(i + n + L.length) % L.length]); }; $('#ant').onclick = () => otro(-1); $('#sig').onclick = () => otro(1); d.addEventListener('keydown', e => { if (e.target === mano) return; if (e.key === 'ArrowLeft') otro(-1); if (e.key === 'ArrowRight') otro(1); });
  $('#guardar').onclick = () => meter(p.id, foto); $('#comprar').onclick = () => comprar(p.id);
  $('#comparte').onclick = async () => { const u = location.href.split('#')[0] + '#' + p.id; try { await navigator.clipboard.writeText(u); avisa('Enlace copiado.'); } catch { avisa(u); } };
  $('.cerrar', d).onclick = () => d.close(); d.addEventListener('close', () => { vez++; clearTimeout(barrido); visor?.pausa(); esc.classList.remove('en-3d', 'barriendo', 'cargando'); if (!$('dialog[open]')) document.documentElement.classList.remove('sin-scroll'); alCerrar(); });
  return { abre(id) { const q = producto(id); if (!q) return false; L = vistos(); if (!L.includes(id)) L = PRODUCTOS.map(x => x.id); if (!d.open) d.showModal(); document.documentElement.classList.add('sin-scroll'); pon(q); return true; }, cierra: () => d.open && d.close(), get abierta() { return d.open; }, get id() { return p?.id; }, alCerrar(f) { alCerrar = f; } };
}
