/**
 * Programa personalizado (programa.html), solo con la cuenta Kopi.
 * gym-trainer.programa = { objetivo, dias, equipos, nivel, creado }: el programa se REGENERA siempre a partir
 * de esa configuración y de data/ejercicios.json (no se guarda la lista de ejercicios), así una mejora del
 * generador llega a todos.
 * gym-trainer.sesiones = { "AAAA-MM-DD": { dia, semana, cargas: { <id>: "texto" } } }. La próxima sesión es la
 * n.º (sesiones desde "creado") módulo días; la semana del ciclo de 4 (la 4.ª de descarga) avanza al completar
 * todos los días de la semana. Personal Trainer lee gym-trainer.sesiones para saber si hoy se entrenó.
 */
(async function () {
  const G = window.Gym;
  const $ = (id) => document.getElementById(id);
  const cont = $('programa');
  const e = G.esc;
  let datos;
  try {
    datos = await G.cargar();
  } catch (err) {
    console.error(err);
    cont.innerHTML = '<p>No se pudieron cargar los ejercicios. Recarga la página.</p>';
    return;
  }

  const OBJETIVOS = {
    fuerza: { nombre: 'Ganar fuerza', base: [4, '5–6'], accesorio: [3, '8–10'], descanso: '2–3 min' },
    musculo: { nombre: 'Ganar músculo', base: [3, '8–12'], accesorio: [3, '12–15'], descanso: '60–90 s' },
    salud: { nombre: 'Salud y resistencia', base: [2, '12–15'], accesorio: [2, '15'], descanso: '30–60 s' },
  };
  const FB = ['sentadilla|zancada', 'bisagra', 'empuje-h', 'tiron-h|tiron-v|aislamiento:espalda', 'empuje-v|empuje-h', 'core'];
  const SUP = ['empuje-h', 'tiron-v|tiron-h|aislamiento:espalda', 'empuje-v|empuje-h', 'tiron-h|tiron-v|aislamiento:espalda', 'aislamiento:bíceps,tríceps', 'aislamiento:hombros,tríceps,bíceps'];
  const INF = ['sentadilla', 'bisagra', 'zancada|sentadilla', 'aislamiento:cuádriceps,isquiotibiales,gemelos,glúteos', 'core'];
  const DIVISION = {
    2: [['Cuerpo completo A', FB], ['Cuerpo completo B', FB]],
    3: [['Cuerpo completo A', FB], ['Cuerpo completo B', FB], ['Cuerpo completo C', FB]],
    4: [['Tren superior A', SUP], ['Tren inferior A', INF], ['Tren superior B', SUP], ['Tren inferior B', INF]],
    5: [['Tren superior A', SUP], ['Tren inferior A', INF], ['Cuerpo completo', FB], ['Tren superior B', SUP], ['Tren inferior B', INF]],
  };
  const SEMANAS = {
    1: 'Semana 1 · base: aprende la técnica y elige un peso con el que te sobren 2–3 repeticiones.',
    2: 'Semana 2 · progresa: una repetición más por serie o un poco más de peso.',
    3: 'Semana 3 · empuja: una serie más en los ejercicios principales.',
    4: 'Semana 4 · descarga: una serie menos y el mismo peso; recupera para el siguiente ciclo.',
  };

  /**
   * Ejercicios que valen para un hueco ("patron[:músculo,músculo]|alternativa…"): primero los del equipo
   * elegido (en el orden de las alternativas) y, como recurso, los de peso corporal, que todo el mundo tiene.
   */
  function candidatos(spec, cfg) {
    const vale = (x, alt) => {
      const [patron, musculos] = alt.split(':');
      return x.patron === patron && (!musculos || musculos.split(',').includes(x.musculos[0]));
    };
    const alts = spec.split('|');
    const deNivel = datos.ejercicios.filter((x) => x.nivel <= cfg.nivel);
    const propios = alts.flatMap((a) => deNivel.filter((x) => cfg.equipos.includes(x.equipo) && vale(x, a)));
    const recurso = alts.flatMap((a) => deNivel.filter((x) => x.equipo === 'sin' && vale(x, a)));
    return [...new Set(propios.length ? propios : recurso)];
  }

  /** Días del programa: [{ nombre, ejercicios: [{ ej, principal }] }]. */
  function generar(cfg) {
    const division = DIVISION[cfg.dias];
    return division.map(([nombre, plantilla], d) => {
      const vez = division.slice(0, d).filter(([, p]) => p === plantilla).length; // A = 0, B = 1, C = 2
      const usados = new Set();
      const ejercicios = [];
      plantilla.forEach((spec) => {
        const l = candidatos(spec, cfg).filter((x) => !usados.has(x.id));
        if (!l.length) return;
        const ej = l[vez % l.length]; // cada día del mismo tipo (A, B, C) rota entre las opciones
        usados.add(ej.id);
        ejercicios.push({ ej, principal: !['aislamiento', 'core'].includes(ej.patron) });
      });
      return { nombre, ejercicios };
    });
  }

  function dosis(cfg, item, semana) {
    const o = OBJETIVOS[cfg.objetivo];
    let [series, reps] = item.principal ? o.base : o.accesorio;
    if (item.ej.patron === 'core') reps = item.ej.id.includes('plancha') ? '30–45 s' : '10–12';
    if (semana === 3 && item.principal) series += 1;
    if (semana === 4) series = Math.max(1, series - 1);
    return `${series} × ${reps}`;
  }

  const programa = () => G.leer('gym-trainer.programa', null);
  const sesiones = () => G.leer('gym-trainer.sesiones', {}) || {};
  function siguiente(cfg) {
    const n = Object.keys(sesiones()).filter((f) => f >= cfg.creado).length;
    return { dia: n % cfg.dias, semana: (Math.floor(n / cfg.dias) % 4) + 1, ciclo: Math.floor(n / cfg.dias / 4) + 1, n };
  }

  function pintarFormulario(cfg) {
    const c = cfg || { objetivo: 'musculo', dias: 3, equipos: ['sin', 'mancuernas'], nivel: 1 };
    cont.innerHTML = `
      <form class="form-programa" id="form-programa">
        <h2>${cfg ? 'Cambiar tu programa' : 'Crea tu programa'}</h2>
        <fieldset><legend>Objetivo</legend>${Object.entries(OBJETIVOS).map(([k, o]) => `<label class="opcion-radio"><input type="radio" name="objetivo" value="${k}" ${c.objetivo === k ? 'checked' : ''}> ${e(o.nombre)}</label>`).join('')}</fieldset>
        <fieldset><legend>Días por semana</legend>${[2, 3, 4, 5].map((n) => `<label class="opcion-radio"><input type="radio" name="dias" value="${n}" ${c.dias === n ? 'checked' : ''}> ${n}</label>`).join('')}</fieldset>
        <fieldset><legend>Equipo que tienes</legend>${Object.entries(datos.equipos).map(([k, q]) => `<label class="opcion-radio"><input type="checkbox" name="equipos" value="${k}" ${c.equipos.includes(k) ? 'checked' : ''}> ${e(q.nombre)}</label>`).join('')}</fieldset>
        <fieldset><legend>Tu nivel</legend>${Object.entries(G.NIVEL).map(([n, t]) => `<label class="opcion-radio"><input type="radio" name="nivel" value="${n}" ${c.nivel === Number(n) ? 'checked' : ''}> ${t}</label>`).join('')}</fieldset>
        <p class="form-error" id="form-error" role="alert"></p>
        <div class="panel-acciones"><button class="btn btn-primario" type="submit">${cfg ? 'Guardar cambios' : 'Crear mi programa'}</button>
          ${cfg ? '<button class="btn btn-secundario" type="button" id="cancelar">Cancelar</button>' : ''}</div>
      </form>`;
    $('form-programa').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const nuevo = { objetivo: fd.get('objetivo'), dias: Number(fd.get('dias')), equipos: fd.getAll('equipos'), nivel: Number(fd.get('nivel')), creado: cfg && cfg.dias === Number(fd.get('dias')) ? cfg.creado : G.hoy() };
      if (!nuevo.equipos.length) { $('form-error').textContent = 'Elige al menos un tipo de equipo.'; return; }
      G.escribir('gym-trainer.programa', nuevo);
      pintar();
    });
    if (cfg) $('cancelar').addEventListener('click', pintar);
  }

  function tablaDia(cfg, dia, semana, conCargas) {
    const cargasPrevias = Object.entries(sesiones()).sort().reverse().map(([, s]) => s.cargas || {});
    return `<table class="tabla-dia"><thead><tr><th>Ejercicio</th><th>Series × reps</th>${conCargas ? '<th>Peso o liga</th>' : ''}</tr></thead><tbody>
      <tr class="fila-calentamiento"><td><a href="calentamiento.html">Calentamiento</a> <span class="text-faint">· antes de empezar</span></td><td>5–10 min</td>${conCargas ? '<td></td>' : ''}</tr>
      ${dia.ejercicios.map((it) => {
        const previa = cargasPrevias.find((c) => c[it.ej.id]);
        return `<tr><td><a href="${e(G.urlEjercicio(it.ej.id))}">${e(it.ej.nombre)}</a>${it.principal ? '' : ' <span class="text-faint">· accesorio</span>'}</td>
        <td>${dosis(cfg, it, semana)}</td>
        ${conCargas ? `<td><input class="input input-carga" data-ej="${e(it.ej.id)}" placeholder="${previa ? `antes: ${e(previa[it.ej.id])}` : 'opcional'}" maxlength="30" aria-label="Peso o liga en ${e(it.ej.nombre)}"></td>` : ''}</tr>`;
      }).join('')}</tbody></table>`;
  }

  function pintar() {
    if (!G.puede()) {
      cont.innerHTML = `${G.aviso('crear tu programa personalizado y registrar tus sesiones')}
        <p>Mientras tanto, toda la <a href="index.html#ejercicios">enciclopedia de ejercicios</a> está abierta.</p>`;
      return;
    }
    const cfg = programa();
    if (!cfg) { pintarFormulario(null); return; }
    const dias = generar(cfg);
    const s = siguiente(cfg);
    const hoy = G.hoy();
    const hecha = sesiones()[hoy];
    const o = OBJETIVOS[cfg.objetivo];
    const resumen = `${e(o.nombre)} · ${cfg.dias} días por semana · ${cfg.equipos.map((k) => e(datos.equipos[k].nombre)).join(', ')} · ${e(G.NIVEL[cfg.nivel])} · descanso ${o.descanso}`;
    cont.innerHTML = `
      <p class="programa-resumen">${resumen} <button class="btn btn-texto btn-sm" type="button" id="cambiar">Cambiar</button></p>
      <section class="sesion" aria-labelledby="sesion-titulo">
        ${hecha ? `<p class="callout callout-superada"><strong>Sesión de hoy registrada</strong> (${e(dias[hecha.dia]?.nombre || '')}). ¡Bien hecho! La siguiente:</p>` : ''}
        <h2 id="sesion-titulo">${hecha ? 'Próxima sesión' : 'Tu sesión de hoy'}: ${e(dias[s.dia].nombre)}</h2>
        <p class="text-faint">${e(SEMANAS[s.semana])} Ciclo ${s.ciclo}.</p>
        ${tablaDia(cfg, dias[s.dia], s.semana, !hecha)}
        ${hecha ? `<div class="panel-acciones"><button class="btn btn-secundario btn-sm" type="button" id="deshacer">Quitar la sesión de hoy</button></div>`
          : '<div class="panel-acciones"><button class="btn btn-primario" type="button" id="registrar">Marcar la sesión de hoy como hecha</button></div>'}
      </section>
      <h2>Tu semana</h2>
      <div class="dias-programa">${dias.map((d, i) => `<details ${i === s.dia ? 'open' : ''}><summary>Día ${i + 1} · ${e(d.nombre)}</summary>${tablaDia(cfg, d, s.semana, false)}</details>`).join('')}</div>
      <h2>Últimas sesiones</h2>
      <ul class="historial">${Object.entries(sesiones()).sort().reverse().slice(0, 10).map(([f, x]) => `<li>${e(f)} · ${e(dias[x.dia]?.nombre || `Día ${x.dia + 1}`)} · semana ${x.semana}</li>`).join('') || '<li class="text-faint">Todavía ninguna.</li>'}</ul>
      <p class="text-faint aviso-salud"><a href="calentamiento.html">Calienta 5–10 minutos</a> antes de empezar. Si algo duele (no confundas dolor con esfuerzo), para. Si tienes una lesión o una condición médica, consulta a un profesional.</p>`;
    $('cambiar').addEventListener('click', () => pintarFormulario(cfg));
    $('registrar')?.addEventListener('click', () => {
      const cargas = {};
      cont.querySelectorAll('.input-carga').forEach((i) => { if (i.value.trim()) cargas[i.dataset.ej] = i.value.trim(); });
      G.escribir('gym-trainer.sesiones', { ...sesiones(), [hoy]: { dia: s.dia, semana: s.semana, cargas } });
      pintar();
    });
    $('deshacer')?.addEventListener('click', () => {
      const t = { ...sesiones() };
      delete t[hoy];
      G.escribir('gym-trainer.sesiones', Object.keys(t).length ? t : null);
      pintar();
    });
  }

  window.GymPrograma = { generar, dosis, siguiente };
  pintar();
  document.addEventListener('gym:sincronizado', pintar);
})();
