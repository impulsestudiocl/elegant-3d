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
