/**
 * Pedidos de Relojería Elegant. Va en la cuenta de Google de la tienda (Extensiones, Apps Script de la planilla).
 * Guarda los pedidos en la planilla, manda los correos, cobra con Webpay Plus y lleva precios y stock.
 * Cómo se instala, paso a paso: servidor/INSTALAR.md
 *
 * 1. Instalar   2. Lo que pide la página   3. Webpay   4. El panel de la tienda   5. Planilla y Drive   6. Correos   7. Revisar lo que llega
 */
const ZONA = 'America/Santiago', TOPE_FOTO = 1600000, TOPE_CANTIDAD = 9, MINUTOS_PAGO = 15;   // MINUTOS_PAGO: cuánto se guarda el stock mientras alguien paga
const ESTADOS = ['por pagar', 'recibido', 'preparando', 'listo', 'entregado', 'anulado'];
const HOJAS = {
  Ajustes: ['Qué', 'Valor', 'Para qué sirve'],
  Productos: ['id', 'producto', 'precio', 'stock', 'oculto', 'tipo', 'marca', 'nombre', 'detalle', 'colores', 'foto', 'confirmado', 'desde'],
  Pedidos: ['código', 'creado', 'estado', 'pagado', 'total', 'productos', 'taller', 'nombre', 'whatsapp', 'correo', 'entrega', 'día', 'hora', 'dirección', 'comuna', 'regalo', 'dedicatoria', 'pago', 'token', 'autorización', 'nota', 'cambiado', 'cosas'],
};
/** Marca y nombre juntos, igual que en la página: "Festina rectangular de acero" */
const completoDe = (marca, nombre) => marca && !nombre.startsWith(marca) ? `${marca} ${/^[A-Z]-?\d/.test(nombre) ? nombre : nombre.charAt(0).toLowerCase() + nombre.slice(1)}` : nombre;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const TALLER = { vidrio: 'Cambio de vidrio', punteros: 'Ajuste de punteros', aplicaciones: 'Pegado de aplicaciones', maquina: 'Limpieza de máquina', modulo: 'Cambio de módulo', pila: 'Cambio de pila', correas: 'Cambio de correa', joyas: 'Reparación de joyas', mural: 'Máquina para reloj mural', llaves: 'Copia de llaves' };

// ───────────── 1. INSTALAR: se ejecuta una sola vez ─────────────

function instalar() {
  const libro = SpreadsheetApp.getActive(); libro.setSpreadsheetTimeZone(ZONA);
  Object.keys(HOJAS).forEach(nombre => {
    if (libro.getSheetByName(nombre)) return;                              // si ya existe no se toca: no se pierde nada
    const h = libro.insertSheet(nombre), n = HOJAS[nombre].length;
    h.getRange(1, 1, h.getMaxRows(), n).setNumberFormat('@');              // todo como texto: los teléfonos no se cortan
    h.getRange(1, 1, 1, n).setValues([HOJAS[nombre]]).setFontWeight('bold'); h.setFrozenRows(1);
    if (nombre === 'Ajustes') {
      const inicial = [
        ['clave del panel', Utilities.getUuid().replace(/-/g, '').slice(0, 10), 'La que se escribe para entrar al panel. Cámbiala por una larga que recuerdes'],
        ['correo', Session.getEffectiveUser().getEmail(), 'Dónde llegan los pedidos nuevos'],
        ['página', 'https://impulsestudiocl.github.io/elegant-3d/', 'Dirección de la página. De ahí se leen los productos la primera vez y ahí vuelve Webpay'],
        ['dirección', 'Mall Pumay, Av. 5 de Abril 33, primer piso, local 1901, Maipú', 'Cómo sale en los correos'],
        ['webpay', 'prueba', 'prueba: página de pruebas de Transbank, no cobra. real: cobra de verdad. no: solo se reserva y se paga en la tienda'],
        ['webpay código', '', 'Código de comercio que entrega Transbank. La llave secreta NO va aquí: se guarda con guardarLlave()'],
        ['carpeta', '', 'Se llena sola: la carpeta de Drive donde quedan las fotos de productos nuevos'],
      ];
      h.getRange(2, 1, inicial.length, n).setValues(inicial);
    }
    h.autoResizeColumns(1, n);
  });
  carpeta(); traerProductos();
  const a = ajustes(); correo(a.correo, 'Tu tienda en línea quedó instalada', ['Ya puedes recibir pedidos.', `Clave del panel: ${a['clave del panel']}`, 'Puedes cambiarla en la hoja Ajustes de la planilla.']);
}
/** Copia a la planilla los productos de la página que todavía no estén. Lo que la tienda ya cambió no se toca */
function traerProductos() {
  const pag = ajustes()['página'].replace(/[^/]*$/, ''), L = JSON.parse(UrlFetchApp.fetch(`${pag}datos/productos.json`).getContentText('UTF-8')), ya = new Set(filas('Productos').map(p => p.id)), F = L.filter(p => !ya.has(p.id)).map(p => ({ id: p.id, producto: completoDe(p.marca, p.nombre), precio: p.precio || '', desde: p.desde ? 'sí' : '', tipo: p.tipo, marca: p.marca, nombre: p.nombre }));
  if (F.length) { const h = SpreadsheetApp.getActive().getSheetByName('Productos'), k = HOJAS.Productos; h.getRange(h.getLastRow() + 1, 1, F.length, k.length).setNumberFormat('@').setValues(F.map(o => k.map(c => seguro(o[c])))); }
  CacheService.getScriptCache().remove('catalogo'); return F.length;
}
/** Para cobrar de verdad: pega aquí la llave secreta de Transbank, ejecuta esta función una vez y después bórrala de aquí */
function guardarLlave() { const LLAVE = ''; if (!LLAVE) throw new Error('Pega la llave entre las comillas antes de ejecutar.'); PropertiesService.getScriptProperties().setProperty('webpay', LLAVE); }

