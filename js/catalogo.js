// La colección: un muro de fotos fijas. Nada se mueve hasta que alguien entra a ver el producto.
import { $, $$, nodo } from './util.js';
import { ESTILOS, PRECIOS_DE_EJEMPLO, PRODUCTOS, TIENDA, TIPOS, precio, titulo } from './datos.js';
const ancho = matchMedia('(min-width: 820px)'), muy = matchMedia('(min-width: 1700px)');
// el título grande cambia con lo que se está mirando
const ROTULO = { todo: ['Colección', 'para elegir con calma'], relojes: ['Relojes', 'para todos los días'], joyas: ['Joyas', 'para regalar o regalarte'], carteras: ['Carteras', 'y billeteras'], murales: ['Murales', 'para la casa'], accesorios: ['Accesorios', 'y repuestos'] };
export function foto(p, o = {}) { return nodo('img', { src: `fotos/${p.id}-m.webp`, srcset: `fotos/${p.id}-m.webp 400w, fotos/${p.id}.webp 800w`, sizes: p.grande ? '(min-width: 820px) 50vw, 70vw' : '(min-width: 820px) 25vw, 34vw', width: 800, height: 1000, alt: '', loading: 'lazy', decoding: 'async', draggable: false, ...o }); }
export function catalogo({ abrir, meter }) {
  const lista = $('#lista'); let tipo = 'todo', estilo = null, todos = false;
  const L = PRODUCTOS.map((p, i) => {
    const im = foto(p, i < 3 ? { loading: 'eager' } : {}), mas = nodo('button', { type: 'button', className: 'mete', 'aria-label': `Agregar ${titulo(p)} a mi estuche`, title: 'Agregar a mi estuche', innerHTML: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', onclick: () => meter(p.id, 0, im) });
    const el = nodo('li', { className: `prod m-${p.mundo}${p.grande ? ' grande' : ''}`, 'data-id': p.id }, nodo('button', { type: 'button', className: 'ver', onclick: () => abrir(p.id, 0) }, im, nodo('span', { className: 'datos' }, nodo('strong', { textContent: titulo(p) }), nodo('span', { textContent: precio(p) }))), mas); return { p, el };
  });
  // la última casilla completa la fila: abre el resto o invita a preguntar
  const cola = nodo('li', { className: 'cola' }); lista.append(...L.map(x => x.el), cola);
  function aplica() {
    const col = ancho.matches ? muy.matches ? 5 : 4 : 2, sirve = L.filter(({ p }) => (tipo === 'todo' || p.tipo === tipo) && (!estilo || p.estilo === estilo)), corta = tipo === 'todo' && !todos, n = corta ? (col === 2 ? 10 : 12) : sirve.length, ve = new Set(sirve.slice(0, n)); let casillas = 0;
    // con pocos resultados nadie ocupa cuatro lugares: quedaría un hoyo
    L.forEach(x => { const v = ve.has(x), g = v && x.p.grande && (tipo === 'todo' || sirve.length > 9); x.el.hidden = !v; x.el.classList.toggle('grande', !!g); if (v) casillas += g ? 4 : 1; });
    const falta = (col - casillas % col) % col; cola.style.setProperty('--n', falta || col); cola.classList.toggle('larga', !falta);
    cola.replaceChildren(corta ? nodo('button', { type: 'button', onclick: () => { todos = true; const k = [...ve].length; aplica(); L[k]?.el.querySelector('.ver').focus({ preventScroll: true }); } }, nodo('b', { className: 'c', textContent: `${PRODUCTOS.length}` }), nodo('span', { textContent: 'Ver todos los productos' })) : nodo('a', { href: TIENDA.instagram, target: '_blank', rel: 'noopener' }, nodo('b', { className: 't', textContent: '¿Buscas otro?' }), nodo('span', { textContent: 'Pregúntanos por Instagram' })));
    $$('#tipos button').forEach(b => b.setAttribute('aria-pressed', b.value === tipo)); $$('#estilos button').forEach(b => b.setAttribute('aria-pressed', b.value === estilo)); $('#estilos').hidden = tipo !== 'relojes'; const fr = $('#frase'); fr.textContent = estilo ? ESTILOS[estilo][1] : ''; fr.hidden = !estilo;
    const [a, b] = ROTULO[tipo]; $('#t-coleccion').style.setProperty('--letras', a.length); $('#t-coleccion .c').textContent = a; $('#t-coleccion .t').textContent = b; $('#cuantos').textContent = `${sirve.length} ${sirve.length === 1 ? 'producto' : 'productos'}`;
  }
  $('#tipos').append(...TIPOS.map(([k, n]) => nodo('button', { type: 'button', value: k, textContent: n, onclick: () => pone(k) }))); $('#estilos').append(...Object.entries(ESTILOS).map(([k, [n]]) => nodo('button', { type: 'button', value: k, textContent: n, onclick: () => { estilo = estilo === k ? null : k; aplica(); } })));
  function pone(k) { tipo = k; estilo = null; aplica(); $(`#tipos [value=${k}]`).scrollIntoView({ block: 'nearest', inline: 'center' }); }
  ancho.addEventListener('change', aplica); muy.addEventListener('change', aplica); aplica(); $$('.ejemplo').forEach(e => { e.hidden = !PRECIOS_DE_EJEMPLO; });
  return { filtra: pone };
}
