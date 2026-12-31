// ─────────────────────────────────────────────────────────────
// LO QUE SE CAMBIA PARA ACTUALIZAR LA PÁGINA. Los productos están en datos/productos.json.
// ─────────────────────────────────────────────────────────────
export const TIENDA = {
  nombre: 'Relojería y Joyería Elegant',
  whatsapp: '56948482156',                                       // el que publica la tienda. Vacío: los botones llevan a Instagram
  instagram: 'https://www.instagram.com/relojeriaelegant.cl/',
  direccion: 'Mall Pumay, Av. 5 de Abril 33, primer piso, local 1901, Maipú',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Mall+Pumay+Av.+5+de+Abril+33+Maip%C3%BA',
  abre: 10, cierra: 18,                                          // horario de atención: también es el de retiro
  feriados: ['1-1', '5-1', '9-18', '9-19', '12-25'],             // mes-día en que no se retira (tampoco los domingos)
  envio: true,                                                   // envío por pagar: el cliente le paga al correo al recibir. false: solo retiro
  servidor: null,                                                // la dirección que entrega Google termina en /exec. Ver servidor/INSTALAR.md
  ruta: ['Baja en el metro Plaza de Maipú y toma la salida Av. 5 de Abril.', 'Cruza hacia el McDonald’s y sigue derecho hacia el Templo, hasta la entrada de Mall Pumay.', 'Entra y camina derecho: local 1901, primer piso.'],
};
export const TIPOS = [['todo', 'Todo'], ['relojes', 'Relojes'], ['joyas', 'Joyas'], ['cuero', 'Billeteras y lapiceras'], ['correas', 'Correas'], ['muro', 'Relojes de muro']];
export const TONOS = { dorado: '#d9a94e', plateado: '#cfd2d6', negro: '#17171a', blanco: '#f6f3ec', azul: '#24459a', verde: '#1f6b45', rojo: '#b3202c', rosado: '#e3a59a', cafe: '#6b3a22', gris: '#74767c', amarillo: '#e6c22c' };
export const PRECIOS = [['Hasta $30.000', 0, 30000], ['$30.000 a $50.000', 30001, 50000], ['$50.000 a $100.000', 50001, 100000], ['$100.000 a $200.000', 100001, 200000], ['Más de $200.000', 200001, 1e9]];
/** El color de la etiqueta de cada marca, como los cartones de la vitrina */
export const CARTON = { Casio: ['#2b2e78'], Calypso: ['#2a2b63'], Lorus: ['#d98a97', '#1b1216'], 'Q&Q': ['#f0c419', '#17150c'], CAT: ['#f2b01e', '#17150c'], 'G-Shock': ['#2b2e78'], Citizen: ['#24262c'], 'Perlas de Mallorca': ['#7c1620'], 'Gino Rodinis': ['#5a3417'] };
/** Así lo preguntan en su propio Instagram: "Dime qué reloj eliges y te digo qué personalidad tienes" */
export const PERSONALIDAD = [['Casio', 'El clásico', 'Tradicional, confiable y nunca pasa de moda.', 'casio-digital-acero'], ['Festina', 'El elegante', 'Te preocupas por los detalles y sabes que menos puede ser más.', 'festina-azul-clasico'], ['G-Shock', 'El aventurero', 'No paras. Necesitas algo que siga tu ritmo.', 'gshock-rojo'], ['Q&Q', 'El práctico', 'Simple, funcional y sin complicaciones.', 'qq-malla-negro']];

// Los servicios que publican en su Instagram y en los letreros de la tienda
export const TALLER = [
  { id: 'vidrio', nombre: 'Cambio de vidrio', texto: 'Trizado, suelto o muy rayado: queda como nuevo.' },
  { id: 'punteros', nombre: 'Ajuste de punteros', texto: 'Si se sueltan, se cruzan o no marcan bien.' },
  { id: 'aplicaciones', nombre: 'Pegado de aplicaciones', texto: 'Números, índices o piedras que se soltaron.' },
  { id: 'maquina', nombre: 'Limpieza de máquina', texto: 'Se desarma, se limpia y se regula.' },
  { id: 'modulo', nombre: 'Cambio de módulo', texto: 'Cuando la máquina ya no tiene arreglo.' },
  { id: 'pila', nombre: 'Cambio de pila', texto: 'Para relojes y también para alarmas de auto.' },
  { id: 'correas', nombre: 'Cambio de correa', texto: 'Cuero desde $9.900 y acero a $12.900, a tu medida.' },
  { id: 'joyas', nombre: 'Reparación de joyas', texto: 'Cadenas, anillos, aros y pulseras de oro y plata.', aparte: true },
  { id: 'mural', nombre: 'Máquina para reloj mural', texto: 'Si dejó de andar, le ponemos otra.', aparte: true },
  { id: 'llaves', nombre: 'Copia de llaves', texto: 'También con chip.', aparte: true },
];

// ───────────── ayudas para mostrar productos ─────────────
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const pesos = n => '$' + String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+$)/g, '.');
export const titulo = p => p.marca && !p.nombre.startsWith(p.marca) ? `${p.marca} ${p.nombre.charAt(0).toLowerCase() === p.nombre.charAt(0) || /^[A-Z]-?\d/.test(p.nombre) ? p.nombre : p.nombre.charAt(0).toLowerCase() + p.nombre.slice(1)}` : p.nombre;
export const precio = p => p.precio ? (p.desde ? 'Desde ' : '') + pesos(p.precio) : 'Consultar';
/** Se compra en línea lo que tiene un precio fijo y stock. stock vacío: la tienda todavía no lo ha contado */
export const seVende = p => !!p.precio && !p.desde && p.stock !== 0;
export const mesDe = v => { const [a, m] = v.split('-'); return `${MESES[+m - 1]} de ${a}`; };
export const whatsapp = t => TIENDA.whatsapp ? `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(t)}` : TIENDA.instagram;

export let PRODUCTOS = [];
export const producto = id => PRODUCTOS.find(p => p.id === id);
/** Lee los productos y, si hay servidor, le suma lo que la tienda cambió en su panel: precios, stock, ocultos y nuevos */
export async function cargaProductos(cambios) {
  const base = await (await fetch('datos/productos.json')).json(); let c = null; try { c = await cambios?.(); } catch (e) { console.warn('Sin cambios del panel', e); }
  PRODUCTOS = [...(c?.nuevos || []), ...base].map(p => ({ ...p, ...(c?.cambios?.[p.id] || {}) })).filter(p => !p.oculto); return PRODUCTOS;
}