// ───────────── 2. LO QUE PIDE LA PÁGINA ─────────────

function doGet(e) { return responde(() => { const p = (e && e.parameter) || {}; if (p.accion === 'mio') return { pedido: publico(buscaMio(p.codigo)) }; if (p.accion === 'catalogo') return catalogo(); return { hola: 'Relojería Elegant' }; }); }
function doPost(e) {
  return responde(() => {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}'), PUBLICAS = { pedir, confirmar, cancelar, entrar }, PANEL = { lista, cambiar, producto, salir };
    if (PUBLICAS[d.accion]) { frena(d); return conCandado(() => PUBLICAS[d.accion](d)); }
    if (PANEL[d.accion]) { revisaSesion(d.sesion); return conCandado(() => PANEL[d.accion](d)); }
    throw new Aviso('No entendí el pedido.');
  });
}
/** Lo que la tienda cambió en el panel: la página lo suma a sus productos. Se guarda un minuto para no leer la planilla en cada visita */
function catalogo() {
  const c = CacheService.getScriptCache(), listo = c.get('catalogo'); if (listo) return JSON.parse(listo); const cambios = {}, nuevos = [];
  filas('Productos').forEach(p => {
    const base = { precio: +p.precio || null, desde: !!p.desde, oculto: p.oculto ? true : undefined, stock: p.stock === '' ? undefined : +p.stock, confirmado: p.confirmado ? true : undefined };
    if (p.id.startsWith('nuevo-')) nuevos.unshift({ id: p.id, tipo: p.tipo, marca: p.marca, nombre: p.nombre, datos: p.detalle ? [['Detalle', p.detalle]] : [], tonos: p.colores ? p.colores.split(',') : [], foto: p.foto ? `https://lh3.googleusercontent.com/d/${p.foto}=w1000` : undefined, ...base }); else cambios[p.id] = base;
  });
  const r = { cambios, nuevos }; try { c.put('catalogo', JSON.stringify(r), 60); } catch (e) { /* muy grande para guardarlo: se lee cada vez */ } return r;
}
function pedir(d) {
  limpiaVencidos(); const c = contacto(d), P = Object.fromEntries(filas('Productos').map(p => [p.id, p])), L = Array.isArray(d.cosas) ? d.cosas.slice(0, 20) : [], juntos = {};
  // el precio sale de la planilla, nunca de lo que manda el navegador
  const cosas = L.map(x => { const p = P[x && x.id], n = Math.round(+x.n); if (!p || p.oculto) throw new Aviso('Uno de los productos ya no está a la venta. Recarga la página.'); if (!(n >= 1 && n <= TOPE_CANTIDAD)) throw new Aviso('Revisa las cantidades.'); if (!+p.precio || p.desde) throw new Aviso(`${p.producto} no tiene precio fijo. Pregúntanos por WhatsApp.`); juntos[p.id] = (juntos[p.id] || 0) + n; return { id: p.id, n, precio: +p.precio, nombre: p.producto, ...(x.correa ? { correa: texto(x.correa, 8) } : {}) }; });
  Object.keys(juntos).forEach(id => { const s = P[id].stock; if (s !== '' && +s < juntos[id]) throw new Aviso(+s > 0 ? `De ${P[id].producto} queda${+s > 1 ? 'n' : ''} ${s}.` : `${P[id].producto} se agotó recién.`); });
  const taller = (Array.isArray(d.taller) ? d.taller : []).filter(t => TALLER[t]).slice(0, 10); if (!cosas.length && !taller.length) throw new Aviso('Tu estuche está vacío.'); if (cosas.length && !c.correo) throw new Aviso('Falta tu correo para mandarte el comprobante.');
  const envio = d.entrega === 'envio' && cosas.length > 0, total = cosas.reduce((s, x) => s + x.n * x.precio, 0), modo = ajustes().webpay || 'no', web = cosas.length > 0 && d.pago === 'webpay'; if (envio && (texto(d.direccion, 120).length < 5 || texto(d.comuna, 60).length < 3)) throw new Aviso('Falta la dirección completa.');
  if (web && modo === 'no') throw new Aviso('Por ahora se paga en la tienda. Elige esa opción.'); if (envio && !web) throw new Aviso('Los envíos se pagan con Webpay.'); if (!envio && !esDia(d.dia)) throw new Aviso('Elige el día en que pasas.');
  const p = guarda('Pedidos', { 'código': codigoNuevo(), creado: ahora(), estado: web ? 'por pagar' : 'recibido', pagado: '', total: String(total), productos: cosas.map(x => `${x.n} × ${x.nombre}${x.correa ? x.correa === 'tienda' ? ' (medir correa)' : ` (correa a ${x.correa} cm)` : ''}`).join('\n'), taller: taller.join(','), ...c, entrega: envio ? 'envio' : 'retiro', 'día': envio ? '' : d.dia, hora: envio ? '' : String(+d.hora || ''), 'dirección': envio ? texto(d.direccion, 120) : '', comuna: envio ? texto(d.comuna, 60) : '', regalo: d.regalo ? 'sí' : '', dedicatoria: d.regalo ? texto(d.dedica, 90) : '', pago: web ? 'webpay' : 'tienda', token: '', 'autorización': '', nota: '', cambiado: ahora(), cosas: JSON.stringify(cosas) });
  mueveStock(cosas, -1);
  if (!web) { avisaNuevo(p); return { pedido: publico(p) }; }
  try { const t = webpay('POST', '', { buy_order: p['código'], session_id: azar(24), amount: total, return_url: vuelta(d.vuelve) }); cambia('Pedidos', p['código'], { token: t.token }); return { pedido: publico(p), webpay: { url: t.url, token: t.token } }; }
  catch (e) { console.error('Webpay no partió', e); mueveStock(cosas, 1); cambia('Pedidos', p['código'], { estado: 'anulado', cambiado: ahora() }); throw e instanceof Aviso ? e : new Aviso('Webpay no respondió. Prueba de nuevo en un minuto o paga en la tienda.'); }
}
function cancelar(d) {
  const p = buscaMio(d.codigo); if (p.estado !== 'recibido' || p.pagado) throw new Aviso('Este pedido no se puede cancelar desde aquí. Escríbenos y lo vemos.'); mueveStock(JSON.parse(p.cosas || '[]'), 1);
  const n = cambia('Pedidos', p['código'], { estado: 'anulado', cambiado: ahora() }); avisa(() => correo(ajustes().correo, `${p.nombre} canceló su pedido`, [p.productos])); return { pedido: publico(n) };
}

