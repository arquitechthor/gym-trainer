/**
 * Enciclopedia (index.html): las cuatro zonas del gimnasio (una por equipo) y la lista de ejercicios con
 * filtros en la URL (?q=&equipo=&musculo=&nivel=). Se lee sin cuenta.
 */
(async function () {
  const G = window.Gym;
  const $ = (id) => document.getElementById(id);
  let datos;
  try {
    datos = await G.cargar();
  } catch (e) {
    console.error(e);
    $('lista').innerHTML = '<p>No se pudieron cargar los ejercicios. Recarga la página.</p>';
    return;
  }
  const e = G.esc;
  const norm = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  $('zonas').innerHTML = Object.entries(datos.equipos).map(([id, eq]) => {
    const n = datos.ejercicios.filter((x) => x.equipo === id).length;
    return `<a class="zona" href="?equipo=${id}#ejercicios" data-equipo="${id}" style="--c:${G.COLOR_EQUIPO[id]}">
      <span class="zona-disco" aria-hidden="true"><span>${n}</span></span>
      <span class="zona-texto"><strong>${e(eq.nombre)}</strong><span class="zona-sub">${e(eq.zona)}</span><span class="zona-desc">${e(eq.descripcion)}</span></span>
    </a>`;
  }).join('');

  const f = { q: $('f-q'), equipo: $('f-equipo'), musculo: $('f-musculo'), nivel: $('f-nivel') };
  f.equipo.innerHTML = '<option value="">Todo el equipo</option>' + Object.entries(datos.equipos).map(([id, eq]) => `<option value="${id}">${e(eq.nombre)}</option>`).join('');
  f.musculo.innerHTML = '<option value="">Todos los músculos</option>' + datos.musculos.map((m) => `<option value="${e(m)}">${e(m[0].toUpperCase() + m.slice(1))}</option>`).join('');
  f.nivel.innerHTML = '<option value="">Cualquier nivel</option>' + Object.entries(G.NIVEL).map(([n, t]) => `<option value="${n}">${t}</option>`).join('');

  function leerUrl() {
    const p = new URLSearchParams(location.search);
    for (const k of Object.keys(f)) f[k].value = p.get(k) || '';
  }
  function escribirUrl() {
    const p = new URLSearchParams();
    for (const k of Object.keys(f)) if (f[k].value) p.set(k, f[k].value);
    history.replaceState(null, '', `${p.toString() ? `?${p}` : location.pathname}#ejercicios`);
  }

  function pintar() {
    const q = norm(f.q.value.trim());
    const lista = datos.ejercicios.filter((x) => (!f.equipo.value || x.equipo === f.equipo.value)
      && (!f.musculo.value || x.musculos.includes(f.musculo.value))
      && (!f.nivel.value || x.nivel === Number(f.nivel.value))
      && (!q || norm(`${x.nombre} ${x.frase} ${x.musculos.join(' ')}`).includes(q)));
    document.querySelectorAll('.zona').forEach((z) => z.classList.toggle('zona-activa', z.dataset.equipo === f.equipo.value));
    $('cuantos').textContent = `${lista.length} ${lista.length === 1 ? 'ejercicio' : 'ejercicios'}`;
    $('lista').innerHTML = lista.length ? lista.map((x) => `
      <article class="ej-tarjeta" style="--c:${G.COLOR_EQUIPO[x.equipo]}">
        <a href="${e(G.urlEjercicio(x.id))}" class="ej-enlace">${G.figura(x, 'figura figura-mini')}
          <span class="ej-info"><strong>${e(x.nombre)}</strong>
            <span class="ej-meta">${e(datos.equipos[x.equipo].nombre)} · ${e(G.NIVEL[x.nivel])}</span>
            <span class="ej-frase">${e(x.frase)}</span>
            <span class="ej-musculos">${x.musculos.map((m) => `<span class="musculo">${e(m)}</span>`).join('')}</span></span>
        </a>
      </article>`).join('') : '<p>Ningún ejercicio cumple esos filtros.</p>';
  }

  leerUrl();
  pintar();
  for (const el of Object.values(f)) el.addEventListener('input', () => { escribirUrl(); pintar(); });
  document.querySelectorAll('.zona').forEach((z) => z.addEventListener('click', (ev) => {
    ev.preventDefault();
    f.equipo.value = f.equipo.value === z.dataset.equipo ? '' : z.dataset.equipo;
    escribirUrl();
    pintar();
    $('ejercicios').scrollIntoView({ behavior: 'smooth' });
  }));
})();
