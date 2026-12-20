/** Ficha de un ejercicio (ejercicio.html?id=<id>): figura, cómo se hace, errores comunes y variante. */
(async function () {
  const G = window.Gym;
  const cont = document.getElementById('ficha');
  const e = G.esc;
  let datos;
  try {
    datos = await G.cargar();
  } catch (err) {
    console.error(err);
    cont.innerHTML = '<p>No se pudo cargar el ejercicio. Recarga la página.</p>';
    return;
  }
  const x = datos.porId.get(new URLSearchParams(location.search).get('id'));
  if (!x) {
    cont.innerHTML = '<h1>No encontrado</h1><p>Ese ejercicio no está en la enciclopedia. <a href="index.html#ejercicios">Volver a los ejercicios</a>.</p>';
    return;
  }
  document.title = `${x.nombre} — Gym Trainer`;
  const parecidos = datos.ejercicios.filter((y) => y.id !== x.id && y.patron === x.patron).slice(0, 6);
  cont.innerHTML = `
    <nav class="migas" aria-label="Ruta"><a href="index.html#ejercicios">Ejercicios</a> › <a href="index.html?equipo=${x.equipo}#ejercicios">${e(datos.equipos[x.equipo].nombre)}</a></nav>
    <div class="ficha-cab" style="--c:${G.COLOR_EQUIPO[x.equipo]}">
      ${G.figura(x, 'figura figura-grande')}
      <div>
        <h1>${e(x.nombre)}</h1>
        <p class="ficha-frase">${e(x.frase)}</p>
        <p class="ej-meta">${e(datos.equipos[x.equipo].nombre)} · ${e(datos.patrones[x.patron])} · ${e(G.NIVEL[x.nivel])}</p>
        <p class="ej-musculos">${x.musculos.map((m, i) => `<span class="musculo${i ? '' : ' musculo-principal'}">${e(m)}</span>`).join('')}</p>
      </div>
    </div>
    <h2>Cómo se hace</h2>
    <ol class="pasos">${x.pasos.map((p) => `<li>${e(p)}</li>`).join('')}</ol>
    <h2>Errores comunes</h2>
    <ul class="errores">${x.errores.map((p) => `<li>${e(p)}</li>`).join('')}</ul>
    <h2>Variante</h2>
    <p>${e(x.variante)}</p>
    ${x.seguridad ? `<p class="callout callout-warn"><strong>Seguridad:</strong> ${e(x.seguridad)}</p>` : ''}
    ${parecidos.length ? `<h2>Del mismo patrón de movimiento</h2>
      <ul class="parecidos">${parecidos.map((y) => `<li><a href="${e(G.urlEjercicio(y.id))}">${e(y.nombre)}</a> <span class="text-faint">· ${e(datos.equipos[y.equipo].nombre)}</span></li>`).join('')}</ul>` : ''}
    <p class="text-faint aviso-salud">Si tienes dolor, una lesión o una condición médica, consulta a un profesional antes de hacer este ejercicio.</p>`;
})();
