// TODO LO QUE CAMBIA LA TIENDA ESTÁ AQUÍ: contacto, precios, productos y servicios.
import { reloj, joya, piedra, cuero } from './acabados.js';
import { FOTO } from './fotos.js';
export const TIENDA = {
  instagram: 'https://www.instagram.com/relojeriaelegant.cl/',
  whatsapp: '', // con el número (56912345678) el pedido sale directo por WhatsApp
  sucursales: ['Maipú', 'San Javier', 'Valdivia'],
  feriados: ['1-1', '5-1', '9-18', '9-19', '12-25'], // mes-día en que no se retira (tampoco los domingos)
  abre: 10, cierra: 19.5, // horario para elegir la hora de retiro
};
// mientras sea true, la página avisa que los precios son de ejemplo (el de las correas sí salió de su Instagram)
export const PRECIOS_DE_EJEMPLO = true;

const c = (nombre, muestra, pal, x = {}) => ({ nombre, muestra, pal, ...x });
const ACERO = '#c9c8c5', ORO = '#d9a94e', NEGRO = '#1b1b1d', PLATA = '#d4d5d6';
const collar = (m, x = {}) => joya(m, { goma: [.012, .012, .014], ...x });

// Cada producto usa su foto (fotos/ID.webp) y su modelo 3D. El primer color es el de la foto.
// grande: ocupa cuatro lugares en la colección. pun: largo, cola y ancho de cada puntero, para su sombra.
export const PRODUCTOS = [
  { id: 'romano', tipo: 'relojes', marca: 'Curren', nombre: 'Números romanos', precio: 46990, texto: 'Esfera marfil con centro labrado y números romanos.', estilo: 'clasico', grande: true, rd: 1.74, pun: [[.95, .1, .085], [1.42, .12, .07], [1.5, .38, .014]],
    colores: [c('Dorado', ORO, reloj('oro', { i: 'oro' }), { esfera: 'romano' }), c('Rosado con azul', '#27365e', reloj('rosa', { m2: 'azul', i: 'azul' }), { esfera: 'romano' }), c('Acero', ACERO, reloj('acero', { i: 'azul' }), { esfera: 'romano' })] },
  { id: 'dorado', tipo: 'relojes', marca: 'Curren', nombre: 'Blanche dorado', precio: 39990, texto: 'Caja dorada cepillada, esfera con rayos y correa suave de silicona.', estilo: 'elegante', rd: 1.58, pun: [[.8, .16, .075], [1.16, .18, .065], [1.26, .36, .016]],
    colores: [c('Correa blanca', '#f2f1ee', reloj('oro', { i: 'oro', goma: [.80, .80, .78] }), { esfera: 'dorado' }), c('Correa negra', NEGRO, reloj('oro', { i: 'oro' }), { esfera: 'dorado' })] },
  { id: 'cadena', tipo: 'joyas', nombre: 'Cadenas cubanas', precio: 34990, texto: 'Eslabón grueso y plano, en tres largos.',
    colores: [c('Dorada', ORO, collar('oro')), c('Plateada', PLATA, collar('plata'))] },
  { id: 'festina', tipo: 'relojes', marca: 'Festina', nombre: 'Esfera azul', precio: 149990, texto: 'Caja delgada, azul profundo con brillo de sol y pulsera de siete eslabones.', estilo: 'elegante', rd: 1.76, pun: [[.95, .05, .055], [1.42, .05, .048]],
    colores: [c('Acero', '#24459a', reloj('acero', { r: .08 }), { esfera: 'azul' })] },
  { id: 'cuadrado', tipo: 'relojes', marca: 'Curren', nombre: 'Cuadrado de acero', precio: 44990, texto: 'Esfera con textura, fecha a las 6 y pulsera de acero pulido.', estilo: 'elegante', rd: 1.7, pun: [[.92, .18, .062], [1.3, .2, .055], [1.42, .42, .02]],
    colores: [c('Verde', '#1f6b45', reloj('acero', { acento: [.72, .80, .05] }), { esfera: 'cuadrado' }), c('Grafito', '#55565c', reloj('acero', { acento: [.80, .05, .06] }), { esfera: 'cuadrado2' })] },
  { id: 'gshock', tipo: 'relojes', marca: 'G-Shock', nombre: 'GA-700 rojo', precio: 139990, texto: 'Aguanta golpes y agua. Punteros más pantalla digital.', estilo: 'aventurero', rd: 1.86, lcd: 'gshock', lcdT: [.93, .311], pun: [[1, .26, .13], [1.46, .28, .11]],
    colores: [c('Rojo', '#c3202b', reloj('acero', { goma: [.50, .014, .022], pantalla: [.05, .055, .05] }), { esfera: 'gshock', invierte: true })] },
  { id: 'dama', tipo: 'relojes', marca: 'Festina', nombre: 'Rectangular dorado', precio: 192900, texto: 'Fino y clásico, con pulsera de eslabones y números romanos.', estilo: 'elegante', rd: 1.32, pun: [[.62, .12, .06], [.95, .14, .05]],
    colores: [c('Dorado', ORO, reloj('oro', { i: 'azul' }), { esfera: 'dama' }), c('Acero', ACERO, reloj('acero', { i: 'azul' }), { esfera: 'dama' })] },
  { id: 'color', tipo: 'relojes', marca: 'Festina', nombre: 'Esfera verde', precio: 149990, texto: 'El verde del aniversario 120, con fecha a las 3.', estilo: 'elegante', rd: 1.74, pun: [[.92, .1, .06], [1.4, .12, .05], [1.48, .36, .014]],
    colores: [c('Verde', '#0f5c3a', reloj('acero'), { esfera: 'verde' }), c('Azul', '#24459a', reloj('acero'), { esfera: 'azul' })] },
  { id: 'cruz', tipo: 'joyas', nombre: 'Cruz con cadena', precio: 29990, texto: 'Cruz lisa y pulida, con cadena de eslabón fino.',
    colores: [c('Plateada', PLATA, collar('plata')), c('Dorada', ORO, collar('oro'))] },
  { id: 'argollas', tipo: 'joyas', nombre: 'Argollas de matrimonio', precio: 189990, texto: 'El par: una lisa y otra con piedras. Graba la fecha en la tienda.',
    colores: [c('Doradas', ORO, joya('oro')), c('Plateadas', PLATA, joya('plata'))] },
  { id: 'octogono', tipo: 'relojes', marca: 'Curren', nombre: 'Cronógrafo octogonal', precio: 54990, texto: 'Caja de ocho lados y tres contadores azul noche.', estilo: 'elegante', grande: true, rd: 1.72, pun: [[.86, .15, .066], [1.32, .18, .058], [1.42, .4, .018]],
    colores: [c('Acero', ACERO, reloj('acero', { r: .10 }), { esfera: 'octogono' }), c('Dorado', ORO, reloj('oro', { i: 'oro' }), { esfera: 'octogono' })] },
  { id: 'cartera', tipo: 'carteras', nombre: 'Cartera acolchada', precio: 29990, texto: 'Chica, con asa firme y broche dorado.', esc: [.9, .12],
    colores: [c('Amarilla', '#d8b32a', cuero([.62, .42, .03])), c('Negra', NEGRO, cuero([.022, .021, .022])), c('Burdeo', '#6d1a2a', cuero([.19, .020, .035]))] },
  { id: 'a159o', tipo: 'relojes', marca: 'Casio', nombre: 'A159 dorado', precio: 54990, texto: 'El digital de siempre, en dorado. Marca tu hora de verdad.', estilo: 'clasico', rd: 1.7, lcd: 'casio', lcdT: [1.12, .51],
    colores: [c('Dorado', ORO, reloj('oro', { r: .10, pantalla: [.62, .50, .26] }), { esfera: 'a159' })] },
  { id: 'mural', tipo: 'murales', nombre: 'Mural redondo blanco', precio: 22990, texto: 'Treinta centímetros, números grandes y aro cromado.', rd: 13.15, pun: [[7.4, 1.7, .36], [10.4, 2.2, .27], [10.9, 2.6, .14]],
    colores: [c('Blanco', '#f4f3ef', reloj('acero'), { esfera: 'mural' })] },
  { id: 'clasico', tipo: 'relojes', marca: 'Festina', nombre: 'Salmón con cuero', precio: 139990, texto: 'Esfera salmón y correa café cosida a la vista.', estilo: 'clasico', rd: 1.74, esc: [.75, .38], pun: [[.92, .1, .06], [1.4, .12, .05], [1.48, .36, .014]],
    colores: [c('Correa café', '#6b3a22', reloj('acero', { cuero: [.12, .045, .018] }), { esfera: 'salmon' }), c('Correa negra', NEGRO, reloj('acero', { cuero: [.018, .017, .018] }), { esfera: 'salmon' })] },
  { id: 'perlas', tipo: 'joyas', nombre: 'Collar de perlas', precio: 59990, texto: 'Dos vueltas parejas, como las de Mallorca.',
    colores: [c('Marfil', '#efe6d6', collar('oro')), c('Rosadas', '#e6c6bd', { ...collar('rosa'), 15: { c: [.80, .58, .52], m: 0, r: .2, t: 'perla' } })] },
  { id: 'nacar', tipo: 'relojes', marca: 'Festina', nombre: 'Solar de nácar', precio: 189990, texto: 'Carga con luz. Nácar, bisel con piedras y dos tonos.', estilo: 'elegante', rd: 1.36, pun: [[.72, .14, .052], [1.05, .16, .045], [1.16, .34, .012]],
    colores: [c('Acero y rosado', '#e3a58a', reloj('acero', { m2: 'rosa', i: 'rosa' }), { esfera: 'nacar' }), c('Acero y dorado', '#d9b36a', reloj('acero', { m2: 'oro', i: 'oro' }), { esfera: 'nacar' })] },
  { id: 'aros', tipo: 'joyas', nombre: 'Aros argolla', precio: 24990, texto: 'Livianos, con cierre a presión.',
    colores: [c('Dorados', ORO, joya('oro')), c('Plateados', PLATA, joya('plata'))] },
  { id: 'buzo', tipo: 'relojes', marca: 'Curren', nombre: 'Deportivo celeste', precio: 49990, texto: 'Esfera celeste, bisel dentado e índices que se leen de lejos.', estilo: 'aventurero', rd: 2.06, pun: [[.82, .18, .085], [1.18, .2, .075], [1.3, .4, .018]],
    colores: [c('Acero', '#5aa9dd', reloj('acero'), { esfera: 'buzo' })] },
  { id: 'billetera', tipo: 'carteras', nombre: 'Billetera acolchada', precio: 19990, texto: 'Larga, con broche de giro y correa de mano.', esc: [.9, .16],
    colores: [c('Mostaza', '#d79a1e', cuero([.56, .28, .028])), c('Negra', NEGRO, cuero([.022, .021, .022])), c('Rosada', '#e2889a', cuero([.72, .28, .33])), c('Burdeo', '#6d1a2a', cuero([.19, .020, .035]))] },
  { id: 'bolsillo', tipo: 'relojes', nombre: 'Reloj de bolsillo', precio: 69990, texto: 'Tapa lisa, canto moleteado, segundero aparte y su cadena.', estilo: 'clasico', grande: true, rd: 1.93, fijo: true,
    colores: [c('Dorado', ORO, reloj('oro', { i: 'azul' }), { esfera: 'bolsillo' }), c('Plateado', PLATA, reloj('plata', { i: 'azul' }), { esfera: 'bolsillo' })] },
  { id: 'conjunto', tipo: 'joyas', nombre: 'Collar de piedras verdes', precio: 45990, texto: 'Cinco piedras facetadas sobre cadena fina.',
    colores: [c('Verde', '#0c4a30', collar('plata', { goma: [.55, .52, .47], esmalte: [.004, .07, .04] })), c('Azul', '#1a2a66', collar('plata', { goma: [.55, .52, .47], esmalte: [.008, .02, .12] }))] },
  { id: 'negro', tipo: 'relojes', marca: 'Curren', nombre: 'Clásico negro', precio: 42990, texto: 'Todo negro, índices finos y calendario a las 3.', estilo: 'clasico', rd: 1.72, pun: [[.92, .18, .07], [1.38, .2, .06], [1.46, .36, .014]],
    colores: [c('Negro', NEGRO, reloj('negro', { r: .10 }), { esfera: 'negro' }), c('Acero', ACERO, reloj('acero'), { esfera: 'negro' })] },
  { id: 'anillo', tipo: 'joyas', nombre: 'Anillo solitario', precio: 49990, texto: 'Cuatro garras y una piedra al centro.',
    colores: [c('Dorado', ORO, joya('oro')), c('Plateado', PLATA, joya('plata')), c('Rosado', '#e3a58a', joya('rosa'))] },
  { id: 'encendedor', tipo: 'accesorios', marca: 'Zippo', nombre: 'Encendedor clásico', precio: 34990, texto: 'De metal, a bencina y recargable.',
    colores: [c('Acero', ACERO, reloj('acero', { r: .12 })), c('Dorado', ORO, reloj('oro', { r: .10 }))] },
  { id: 'muralc', tipo: 'murales', nombre: 'Mural cuadrado negro', precio: 18990, texto: 'Marco negro brillante, para la cocina o la oficina.', rd: 12.2, pun: [[7.4, 1.7, .36], [10.4, 2.2, .27], [10.9, 2.6, .14]],
    colores: [c('Negro', NEGRO, reloj('acero'), { esfera: 'muralc' })] },
  { id: 'a159', tipo: 'relojes', marca: 'Casio', nombre: 'A159 plateado', precio: 39990, texto: 'Digital de pulsera metálica, con alarma y cronómetro.', estilo: 'clasico', rd: 1.7, lcd: 'casio', lcdT: [1.12, .51],
    colores: [c('Plateado', ACERO, reloj('acero', { r: .12 }), { esfera: 'a159' })] },
  { id: 'correa', tipo: 'accesorios', nombre: 'Correa de cuero', precio: 9900, texto: 'Cosida a la vista. La cambiamos en la tienda.', desde: true, real: true, esc: [.75, .38],
    colores: [c('Miel', '#b8651f', cuero([.44, .165, .036], 'acero')), c('Taupe', '#6a5a4d', cuero([.155, .108, .075], 'acero')), c('Negra', NEGRO, cuero([.022, .020, .020], 'acero'))] },
  { id: 'medalla', tipo: 'joyas', nombre: 'Medalla ovalada', precio: 42990, texto: 'Borde de cordón y piedra al centro, con su cadena.',
    colores: [c('Malaquita', '#1d6b48', { ...joya('oro'), 16: piedra.malaquita }), c('Ónix', NEGRO, { ...joya('oro'), 16: piedra.onix }), c('Nácar', '#e8e4dc', { ...joya('oro'), 16: piedra.nacar })] },
  { id: 'gshockn', tipo: 'relojes', marca: 'G-Shock', nombre: 'GA-700 negro', precio: 139990, texto: 'El mismo resistente a golpes, todo en negro.', estilo: 'aventurero', rd: 1.86, lcd: 'gshock', lcdT: [.93, .311], pun: [[1, .26, .13], [1.46, .28, .11]],
    colores: [c('Negro', NEGRO, reloj('acero', { goma: [.022, .022, .025], pantalla: [.05, .055, .05] }), { esfera: 'gshock', invierte: true })] },
  { id: 'arosperla', tipo: 'joyas', nombre: 'Aros de perla', precio: 27990, texto: 'Perla de gota colgando de un broche dorado.',
    colores: [c('Perla', '#efe6d6', joya('oro', { goma: [.62, .60, .56] }))] },
  { id: 'tanque', tipo: 'relojes', marca: 'Festina', nombre: 'Rectangular de cuero', precio: 129990, texto: 'Punteros azules, números romanos y correa negra.', estilo: 'clasico', rd: 1.75, esc: [.6, .5], pun: [[.80, .12, .06], [1.2, .14, .05]],
    colores: [c('Correa negra', NEGRO, reloj('acero', { i: 'azul', cuero: [.016, .015, .016], esmalte: [.01, .03, .22] }), { esfera: 'tanque' }), c('Correa café', '#6b3a22', reloj('acero', { i: 'azul', cuero: [.12, .045, .018], esmalte: [.01, .03, .22] }), { esfera: 'tanque' })] },
  { id: 'muraln', tipo: 'murales', nombre: 'Mural redondo naranjo', precio: 22990, texto: 'El que más se ve desde el pasillo. Aro cromado.', rd: 13.15, pun: [[7.4, 1.7, .36], [10.4, 2.2, .27], [10.9, 2.6, .14]],
    colores: [c('Naranjo', '#dc6428', reloj('acero', { acento: [.9, .9, .88] }), { esfera: 'mural2' })] },
  { id: 'pulsera', tipo: 'joyas', nombre: 'Pulsera de brillantes', precio: 39990, texto: 'Un brillante por eslabón, toda la vuelta.',
    colores: [c('Plateada', PLATA, joya('plata')), c('Dorada', ORO, joya('oro'))] },
  { id: 'caja', tipo: 'accesorios', nombre: 'Caja para relojes', precio: 36990, texto: 'Dos espacios acolchados y tapa con broche.', esc: [.8, .3],
    colores: [c('Negra', NEGRO, { ...cuero([.022, .020, .020]), 5: { c: [.50, .39, .26], m: 0, r: .6, t: 'liso', z: 0, w: 0 } }), c('Café', '#5a2c17', { ...cuero([.09, .034, .015]), 5: { c: [.50, .39, .26], m: 0, r: .6, t: 'liso', z: 0, w: 0 } })] },
  { id: 'qqama', tipo: 'relojes', marca: 'Q&Q', nombre: 'Esfera amarilla', precio: 29990, texto: 'Color vivo, pulsera de acero y resistente al agua.', estilo: 'practico', rd: 1.5, pun: [[.8, .14, .075], [1.18, .16, .068], [1.3, .38, .016]],
    colores: [c('Amarillo', '#e0ce4a', reloj('acero'), { esfera: 'qqama' })] },
  { id: 'monedero', tipo: 'carteras', nombre: 'Monedero concha', precio: 12990, texto: 'Chiquito, con cierre y borde dorado.', esc: [.9, .08],
    colores: [c('Rosado', '#e2889a', cuero([.72, .22, .28])), c('Celeste', '#7fb0cf', cuero([.16, .38, .56])), c('Negro', NEGRO, cuero([.022, .021, .022]))] },
  { id: 'cordon', tipo: 'joyas', nombre: 'Fígaro y cordón', precio: 32990, texto: 'Una cadena de cada una, para usarlas juntas.',
    colores: [c('Dorada y plateada', ORO, joya('oro', { m2: 'plata', goma: [.42, .28, .13] }))] },
  { id: 'f91', tipo: 'relojes', marca: 'Casio', nombre: 'F-91W', precio: 24990, texto: 'Liviano, con alarma, cronómetro y luz.', estilo: 'practico', rd: 1.31, lcd: 'casio', lcdT: [1.05, .489],
    colores: [c('Negro', NEGRO, reloj('acero', { goma: [.020, .020, .022] }), { esfera: 'f91' })] },
  { id: 'qqmalla', tipo: 'relojes', marca: 'Q&Q', nombre: 'Malla milanesa', precio: 34990, texto: 'Fino, esfera negra y malla de acero que se ajusta fácil.', estilo: 'practico', rd: 1.52, pun: [[.72, .1, .045], [1.12, .12, .04], [1.2, .3, .01]],
    colores: [c('Acero', ACERO, reloj('acero'), { esfera: 'qqmalla' }), c('Dorado', ORO, reloj('oro', { i: 'oro' }), { esfera: 'qqmalla' })] },
  { id: 'lapicera', tipo: 'accesorios', nombre: 'Lapicera de metal', precio: 14990, texto: 'Laca negra, detalles dorados y grabado en la tienda.', esc: [1.2, .2],
    colores: [c('Negra', NEGRO, cuero([.030, .014, .010]))] },
].map(p => ({ ...p, ...FOTO[p.id] }));