// ───────────── 3. WEBPAY PLUS (API REST 1.2 de Transbank) ─────────────

/** Los datos de prueba son los que Transbank publica para todo el mundo en transbankdevelopers.cl. Con ellos no se cobra nada */
function credenciales() {
  const a = ajustes(); if (a.webpay === 'real') { const llave = PropertiesService.getScriptProperties().getProperty('webpay'); if (!llave || !a['webpay código']) throw new Aviso('Falta configurar Webpay. Mientras, puedes pagar en la tienda.'); return { host: 'https://webpay3g.transbank.cl', codigo: a['webpay código'], llave }; }
  return { host: 'https://webpay3gint.transbank.cl', codigo: '597055555532', llave: '579B532A7440BB0C9079DED94D31EA1615BACEB56610332264630D42D0A36B1C' };
}
function webpay(metodo, ruta, d) {
  const c = credenciales(), r = UrlFetchApp.fetch(`${c.host}/rswebpaytransaction/api/webpay/v1.2/transactions${ruta}`, { method: metodo.toLowerCase(), contentType: 'application/json', headers: { 'Tbk-Api-Key-Id': c.codigo, 'Tbk-Api-Key-Secret': c.llave }, payload: d ? JSON.stringify(d) : undefined, muteHttpExceptions: true }), t = r.getContentText(), n = r.getResponseCode();
  if (n < 200 || n > 299) throw new Error(`Transbank ${n}: ${t.slice(0, 200)}`); return t ? JSON.parse(t) : {};
}
/** Webpay solo puede volver a la página de la tienda, aunque alguien mande otra dirección */
function vuelta(u) { const pag = ajustes()['página'].replace(/[^/]*$/, ''); return u && String(u).startsWith(pag) ? String(u).split(/[?#]/)[0] : pag; }
/** La persona volvió de Transbank. Recién aquí se confirma el cobro: si no se confirma, Transbank lo devuelve solo */
function confirmar(d) {
  const F = filas('Pedidos'), p = F.find(q => d.token ? q.token && q.token === String(d.token) : q['código'] === String(d.orden || '')); if (!p) throw new Aviso('No encontré ese pago. Si te cobraron, escríbenos y lo revisamos.', 'perdida');
  if (p.pagado) return { pedido: publico(p), aprobado: true }; if (p.estado !== 'por pagar') return { pedido: publico(p), aprobado: false };
  const cosas = JSON.parse(p.cosas || '[]'); let r = null; if (d.token) { try { r = webpay('PUT', `/${encodeURIComponent(p.token)}`, {}); } catch (e) { console.error('No se pudo confirmar', e); r = estadoWebpay(p.token); } }
  const bien = !!r && r.response_code === 0 && r.status === 'AUTHORIZED' && +r.amount === +p.total && r.buy_order === p['código'];
  if (!bien) { mueveStock(cosas, 1); const n = cambia('Pedidos', p['código'], { estado: 'anulado', cambiado: ahora() }); return { pedido: publico(n), aprobado: false }; }
  const n = cambia('Pedidos', p['código'], { estado: 'recibido', pagado: 'sí', 'autorización': `${r.authorization_code || ''} ${r.payment_type_code || ''} ${r.card_detail ? 'tarjeta terminada en ' + r.card_detail.card_number : ''}`.trim(), cambiado: ahora() }); avisaNuevo(n); return { pedido: publico(n), aprobado: true };
}
/** Si la confirmación se cortó a medio camino, se pregunta en qué quedó antes de dar el pago por perdido */
function estadoWebpay(token) { try { return webpay('GET', `/${encodeURIComponent(token)}`); } catch (e) { console.error('Tampoco se pudo consultar', e); throw new Aviso('Transbank no respondió. No pagues de nuevo: en unos minutos vuelve a abrir esta página.', 'red'); } }
/** Quien dejó Webpay a medias suelta el stock después de un rato */
function limpiaVencidos() {
  const lim = Utilities.formatDate(new Date(Date.now() - MINUTOS_PAGO * 6e4), ZONA, 'yyyy-MM-dd HH:mm'); filas('Pedidos').filter(p => p.estado === 'por pagar' && p.creado < lim).forEach(p => {
    if (p.token) { try { const r = webpay('GET', `/${encodeURIComponent(p.token)}`); if (r.status === 'AUTHORIZED') { avisaNuevo(cambia('Pedidos', p['código'], { estado: 'recibido', pagado: 'sí', 'autorización': r.authorization_code || '', cambiado: ahora() })); return; } } catch (e) { console.warn('Sin respuesta por', p['código'], e); } }
    mueveStock(JSON.parse(p.cosas || '[]'), 1); cambia('Pedidos', p['código'], { estado: 'anulado', cambiado: ahora() }); });
}

// ───────────── 4. EL PANEL DE LA TIENDA ─────────────

function entrar(d) {
  const cache = CacheService.getScriptCache(), fallos = +cache.get('fallos') || 0; if (fallos >= 8) throw new Aviso('Demasiados intentos. Espera 15 minutos.');
  const buena = ajustes()['clave del panel']; if (!buena || String(d.clave || '') !== buena) { cache.put('fallos', String(fallos + 1), 900); throw new Aviso('Esa no es la clave.'); }
  cache.remove('fallos'); const s = sesiones(), t = azar(40); s.push({ t, vence: Date.now() + 60 * 864e5 }); PropertiesService.getScriptProperties().setProperty('sesiones', JSON.stringify(s.slice(-6))); return { sesion: t };
}
const sesiones = () => JSON.parse(PropertiesService.getScriptProperties().getProperty('sesiones') || '[]').filter(s => s.vence > Date.now());
function revisaSesion(t) { if (!t || !sesiones().some(s => s.t === t)) throw new Aviso('Vuelve a entrar con tu clave.', 'sesion'); }
function salir(d) { PropertiesService.getScriptProperties().setProperty('sesiones', JSON.stringify(sesiones().filter(s => s.t !== d.sesion))); return {}; }

const completo = p => ({ codigo: p['código'], creado: p.creado, estado: p.estado, pagado: !!p.pagado, total: +p.total || 0, cosas: JSON.parse(p.cosas || '[]'), taller: p.taller ? p.taller.split(',') : [], nombre: p.nombre, whatsapp: p.whatsapp, correo: p.correo, entrega: p.entrega, dia: p['día'], hora: +p.hora || 0, direccion: p['dirección'], comuna: p.comuna, regalo: !!p.regalo, dedica: p.dedicatoria, pago: p.pago, autorizacion: p['autorización'], nota: p.nota });
function lista() { limpiaVencidos(); return { pedidos: filas('Pedidos').filter(p => p.estado !== 'por pagar').map(completo).reverse() }; }
function cambiar(d) {
  const p = filas('Pedidos').find(q => q['código'] === d.codigo); if (!p) throw new Aviso('No encontré ese pedido.'); const n = { cambiado: ahora() }; if (d.nota != null) n.nota = texto(d.nota, 400);
  if (d.estado) { if (!ESTADOS.includes(d.estado) || d.estado === 'por pagar') throw new Aviso('Estado desconocido.'); n.estado = d.estado; if (d.estado === 'anulado' && p.estado !== 'anulado') mueveStock(JSON.parse(p.cosas || '[]'), 1); if (p.estado === 'anulado' && d.estado !== 'anulado') mueveStock(JSON.parse(p.cosas || '[]'), -1); }
  const q = cambia('Pedidos', p['código'], n); if (n.estado && n.estado !== p.estado) avisa(() => avisaCambio(q)); return {};
}
/** Precio, stock y si se muestra. Con "nuevo", agrega un producto con su foto */
function producto(d) {
  const num = v => v == null || v === '' ? '' : String(Math.max(0, Math.round(+String(v).replace(/\D/g, '') || 0)));
  if (d.nuevo) {
    const n = d.nuevo, nombre = texto(n.nombre, 80); if (!nombre) throw new Aviso('Falta el nombre.'); if (!['relojes', 'joyas', 'cuero', 'correas', 'muro'].includes(n.tipo)) throw new Aviso('Elige el tipo de producto.'); const id = 'nuevo-' + azar(8);
    guarda('Productos', { id, producto: completoDe(texto(n.marca, 40), nombre), precio: num(n.precio), stock: num(n.stock), oculto: '', tipo: n.tipo, marca: texto(n.marca, 40), nombre, detalle: texto(n.detalle, 200), colores: (n.tonos || []).map(t => texto(t, 12)).join(','), foto: guardaFoto(n.foto, nombre), confirmado: 'sí', desde: '' });
  } else {
    const p = filas('Productos').find(q => q.id === d.id); if (!p) throw new Aviso('No encontré ese producto.'); const n = { confirmado: 'sí' }; if ('precio' in d) { n.precio = num(d.precio); n.desde = ''; } if ('stock' in d) n.stock = num(d.stock); if ('oculto' in d) n.oculto = d.oculto ? 'sí' : ''; cambia('Productos', p.id, n);
  }
  CacheService.getScriptCache().remove('catalogo'); return {};
}
function mueveStock(cosas, signo) { const P = filas('Productos'); cosas.forEach(x => { const p = P.find(q => q.id === x.id); if (!p || p.stock === '') return; p.stock = String(Math.max(0, +p.stock + signo * x.n)); cambia('Productos', p.id, { stock: p.stock }); }); CacheService.getScriptCache().remove('catalogo'); }

// ───────────── 5. PLANILLA Y DRIVE ─────────────

function filas(nombre) { const v = SpreadsheetApp.getActive().getSheetByName(nombre).getDataRange().getDisplayValues(), [k, ...F] = v; return F.filter(f => f[0]).map(f => Object.fromEntries(k.map((c, i) => [c, f[i]]))); }
/** Un texto que parte con = + - @ podría ejecutarse como fórmula: se guarda con un apóstrofo delante, que la planilla no muestra */
const seguro = v => { const t = String(v == null ? '' : v); return /^[=+\-@\t\r]/.test(t) ? "'" + t : t; };
function guarda(nombre, o) { const h = SpreadsheetApp.getActive().getSheetByName(nombre), k = HOJAS[nombre]; h.getRange(h.getLastRow() + 1, 1, 1, k.length).setNumberFormat('@').setValues([k.map(c => seguro(o[c]))]); return { ...o }; }
/** Cambia columnas de una fila, buscándola por su primera columna */
function cambia(nombre, clave, o) { const h = SpreadsheetApp.getActive().getSheetByName(nombre), k = HOJAS[nombre], F = filas(nombre), i = h.getDataRange().getDisplayValues().findIndex((f, n) => n && f[0] === clave); if (i < 1) throw new Aviso('No encontré ese registro.'); Object.keys(o).forEach(c => h.getRange(i + 1, k.indexOf(c) + 1).setValue(seguro(o[c]))); return { ...F.find(f => f[k[0]] === clave), ...o }; }
const ajustes = () => Object.fromEntries(filas('Ajustes').map(f => [f['Qué'], f.Valor.trim()]));
function carpeta() { const id = ajustes().carpeta; if (id) { try { return DriveApp.getFolderById(id); } catch (e) { console.warn('La carpeta ya no estaba: se crea otra', e); } } const c = DriveApp.createFolder('Tienda Elegant, fotos de productos'); cambia('Ajustes', 'carpeta', { Valor: c.getId() }); return c; }
/** Guarda la foto de un producto nuevo y la deja visible para la página */
function guardaFoto(t, nombre) {
  if (!t) return ''; const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(t)); if (!m || m[2].length > TOPE_FOTO) throw new Aviso('Esa foto no se pudo leer. Prueba con otra.');
  const f = carpeta().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), 'image/' + m[1], `${nombre}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`)); f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); return f.getId();
}

