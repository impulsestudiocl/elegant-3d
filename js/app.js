// Une las partes de la página y decide qué se ve según la dirección: #catalogo, #relojes, #taller, #ID-de-un-producto…
import { $, $$, acota, nodo, quieto, suave } from './util.js';
import { PRODUCTOS, TIENDA, TIPOS, cargaProductos, producto, titulo, whatsapp } from './datos.js';
import { pedidos } from './pedidos.js';
import { TOQUES } from './toques.js';
import { ARMADO, PASOS, TERMINACIONES, portada } from './portada.js';
import { catalogo, etiqueta } from './catalogo.js';
import { ficha } from './ficha.js';
import { estuche } from './estuche.js';
import { taller } from './taller.js';

const raiz = document.documentElement, casa = $('#casa'), tienda = $('#catalogo'), inicio = $('#inicio'), caja = $('.escena', inicio), hay3d = () => hay3d.si ??= (() => { try { return 'DecompressionStream' in window && !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();

// ───── portada: el reloj se arma al bajar y al lado aparece lo que se arregla en cada parte ─────
let mesa = null; const PARTES = [['Máquina', 'La limpiamos y regulamos', 'maquina'], ['Pila', 'La cambiamos por ti', 'pila'], ['Esfera', 'Pegamos números y piedras', 'aplicaciones'], ['Vidrio', 'Rayado o trizado, queda nuevo', 'vidrio'], ['Correa', 'De cuero, desde $9.900', 'correas']];
$('.armado').append(...PARTES.map(([a, b, id]) => nodo('li', {}, nodo('a', { href: '#taller', onclick: () => mesa?.elige(id) }, nodo('strong', { textContent: a }), nodo('span', { textContent: b })))));
const pasos = $$('.armado li'), ventana = $('#ventana'); let paso = -1; ventana.inert = true;
function alPaso(p) {
  const a = (p - ARMADO[0]) / (ARMADO[1] - ARMADO[0]), n = p > .60 ? -1 : PASOS.filter(x => a >= x - .10).length - 1, abre = p >= .985, c = caja.classList;
  caja.style.setProperty('--sale', acota(1 - p / .07)); caja.style.setProperty('--desde', suave(.565, .64, p) * (1 - suave(.69, .755, p))); c.toggle('sin-titulo', p >= .07); c.toggle('en-armado', p > .10 && p < .555); c.toggle('se-abre', p > .80); if (c.contains('abierta') !== abre) { c.toggle('abierta', abre); ventana.inert = !abre; }
  if (n !== paso) { paso = n; pasos.forEach((l, i) => { l.classList.toggle('ve', i <= n); l.classList.toggle('ya', i < n); }); }
}
const reloj = portada({ caja, seccion: inicio, alPaso });
$('.acabados').append(...Object.entries(TERMINACIONES).map(([k, [n, c]]) => nodo('button', { type: 'button', value: k, 'aria-pressed': String(k === 'oro'), onclick: () => { $$('.acabados button').forEach(b => b.setAttribute('aria-pressed', b.value === k)); reloj.viste(k); } }, nodo('i', { style: `--c:${c}` }), n)));

// ───── datos de la tienda ─────
$('#direccion').textContent = `${TIENDA.direccion}. Atendemos de ${TIENDA.abre}:00 a ${TIENDA.cierra}:00.`; $('.ruta').append(...TIENDA.ruta.map(t => nodo('li', { textContent: t }))); $('#mapa').href = TIENDA.mapa; $$('[data-whatsapp]').forEach(a => { a.href = whatsapp(a.dataset.whatsapp); });
$('#pie-datos').replaceChildren(`${TIENDA.direccion}. `, nodo('a', { href: whatsapp('Hola, los vi en la página y tengo una consulta.'), target: '_blank', rel: 'noopener', textContent: TIENDA.whatsapp ? `WhatsApp +${TIENDA.whatsapp.replace(/^(56)(9)(\d{4})(\d{4})$/, '$1 $2 $3 $4')}` : 'Instagram' }));

// ───── navegación de arriba ─────
const cab = $('header'), bm = $('.boton-menu'), menu = v => { cab.classList.toggle('abierto', v); bm.setAttribute('aria-expanded', v); }; bm.onclick = () => menu(!cab.classList.contains('abierto')); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); }); $$('header a').forEach(a => a.addEventListener('click', () => menu(false)));
const derechos = () => { const d = $('#derechos'); if (!d.open) d.showModal(); }; $('#derechos .cerrar').onclick = () => $('#derechos').close(); $('#derechos').addEventListener('click', e => { if (e.target.id === 'derechos') e.target.close(); }); $('footer [data-derechos]').onclick = derechos;

