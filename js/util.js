export const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
export const acota = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mezcla = (a, b, t) => a + (b - a) * t, suave = (a, b, x) => { const t = acota((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const quieto = matchMedia('(prefers-reduced-motion: reduce)');
export function nodo(t, a = {}, ...h) { const e = document.createElement(t); for (const [k, x] of Object.entries(a)) if (x !== undefined && x !== null) k in e && k !== 'list' && k !== 'form' ? e[k] = x : e.setAttribute(k, x); e.append(...h.filter(x => x != null)); return e; }
/** transformación que pega un cuadrado de lado s sobre cuatro puntos de la foto (esquinas ↖ ↗ ↘ ↙) */
export function pega(s, P) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = P, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, a = x1 - x2, b = x3 - x2, c = y1 - y2, d = y3 - y2, D = a * d - b * c, g = (sx * d - b * sy) / D, h = (a * sy - sx * c) / D;
  return `matrix3d(${[(x1 - x0 + g * x1) / s, (y1 - y0 + g * y1) / s, 0, g / s, (x3 - x0 + h * x3) / s, (y3 - y0 + h * y3) / s, 0, h / s, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(9)).join(',')})`;
}
