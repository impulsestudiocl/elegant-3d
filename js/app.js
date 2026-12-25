import { $, $$, acota, nodo, quieto, suave } from './util.js';
import { CASA } from './acabados.js';
import { PRODUCTOS, precio, titulo } from './datos.js';
import { TOQUES } from './toques.js';
import { catalogo } from './catalogo.js';
import { detalle } from './detalle.js';
import { estuche } from './estuche.js';
import { escenario } from './escenario.js';
import { hayWebgl } from './estudio.js';
import { ARMADO, PASOS, portada } from './portada.js';
import { taller } from './taller.js';

const raiz = document.documentElement, inicio = $('#inicio'), caja = $('.escena', inicio), webgl = hayWebgl();
let mesa = null; const bolsa = estuche({ webgl, cambio: () => mesa?.refresca() }), ficha = detalle({ meter: bolsa.mete, webgl }), muro = catalogo({ abrir: ficha.abre, meter: bolsa.mete }); mesa = taller({ estuche: bolsa, webgl });

// --- la vitrina: cada cosa que se ve se puede tocar ---
const ventana = $('#ventana'), toques = $('.toques'), alta = matchMedia('(max-aspect-ratio: 62/100)');
const ponToques = () => toques.replaceChildren(...Object.entries(TOQUES[alta.matches ? 'cel' : 'pc']).map(([id, [a, b, c, d]]) => { const p = PRODUCTOS.find(q => q.id === id); return nodo('button', { type: 'button', className: a > .8 ? 'der' : a < .1 ? 'izq' : '', style: `left:${a * 100}%;top:${b * 100}%;width:${(c - a) * 100}%;height:${(d - b) * 100}%`, 'aria-label': `${titulo(p)}, ${precio(p)}`, onclick: () => ficha.abre(id, 0) }, nodo('span', {}, nodo('b', { textContent: titulo(p) }), precio(p))); }));
ponToques(); alta.addEventListener('change', ponToques);

// --- portada: el reloj se arma al bajar y al lado aparece lo que se arregla en cada parte ---
const PARTES = [['Máquina', 'La limpiamos y regulamos', 'maquina'], ['Pila', 'La cambiamos por ti', 'pila'], ['Esfera', 'Pegamos números y piedras', 'aplicaciones'], ['Vidrio', 'Rayado o trizado, queda nuevo', 'vidrio'], ['Correa', 'De cuero, desde $9.900', 'correas']];
$('.armado').append(...PARTES.map(([a, b, id]) => nodo('li', {}, nodo('a', { href: '#taller', onclick: () => mesa.elige(id) }, nodo('strong', { textContent: a }), nodo('span', { textContent: b }))))); const pasos = $$('.armado li');
let paso = -1; function alPaso(p) {
  const a = (p - ARMADO[0]) / (ARMADO[1] - ARMADO[0]), n = p > .60 ? -1 : PASOS.filter(x => a >= x - .10).length - 1, abre = p >= .985; caja.style.setProperty('--sale', acota(1 - p / .07)); caja.classList.toggle('sin-titulo', p >= .07); caja.classList.toggle('en-armado', p > .10 && p < .60); if (caja.classList.contains('abierta') !== abre || ventana.inert === abre) { caja.classList.toggle('abierta', abre); ventana.inert = !abre; }
  if (n !== paso) { paso = n; pasos.forEach((l, i) => { l.classList.toggle('ve', i <= n); l.classList.toggle('ya', i < n); }); }
}
alPaso(0);
/** copia a la escena las letras de la página, con su tamaño y su lugar */
const letras = E => { const b = caja.getBoundingClientRect(); E.letras($$('[data-letra]', caja).map(s => { const o = getComputedStyle(s), q = s.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(s); const z = r.getClientRects()[0] || q; return { t: o.textTransform === 'uppercase' ? s.textContent.toUpperCase() : s.textContent, x: z.left - b.left, y: z.top - b.top, f: k => `${parseFloat(o.fontSize) * k}px ${o.fontFamily}`, c: { r: '#f00', g: '#0f0', b: '#00f' }[s.dataset.letra] }; })); };
/** sin 3D: la foto de portada se desvanece y aparece la vitrina */
function plana() { raiz.classList.add('sin-3d'); const f = () => { const a = inicio.offsetHeight - caja.offsetHeight, p = a > 0 ? acota(-inicio.getBoundingClientRect().top / a) : 0; caja.style.setProperty('--poster', 1 - suave(.25, .75, p)); alPaso(p > .8 ? 1 : p > .06 ? .08 : p); }; addEventListener('scroll', f, { passive: true }); f(); }
async function prende() {
  const E = await escenario($('#reloj')); await Promise.all([document.fonts.load('100px Didona'), document.fonts.load('100px Trazo'), E.viste('oro', true)]); E.alMedir(() => { if (caja.contains(E.lienzo)) letras(E); }); E.mide(caja); const S = portada({ E, caja, seccion: inicio, alPaso });
  $('.acabados').append(...Object.entries(CASA).map(([k, c]) => nodo('button', { type: 'button', value: k, 'aria-pressed': k === 'oro', onclick: () => { $$('.acabados button').forEach(b => b.setAttribute('aria-pressed', b.value === k)); E.viste(k); S.despierta(); } }, nodo('i', { style: `--c:${c.muestra}` }), c.nombre)));
  await Promise.all(['casa', 'maquina'].map(m => E.trae(m).then(() => S.despierta()))); mesa.conecta(E);
}
if (webgl) prende().catch(e => { console.error(e); plana(); }); else plana();

// --- navegación ---
const cab = $('header'), bm = $('.boton-menu'), menu = v => { cab.classList.toggle('abierto', v); bm.setAttribute('aria-expanded', v); }; bm.onclick = () => menu(!cab.classList.contains('abierto')); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
$$('header a').forEach(a => a.addEventListener('click', () => { menu(false); if (a.dataset.tipo) muro.filtra(a.dataset.tipo); })); void quieto;