async function parte() {
  await cargaProductos(pedidos.catalogo); $$('[data-total]').forEach(e => { e.textContent = `${PRODUCTOS.length} productos`; });
  const bolsa = estuche({ cambio: () => mesa?.refresca(), derechos }); mesa = taller({ estuche: bolsa }); let muro = null;
  const hoja = ficha({ meter: bolsa.mete, comprar: bolsa.compra, avisa: bolsa.avisa, derechos, hay3d, vistos: () => vista === 'catalogo' && muro ? muro.vistos() : [] }), traeMuro = () => muro ||= catalogo({ abrir: id => { location.hash = id; }, meter: bolsa.mete });

  // ───── la vitrina: cada cosa que se ve se puede tocar ─────
  const alta = matchMedia('(max-aspect-ratio: 62/100)'), nombreTipo = k => TIPOS.find(t => t[0] === k)[1].toLowerCase();
  const ponToques = () => $('.toques').replaceChildren(...TOQUES[alta.matches ? 'cel' : 'pc'].map(([id, a, b, c, d]) => { const p = producto(id), k = id.slice(1); if (!p && id[0] !== '#') return null; return nodo('button', { type: 'button', className: a > .8 ? 'der' : a < .1 ? 'izq' : '', style: `left:${a * 100}%;top:${b * 100}%;width:${(c - a) * 100}%;height:${(d - b) * 100}%`, 'aria-label': p ? titulo(p) : `Ver ${nombreTipo(k)}`, onclick: () => { location.hash = p ? id : k; } }, p ? etiqueta(p) : nodo('span', { className: 'etiqueta' }, nodo('b', { textContent: 'Elegant' }), nodo('span', { textContent: `Ver ${nombreTipo(k)}` }))); }).filter(Boolean)); ponToques(); alta.addEventListener('change', ponToques);

  // ───── direcciones ─────
  let vista = 'casa', previa = null, listo = false, antesFicha = null, cerrando = false, salta = false; const bajo = { casa: 0, catalogo: 0 }; history.scrollRestoration = 'manual';
  function muestra(v, y) {
    if (v !== vista) { bajo[vista] = scrollY; const cambia = () => { vista = v; casa.hidden = v !== 'casa'; tienda.hidden = v !== 'catalogo'; if (v === 'catalogo') traeMuro(); document.title = v === 'catalogo' ? 'Catálogo, Relojería Elegant' : 'Relojería Elegant, propuesta de página'; scrollTo({ top: y ?? bajo[v], behavior: 'instant' }); reloj.despierta(); }; if (listo && document.startViewTransition && !quieto.matches) document.startViewTransition(cambia); else cambia(); return true; }
    if (y != null) scrollTo({ top: y, behavior: 'smooth' }); return false;
  }
  const vitrinaEn = () => { const era = casa.hidden; casa.hidden = false; const y = inicio.offsetHeight - innerHeight; casa.hidden = era; return y; };
  function ve() {
    const h = decodeURIComponent(location.hash.slice(1)), antes = previa; previa = h; if (salta) { salta = false; return; } if (h !== hoja.id && hoja.abierta) { cerrando = true; hoja.cierra(); cerrando = false; if (h === antesFicha) return; }
    if (producto(h)) { if (!hoja.abierta) antesFicha = antes; if (!listo && vista === 'casa') muestra('catalogo', 0); return hoja.abre(h); }
    if (h.startsWith('regalo--')) { muestra('catalogo'); return bolsa.recibe(h.split('--').slice(1)); } if (h === 'pedido') return bolsa.sigue();
    if (h === 'catalogo') { if (vista === 'catalogo' && listo) { traeMuro().limpia(); traeMuro().pon({ tipo: 'todo' }); } return muestra('catalogo', vista === 'catalogo' ? 0 : undefined); }
    if (TIPOS.some(t => t[0] === h)) { muestra('catalogo', 0); return traeMuro().pon({ tipo: h }); }
    if (h === 'vitrina') return muestra('casa', vitrinaEn()); if (h === 'taller' || h === 'visita') { muestra('casa'); return requestAnimationFrame(() => $(`#${h}`).scrollIntoView({ behavior: listo ? 'auto' : 'instant' })); }
    muestra('casa', h === 'inicio' ? 0 : undefined);
  }
  hoja.alCerrar(() => { if (cerrando) return; if (antesFicha != null) { salta = true; history.back(); } else { previa = vista === 'catalogo' ? 'catalogo' : ''; history.replaceState(null, '', `#${previa || 'vitrina'}`); } });
  addEventListener('hashchange', ve); $('.boton-busca').onclick = () => { if (vista !== 'catalogo') location.hash = 'catalogo'; setTimeout(() => { traeMuro().busca(); scrollTo({ top: 0, behavior: 'instant' }); }, vista === 'catalogo' ? 0 : 480); };
  ve(); listo = true;
  // al volver de Transbank la dirección trae el resultado del pago
  const q = new URLSearchParams(location.search), token = q.get('token_ws'), orden = q.get('TBK_ORDEN_COMPRA'); if (token || orden) { history.replaceState(null, '', location.pathname); bolsa.vuelve(token && !q.get('TBK_TOKEN') ? { token } : { orden, anulado: true }); } else if (q.get('pedido')) { bolsa.abre('caja'); $('#b-codigo').value = q.get('pedido'); $('.busca-pedido').requestSubmit(); }
  if (new URLSearchParams(location.search).has('prueba')) Object.assign(window, { __bolsa: bolsa, __hoja: hoja, __muro: traeMuro, __reloj: reloj });
}
parte().catch(e => { console.error(e); $('#aviso').textContent = 'No se pudo cargar el catálogo. Recarga la página.'; $('#aviso').classList.add('ve'); }); void raiz;
