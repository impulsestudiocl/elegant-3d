// Mi estuche: el carrito y la compra, en un cajón lateral forrado. Pasos: lo guardado, la entrega, el pago y el pedido.
import { $, $$, acota, nodo, quieto } from './util.js';
import { PRODUCTOS, TALLER, TIENDA, pesos, precio, producto, seVende, titulo, whatsapp } from './datos.js';
import { ESTADOS, nombreTaller, pedidos, real, ultimo } from './pedidos.js';
import { fotoChica } from './catalogo.js';

const CRUZ = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', ATRAS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const alto = (t, volver) => `<div class="alto">${volver ? `<button type="button" class="vuelve" data-paso-a="${volver}" aria-label="Volver">${ATRAS}</button>` : ''}<h2 tabindex="-1">${t}</h2><button type="button" class="cerrar" data-cierra aria-label="Cerrar mi estuche">${CRUZ}</button></div>`;
const campo = (id, t, x) => `<div class="campo"><label for="${id}">${t}</label>${x}<p class="error" id="e-${id}" hidden></p></div>`;
const FORMA = `
<section class="hoja forro" data-hoja="caja">${alto('Mi estuche')}
  <div class="rueda-hoja">
    <p class="de-regalo" hidden>Alguien te mandó su estuche. Aquí está lo que eligió: puedes regalárselo completo o sacar lo que quieras.</p>
    <div class="vacio"><p class="t">Aún está vacío</p><p>Elige un producto del catálogo o un servicio del taller.</p><a class="principal" href="#catalogo" data-cierra>Ver el catálogo</a>
      <form class="busca-pedido"><label for="b-codigo">¿Ya compraste? Mira cómo va tu pedido</label><div><input id="b-codigo" placeholder="K7MX-2P9Q" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"><button class="borde">Buscar</button></div><p class="error" id="e-b-codigo" hidden></p></form></div>
    <ul id="lineas"></ul>
    <div class="si-cosas regalo"><label class="marca-ok"><input type="checkbox" id="regala">Es un regalo: va envuelto y con tarjeta</label><div id="dedicatoria" hidden><label for="dedica">Qué dice la tarjeta</label><textarea id="dedica" maxlength="90" rows="2"></textarea><p id="carta" class="t" aria-hidden="true"></p></div></div>
    <p class="si-algo enlaces"><button type="button" id="manda">Mandárselo a quien me lo regale</button><button type="button" id="vaciar">Vaciar</button></p>
  </div>
  <div class="cierre"><p class="si-cosas"><span>Total</span><span class="ruedas" role="img"></span></p><p class="si-taller">El trabajo del taller se cotiza al ver tu pieza.</p><button type="button" id="seguir" class="principal">Ir a la entrega</button></div>
</section>
<form class="hoja papel" data-hoja="entrega" novalidate>${alto('Entrega', 'caja')}
  <div class="rueda-hoja">
    <fieldset class="si-envio"><legend>¿Cómo lo recibes?</legend><div class="opciones grandes"><label><input type="radio" name="entrega" value="retiro"><span><b>Retiro en la tienda</b>Mall Pumay, local 1901. Sin costo</span></label><label><input type="radio" name="entrega" value="envio"><span><b>Envío por pagar</b>El correo te cobra el despacho al entregarlo</span></label></div></fieldset>
    <fieldset class="si-retiro"><legend>¿Qué día y a qué hora pasas?</legend><div id="dias" class="opciones"></div>
      <div class="reloj-hora"><button type="button" id="menos-hora" aria-label="Media hora antes">−</button><div id="hora-retiro" role="slider" tabindex="0" aria-label="Hora de retiro, mueve los punteros"><i></i><i></i></div><button type="button" id="mas-hora" aria-label="Media hora después">+</button><p><output id="hora-texto"></output><span>Mueve los punteros para elegir.</span></p></div></fieldset>
    <fieldset class="si-despacho"><legend>¿A dónde va?</legend>${campo('direccion-e', 'Calle, número y depto', '<input id="direccion-e" name="direccion" autocomplete="street-address" maxlength="120">')}${campo('comuna-e', 'Comuna', '<input id="comuna-e" name="comuna" autocomplete="address-level2" maxlength="60">')}</fieldset>
    <fieldset><legend>Tus datos</legend>${campo('nombre', 'Nombre y apellido', '<input id="nombre" name="nombre" autocomplete="name" maxlength="60">')}${campo('fono', 'WhatsApp', '<div class="fono"><span aria-hidden="true">+56 9</span><input id="fono" name="fono" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="1234 5678"></div>')}${campo('correo', 'Correo', '<input id="correo" name="correo" type="email" autocomplete="email" maxlength="120"><small>Ahí te llega el comprobante y cada aviso</small>')}<input class="miel" name="web" tabindex="-1" autocomplete="off" aria-hidden="true"></fieldset>
  </div>
  <div class="cierre"><button class="principal" id="a-pagar">Ir al pago</button></div>
</form>
<form class="hoja papel" data-hoja="pago" novalidate>${alto('Pago', 'entrega')}
  <div class="rueda-hoja">
    <ul class="resumen"></ul>
    <fieldset><legend>¿Cómo pagas?</legend><div class="opciones grandes" id="medios"><label><input type="radio" name="pago" value="webpay"><span><b>Webpay</b>Crédito, débito o prepago, en la página de Transbank</span></label><label class="en-tienda"><input type="radio" name="pago" value="tienda"><span><b>En la tienda</b>Lo reservas ahora y pagas al retirar</span></label></div></fieldset>
    <p class="letra">Al comprar aceptas las condiciones de <button type="button" data-derechos>cambios, retracto y garantía</button>.</p>
    <p class="error" id="e-pago" role="alert" hidden></p>
  </div>
  <div class="cierre"><p><span>Total<small></small></span><span class="ruedas" role="img"></span></p><button class="principal" id="paga"></button></div>
</form>
<section class="hoja papel" data-hoja="banco">${alto('Webpay de muestra')}
  <div class="rueda-hoja"><p class="aviso-muestra"><b>Aquí no se cobra nada.</b> En la página real, en este paso se abre Webpay de Transbank y la persona paga ahí con su tarjeta. Elige qué pasaría:</p><p class="monto"></p><button type="button" class="principal" data-simula="1">Simular pago aprobado</button><button type="button" class="borde" data-simula="">Simular pago rechazado</button></div>
</section>
<section class="hoja papel" data-hoja="pedido">${alto('Tu pedido')}
  <div class="rueda-hoja" id="estado-pedido"></div>
</section>`;