// ───────────── 6. CORREOS ─────────────

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function correo(para, asunto, lineas, enlace, boton) {
  if (!para) return; const L = lineas.filter(Boolean);
  MailApp.sendEmail({ to: para, subject: asunto.replace(/[\r\n]+/g, ' '), name: 'Relojería Elegant', body: [...L, enlace && `${boton}: ${enlace}`].filter(Boolean).join('\n'),
    htmlBody: `<div style="font:17px/1.5 Arial,sans-serif;color:#1a120c;max-width:34em"><p style="background:#15100c;color:#e8b566;padding:16px 20px;font:22px Georgia,serif;margin:0 0 18px">Relojería y Joyería Elegant</p>${L.map(l => `<p style="margin:0 0 10px">${esc(l).replace(/\n/g, '<br>')}</p>`).join('')}${enlace ? `<p style="margin:22px 0"><a href="${esc(enlace)}" style="background:#d9a94e;color:#22150a;padding:13px 22px;border-radius:4px;text-decoration:none;font-weight:bold;display:inline-block">${esc(boton)}</a></p>` : ''}</div>` });
}
const donde = p => p.entrega === 'envio' ? `Envío por pagar a ${p['dirección']}, ${p.comuna}.` : `Retiro en la tienda el ${dia(p['día'])}${p.hora ? ` a las ${hora(p.hora)}` : ''}.`, detalle = p => [p.productos, p.taller && `Taller: ${p.taller.split(',').map(t => TALLER[t]).join(', ')}`, +p.total ? `Total: ${pesos(p.total)}${p.pagado ? ', pagado con Webpay' : ', por pagar en la tienda'}` : '', donde(p)];
/** Correo a la tienda y comprobante al cliente. El comprobante informa el derecho a retracto, como pide la ley en las compras a distancia */
function avisaNuevo(p) {
  avisa(() => correo(ajustes().correo, `${p.pagado ? 'Venta pagada' : 'Pedido nuevo'}: ${+p.total ? pesos(p.total) + ', ' : ''}${p.nombre}`, [...detalle(p), p.regalo && `Es un regalo.${p.dedicatoria ? ` La tarjeta dice: ${p.dedicatoria}` : ''}`, `WhatsApp: ${p.whatsapp}`, p.correo && `Correo: ${p.correo}`], `https://wa.me/${p.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hola ${primer(p)}, te escribimos de Relojería Elegant por tu pedido ${p['código']}.`)}`, 'Escribirle por WhatsApp'));
  avisa(() => alCliente(p, +p.total ? 'Tu compra en Relojería Elegant' : 'Tu hora en el taller', [...detalle(p), +p.total ? 'Tienes 10 días desde que lo recibes para arrepentirte de la compra, y 6 meses de garantía legal si sale con una falla. Guarda este correo y tu boleta.' : '']));
}
function avisaCambio(p) {
  const M = { preparando: ['Estamos preparando tu pedido', ['Te avisamos apenas esté listo.']], listo: p.entrega === 'envio' ? ['Tu pedido va en camino', ['Ya se lo entregamos al correo. El despacho se paga al recibir.']] : ['Tu pedido está listo', ['Ya puedes pasar a buscarlo.', ajustes()['dirección']]], entregado: ['Gracias por tu compra', ['Esperamos que lo disfrutes. Si algo no anda bien, escríbenos.']], anulado: ['Tu pedido se anuló', ['Si no lo pediste tú, escríbenos.', p.pagado && 'La devolución del pago la coordinamos contigo.']] }[p.estado];
  if (M) alCliente(p, M[0], [...M[1], p.nota && `La tienda dice: ${p.nota}`]);
}
function alCliente(p, asunto, lineas) { if (p.correo) correo(p.correo, asunto, [`Hola ${primer(p)}.`, ...lineas, `Tu código es ${p['código']}.`], `${ajustes()['página']}?pedido=${p['código']}`, 'Ver mi pedido'); }
/** Si un correo falla (por ejemplo, se acabó el cupo del día), el pedido igual queda guardado */
function avisa(f) { try { f(); } catch (e) { console.error('No salió el correo', e); } }

// ───────────── 7. REVISAR LO QUE LLEGA ─────────────

/** Error con un texto que sí se le puede mostrar a la persona */
function Aviso(texto, tipo) { this.message = texto; this.tipo = tipo || 'aviso'; } Aviso.prototype = Object.create(Error.prototype);
function responde(f) { let r; try { r = { ok: true, ...f() }; } catch (e) { if (!(e instanceof Aviso)) console.error(e && e.stack || e); r = { ok: false, tipo: e instanceof Aviso ? e.tipo : 'falla', error: e instanceof Aviso ? e.message : 'Algo falló al otro lado. Prueba de nuevo en un minuto.' }; } return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON); }
/** De a uno: dos personas no pueden llevarse el mismo último reloj */
function conCandado(f) { const c = LockService.getScriptLock(); if (!c.tryLock(25000)) throw new Aviso('Hay mucha gente comprando. Prueba de nuevo.'); try { const r = f(); SpreadsheetApp.flush(); return r; } finally { c.releaseLock(); } }
/** Frena robots: una casilla que las personas no ven y un máximo de pedidos cada 10 minutos */
function frena(d) { if (d.web) throw new Aviso('No se pudo enviar.'); if (d.accion === 'confirmar') return; const c = CacheService.getScriptCache(), k = 'pedidos' + Math.floor(Date.now() / 6e5), n = +c.get(k) || 0; if (n >= 60) throw new Aviso('Hay demasiados pedidos seguidos. Prueba en unos minutos.'); c.put(k, String(n + 1), 700); }
function contacto(d) {
  const nombre = texto(d.nombre, 60).replace(/\s+/g, ' '), n = String(d.fono || '').replace(/\D/g, '').slice(-8), c = texto(d.correo, 120).toLowerCase(); if (nombre.length < 2) throw new Aviso('Falta tu nombre.');
  if (n.length !== 8) throw new Aviso('Falta tu WhatsApp.'); if (c && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/.test(c)) throw new Aviso('Revisa el correo: algo está mal escrito.'); return { nombre, whatsapp: '+569' + n, correo: c };
}
/** Busca por código. Quien prueba códigos al azar queda frenado un rato */
function buscaMio(codigo) {
  const c = CacheService.getScriptCache(), n = +c.get('adivina') || 0; if (n >= 40) throw new Aviso('Demasiados intentos. Espera unos minutos.', 'perdida');
  const k = limpia(codigo), p = k.length === 9 && filas('Pedidos').find(q => q['código'] === k); if (!p) { c.put('adivina', String(n + 1), 600); throw new Aviso('No encontré ese código. Revisa que esté completo.', 'perdida'); } return p;
}
/** Lo que ve quien tiene el código: cómo va su pedido, sin teléfono, correo ni dirección */
const publico = p => ({ codigo: p['código'], estado: p.estado, pagado: !!p.pagado, total: +p.total || 0, cosas: JSON.parse(p.cosas || '[]').map(({ id, n, precio, nombre }) => ({ id, n, precio, nombre })), taller: p.taller ? p.taller.split(',') : [], entrega: p.entrega, dia: p['día'], hora: +p.hora || 0, pago: p.pago, nombre: primer(p), nota: p.nota });

const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';                                          // sin 0, O, 1, I ni L: se confunden al copiarlas
function azar(n) { let t = ''; while (t.length < n) t += Utilities.getUuid().replace(/-/g, ''); return t.slice(0, n); }
/** Código de 8 letras y números, como K7MX-2P9Q. También es el número de orden en Transbank */
function codigoNuevo() { const h = azar(32), usados = filas('Pedidos').map(p => p['código']); let c = ''; for (let i = 0; i < 8; i++) c += LETRAS[parseInt(h.slice(i * 4, i * 4 + 4), 16) % LETRAS.length]; c = c.slice(0, 4) + '-' + c.slice(4); return usados.includes(c) ? codigoNuevo() : c; }
const limpia = c => { const t = String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return t.slice(0, 4) + '-' + t.slice(4, 8); };
const texto = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u0009\u000B-\u001F]/g, ' ').trim().slice(0, n), ahora = () => Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm');
const primer = p => p.nombre.split(' ')[0], pesos = n => '$' + String(+n || 0).replace(/\B(?=(\d{3})+$)/g, '.'), dia = d => { const [, m, x] = d.split('-'); return `${+x} de ${MESES[+m - 1]}`; }, hora = h => `${Math.floor(+h)}:${String(Math.round(+h % 1 * 60)).padStart(2, '0')}`;
const esDia = d => /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d || '') && new Date(d + 'T12:00:00Z').toISOString().slice(0, 10) === d;
