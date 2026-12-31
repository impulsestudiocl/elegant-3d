// El 3D dentro de la ficha. Se descarga la primera vez que alguien aprieta "Ver en 3D" y solo dibuja cuando algo se mueve.
import { $, acota, mezcla, quieto } from './util.js';
import { calienta, dibuja, hora, motor, trae } from './estudio.js';
import { ficha3d } from './modelos3d.js';
const TAU = Math.PI * 2, POSADA = { h: 10.155, s: 36 }, lento = k => k * k * k * (k * (k * 6 - 15) + 10), dedo = matchMedia('(pointer: coarse)');

export function visor({ esc, mano, pista }) {
  const v = $('.tres canvas', esc), set = $('.set', esc); let o = null, tipo = '', giro = 0, vel = 0, lupa = 1, meta = 1, cuadro = 0, antes = 0, muestra = null, despierto = 0, agarra = null, tic = 0, calidad = 1, lentos = 0, M = null, activo = false;
  function mide() { const w = esc.clientWidth, h = esc.clientHeight, alto = w / h < .8, f = alto ? w / .8 : Math.max(h, w / 2.39); M = { w, h, f }; esc.style.setProperty('--f', `${f}px`); esc.classList.toggle('alta', alto); if (o) { const s = `set/${o.p.mundo}-${alto ? 'cel' : 'pc'}.webp`; if (set.getAttribute('src') !== s) set.src = s; } }
  function cuadra(t) {
    const { w, h, f } = M, q = Math.min(devicePixelRatio || 1, 2, Math.sqrt((w < 820 ? 1.1e6 : 1.8e6) * calidad / (w * h))), W = Math.round(w * q), H = Math.round(h * q), oy = h / 2 - f * .025, k = despierto && !quieto.matches ? lento(acota((t - despierto) / 1500)) : 1, a = hora();
    // al despertar, los punteros corren desde las 10:09 hasta la hora de verdad
    const T = k < 1 ? { h: mezcla(POSADA.h, a.h < POSADA.h ? a.h + 12 : a.h, k), s: mezcla(POSADA.s, a.s + 60, k) } : a; dibuja(o, { w: W, h: H, f: f * q * lupa, cx: w / 2 * q, cy: (oy + (h / 2 - oy) * lupa) * q, giro, t: T }); return k < 1;
  }
  const pide = () => { if (!cuadro && activo && o) { antes = performance.now(); cuadro = requestAnimationFrame(anda); } };
  function anda(t) {
    cuadro = 0; if (!activo || !o) return; const dt = Math.min(Math.max(t - antes, 1), 120); antes = t; let sigue = false;
    if (dt > 42) { if (++lentos > 10 && calidad > .3) { calidad *= .7; lentos = 0; } } else lentos = Math.max(0, lentos - .5);   // si el equipo no alcanza, baja la nitidez
    if (muestra) { const k = acota((t - muestra.t) / muestra.dura); giro = muestra.vaiven ? Math.sin(k * TAU) * .62 * (1 - k * .25) : TAU * lento(k); if (k === 1) { giro = 0; muestra = null; } sigue = true; }
    else if (!agarra && vel) { giro += vel * dt; vel *= Math.exp(-dt / 420); if (Math.abs(vel) < .00008) vel = 0; sigue = true; }
    if (Math.abs(meta - lupa) > .002) { lupa = mezcla(lupa, meta, 1 - Math.exp(-dt / 120)); sigue = true; } else lupa = meta; esc.style.setProperty('--z', lupa); if (cuadra(t)) sigue = true; if (sigue) cuadro = requestAnimationFrame(anda);
  }
  // ───── girar con el dedo, el mouse o las flechas; un toque acerca ─────
  const en3d = () => activo && esc.classList.contains('en-3d');
  mano.addEventListener('pointerdown', e => { if (!en3d() || e.button) return; muestra = null; vel = 0; agarra = { x: e.clientX, y: e.clientY, t: e.timeStamp, mov: 0 }; try { mano.setPointerCapture(e.pointerId); } catch { /* ya se soltó */ } });
  mano.addEventListener('pointermove', e => { if (!agarra) return; const x = e.clientX - agarra.x; agarra.mov += Math.abs(x) + Math.abs(e.clientY - agarra.y) * .5; agarra.y = e.clientY; if (agarra.mov < 5) return; const g = x * 4.2 / Math.max(esc.clientWidth, 260); giro += g; vel = vel * .5 + g / Math.max(e.timeStamp - agarra.t, 1) * .5; agarra.x = e.clientX; agarra.t = e.timeStamp; mano.classList.add('gira'); pista.textContent = ''; pide(); });
  const suelta = e => { if (!agarra) return; const toque = e.type === 'pointerup' && agarra.mov < 5; agarra = null; mano.classList.remove('gira'); if (toque) { vel = 0; meta = meta > 1 ? 1 : 1.9; if (quieto.matches) lupa = meta; } else if (quieto.matches) vel = 0; pide(); }; mano.addEventListener('pointerup', suelta); mano.addEventListener('pointercancel', suelta);
  mano.addEventListener('keydown', e => { const g = { ArrowLeft: -.35, ArrowRight: .35 }[e.key]; if (!g || !en3d()) return; e.preventDefault(); e.stopPropagation(); muestra = null; if (quieto.matches) giro += g; else vel = g / 420; pide(); });
  new ResizeObserver(() => { if (activo) { mide(); pide(); } }).observe(esc); v.addEventListener('webglcontextlost', e => { e.preventDefault(); activo = false; });
  return {
    /** deja el producto listo para verse: modelo, luces y fondo */
    async prepara(p) { motor(v); const x = await trae(ficha3d(p)); await calienta(x); o = x; tipo = p.tipo; giro = vel = 0; lupa = meta = 1; muestra = null; esc.className = `${esc.className.replace(/\bm-\w+/g, '').trim()} m-${o.p.mundo}`; mide(); await set.decode().catch(() => 0); },
    despierta() { activo = true; mide(); cuadra(performance.now()); clearInterval(tic); tic = setInterval(() => { if (!document.hidden && !cuadro && (o?.p.pun || o?.p.lcd)) pide(); }, 1000); },
    saluda() { despierto = performance.now(); pista.textContent = dedo.matches ? 'Gíralo con el dedo' : 'Arrástralo para girarlo'; if (!quieto.matches) muestra = { t: despierto, dura: tipo === 'muro' ? 5200 : 7000, vaiven: tipo === 'muro' }; pide(); },
    pausa() { activo = false; clearInterval(tic); cancelAnimationFrame(cuadro); cuadro = 0; pista.textContent = ''; esc.style.setProperty('--z', 1); }, estado: () => ({ activo, giro, calidad, quieta: !cuadro }),
  };
}
