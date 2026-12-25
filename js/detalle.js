// La ficha: parte con la foto y despierta en 3D. Se gira con el dedo, se acerca y se cambia de color.
import { $, $$, acota, mezcla, quieto, nodo } from './util.js';
import { PRODUCTOS, TIPOS, precio, titulo } from './datos.js';
import { calienta, dibuja, hora, motor, trae } from './estudio.js';
import { foto } from './catalogo.js';
const TAU = Math.PI * 2, POSADA = { h: 10.155, s: 36 }, lento = k => k * k * k * (k * (k * 6 - 15) + 10), dedo = matchMedia('(pointer: coarse)');
export function detalle({ meter, webgl }) {
  const d = $('#ver'), esc = $('.escena', d), v = $('canvas', d), set = $('.set', d), fo = $('.foto', d), mano = $('.mano', d), pista = $('.pista', d);
  let p = null, color = 0, o = null, giro = 0, vel = 0, lupa = 1, meta = 1, cuadro = 0, antes = 0, muestra = null, despierta = 0, agarra = null, tic = 0, calidad = 1, lentos = 0, vez = 0, M = null;
  const suma = () => PRODUCTOS.indexOf(p);

  // --- medidas: dónde cae la foto dentro de la pantalla ---
  function mide() {
    const w = esc.clientWidth, h = esc.clientHeight, alto = w / h < .8, f = alto ? w / .8 : Math.max(h, w / 2.39); M = { w, h, f, alto }; esc.style.setProperty('--f', `${f}px`); esc.classList.toggle('alta', alto); if (!p) return; const s = `set/${p.mundo}-${alto ? 'cel' : 'pc'}.webp`; if (set.getAttribute('src') !== s) set.src = s;
  }
  function cuadra(t) {
    const { w, h, f } = M, q = Math.min(devicePixelRatio || 1, 2, Math.sqrt((w < 820 ? 1.2e6 : 2.1e6) * calidad / (w * h))), W = Math.round(w * q), H = Math.round(h * q), oy = h / 2 - f * .025, k = despierta && !quieto.matches ? lento(acota((t - despierta) / 1500)) : 1, a = hora();
    // al despertar, los punteros corren desde las 10:09 de la foto hasta la hora de verdad
    const T = k < 1 ? { h: mezcla(POSADA.h, a.h < POSADA.h ? a.h + 12 : a.h, k), s: mezcla(POSADA.s, a.s + 60, k) } : a; dibuja(o, { w: W, h: H, f: f * q * lupa, cx: w / 2 * q, cy: (oy + (h / 2 - oy) * lupa) * q, giro, t: T }); return k < 1;
  }
  const pide = () => { if (!cuadro && d.open && o) { antes = performance.now(); cuadro = requestAnimationFrame(anda); } };
  function anda(t) {
    cuadro = 0; if (!d.open || !o) return; const dt = Math.min(Math.max(t - antes, 1), 120); antes = t; let sigue = false;
    if (dt > 42) { if (++lentos > 14 && calidad > .35) { calidad *= .72; lentos = 0; } } else lentos = Math.max(0, lentos - .5);
    if (muestra) { const k = acota((t - muestra.t) / muestra.dura); giro = muestra.de + (muestra.vaiven ? Math.sin(k * TAU) * .62 * (1 - k * .25) : TAU * muestra.v * lento(k)); if (k === 1) { giro = muestra.vaiven ? 0 : muestra.de; muestra = null; } sigue = true; }
    else if (!agarra && vel) { giro += vel * dt; vel *= Math.exp(-dt / 420); if (Math.abs(vel) < .00008) vel = 0; sigue = true; }
    if (Math.abs(meta - lupa) > .002) { lupa = mezcla(lupa, meta, 1 - Math.exp(-dt / 120)); sigue = true; } else lupa = meta; esc.style.setProperty('--z', lupa);
    if (cuadra(t)) sigue = true; esc.classList.add('viva'); if (sigue) cuadro = requestAnimationFrame(anda);
  }
  // --- girar con el dedo ---
  mano.addEventListener('pointerdown', e => { if (e.button || !o) return; muestra = null; vel = 0; agarra = { x: e.clientX, y: e.clientY, t: e.timeStamp, mov: 0 }; try { mano.setPointerCapture(e.pointerId); } catch { /* ya se soltó */ } });
  mano.addEventListener('pointermove', e => { if (!agarra) return; const x = e.clientX - agarra.x; agarra.mov += Math.abs(x) + Math.abs(e.clientY - agarra.y) * .5; agarra.y = e.clientY; if (agarra.mov < 5) return; const g = x * 4.2 / Math.max(esc.clientWidth, 260); giro += g; vel = vel * .5 + g / Math.max(e.timeStamp - agarra.t, 1) * .5; agarra.x = e.clientX; agarra.t = e.timeStamp; mano.classList.add('gira'); pista.classList.add('fuera'); pide(); });
  const suelta = e => { if (!agarra) return; const toque = e.type === 'pointerup' && agarra.mov < 5; agarra = null; mano.classList.remove('gira'); if (toque) { vel = 0; acerca(); } else if (quieto.matches) vel = 0; pide(); }; mano.addEventListener('pointerup', suelta); mano.addEventListener('pointercancel', suelta);
  mano.addEventListener('keydown', e => { const g = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (!g) return; e.preventDefault(); muestra = null; if (quieto.matches) giro += g; else vel = g / 420; pide(); });
  function acerca(z = meta > 1 ? 1 : 1.9) { meta = z; const b = $('#lupa'); b.setAttribute('aria-pressed', z > 1); b.textContent = z > 1 ? 'Alejar' : 'Ver de cerca'; if (!o || quieto.matches) { lupa = z; esc.style.setProperty('--z', z); } pide(); }

  // --- color ---
  const marca = () => { $$('#acabados button').forEach((b, i) => b.setAttribute('aria-pressed', i === color)); $('#acabado').textContent = p.colores[color].nombre; };
  async function tinta(k) { color = k; marca(); if (!webgl) return; const yo = vez, x = await trae(p.id, k).catch(() => null); if (!x || yo !== vez || color !== k) return; o = x; fo.hidden = k > 0; if (!quieto.matches) muestra = { t: performance.now(), dura: 1500, de: giro, v: 1 }; pide(); }

  // --- abrir un producto ---
  async function pon(q, c = 0) {
    const yo = ++vez; p = q; color = c; o = null; muestra = null; vel = giro = 0; despierta = 0; agarra = null; esc.classList.remove('viva'); esc.className = `escena m-${p.mundo}`; acerca(1); lupa = 1; esc.style.setProperty('--z', 1); mide();
    fo.hidden = c > 0; fo.src = `fotos/${p.id}-m.webp`; const g = new Image(); g.src = `fotos/${p.id}.webp`; g.decode().then(() => { if (yo === vez) fo.src = g.src; }).catch(() => 0);
    $('#t-ver').textContent = titulo(p); $('.precio', d).textContent = precio(p); $('.texto', d).textContent = p.texto; $('.panel .ejemplo', d).classList.toggle('no', !!p.real); $('.ajuste', d).hidden = p.tipo !== 'relojes' || !!p.fijo; $('.panel', d).scrollTop = 0; d.scrollTop = 0;
    $('#acabados').replaceChildren(...p.colores.map((x, k) => nodo('button', { type: 'button', style: `--c:${x.muestra}`, 'aria-label': x.nombre, title: x.nombre, onclick: () => tinta(k) }))); $('.fila', d).hidden = p.colores.length < 2; marca();
    const T = PRODUCTOS.filter(x => x.tipo === p.tipo && x !== p), n = PRODUCTOS.indexOf(p), otros = [...T].sort((a, b) => (PRODUCTOS.indexOf(a) - n + 99) % 99 - (PRODUCTOS.indexOf(b) - n + 99) % 99).slice(0, 3); $('.otros h3', d).textContent = `Más en ${TIPOS.find(t => t[0] === p.tipo)[1].toLowerCase()}`; $('.otros ul', d).replaceChildren(...otros.map(x => nodo('li', {}, nodo('button', { type: 'button', 'aria-label': `${titulo(x)}, ${precio(x)}`, onclick: () => pon(x) }, foto(x, { sizes: '120px', loading: 'eager' })))));
    if (!webgl) { pista.hidden = true; return; } pista.classList.remove('fuera'); pista.textContent = 'Preparando el 3D';
    try { motor(v); const x = await trae(p.id, c); if (yo !== vez) return; await calienta(x); if (yo !== vez || !d.open) return; o = x; pista.textContent = dedo.matches ? 'Gíralo con el dedo' : 'Arrástralo para girarlo'; const t = performance.now(); despierta = t; if (!quieto.matches) muestra = { t: t + 250, dura: p.tipo === 'murales' ? 5200 : 7600, de: 0, v: 1, vaiven: p.tipo === 'murales' }; pide(); setTimeout(() => { if (yo === vez && d.open) trae(PRODUCTOS[(suma() + 1) % PRODUCTOS.length].id, 0).catch(() => 0); }, 2600); }
    catch { if (yo === vez) pista.hidden = true; }
  }
  const otro = n => pon(PRODUCTOS[(suma() + n + PRODUCTOS.length) % PRODUCTOS.length]); $('#ant').onclick = () => otro(-1); $('#sig').onclick = () => otro(1); $('#lupa').onclick = () => acerca(); $('#guardar').onclick = () => meter(p.id, color, esc); $('.cerrar', d).onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => { if (!$('dialog[open]')) document.documentElement.classList.remove('sin-scroll'); clearInterval(tic); vez++; o = null; }); new ResizeObserver(() => { if (d.open) { mide(); pide(); } }).observe(esc);
  return { abre(id, c = 0) { if (!d.open) d.showModal(); document.documentElement.classList.add('sin-scroll'); pon(PRODUCTOS.find(q => q.id === id), c); clearInterval(tic); tic = setInterval(() => { if (!document.hidden && !cuadro && (p.pun || p.lcd) && !p.fijo) pide(); }, 1000); }, cierra: () => d.close(), dialogo: d, estado: () => ({ id: p?.id, color, giro, viva: esc.classList.contains('viva'), quieta: !cuadro }) };
}
