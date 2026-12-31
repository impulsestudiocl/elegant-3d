// Qué modelo 3D muestra cada producto y cómo se para en el estudio. Lo que no aparece aquí usa modelos/ID.json, que ya trae sus materiales.
import { reloj, joya, piedra, cuero } from './acabados.js';
const collar = (m, x = {}) => joya(m, { goma: [.012, .012, .014], ...x }), G = 24;
const R = (modelo, mundo, giro, pal, x) => ({ modelo, mundo, giro, incl: 6, alto: 4.1, ancho: 4.5, pal, ...x });   // un reloj en su cojín

export const MODELOS = {
  'curren-romano-oro': R('romano', 'botella', G, reloj('oro', { i: 'oro' }), { esfera: 'romano', rd: 1.74, pun: [[.95, .1, .085], [1.42, .12, .07], [1.5, .38, .014]] }),
  'curren-romano-azul': R('romano', 'crema', -G, reloj('rosa', { m2: 'azul', i: 'azul' }), { esfera: 'romano', rd: 1.74, pun: [[.95, .1, .085], [1.42, .12, .07], [1.5, .38, .014]] }),
  'curren-octogonal': R('dorado', 'vino', -26, reloj('oro', { i: 'oro', goma: [.80, .80, .78] }), { esfera: 'dorado', rd: 1.58, pun: [[.8, .16, .075], [1.16, .18, .065], [1.26, .36, .016]] }),
  'festina-azul-clasico': R('festina', 'grafito', -G, reloj('acero', { r: .08 }), { esfera: 'azul', rd: 1.76, pun: [[.95, .05, .055], [1.42, .05, .048]] }),
  'curren-verde': R('cuadrado', 'crema', G, reloj('acero', { acento: [.72, .80, .05] }), { esfera: 'cuadrado', rd: 1.7, pun: [[.92, .18, .062], [1.3, .2, .055], [1.42, .42, .02]] }),
  'curren-grafito': R('cuadrado', 'noche', G, reloj('acero', { acento: [.80, .05, .06] }), { esfera: 'cuadrado2', rd: 1.7, pun: [[.92, .18, .062], [1.3, .2, .055], [1.42, .42, .02]] }),
  'gshock-rojo': R('gshock', 'grafito', G, reloj('acero', { goma: [.50, .014, .022], pantalla: [.05, .055, .05] }), { esfera: 'gshock', rd: 1.86, lcd: 'gshock', lcdT: [.93, .311], pun: [[1, .26, .13], [1.46, .28, .11]] }),
  'festina-rectangular-oro': R('dama', 'noche', -26, reloj('oro', { i: 'azul' }), { esfera: 'dama', rd: 1.32, pun: [[.62, .12, .06], [.95, .14, .05]] }),
  'curren-crono': R('octogono', 'noche', -26, reloj('acero', { r: .10 }), { esfera: 'octogono', rd: 1.72, pun: [[.86, .15, .066], [1.32, .18, .058], [1.42, .4, .018]] }),
  'curren-celeste': R('buzo', 'miel', -22, reloj('acero'), { esfera: 'buzo', rd: 2.06, pun: [[.82, .18, .085], [1.18, .2, .075], [1.3, .4, .018]] }),
  'curren-negro': R('negro', 'crema', G, reloj('negro', { r: .10 }), { esfera: 'negro', rd: 1.72, pun: [[.92, .18, .07], [1.38, .2, .06], [1.46, .36, .014]] }),
  'casio-digital-oro': R('a159', 'vino', G, reloj('oro', { r: .10, pantalla: [.62, .50, .26] }), { esfera: 'a159', rd: 1.7, lcd: 'casio', lcdT: [1.12, .51] }),
  'casio-digital-acero': R('a159', 'botella', -G, reloj('acero', { r: .12 }), { esfera: 'a159', rd: 1.7, lcd: 'casio', lcdT: [1.12, .51] }),
  'casio-digital-negro': R('f91', 'crema', -G, reloj('acero', { goma: [.020, .020, .022] }), { esfera: 'f91', rd: 1.31, lcd: 'casio', lcdT: [1.05, .489] }),
  'casio-digital-azul': R('f91', 'miel', G, reloj('acero', { goma: [.018, .026, .17] }), { esfera: 'f91', rd: 1.31, lcd: 'casio', lcdT: [1.05, .489] }),
  'casio-digital-oliva': R('f91', 'crema', G, reloj('acero', { goma: [.040, .036, .016], pantalla: [.62, .50, .22] }), { esfera: 'f91', rd: 1.31, lcd: 'casio', lcdT: [1.05, .489] }),
  'qq-amarillo': R('qqama', 'noche', G, reloj('acero'), { esfera: 'qqama', rd: 1.5, pun: [[.8, .14, .075], [1.18, .16, .068], [1.3, .38, .016]] }),
  'qq-malla-negro': R('qqmalla', 'botella', -G, reloj('acero'), { esfera: 'qqmalla', rd: 1.52, pun: [[.72, .1, .045], [1.12, .12, .04], [1.2, .3, .01]] }),
  'festina-romano-cuero': R('tanque', 'vino', G, reloj('acero', { i: 'azul', cuero: [.016, .015, .016], esmalte: [.01, .03, .22] }), { esfera: 'tanque', rd: 1.75, esc: [.6, .5], pun: [[.80, .12, .06], [1.2, .14, .05]] }),
  'festina-bicolor-perla': R('nacar', 'noche', -22, reloj('acero', { m2: 'oro', i: 'oro' }), { esfera: 'nacar', rd: 1.36, pun: [[.72, .14, .052], [1.05, .16, .045], [1.16, .34, .012]] }),
  'festina-rosa-acero': R('nacar', 'grafito', -22, reloj('acero', { m2: 'rosa', i: 'rosa' }), { esfera: 'nacar', rd: 1.36, pun: [[.72, .14, .052], [1.05, .16, .045], [1.16, .34, .012]] }),
  'mural-blanco': { modelo: 'mural', mundo: 'noche', giro: -14, incl: 7, alto: 4.2, ancho: 4.6, pal: reloj('acero'), esfera: 'mural', rd: 13.15, pun: [[7.4, 1.7, .36], [10.4, 2.2, .27], [10.9, 2.6, .14]] },
  'mural-naranjo': { modelo: 'mural', mundo: 'crema', giro: 16, incl: 7, alto: 4.2, ancho: 4.6, pal: reloj('acero', { acento: [.9, .9, .88] }), esfera: 'mural2', rd: 13.15, pun: [[7.4, 1.7, .36], [10.4, 2.2, .27], [10.9, 2.6, .14]] },
  'mural-cuadrado': { modelo: 'muralc', mundo: 'vino', giro: -14, incl: 7, alto: 4.2, ancho: 4.6, pal: reloj('acero'), esfera: 'muralc', rd: 12.2, pun: [[7.4, 1.7, .36], [10.4, 2.2, .27], [10.9, 2.6, .14]] },
  'cadena-oro': { modelo: 'cadena', mundo: 'noche', giro: -16, alto: 4.7, ancho: 4.6, pal: collar('oro') },
  'cadena-plata': { modelo: 'cordon', mundo: 'miel', giro: 16, alto: 4.7, ancho: 4.6, pal: joya('plata', { goma: [.42, .28, .13] }) },
  'cruces-medallas': { modelo: 'cruz', mundo: 'botella', giro: -14, alto: 4.7, ancho: 4.6, pal: collar('plata') },
  'medallas-piedra': { modelo: 'medalla', mundo: 'crema', giro: -14, alto: 4.0, ancho: 6.6, pal: { ...joya('oro'), 16: piedra.malaquita } },
  'perlas-crema': { modelo: 'perlasb', mundo: 'grafito', giro: -14, alto: 4.7, ancho: 4.6, pal: collar('oro') },
  'pulsera-plata': { modelo: 'pulsera', mundo: 'noche', giro: -30, alto: 3.2, ancho: 4.4, pal: joya('plata') },
  'correas-cuero': { modelo: 'correa', mundo: 'miel', giro: 150, incl: 8, alto: 4.1, ancho: 4.4, esc: [.75, .38], pal: cuero([.44, .165, .036], 'acero') },
  'lapicera-negra': { modelo: 'lapicera', mundo: 'miel', giro: -14, alto: 3, ancho: 5.0, esc: [1.2, .2], pal: cuero([.030, .014, .010]) },
};
const MUNDOS = ['grafito', 'noche', 'vino', 'miel', 'botella', 'crema'];
/** La ficha 3D de un producto. Para los que traen sus materiales, elige un fondo que contraste */
export function ficha3d(p) {
  const m = MODELOS[p.id]; if (m) return { clave: p.id, ...m };
  const n = [...p.id].reduce((s, c) => s * 31 + c.charCodeAt(0) >>> 0, 7), t = p.tonos || [], sirven = t.includes('dorado') ? ['noche', 'vino', 'botella'] : t.includes('verde') ? ['crema', 'miel', 'grafito'] : t.includes('rojo') ? ['grafito', 'crema', 'noche'] : t.includes('azul') || t.includes('negro') ? ['crema', 'miel', 'grafito'] : MUNDOS.filter(x => x !== 'crema'), mundo = sirven[n % sirven.length], base = { clave: p.id, modelo: p.id, mundo };
  if (p.tipo === 'relojes') return { ...base, giro: n & 1 ? G : -G, incl: 6, alto: 4.1, ancho: 4.5 };
  if (p.id.startsWith('aros')) return { ...base, giro: -14, alto: 2.6, ancho: 3.9 };
  if (p.tipo === 'correas') return { ...base, giro: -18, incl: 4, alto: 4.0, ancho: 4.4 };
  return { ...base, giro: -14, incl: 4, alto: 4.2, ancho: 4.4 };
}
