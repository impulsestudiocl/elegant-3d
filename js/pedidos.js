// Dónde viven los pedidos. La página y el panel solo hablan con este archivo.
// Tiene dos modos y elige solo, según "servidor" en datos.js:
//   muestra: todo queda en este navegador (localStorage), no se cobra nada y el panel trae ejemplos para que se vea lleno.
//   real: conversa con servidor/Codigo.gs, que guarda en la planilla de la tienda, manda los correos y cobra con Webpay.
import { TALLER, TIENDA, producto, titulo } from './datos.js';

export const real = !!TIENDA.servidor;
/** Por dónde pasa un pedido, en orden. "enviado" reemplaza a "listo" cuando va por correo */
export const ESTADOS = [{ id: 'recibido', nombre: 'Recibido' }, { id: 'preparando', nombre: 'Preparando' }, { id: 'listo', nombre: 'Listo para retirar', envio: 'Enviado' }, { id: 'entregado', nombre: 'Entregado' }];
const CLAVE = 'elegant-pedidos', CAMBIOS = 'elegant-productos', SESION = 'elegant-panel', MIOS = 'elegant-codigos';
const lee = (k, si) => { try { return JSON.parse(localStorage.getItem(k)) ?? si; } catch { return si; } }, pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
let codigos = lee(MIOS, []); const recuerda = c => { codigos = [c, ...codigos.filter(q => q !== c)].slice(0, 12); pon(MIOS, codigos); };
/** El último pedido hecho en este equipo */
export const ultimo = () => codigos[0] || null;

/* ───────────── conversación con el servidor ───────────── */
/** Error con un texto que se le puede mostrar a la persona. tipo: 'perdida', 'sesion', 'red'… */
export class Aviso extends Error { constructor(texto, tipo) { super(texto); this.tipo = tipo; } }
async function llama(d, leer = false) {
  const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 45000); let r;
  try {
    // texto plano a propósito: Google no contesta la consulta previa que los navegadores hacen con JSON
    const q = leer ? await fetch(`${TIENDA.servidor}?${new URLSearchParams(d)}`, { signal: corte.signal }) : await fetch(TIENDA.servidor, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), signal: corte.signal }); r = await q.json();
  } catch { throw new Aviso('No hay conexión con la tienda. Revisa tu internet y prueba de nuevo.', 'red'); } finally { clearTimeout(reloj); }
  if (!r.ok) throw new Aviso(r.error || 'Algo falló. Prueba de nuevo.', r.tipo); return r;
}

