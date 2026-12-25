// Terminaciones: qué metal, cuero o piedra lleva cada parte del modelo.
const M = (c, r = .09, t = 'liso', z = 0) => ({ c, m: 1, r, t, z }), P = (c, r = .4, t = 'liso', z = 0, w = 0) => ({ c, m: 0, r, t, z, w });
export const METAL = { acero: [.80, .795, .785], oro: [1., .705, .315], rosa: [.97, .60, .43], negro: [.060, .060, .066], azul: [.045, .085, .23], plata: [.93, .925, .91] };
/** m: metal de la caja, m2: segundo metal, i: metal de índices y punteros */
export function reloj(m, { m2 = m, i = 'acero', goma = [.02, .02, .022], acento = [.80, .06, .06], r = .07, esmalte = [.02, .03, .1], cuero = [.3, .15, .07], blanco = [.86, .88, .86], pantalla = [.50, .55, .47], tinte = [1, 1, 1] } = {}) {
  const a = METAL[m], b = METAL[m2], c = METAL[i]; return { 0: M(a, r), 1: M(a, r + .17, 'cepillado'), 2: M(b, r), 3: M(b, r + .17, 'cepillado'), 4: P(tinte, .2, 'esfera'), 5: P(goma, .42, 'liso', 0, .1), 6: M(c, .08), 7: P(blanco, .55), 8: P([1, 1, 1], 0, 'vidrio'), 9: P([.018, .018, .02], .30, 'liso', 0, .2), 10: P(acento, .35), 11: P(cuero, .46, 'cuero'), 12: P([.86, .82, .74], .8), 13: P(pantalla, .3, 'pantalla'), 14: P([1, 1, 1], 0, 'gema'), 15: P([.90, .86, .80], .2, 'perla'), 16: P(esmalte, .1, 'piedra'), 17: M(a, .22, 'malla'), 18: P([.016, .016, .018], .08, 'liso', 0, .6) };
}
export const joya = (m, x = {}) => reloj(m, { r: .05, ...x });
export const piedra = { malaquita: P([.05, .30, .17], .05, 'piedra', .5), onix: P([.012, .012, .015], .03, 'piedra', 1.5), nacar: P([.78, .75, .72], .1, 'piedra', 2.5) };
export const cuero = (c, m = 'oro') => ({ ...reloj(m), 11: P(c, .40, 'cuero') });
// El reloj de la portada en sus tres terminaciones. 20 = índices, punteros y logo (siempre dorados).
const interior = { 5: M([.97, .70, .36], .24, 'perlado'), 6: M([.70, .69, .68], .2, 'sol'), 7: M([.80, .79, .77], .1), 8: P([1, 1, 1], 0, 'vidrio'), 9: P([.014, .014, .016], .3), 10: M([1., .76, .42], .17), 13: M([.95, .42, .22], .2), 14: M([.05, .11, .5], .1), 15: P([.5, .01, .05], .05, 'liso', 0, .6), 16: M([.78, .77, .75], .2), 17: M([1., .72, .36], .24), 20: M([1., .74, .36], .07) };
export const CASA = {
  oro: { nombre: 'Dorado', muestra: 'linear-gradient(140deg,#ffe9b4,#c98a35 48%,#7d4c14 62%,#f3c878)', luz: 'oro', fondo: [[.66, .37, .145], [.0125, .0078, .0052], [.0021, .0016, .0014]], pal: { ...interior, 0: M(METAL.oro, .05), 1: M(METAL.oro, .20, 'cepillado'), 4: P([.020, .016, .014], .3, 'sol'), 11: P([.052, .017, .0065], .40, 'cuero'), 12: P([.70, .44, .20], .7) } },
  acero: { nombre: 'Plateado', muestra: 'linear-gradient(140deg,#ffffff,#a9b0bb 48%,#5a6472 62%,#eef2f7)', luz: 'acero', fondo: [[.20, .40, .80], [.007, .022, .070], [.0018, .0035, .0090]], pal: { ...interior, 0: M(METAL.acero, .05), 1: M(METAL.acero, .20, 'cepillado'), 4: P([.010, .032, .110], .3, 'sol'), 11: P([.012, .020, .050], .42, 'cuero'), 12: P([.62, .66, .74], .7) } },
  negro: { nombre: 'Negro', muestra: 'linear-gradient(140deg,#5a5a60,#17171a 48%,#000 62%,#3c3c42)', luz: 'negro', fondo: [[.80, .10, .10], [.066, .0035, .0075], [.0055, .0012, .0018]], pal: { ...interior, 0: M([.085, .082, .086], .08), 1: M([.075, .073, .077], .24, 'cepillado'), 4: P([.105, .006, .012], .3, 'sol'), 11: P([.016, .014, .014], .42, 'cuero'), 12: P([.55, .05, .07], .7) } },
};
