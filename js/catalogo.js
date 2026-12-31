// El catálogo: 148 productos con su foto de la tienda. Buscar, filtrar, ordenar y agregar al estuche. Aquí no hay 3D.
import { $, $$, nodo, quieto } from './util.js';
import { CARTON, PERSONALIDAD, PRECIOS, PRODUCTOS, TIPOS, TONOS, precio, seVende, titulo } from './datos.js';

const plano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), MAS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';
/** El cartón con la marca y el precio escrito a mano */
export function etiqueta(p) {
  const [c, t] = CARTON[p.marca] || []; return nodo('span', { className: 'etiqueta', style: `${c ? `--c:${c};` : ''}${t ? `--ct:${t}` : ''}` }, nodo('b', { textContent: p.marca || 'Elegant' }), nodo('span', {}, p.desde ? nodo('small', { textContent: 'desde' }) : null, p.stock === 0 ? 'Agotado' : p.precio ? precio(p).replace('Desde ', '') : 'Consultar'));
}
export const fotoChica = (p, o = {}) => nodo('img', { src: p.foto || `fotos/${p.id}-t.webp`, width: 560, height: 700, alt: '', loading: 'lazy', decoding: 'async', ...o });

export function catalogo({ abrir, meter }) {
  const raiz = $('#catalogo'), lista = $('#lista'), filtros = $('#filtros'), E = { tipo: 'todo', q: '', marca: new Set(), tono: new Set(), precio: null, compra: false, orden: '' }; let espera = 0;

  // ───── una tarjeta por producto. Se crean una vez; después solo se muestran, se esconden o se reordenan ─────
  // primero lo que se puede comprar al tiro, después lo que se consulta y al final lo agotado
  const turno = p => p.stock === 0 ? 2 : seVende(p) ? 0 : 1, L = [...PRODUCTOS].sort((a, b) => turno(a) - turno(b)).map((p, i) => {
    const im = fotoChica(p, i < 6 ? { loading: 'eager' } : {}), t = titulo(p), li = nodo('li', { className: `prod${p.stock === 0 ? ' agotado' : ''}` }, nodo('button', { type: 'button', className: 'ver', 'aria-label': `${t}, ${precio(p)}`, onclick: () => abrir(p.id) }, im, p.en3d ? nodo('span', { className: 'en3d', textContent: '3D' }) : null),
      nodo('div', { className: 'riel' }, etiqueta(p), seVende(p) ? nodo('button', { type: 'button', className: 'mete', 'aria-label': `Agregar ${t} a mi estuche`, title: 'Agregar a mi estuche', innerHTML: MAS, onclick: () => meter(p.id, im) }) : null), nodo('h3', {}, p.nombre));
    return { p, li, texto: plano([p.marca, p.nombre, TIPOS.find(x => x[0] === p.tipo)?.[1], p.tipo === 'relojes' ? 'reloj' : '', ...p.datos.map(d => d[1]), ...(p.tonos || [])].join(' ')) };
  });

  // ───── los filtros ─────
  const cuenta = (f, sin) => L.filter(x => pasa(x, sin) && f(x.p)).length;
  function pasa({ p, texto }, sin) {
    return (sin === 'tipo' || E.tipo === 'todo' || p.tipo === E.tipo) && (!E.q || E.q.split(' ').every(w => texto.includes(w))) && (sin === 'marca' || !E.marca.size || E.marca.has(p.marca)) && (sin === 'tono' || !E.tono.size || p.tonos?.some(t => E.tono.has(t))) && (sin === 'precio' || !E.precio || p.precio && p.precio >= E.precio[1] && p.precio <= E.precio[2]) && (!E.compra || seVende(p));
  }
  const casilla = (tipo, nombre, valor, al) => { const i = nodo('input', { type: tipo, name: nombre, value: valor, onchange: () => al(i.checked) }); return i; };
  const tipos = TIPOS.map(([k, n]) => { const b = nodo('button', { type: 'button', onclick: () => pon({ tipo: k }) }, n, nodo('small')); return { k, b }; }); $('#tipos').append(...tipos.map(t => t.b));
  const rangos = PRECIOS.map(r => { const i = casilla('checkbox', 'precio', r[0], v => { E.precio = v ? r : null; aplica(); }), s = nodo('small'); return { r, i, s, l: nodo('label', {}, i, r[0], s) }; }); $('#f-precio').append(...rangos.map(x => x.l));
  const nombres = [...new Set(PRODUCTOS.map(p => p.marca).filter(Boolean))].map(m => [m, PRODUCTOS.filter(p => p.marca === m).length]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const marcas = nombres.map(m => { const i = casilla('checkbox', 'marca', m, v => { v ? E.marca.add(m) : E.marca.delete(m); aplica(); }), s = nodo('small'); return { m, i, s, l: nodo('label', {}, i, m, s) }; }); $('#f-marca').append(...marcas.map(x => x.l));
  const tonos = Object.entries(TONOS).map(([k, c]) => { const n = k === 'cafe' ? 'café' : k, i = casilla('checkbox', 'tono', k, v => { v ? E.tono.add(k) : E.tono.delete(k); aplica(); }); i.setAttribute('aria-label', n); return { k, i, l: nodo('label', { title: n }, i, nodo('i', { style: `--c:${c}` })) }; }); $('#f-tono').append(...tonos.map(x => x.l));
  filtros.elements.compra.onchange = e => { E.compra = e.target.checked; aplica(); }; filtros.addEventListener('submit', e => e.preventDefault());

  // ───── "Dime qué reloj eliges": lo preguntan en su Instagram ─────
  const quiz = nodo('li', { className: 'quiz' }, nodo('p', {}, 'Dime qué reloj eliges y te digo ', nodo('span', { className: 't', textContent: 'qué personalidad tienes' })), nodo('div', {}, ...PERSONALIDAD.map(([m, n, , id]) => nodo('button', { type: 'button', onclick: () => { pon({ tipo: 'relojes', marca: new Set([m]) }); arriba(); } }, fotoChica(PRODUCTOS.find(p => p.id === id) || PRODUCTOS[0]), nodo('span', {}, nodo('b', { textContent: n }), m))))), frase = nodo('li', { className: 'frase' });

  // ───── mostrar ─────
  const ORDENES = { menor: (a, b) => (a.p.precio || 1e9) - (b.p.precio || 1e9), mayor: (a, b) => (b.p.precio || 0) - (a.p.precio || 0), nuevo: (a, b) => (b.p.fecha || '').localeCompare(a.p.fecha || '') };
  function aplica() {
    const V = L.filter(x => pasa(x)), activos = E.marca.size + E.tono.size + !!E.precio + E.compra, libre = !activos && !E.q && !E.orden && ['todo', 'relojes'].includes(E.tipo), G = E.marca.size === 1 && PERSONALIDAD.find(x => E.marca.has(x[0])); const S = E.orden ? [...V].sort(ORDENES[E.orden]) : V;
    lista.replaceChildren(...S.map(x => x.li)); if (libre && S.length > 12) { const col = Math.max(2, getComputedStyle(lista).gridTemplateColumns.split(' ').length); S[col * 2]?.li.before(quiz); } if (G && !E.q) { frase.textContent = `${G[1]}: ${G[2].charAt(0).toLowerCase()}${G[2].slice(1)}`; lista.prepend(frase); }
    const n = `${V.length} ${V.length === 1 ? 'producto' : 'productos'}`; $('#cuantos').textContent = E.q ? `${V.length} ${V.length === 1 ? 'resultado' : 'resultados'}` : n; $('#sin-nada').hidden = V.length > 0; $('#aplica').textContent = V.length ? `Ver ${n}` : 'No queda nada'; const c = $('#abre-filtros b'); c.textContent = activos; c.hidden = !activos; $('#limpia').disabled = !activos && !E.q;
    for (const { k, b } of tipos) { b.setAttribute('aria-pressed', k === E.tipo); b.lastChild.textContent = cuenta(p => k === 'todo' || p.tipo === k, 'tipo'); }
    for (const x of rangos) { const q = cuenta(p => p.precio && p.precio >= x.r[1] && p.precio <= x.r[2], 'precio'); x.i.checked = E.precio === x.r; x.s.textContent = q; x.i.disabled = !q && !x.i.checked; }
    for (const x of marcas) { const q = cuenta(p => p.marca === x.m, 'marca'); x.i.checked = E.marca.has(x.m); x.s.textContent = q; x.l.hidden = !q && !x.i.checked; } $('#f-marca').parentNode.hidden = marcas.every(x => x.l.hidden);
    for (const x of tonos) { x.i.checked = E.tono.has(x.k); x.i.disabled = !x.i.checked && !cuenta(p => p.tonos?.includes(x.k), 'tono'); }
    filtros.elements.compra.checked = E.compra;
  }
  /** cambia el grupo. Si se nombra otra cosa, lo demás parte de cero */
  function pon(o) { Object.assign(E, { marca: new Set(), tono: new Set(), precio: null }, o); tipos.find(t => t.k === E.tipo)?.b.scrollIntoView({ block: 'nearest', inline: 'center' }); aplica(); arriba(); }
  function arriba() { const y = $('.salon').offsetTop + raiz.offsetTop - $('#tipos').offsetHeight - $('header').offsetHeight; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); }
  function limpia() { E.marca.clear(); E.tono.clear(); Object.assign(E, { precio: null, compra: false, q: '' }); $('#busca').value = ''; aplica(); }

  $('#busca').addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => { E.q = plano($('#busca').value).trim().replace(/\s+/g, ' '); aplica(); arriba(); }, 130); }); $('#buscador').addEventListener('submit', e => { e.preventDefault(); $('#busca').blur(); });
  $('#orden').onchange = e => { E.orden = e.target.value; aplica(); arriba(); }; $('#limpia').onclick = $('#limpia-2').onclick = limpia;
  const hoja = v => { raiz.classList.toggle('con-filtros', v); document.documentElement.classList.toggle('sin-scroll', v); if (v) $('#filtros .cerrar').focus(); else $('#abre-filtros').focus({ preventScroll: true }); };
  $$('[data-filtros]').forEach(b => { b.onclick = () => hoja(!raiz.classList.contains('con-filtros')); }); raiz.addEventListener('click', e => { if (raiz.classList.contains('con-filtros') && e.target === raiz) hoja(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('con-filtros')) hoja(false); }); matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches && raiz.classList.contains('con-filtros')) hoja(false); });
  aplica(); void quieto;
  return { pon, limpia, busca() { $('#busca').focus({ preventScroll: true }); }, /** en qué orden se está mirando, para pasar de una ficha a la siguiente */ vistos: () => [...lista.children].map(li => L.find(x => x.li === li)?.p.id).filter(Boolean), estado: () => E };
}