/* ───────────── modo muestra: imita al servidor en este navegador ───────────── */
const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', codigo = () => { const a = crypto.getRandomValues(new Uint8Array(8)), c = [...a].map(x => LETRAS[x % LETRAS.length]).join(''); return `${c.slice(0, 4)}-${c.slice(4)}`; }, limpia = c => { const t = String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return `${t.slice(0, 4)}-${t.slice(4, 8)}`; };
const ahora = (menos = 0) => { const d = new Date(Date.now() - menos * 36e5 - new Date().getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16).replace('T', ' '); };
const ejemplos = () => [
  { codigo: 'EJEM-PLO1', creado: ahora(2), estado: 'recibido', cosas: [{ id: 'festina-tanque-chico', n: 1, precio: 149900, nombre: 'Festina rectangular de acero chico', correa: 17 }], taller: [], regalo: true, dedica: 'Feliz cumpleaños, mamá', entrega: 'retiro', dia: '', hora: 16, nombre: 'Camila Rojas', whatsapp: '', correo: '', total: 149900, pago: 'webpay', pagado: true, nota: '' },
  { codigo: 'EJEM-PLO2', creado: ahora(20), estado: 'preparando', cosas: [{ id: 'billetera-medalla', n: 1, precio: 36900, nombre: 'Gino Rodinis billetera café con medalla' }, { id: 'casio-digital-negro', n: 1, precio: 38900, nombre: 'Casio F-91W negro' }], taller: [], entrega: 'envio', direccion: 'Pasaje Los Aromos 123', comuna: 'Pudahuel', nombre: 'Jorge Díaz', whatsapp: '', correo: '', total: 75800, pago: 'webpay', pagado: true, nota: '' },
  { codigo: 'EJEM-PLO3', creado: ahora(30), estado: 'listo', cosas: [], taller: ['pila', 'correas'], entrega: 'retiro', dia: '', hora: 11, nombre: 'Marta Soto', whatsapp: '', correo: '', total: 0, pago: 'tienda', pagado: false, nota: '' },
];
let guardados = lee(CLAVE, []); const guarda = () => pon(CLAVE, guardados), todos = () => [...guardados, ...ejemplos().filter(e => !guardados.some(g => g.codigo === e.codigo))], espera = ms => new Promise(f => setTimeout(f, ms));
const publico = p => ({ codigo: p.codigo, estado: p.estado, cosas: p.cosas, taller: p.taller, entrega: p.entrega, dia: p.dia, hora: p.hora, total: p.total, pago: p.pago, pagado: p.pagado, nombre: p.nombre.split(' ')[0], nota: p.nota || '' });
const muestra = {
  async catalogo() { return lee(CAMBIOS, null); },
  async pide(d) {
    await espera(500); const cosas = d.cosas.map(x => { const p = producto(x.id); return { ...x, precio: p.precio, nombre: titulo(p) }; }), p = { ...d, codigo: codigo(), creado: ahora(), cosas, total: cosas.reduce((s, x) => s + x.n * x.precio, 0), whatsapp: '+569' + d.fono, estado: d.pago === 'webpay' ? 'por pagar' : 'recibido', pagado: false, nota: '' };
    guardados.unshift(p); guarda(); recuerda(p.codigo); return { pedido: publico(p), simula: d.pago === 'webpay' };
  },
  async confirma({ codigo: c, aprobado }) { await espera(700); const p = guardados.find(q => q.codigo === c); if (!p) throw new Aviso('No encontré ese pedido.', 'perdida'); if (aprobado) { p.estado = 'recibido'; p.pagado = true; } else p.estado = 'anulado'; guarda(); return { pedido: publico(p), aprobado }; },
  async mio(c) { await espera(250); const p = todos().find(q => q.codigo === limpia(c)); if (!p) throw new Aviso('No encontré ese código. Revisa que esté completo.', 'perdida'); return publico(p); },
  async cancela(c) { const p = guardados.find(q => q.codigo === c); if (p) { p.estado = 'anulado'; guarda(); return publico(p); } throw new Aviso('Ese pedido no se puede cancelar desde aquí.'); },
};
const deVerdad = {
  async catalogo() { return llama({ accion: 'catalogo' }, true); },
  async pide(d) { const r = await llama({ accion: 'pedir', ...d, vuelve: location.href.split(/[?#]/)[0] }); recuerda(r.pedido.codigo); return r; },
  async confirma(d) { return llama({ accion: 'confirmar', ...d }); },
  async mio(c) { return (await llama({ accion: 'mio', codigo: limpia(c) }, true)).pedido; },
  async cancela(c) { return (await llama({ accion: 'cancelar', codigo: c })).pedido; },
};
export const pedidos = real ? deVerdad : muestra;

/* ───────────── lo que usa el panel de la tienda ───────────── */
let sesion = lee(SESION, null); const conSesion = async d => { try { return await llama({ ...d, sesion }); } catch (e) { if (e.tipo === 'sesion') { sesion = null; pon(SESION, null); } throw e; } };
const cambiosMuestra = () => lee(CAMBIOS, null) || { cambios: {}, nuevos: [] };
export const panel = real ? {
  dentro: () => !!sesion, async entra(clave) { sesion = (await llama({ accion: 'entrar', clave })).sesion; pon(SESION, sesion); }, async sale() { try { await conSesion({ accion: 'salir' }); } catch { /* igual sale */ } sesion = null; pon(SESION, null); },
  lista: async () => (await conSesion({ accion: 'lista' })).pedidos, cambia: (codigo, d) => conSesion({ accion: 'cambiar', codigo, ...d }), producto: d => conSesion({ accion: 'producto', ...d }), catalogo: () => llama({ accion: 'catalogo' }, true),
} : {
  dentro: () => true, async entra() {}, async sale() {}, async lista() { guardados = lee(CLAVE, []); return todos().filter(p => p.estado !== 'por pagar'); },
  async cambia(c, d) { let p = guardados.find(q => q.codigo === c); if (!p) { p = ejemplos().find(q => q.codigo === c); guardados.push(p); } Object.assign(p, d); if (d.estado === 'entregado') p.pagado = true; guarda(); },
  async producto({ id, nuevo, ...d }) { const c = cambiosMuestra(); if (nuevo) { const k = `nuevo-${Date.now().toString(36)}`; c.nuevos.unshift({ id: k, fecha: ahora().slice(0, 10), datos: [], tonos: [], ...nuevo }); } else { const n = c.nuevos.find(x => x.id === id); if (n) Object.assign(n, d); else c.cambios[id] = { ...c.cambios[id], ...d }; } if (!pon(CAMBIOS, c)) throw new Aviso('No cabe otra foto en este navegador. En la versión real quedan en el Drive de la tienda.'); }, async catalogo() { return cambiosMuestra(); },
};
export const nombreTaller = id => TALLER.find(t => t.id === id)?.nombre || id;