const CLAVE = 'elegant-estuche-4', TOPE = 9, vacio = () => ({ cosas: [], taller: [], regalo: false, dedica: '', nombre: '', fono: '', correo: '', entrega: 'retiro', direccion: '', comuna: '', dia: '', hora: 16, pago: 'webpay' });
const cm = v => `${String(v).replace('.', ',')} cm`, clave = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, hhmm = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`, ahora = () => { const d = new Date(); return Math.ceil((d.getHours() + d.getMinutes() / 60) * 2) / 2; };
const dias = () => Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; }).filter((d, i) => d.getDay() !== 0 && !TIENDA.feriados.includes(`${d.getMonth() + 1}-${d.getDate()}`) && (i || ahora() + 1 <= TIENDA.cierra)).slice(0, 6);
const dice = (d, largo) => { const m = new Date(); if (!largo) { if (d.toDateString() === m.toDateString()) return 'Hoy'; m.setDate(m.getDate() + 1); if (d.toDateString() === m.toDateString()) return 'Mañana'; } return d.toLocaleDateString('es-CL', largo ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric' }).replace(/[.,]/g, ''); }, fechaDe = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d, 12); };

export function estuche({ cambio, derechos }) {
  const dlg = $('#estuche'), aviso = $('#aviso'); dlg.innerHTML = FORMA; const hojas = Object.fromEntries($$('[data-hoja]', dlg).map(h => [h.dataset.hoja, h])), fe = hojas.entrega.elements, D = dias(); let E = vacio(), ultimoE = null, espera = 0, enCurso = null;
  try { E = { ...E, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { /* parte vacío */ }
  E.cosas = E.cosas.filter(x => { const p = producto(x.id); return p && seVende(p) && x.n > 0 && x.n <= TOPE; }); E.taller = E.taller.filter(x => TALLER.some(t => t.id === x)); if (!TIENDA.envio) E.entrega = 'retiro'; if (!D.some(d => clave(d) === E.dia)) E.dia = clave(D[0]);
  const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch { /* navegación privada */ } }, unidades = () => E.cosas.reduce((s, x) => s + x.n, 0), total = () => E.cosas.reduce((s, x) => s + x.n * producto(x.id).precio, 0), cuantas = () => unidades() + E.taller.length, tope = p => Math.min(TOPE, p.stock ?? TOPE);

  // ───── avisos y el total que gira como un calendario de reloj ─────
  function avisa(t, boton, fn) { clearTimeout(espera); aviso.replaceChildren(nodo('span', { textContent: t })); if (boton) aviso.append(nodo('button', { type: 'button', textContent: boton, onclick: () => { aviso.classList.remove('ve'); fn(); } })); ($$('dialog[open]').pop() || document.body).append(aviso); requestAnimationFrame(() => aviso.classList.add('ve')); espera = setTimeout(() => aviso.classList.remove('ve'), boton ? 5000 : 2800); }
  const ruedas = $$('.ruedas', dlg).map(r => ({ r, d: [] }));
  function rueda() { const t = pesos(total()); for (const w of ruedas) { const L = [...t]; while (w.d.length > L.length) w.d.shift().remove(); while (w.d.length < L.length) { const e = nodo('span', { className: 'rueda' }); w.r.prepend(e); w.d.unshift(e); } L.forEach((c, i) => { const e = w.d[i], n = '0123456789'.indexOf(c); if (n < 0) { e.className = 'rueda fija'; e.replaceChildren(c); } else { if (!e.firstElementChild) { e.className = 'rueda'; e.replaceChildren(nodo('b', { innerHTML: '0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9' })); } e.firstElementChild.style.transform = `translateY(${-n * 10}%)`; e.firstElementChild.style.transitionDelay = `${(L.length - i) * 35}ms`; } }); w.r.setAttribute('aria-label', t); } }
  const recuerda = () => { ultimoE = JSON.stringify(E); }, deshace = () => { E = JSON.parse(ultimoE); pinta(); };

  // ───── lo guardado ─────
  function linea(x) {
    const p = producto(x.id), con = x.correa != null, t = titulo(p), sal = nodo('output', { textContent: x.correa === 'tienda' ? '' : cm(x.correa || 17) });
    return nodo('li', {}, fotoChica(p, { className: 'mini-foto' }), nodo('div', { className: 'datos' }, nodo('strong', { textContent: t }), nodo('span', { className: 'vale', textContent: pesos(p.precio * x.n) }),
      nodo('div', { className: 'cuantos', role: 'group', 'aria-label': `Cantidad de ${t}` }, nodo('button', { type: 'button', textContent: '−', 'aria-label': x.n > 1 ? 'Quitar uno' : `Sacar ${t}`, onclick: () => resta(x) }), nodo('b', { textContent: x.n }), nodo('button', { type: 'button', textContent: '+', 'aria-label': 'Agregar uno', disabled: x.n >= tope(p), onclick: () => { x.n++; pinta(); } }))),
    nodo('button', { type: 'button', className: 'saca', 'aria-label': `Sacar ${t}`, innerHTML: CRUZ, onclick: () => resta(x, true) }),
    p.tipo === 'relojes' ? nodo('div', { className: 'correa' }, nodo('label', { className: 'marca-ok' }, nodo('input', { type: 'checkbox', checked: con, onchange: e => { x.correa = e.target.checked ? 17 : null; pinta(); } }), 'Ajustar la correa a mi muñeca'), con ? nodo('div', { className: 'muneca' }, x.correa === 'tienda' ? null : nodo('input', { type: 'range', min: 13, max: 23, step: .5, value: x.correa, 'aria-label': 'Contorno de tu muñeca en centímetros', oninput: e => { x.correa = +e.target.value; sal.textContent = cm(x.correa); guarda(); } }), sal, nodo('button', { type: 'button', textContent: x.correa === 'tienda' ? 'Mejor la mido yo' : 'No sé, mídanme en la tienda', onclick: () => { x.correa = x.correa === 'tienda' ? 17 : 'tienda'; pinta(); } })) : null) : null);
  }
  const lineaTaller = id => nodo('li', { className: 'servicio' }, nodo('div', { className: 'datos' }, nodo('strong', { textContent: nombreTaller(id) }), nodo('span', { textContent: 'Se cotiza al verlo en la tienda' })), nodo('button', { type: 'button', className: 'saca', 'aria-label': `Quitar ${nombreTaller(id)}`, innerHTML: CRUZ, onclick: () => taller(id) }));
  function pinta() {
    guarda(); const n = cuantas(), u = unidades(); $$('[data-cuenta]').forEach(e => { e.textContent = n; e.hidden = !n; }); $('#lineas').replaceChildren(...E.cosas.map(linea), ...E.taller.map(lineaTaller)); rueda(); dlg.classList.toggle('nada', !n); dlg.classList.toggle('solo-taller', !!n && !u); $('#seguir').textContent = u ? 'Ir a la entrega' : 'Elegir día y hora';
    $('#regala').checked = E.regalo; if ($('#dedica').value !== E.dedica) $('#dedica').value = E.dedica; $('#dedicatoria').hidden = !E.regalo; carta(); if (!u) E.entrega = 'retiro'; dlg.classList.toggle('va-envio', E.entrega === 'envio'); $('.si-envio', dlg).hidden = !TIENDA.envio || !u;
    for (const k of ['nombre', 'fono', 'correo', 'direccion', 'comuna']) if (fe[k].value !== E[k]) fe[k].value = E[k]; $$('[name=entrega]', dlg).forEach(i => { i.checked = i.value === E.entrega; }); $$('[name=dia]', dlg).forEach(i => { i.checked = i.value === E.dia; }); ponHora();
    if (E.entrega === 'envio' && E.pago === 'tienda' || !['webpay', 'tienda'].includes(E.pago)) E.pago = 'webpay'; $('.en-tienda', dlg).hidden = E.entrega === 'envio'; $$('[name=pago]', dlg).forEach(i => { i.checked = i.value === E.pago; }); $('#paga').textContent = E.pago === 'webpay' ? `Pagar ${pesos(total())}` : 'Reservar'; $('#a-pagar').textContent = u ? 'Ir al pago' : 'Agendar mi visita';
    $('.resumen', dlg).replaceChildren(...E.cosas.map(x => { const p = producto(x.id); return nodo('li', {}, nodo('span', { textContent: `${x.n > 1 ? `${x.n} × ` : ''}${titulo(p)}` }), nodo('b', { textContent: pesos(p.precio * x.n) })); }), ...E.taller.map(t => nodo('li', {}, nodo('span', { textContent: nombreTaller(t) }), nodo('b', { textContent: 'Se cotiza' }))), nodo('li', { className: 'como' }, nodo('span', { textContent: E.entrega === 'envio' ? `Envío por pagar a ${E.direccion}, ${E.comuna}` : `Retiras el ${dice(fechaDe(E.dia), true)} a las ${hhmm(E.hora)}` }))); $('[data-hoja=pago] .cierre small').textContent = E.entrega === 'envio' ? 'más el despacho, que pagas al recibir' : ''; cambio?.();
  }
  function carta() { $('#carta').textContent = E.dedica || 'Feliz cumpleaños, papá'; $('#carta').classList.toggle('ejemplo-carta', !E.dedica); }

  // ───── agregar y sacar ─────
  function vuela(origen, p, fin) {
    const a = origen?.getBoundingClientRect(); if (quieto.matches || !a?.width) return fin(); const im = fotoChica(p, { className: 'fantasma', loading: 'eager' }), b = $('.boton-estuche').getBoundingClientRect(), h = Math.min(a.height * .8, 340), w = h * .8, x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - h / 2; im.style.cssText = `width:${w}px;height:${h}px;left:${x0}px;top:${y0}px`; (origen.closest('dialog') || document.body).append(im);
    const dx = b.left + 26 - x0 - w / 2, dy = b.top + b.height / 2 - y0 - h / 2; im.animate([{ transform: 'none', opacity: 0 }, { transform: 'translateY(-10px) scale(1.02)', opacity: 1, offset: .16 }, { transform: `translate(${dx}px, ${dy}px) scale(${40 / h})`, opacity: 1, offset: .94 }, { transform: `translate(${dx}px, ${dy}px) scale(${30 / h})`, opacity: 0 }], { duration: 680, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => { im.remove(); fin(); };
  }
  function suma(id) { const p = producto(id); if (!p || !seVende(p)) return false; const x = E.cosas.find(q => q.id === id); if (x && x.n >= tope(p)) { avisa(p.stock ? `Queda${p.stock > 1 ? 'n' : ''} ${p.stock} en la tienda.` : `Máximo ${TOPE} del mismo modelo.`); return false; } if (x) x.n++; else E.cosas.push({ id, n: 1 }); guarda(); return true; }
  function mete(id, origen) { recuerda(); if (!suma(id)) return; vuela(origen, producto(id), () => { pinta(); $$('[data-cuenta]').forEach(e => e.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: quieto.matches ? 1 : 360, easing: 'cubic-bezier(.3,1.8,.5,1)' })); avisa('Quedó en tu estuche.', 'Ver estuche', abre); }); }
  /** "Comprar ahora": queda en el estuche y pasa directo a la entrega */
  function compra(id) { if (!E.cosas.some(x => x.id === id) && !suma(id)) return; pinta(); abre('entrega'); }
  function resta(x, todo) { recuerda(); x.n = todo ? 0 : x.n - 1; if (x.n < 1) { E.cosas = E.cosas.filter(q => q !== x); avisa(`Sacaste ${titulo(producto(x.id))}.`, 'Deshacer', deshace); } pinta(); }
  function taller(id) { recuerda(); const n = nombreTaller(id); if (E.taller.includes(id)) { E.taller = E.taller.filter(q => q !== id); pinta(); avisa(`Quitaste ${n.toLowerCase()}.`, 'Deshacer', deshace); } else { E.taller.push(id); pinta(); avisa(`${n} quedó en tu estuche.`, dlg.open ? null : 'Ver estuche', abre); } }

  // ───── la hora de retiro se elige moviendo los punteros de un reloj ─────
  const esf = $('#hora-retiro'); let gira = null; function ponHora() { const h = E.hora; esf.style.setProperty('--h', `${h % 12 * 30}deg`); esf.style.setProperty('--m', `${h % 1 * 360}deg`); esf.setAttribute('aria-valuenow', h); esf.setAttribute('aria-valuetext', hhmm(h)); $('#hora-texto').textContent = hhmm(h); }
  const hora = h => { const v = acota(Math.round(h * 2) / 2, E.dia === clave(new Date()) ? Math.max(TIENDA.abre, ahora() + 1) : TIENDA.abre, TIENDA.cierra); if (v !== E.hora) { E.hora = v; ponHora(); guarda(); if (gira) navigator.vibrate?.(6); } }, angulo = e => { const r = esf.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI; };
  esf.addEventListener('pointerdown', e => { gira = { a: angulo(e), h: E.hora }; try { esf.setPointerCapture(e.pointerId); } catch { /* ya se soltó */ } e.preventDefault(); esf.focus({ preventScroll: true }); }); esf.addEventListener('pointermove', e => { if (!gira) return; const a = angulo(e); let d = a - gira.a; if (d > 180) d -= 360; if (d < -180) d += 360; gira.a = a; gira.h = acota(gira.h + d / 90, TIENDA.abre - .2, TIENDA.cierra + .2); hora(gira.h); }); for (const k of ['pointerup', 'pointercancel']) esf.addEventListener(k, () => { gira = null; });
  esf.addEventListener('keydown', e => { const d = { ArrowUp: .5, ArrowRight: .5, ArrowDown: -.5, ArrowLeft: -.5 }[e.key]; if (d) { e.preventDefault(); hora(E.hora + d); } }); $('#menos-hora').onclick = () => hora(E.hora - .5); $('#mas-hora').onclick = () => hora(E.hora + .5); esf.setAttribute('aria-valuemin', TIENDA.abre); esf.setAttribute('aria-valuemax', TIENDA.cierra); hora(E.hora);
  $('#dias').append(...D.map(d => nodo('label', {}, nodo('input', { type: 'radio', name: 'dia', value: clave(d), onchange: () => { E.dia = clave(d); hora(E.hora); guarda(); } }), nodo('span', { textContent: dice(d) }))));

  // ───── formularios ─────
  $('#regala').onchange = e => { E.regalo = e.target.checked; pinta(); if (E.regalo) $('#dedica').focus(); }; $('#dedica').oninput = e => { E.dedica = e.target.value; carta(); guarda(); };
  const celular = t => { let d = t.replace(/\D/g, ''); if (d.length > 9 && d.startsWith('56')) d = d.slice(2); if (d.length > 8 && d.startsWith('9')) d = d.slice(1); return d.slice(0, 8); };
  const reclama = (id, t) => { const e = $(`#e-${id}`), i = $(`#${id}`); e.textContent = t || ''; e.hidden = !t; if (t) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', e.id); } else i.removeAttribute('aria-invalid'); return t ? i : null; };
  hojas.entrega.addEventListener('input', e => { const { name, value, id } = e.target; if (name === 'entrega') { E.entrega = value; pinta(); } else if (name in E && name !== 'dia') { E[name] = name === 'fono' ? celular(value) : value; if (name === 'fono') { const p = E.fono; e.target.value = p.length > 4 ? `${p.slice(0, 4)} ${p.slice(4)}` : p; } guarda(); } if (e.target.getAttribute('aria-invalid')) reclama(id, ''); });
  function revisa() { const c = E.correo.trim(), u = unidades(); return [E.entrega === 'envio' && reclama('direccion-e', E.direccion.trim().length < 5 && 'Escribe la calle y el número.'), E.entrega === 'envio' && reclama('comuna-e', E.comuna.trim().length < 3 && 'Falta la comuna.'), reclama('nombre', E.nombre.trim().length < 2 && 'Escribe tu nombre.'), reclama('fono', E.fono.length !== 8 && 'Faltan números: son 8 después del +56 9.'), reclama('correo', (u && !c || c && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/i.test(c)) && (c ? 'Revisa el correo: algo está mal escrito.' : 'Lo necesitas para el comprobante.'))].filter(Boolean)[0]; }
  hojas.entrega.addEventListener('submit', async e => { e.preventDefault(); const m = revisa(); if (m) { m.focus(); m.scrollIntoView({ block: 'center' }); return; } pinta(); if (unidades()) paso('pago'); else await manda($('#a-pagar')); });
  hojas.pago.addEventListener('change', e => { if (e.target.name === 'pago') { E.pago = e.target.value; pinta(); } }); hojas.pago.addEventListener('submit', async e => { e.preventDefault(); await manda($('#paga')); });
  async function manda(b) {
    if (enCurso || !cuantas()) return; const t = b.textContent, er = $('#e-pago'); er.hidden = true; enCurso = true; b.disabled = true; b.textContent = 'Un momento…';
    try {
      const u = unidades(), r = await pedidos.pide({ cosas: E.cosas.map(({ id, n, correa }) => ({ id, n, correa: correa ?? undefined })), taller: E.taller, regalo: E.regalo && !!u, dedica: E.regalo ? E.dedica.trim() : '', entrega: E.entrega, dia: E.entrega === 'retiro' ? E.dia : '', hora: E.hora, direccion: E.direccion.trim(), comuna: E.comuna.trim(), nombre: E.nombre.trim(), fono: E.fono, correo: E.correo.trim(), pago: u ? E.pago : 'tienda', web: fe.web.value });
      if (r.webpay) return alBanco(r.webpay); if (r.simula) { hojas.banco.codigo = r.pedido.codigo; $('.monto', hojas.banco).textContent = pesos(r.pedido.total); return paso('banco'); } vaciado(); muestra(r.pedido, true);
    } catch (x) { if (dlg.dataset.paso === 'pago') { er.textContent = x.message; er.hidden = false; er.scrollIntoView({ block: 'center' }); } else avisa(x.message); } finally { enCurso = null; b.disabled = false; b.textContent = t; }
  }
  /** va a la página de Transbank. Se vuelve por la misma dirección, con el resultado escrito en ella */
  function alBanco({ url, token }) { const f = nodo('form', { method: 'POST', action: url }, nodo('input', { type: 'hidden', name: 'token_ws', value: token })); document.body.append(f); f.submit(); }
  $$('[data-simula]', dlg).forEach(b => { b.onclick = async () => { b.disabled = true; try { const r = await pedidos.confirma({ codigo: hojas.banco.codigo, aprobado: !!b.dataset.simula }); resuelve(r); } finally { b.disabled = false; } }; });
  function resuelve({ pedido, aprobado }) { if (aprobado) { vaciado(); muestra(pedido, true); } else { paso('pago'); const er = $('#e-pago'); er.textContent = 'El pago no se hizo y no se cobró nada. Puedes intentar de nuevo o elegir otra forma.'; er.hidden = false; } }
  /** al volver de Transbank */
  async function vuelve(d) { abre('pedido'); $('#estado-pedido').replaceChildren(nodo('p', { className: 'letra', textContent: 'Confirmando tu pago con Transbank…' })); try { const r = await pedidos.confirma(d); if (cuantas() || r.aprobado) resuelve(r); else muestra(r.pedido); } catch (e) { $('#estado-pedido').replaceChildren(nodo('p', { className: 'error', textContent: e.message }), nodo('a', { className: 'borde', href: whatsapp('Hola, pagué en la página y no vi la confirmación.'), target: '_blank', rel: 'noopener', textContent: 'Escribir a la tienda' })); } }
  const vaciado = () => { E = { ...vacio(), nombre: E.nombre, fono: E.fono, correo: E.correo, direccion: E.direccion, comuna: E.comuna, dia: E.dia, hora: E.hora }; pinta(); };

  // ───── el pedido: código, en qué va y qué falta ─────
  function muestra(p, nuevo) {
    const i = ESTADOS.findIndex(s => s.id === p.estado), mal = p.estado === 'anulado', envio = p.entrega === 'envio', sale = { recibido: envio ? 'Lo revisamos y te avisamos cuando salga.' : p.cosas.length ? `Lo tenemos listo para el ${p.dia ? dice(fechaDe(p.dia), true) : 'día que elegiste'} a las ${hhmm(p.hora)}.` : `Te esperamos el ${p.dia ? dice(fechaDe(p.dia), true) : 'día que elegiste'} a las ${hhmm(p.hora)}.`, preparando: 'Lo estamos preparando.', listo: envio ? 'Va en camino. El despacho se paga al recibir.' : 'Ya puedes pasar a buscarlo.', entregado: 'Entregado. Gracias por comprar en la tienda.', 'por pagar': 'Todavía no se confirma el pago.' }[p.estado];
    const copia = async () => { try { await navigator.clipboard.writeText(p.codigo); avisa('Código copiado.'); } catch { avisa(`Tu código es ${p.codigo}`); } };
    // lo que no está pagado ni en preparación se puede cancelar aquí mismo. Pide un segundo toque para confirmar
    const cancela = async e => { const b = e.target; if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = '¿Seguro? Toca de nuevo'; return; } b.disabled = true; try { muestra(await pedidos.cancela(p.codigo)); avisa('Tu pedido quedó cancelado.'); } catch (x) { b.disabled = false; avisa(x.message); } }, deja = p.estado === 'recibido' && !p.pagado;
    $('#estado-pedido').replaceChildren(...[nodo('p', { className: 'gracias', textContent: mal ? 'Este pedido se anuló' : nuevo ? `Listo, ${p.nombre}` : `Hola, ${p.nombre}` }), mal ? null : nodo('ol', { className: 'pista-pedido' }, ...ESTADOS.map((s, k) => nodo('li', { className: k <= i ? 'si' : '', 'aria-current': k === i ? 'step' : null }, envio && s.envio || s.nombre))), mal ? null : nodo('p', { className: 'sale', textContent: sale }), p.nota ? nodo('p', { className: 'nota-tienda', textContent: `La tienda dice: ${p.nota}` }) : null,
      nodo('p', { className: 'codigo' }, 'Tu código ', nodo('b', { textContent: p.codigo }), nodo('button', { type: 'button', textContent: 'Copiar', onclick: copia })),
      nodo('ul', { className: 'resumen' }, ...p.cosas.map(x => nodo('li', {}, nodo('span', { textContent: `${x.n > 1 ? `${x.n} × ` : ''}${x.nombre}` }), nodo('b', { textContent: pesos(x.precio * x.n) }))), ...p.taller.map(t => nodo('li', {}, nodo('span', { textContent: nombreTaller(t) }), nodo('b', { textContent: 'Se cotiza' }))), p.total ? nodo('li', { className: 'suma' }, nodo('span', { textContent: p.pagado ? 'Pagado con Webpay' : mal ? 'Total' : 'Pagas en la tienda' }), nodo('b', { textContent: pesos(p.total) })) : null),
      real || !nuevo ? null : nodo('p', { className: 'aviso-muestra' }, 'Esta página todavía es una propuesta: el pedido quedó solo en este equipo y no se cobró nada.'),
      nodo('p', { className: 'enlaces' }, nodo('a', { href: whatsapp(`Hola, tengo una consulta por mi pedido ${p.codigo}.`), target: '_blank', rel: 'noopener', textContent: 'Escribir a la tienda' }), !envio && !mal ? nodo('a', { href: TIENDA.mapa, target: '_blank', rel: 'noopener', textContent: 'Cómo llegar' }) : null, nodo('button', { type: 'button', textContent: 'Seguir mirando', onclick: () => dlg.close() }), deja ? nodo('button', { type: 'button', textContent: p.cosas.length ? 'Cancelar mi pedido' : 'Cancelar mi hora', onclick: cancela }) : null)].filter(Boolean)); paso('pedido');
  }
  async function buscaPedido(c, callado) { const e = $('#e-b-codigo'); e.hidden = true; try { const p = await pedidos.mio(c); if (!dlg.open) abre('pedido'); muestra(p); } catch (x) { if (callado) return; paso('caja'); e.textContent = x.message; e.hidden = false; } }
  $('.busca-pedido', dlg).addEventListener('submit', e => { e.preventDefault(); buscaPedido($('#b-codigo').value); });
  /** Desde "Ver mi pedido": el último de este equipo o la casilla para escribir el código */
  function sigue() { abre('caja'); const c = ultimo(); if (c) { $('#b-codigo').value = c; buscaPedido(c); } else { dlg.classList.add('nada'); $('#b-codigo').focus(); } }

  // ───── mandar el estuche a otra persona para que lo regale ─────
  $('#manda').onclick = async () => { const u = `${location.href.split(/[?#]/)[0]}#regalo--${E.cosas.map(x => x.id).join('--')}`, t = `Esto es lo que me gustó en Relojería Elegant: ${u}`; if (!E.cosas.length) return avisa('Primero guarda algún producto.'); try { await navigator.clipboard.writeText(t); avisa('Mensaje copiado: pégalo donde quieras.', 'WhatsApp', () => enlaza(t)); } catch { enlaza(t); } };
  const enlaza = t => { const a = nodo('a', { href: `https://wa.me/?text=${encodeURIComponent(t)}`, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); };
  function recibe(ids) { const v = ids.filter(id => { const p = producto(id); return p && seVende(p); }); if (!v.length) return avisa('Lo que te mandaron ya no está a la venta.'); recuerda(); for (const id of v) if (!E.cosas.some(x => x.id === id)) E.cosas.push({ id, n: 1 }); E.regalo = true; pinta(); abre('caja'); $('.de-regalo', dlg).hidden = false; }

  // ───── abrir, cerrar y pasar de hoja ─────
  function paso(k) { dlg.dataset.paso = k; for (const [n, h] of Object.entries(hojas)) { h.hidden = n !== k; if (n === k) $('.rueda-hoja', h)?.scrollTo({ top: 0 }); } if (dlg.open) $('h2', hojas[k]).focus({ preventScroll: true }); }
  function abre(k) { $$('dialog[open]').forEach(d => d !== dlg && d.close()); $('.de-regalo', dlg).hidden = true; pinta(); paso(typeof k === 'string' ? k : 'caja'); if (!dlg.open) dlg.showModal(); document.documentElement.classList.add('sin-scroll'); aviso.classList.remove('ve'); $('h2', hojas[dlg.dataset.paso]).focus({ preventScroll: true }); }
  dlg.addEventListener('close', () => { if (!$('dialog[open]')) document.documentElement.classList.remove('sin-scroll'); document.body.append(aviso); pinta(); }); dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-cierra]')) dlg.close(); const v = e.target.closest('[data-paso-a]'); if (v) paso(v.dataset.pasoA); if (e.target.closest('[data-derechos]')) derechos(); });
  $$('[data-abre]').forEach(b => { b.onclick = () => abre('caja'); }); $('#seguir').onclick = () => cuantas() && paso('entrega'); $('#vaciar').onclick = () => { recuerda(); E = { ...E, cosas: [], taller: [], regalo: false, dedica: '' }; pinta(); avisa('Vaciaste el estuche.', 'Deshacer', deshace); };
  paso('caja'); pinta(); void PRODUCTOS; void precio;
  return { mete, compra, taller, abre, avisa, sigue, recibe, vuelve, tieneTaller: id => E.taller.includes(id), estado: () => JSON.parse(JSON.stringify(E)) };
}