// tal como los presentaron en su propio Instagram
export const ESTILOS = {
  clasico: ['Clásico', 'Tradicional, confiable y nunca pasa de moda.'],
  elegante: ['Elegante', 'Te preocupas por los detalles y sabes que menos puede ser más.'],
  aventurero: ['Aventurero', 'No paras. Necesitas algo que siga tu ritmo.'],
  practico: ['Práctico', 'Simple, funcional y sin complicaciones. Sabes lo que necesitas.'],
};
export const TIPOS = [['todo', 'Todo'], ['relojes', 'Relojes'], ['joyas', 'Joyas'], ['carteras', 'Billeteras y carteras'], ['murales', 'Murales'], ['accesorios', 'Accesorios']];

// Los servicios que publican en su Instagram y en los letreros de la tienda. partes: qué pieza del reloj se muestra.
export const TALLER = [
  { id: 'vidrio', nombre: 'Cambio de vidrio', texto: 'Rayado o trizado, queda como nuevo.', partes: [0, 1] },
  { id: 'punteros', nombre: 'Ajuste de punteros', texto: 'Si se sueltan, se cruzan o no marcan bien.', partes: [2, 11, 12, 13] },
  { id: 'aplicaciones', nombre: 'Pegado de aplicaciones', texto: 'Números, índices o piedras que se soltaron.', partes: [3] },
  { id: 'maquina', nombre: 'Limpieza de máquina', texto: 'Se desarma, se limpia y se regula.', partes: [4] },
  { id: 'modulo', nombre: 'Cambio de módulo', texto: 'Cuando la máquina ya no tiene arreglo.', partes: [4] },
  { id: 'pila', nombre: 'Cambio de pila', texto: 'Para relojes y también para alarmas de auto.', partes: [5] },
  { id: 'correas', nombre: 'Cambio de correa', texto: 'Cuero, acero o silicona, a tu medida.', partes: [9, 10] },
  { id: 'joyas', nombre: 'Reparación de joyas', texto: 'Cadenas, anillos, aros y pulseras de oro y plata.', aparte: true },
  { id: 'mural', nombre: 'Máquina para reloj mural', texto: 'Si dejó de andar, le ponemos otra.', aparte: true },
  { id: 'llaves', nombre: 'Copia de llaves', texto: 'También con chip.', aparte: true },
];
export const pesos = n => '$' + Math.round(n).toLocaleString('es-CL').replace(/,/g, '.');
export const precio = p => `${p.desde ? 'Desde ' : ''}${pesos(p.precio)}`;
export const titulo = p => `${p.marca ? p.marca + ' ' : ''}${p.nombre}`;
