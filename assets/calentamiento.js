/**
 * Página de calentamiento (calentamiento.html): vídeos de YouTube de data/calentamiento.json (abiertos a todos) y,
 * con la cuenta Kopi, los enlaces que el usuario guarda en Kopi Tools en "Gym Trainer" › "Calentamiento".
 * Los de Kopi necesitan KopiCuenta.enlaces(), que todavía no existe (falta la ruta GET /study/{site}/enlaces/{lista}:
 * ../kopi-docs/mejoras/gym-trainer-enlaces-kopi.md). Mientras tanto solo se ven los del JSON.
 * YouTube no recibe nada hasta que se pulsa "Ver vídeo": entonces se carga su reproductor (youtube-nocookie.com).
 */
(async function () {
  const G = window.Gym;
  const K = window.KopiCuenta;
  const e = G.esc;
  const cont = document.getElementById('videos');
  const ID = /^[\w-]{11}$/;

  /** Id de un enlace de YouTube (watch, youtu.be, shorts, embed, live); '' si no lo es. */
  function idYoutube(texto) {
    let u;
    try { u = new URL(texto); } catch { return ''; }
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    let id = '';
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/) || [])[1] || '';
    }
    return ID.test(id) ? id : '';
  }

  const esWeb = (texto) => { try { return ['https:', 'http:'].includes(new URL(texto).protocol); } catch { return false; } };

  function tarjeta(v) {
    const detalle = [v.autor && `Vídeo de ${v.autor}`, v.kopi && 'De tus enlaces de Kopi'].filter(Boolean).join(' · ');
    const enlace = v.youtubeId ? `https://www.youtube.com/watch?v=${v.youtubeId}` : v.url;
    return `<article class="video">
      ${v.youtubeId ? `<div class="video-marco"><button class="video-ver" type="button" data-video="${e(v.youtubeId)}" data-titulo="${e(v.titulo)}" aria-label="Ver vídeo: ${e(v.titulo)}"><span class="video-play" aria-hidden="true">▶</span>Ver vídeo</button></div>` : ''}
      <h3>${e(v.titulo)}</h3>
      ${v.nota ? `<p>${e(v.nota)}</p>` : ''}
      <p class="text-faint">${detalle ? `${e(detalle)} · ` : ''}<a href="${e(enlace)}" target="_blank" rel="noopener">${v.youtubeId ? 'Abrir en YouTube' : 'Abrir enlace'}</a></p>
    </article>`;
  }

  let propios = [];
  let deKopi = [];
  function pintar() {
    const vistos = new Set();
    const lista = [...propios, ...deKopi].filter((v) => {
      const clave = v.youtubeId || v.url;
      return !vistos.has(clave) && vistos.add(clave);
    });
    cont.innerHTML = lista.map(tarjeta).join('') || '<p class="text-faint">No se pudieron cargar los vídeos. Recarga la página.</p>';
  }

  cont.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-video]');
    if (!b) return;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1&rel=0`;
    f.title = b.dataset.titulo;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';   // YouTube lo exige para reproducir
    b.replaceWith(f);
    f.focus();
  });

  try {
    const r = await fetch(G.url('data/calentamiento.json'), { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    propios = (await r.json()).videos;
  } catch (err) { console.error(err); }
  pintar();

  if (!K || typeof K.enlaces !== 'function') return;
  try {
    await K.listo;
    const items = await K.enlaces('calentamiento');   // [{ titulo, url }] o null si no hay sesión o falla
    deKopi = (items || []).filter((x) => esWeb(x.url))
      .map((x) => ({ titulo: x.titulo || x.url, url: x.url, youtubeId: idYoutube(x.url), kopi: true }));
    if (deKopi.length) pintar();
  } catch (err) { console.error(err); }
})();
