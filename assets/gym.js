/**
 * Datos comunes de Gym Trainer (window.Gym): carga data/ejercicios.json (generado por scripts/ejercicios.py),
 * espera a la cuenta Kopi y dibuja la figura de cada patrón de movimiento (SVG propio, monigote esquemático).
 * Progreso en la cuenta (KOPI_SITIO en assets/config.js): gym-trainer.programa y gym-trainer.sesiones.
 */
(function () {
  const RAIZ = new URL('../', document.currentScript.src);
  const url = (ruta) => new URL(ruta, RAIZ).href;
  const K = () => window.KopiCuenta;
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let cache = null;

  function cargar() {
    if (!cache) {
      cache = Promise.all([
        fetch(url('data/ejercicios.json'), { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }),
        K() ? K().listo : null,
      ]).then(([d]) => ({ ...d, porId: new Map(d.ejercicios.map((x) => [x.id, x])) }));
    }
    return cache;
  }

  const puede = () => Boolean(K() && K().puede());
  const leer = (clave, def) => (puede() && K().leer(clave)) || def;
  const escribir = (clave, valor) => Boolean(K() && K().escribir(clave, valor));
  const aviso = (que) => (K() ? K().aviso(que) : '');
  const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const NIVEL = { 1: 'Principiante', 2: 'Intermedio', 3: 'Avanzado' };

  // Monigotes por patrón (viewBox 0 0 100 100): cabeza [x, y] y trazos.
  const FIGURAS = {
    sentadilla: { c: [50, 20], t: ['M50 28 L44 54', 'M44 54 L66 60 L60 84', 'M48 34 L72 40', 'M54 84 L66 84'] },
    bisagra: { c: [26, 36], t: ['M33 39 L62 48', 'M62 48 L64 84', 'M38 41 L40 66', 'M58 84 L70 84', 'M34 66 L46 66'] },
    zancada: { c: [50, 16], t: ['M50 24 L50 52', 'M50 52 L68 58 L68 84', 'M50 52 L38 70 L24 80', 'M50 30 L42 50', 'M50 30 L58 50'] },
    'empuje-h': { c: [18, 56], t: ['M24 59 L86 72', 'M32 61 L32 82', 'M86 72 L90 82', 'M26 82 L38 82'] },
    'empuje-v': { c: [50, 30], t: ['M50 38 L50 66', 'M50 66 L42 90', 'M50 66 L58 90', 'M47 40 L38 22 L40 12', 'M53 40 L62 22 L60 12'] },
    'tiron-h': { c: [36, 30], t: ['M36 38 L36 64', 'M36 64 L74 66', 'M38 44 L58 50 L64 50', 'M64 50 L92 50', 'M74 66 L74 58'] },
    'tiron-v': { c: [50, 40], t: ['M50 48 L50 74', 'M50 74 L44 94', 'M50 74 L56 94', 'M47 50 L36 34 L32 18', 'M53 50 L64 34 L68 18', 'M22 16 L78 16'] },
    core: { c: [16, 56], t: ['M22 59 L84 67', 'M27 60 L27 74 L40 74', 'M84 67 L88 75'] },
    aislamiento: { c: [50, 18], t: ['M50 26 L50 60', 'M50 60 L44 88', 'M50 60 L56 88', 'M48 30 L46 48 L36 38', 'M52 30 L56 48 L66 38'] },
  };
  const COLOR_EQUIPO = { sin: '#16a34a', ligas: '#db2777', mancuernas: '#2563eb', maquina: '#ea580c' };

  function figura(ej, clase = 'figura') {
    const f = FIGURAS[ej.patron] || FIGURAS.aislamiento;
    const c = COLOR_EQUIPO[ej.equipo] || '#334155';
    return `<svg class="${clase}" viewBox="0 0 100 100" role="img" aria-label="Esquema: ${esc(ej.nombre)}">
      <rect x="2" y="2" width="96" height="96" rx="14" fill="${c}" fill-opacity=".1"/>
      <line x1="8" y1="92" x2="92" y2="92" stroke="${c}" stroke-opacity=".35" stroke-width="2"/>
      <circle cx="${f.c[0]}" cy="${f.c[1]}" r="7" fill="${c}"/>
      <g fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${f.t.map((d) => `<path d="${d}"/>`).join('')}</g>
    </svg>`;
  }

  const urlEjercicio = (id) => url(`ejercicio.html?id=${encodeURIComponent(id)}`);

  window.Gym = { url, esc, cargar, puede, leer, escribir, aviso, hoy, figura, urlEjercicio, NIVEL, COLOR_EQUIPO };
})();
