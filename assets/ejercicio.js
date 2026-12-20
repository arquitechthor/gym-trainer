/** Ficha de un ejercicio (ejercicio.html?id=<id>): figura, cómo se hace, errores comunes y variante.
 *  Las fotos y vídeos de terceros (data/medios.json) solo se muestran aquí, nunca en las tarjetas. */
(async function () {
  const G = window.Gym;
  const cont = document.getElementById('ficha');
  const e = G.esc;
  let datos;
  // Si medios.json no carga, la ficha sigue igual (solo con la figura propia).
  const medios = fetch(G.url('data/medios.json'), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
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
  const m = await medios;
  const galeria = pintarMedios(m, (m && m.ejercicios[x.id]) || []);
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
    ${galeria}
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

  /** Imágenes y vídeos, cada uno con su nota y su crédito (autor, fuente, licencia); créditos iguales se agrupan. */
  function pintarMedios(m, lista) {
    if (!lista.length) return '';
    const piezas = lista.map((it) => {
      const medio = it.tipo === 'video'
        ? `<video src="${e(G.url(it.src))}" controls preload="none" aria-label="${e(it.alt)}"></video>`
        : `<img src="${e(G.url(it.src))}" alt="${e(it.alt)}" loading="lazy">`;
      return `<figure class="medio">${medio}${it.nota ? `<figcaption>${e(it.nota)}</figcaption>` : ''}</figure>`;
    });
    // Un crédito por autor + fuente + licencia; si agrupa varios archivos, un enlace a cada uno (1, 2…).
    const creditos = new Map();
    for (const it of lista) {
      const clave = `${it.autor}|${it.fuente}|${it.licencia}|${!!it.ia}`;
      if (!creditos.has(clave)) creditos.set(clave, { it, urls: [] });
      const urls = creditos.get(clave).urls;
      if (it.fuenteUrl && !urls.includes(it.fuenteUrl)) urls.push(it.fuenteUrl);
    }
    const textos = [...creditos.values()].map(({ it, urls }) => {
      const lic = m.licencias[it.licencia] || { nombre: it.licencia, url: '' };
      const fu = m.fuentes[it.fuente] || { nombre: it.fuente, url: '' };
      const enlace = (u, t) => `<a href="${e(u)}" rel="noopener" target="_blank">${e(t)}</a>`;
      const donde = urls.length > 1
        ? `${e(fu.nombre)} (${urls.map((u, i) => enlace(u, String(i + 1))).join(', ')})`
        : enlace(urls[0] || fu.url, fu.nombre);
      const licencia = lic.url ? `<a href="${e(lic.url)}" rel="license noopener" target="_blank">${e(lic.nombre)}</a>` : e(lic.nombre);
      return `${it.autor ? e(it.autor) : 'Autor no indicado'}${it.ia ? ' (generada con IA)' : ''}, vía ${donde} · ${licencia}`;
    });
    return `<section class="medios" aria-label="Imágenes del ejercicio">
      <div class="medios-lista">${piezas.join('')}</div>
      <p class="medios-credito text-faint">${lista.some((it) => it.tipo === 'video') ? 'Imágenes y vídeo' : lista.length > 1 ? 'Imágenes' : 'Imagen'}: ${textos.join(' — ')}. Sin más cambios que el tamaño.</p>
    </section>`;
  }
})();
