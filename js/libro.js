// Un libro de cuadros: baja un solo archivo con todas las imágenes de una animación y las deja listas de a poco.
// El archivo trae una línea por cuadro: [número, "imagen webp en base64"]. Vienen salteados, así con pocos ya se ve el recorrido completo.
const VENTANA = 8, FIJOS = 8;   // cuántos cuadros vecinos se guardan listos, y cada cuántos queda uno para siempre

export function libro(url, total) {
  const hojas = new Array(total), listos = new Map(), pidiendo = new Set(); let foco = 0, bajando = null, cerrado = false, avisa = () => {};

  async function baja() {
    const r = await fetch(url); if (!r.ok) throw Error(url); const lector = r.body.getReader(), texto = new TextDecoder(); let resto = '';
    const linea = l => { l = l.trim().replace(/,$/, ''); if (l.length < 9) return; const [i, b] = JSON.parse(l), s = atob(b), a = new Uint8Array(s.length); for (let k = 0; k < a.length; k++) a[k] = s.charCodeAt(k); hojas[i] = new Blob([a], { type: 'image/webp' }); prepara(); };
    for (;;) { const { done, value } = await lector.read(); resto += done ? texto.decode() : texto.decode(value, { stream: true }); const L = resto.split('\n'); resto = L.pop(); L.forEach(linea); if (done) { linea(resto); return; } }
  }
  const sirve = i => Math.abs(i - foco) <= VENTANA || i % FIJOS === 0 || i === total - 1;
  /** abre los cuadros que faltan alrededor del que se está mirando, del más cercano al más lejano. El navegador los abre en otro hilo */
  function prepara() {
    if (cerrado) return; for (const [i, b] of listos) if (!sirve(i)) { b.close(); listos.delete(i); }
    const faltan = []; for (let i = 0; i < total; i++) if (hojas[i] && !listos.has(i) && !pidiendo.has(i) && sirve(i)) faltan.push(i); faltan.sort((a, b) => Math.abs(a - foco) - Math.abs(b - foco));
    for (const i of faltan) { if (pidiendo.size >= 3) return; pidiendo.add(i); createImageBitmap(hojas[i]).then(b => { if (cerrado || !sirve(i)) b.close(); else { listos.set(i, b); if (Math.abs(i - foco) < 2 || listos.size < 4) avisa(); } }).catch(() => { hojas[i] = null; }).finally(() => { pidiendo.delete(i); prepara(); }); }
  }
  return {
    trae() { return bajando ||= baja(); },
    /** el cuadro pedido o, si todavía no está listo, el más cercano que sí */
    cuadro(i) { i = Math.round(i); if (i !== foco) { foco = i; prepara(); } if (listos.has(i)) return listos.get(i); let m = null, d = 1e9; for (const [k, b] of listos) if (Math.abs(k - i) < d) { d = Math.abs(k - i); m = b; } return m; },
    get listo() { return listos.size > 0; }, alLlegar(f) { avisa = f; }, cierra() { cerrado = true; for (const b of listos.values()) b.close(); listos.clear(); },
  };
}
