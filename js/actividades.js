/* Las actividades de la práctica diaria. Cada una recibe un contenedor y devuelve una promesa con
   {aciertos, intentos} (o null si se saltó). Primero el osito muestra un ejemplo (el sello «Ejemplo 👀», pedido de la dueña, 30-oct), después «¡Ahora tú!».
   Las preguntas salen de un azar con semilla: el mismo día dan lo mismo y a medianoche cambian. */
window.Actividades = (function () {
  'use strict';
  const S = window.Sonido, L = window.Leccion;
  const NOMBRE = { c: 'Do', d: 'Re', e: 'Mi', f: 'Fa', g: 'Sol', a: 'La', b: 'Si' };
  const ORDEN = ['c', 'd', 'e', 'f', 'g', 'a', 'b'];
  const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const OSITO = 'assets/ilustraciones/osito-bosque.webp';

  /* ---------- utilidades ---------- */
  function el(tag, attrs, ...hijos) {
    const e = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    });
    hijos.flat(Infinity).forEach(h => { if (h != null && h !== false) e.append(h); });
    return e;
  }
  function puff(texto, clase, onclick) {
    return el('button', { class: 'puff ' + (clase || 'papel'), type: 'button', onclick: e => { S.toque(); onclick && onclick(e); } },
      el('span', { class: 'borde' }), el('span', { class: 'cara', html: texto }));
  }
  /* 15-dic-2026 (la dueña: lo anterior seguía sonando): al salir de la práctica (✕, sin energía, otra pantalla) app.js
     llama a cortar(). Las esperas que estaban pendientes ya no terminan, así la actividad que quedó a medias se detiene ahí
     y no sigue tocando (antes, el pulso seguía programando clics en el camino y los ejemplos seguían con sus notas). */
  let vuelta = 0;
  const espera = ms => { const mia = vuelta; return new Promise(r => setTimeout(() => { if (mia === vuelta) r(); }, ms)); };
  function cortar() { vuelta++; S.callar(); }
  function semillaDe(texto) { let h = 2166136261; for (const c of texto) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function azarCon(semilla) {   // mulberry32
    let a = semilla >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const uno = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
  const mezclar = (rnd, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* La consigna: el osito y una frase corta (sin textos largos) */
  function consigna(texto, contador) {
    return el('div', { class: 'tarjeta consigna' }, el('span', { class: 'cara-osito' }, el('img', { src: OSITO, alt: '' })), el('p', { text: texto }), contador || null);
  }
  /* Cada actividad empieza con un ejemplo: el osito responde una pregunta y aparece «¡Ahora tú!» */
  /* 11-nov-2026 (la dueña): el botón está desde el principio y dice «Ejemplo 👀» (apagado) mientras el osito muestra; al
     terminar cambia a «¡Ahora tú! ✨». Antes aparecía solo al final, y en el pulso ella empezó a tocar durante el ejemplo. */
  async function ejemplo(cont, mostrar) {
    cont.classList.add('ejemplo');
    let listo = null;
    const b = puff('Ejemplo 👀', 'plomo grande', () => { if (!listo) return; cont.classList.remove('ejemplo'); b.remove(); listo(); });
    b.disabled = true; b.setAttribute('aria-label', 'Ejemplo: mira cómo lo hace el osito');
    cont.append(b);
    await mostrar();
    await espera(400);
    if (b.parentNode !== cont) cont.append(b);   // algunas actividades vuelven a llenar la zona: el botón queda al final
    return new Promise(r => {
      listo = r;
      b.disabled = false; b.classList.remove('plomo'); b.classList.add('ocre', 'respira'); b.removeAttribute('aria-label');
      const cara = b.querySelector('.cara'); if (cara) cara.textContent = '¡Ahora tú! ✨'; else b.textContent = '¡Ahora tú! ✨';
    });
  }

  /* Una ronda de preguntas y, si hubo errores, la corrección (pedido de la dueña): vuelven a salir solo las que se
     equivocó, hasta acertarlas (como máximo 3 vueltas, para no frustrar). Los aciertos que cuentan son los del primer intento. */
  async function conCorreccion(items, preguntar, cuenta, msj) {
    let bien = 0, pendientes = [];
    for (let i = 0; i < items.length; i++) {
      cuenta.textContent = (i + 1) + ' / ' + items.length;
      if (await preguntar(items[i])) bien++; else pendientes.push(items[i]);
    }
    for (let vuelta = 0; pendientes.length && vuelta < 3; vuelta++) {
      msj.className = 'mensaje'; msj.textContent = '¡Corrijamos! ✏️ ' + (pendientes.length === 1 ? 'Una más' : pendientes.length + ' más');
      S.pagina(); await espera(1600); msj.textContent = '';
      const otra = [];
      for (let k = 0; k < pendientes.length; k++) {
        cuenta.textContent = '✏️ ' + (k + 1) + ' / ' + pendientes.length;
        if (!await preguntar(pendientes[k])) otra.push(pendientes[k]);
      }
      pendientes = otra;
    }
    return bien;
  }

  /* ---------- 1. Leer notas en el pentagrama ---------- */
  function poolNotas(semana, ins) {
    let lista = ins === 'piano' ? L.notasPiano(semana) : L.notasViolin(semana);
    if (!lista) lista = ins === 'piano'
      ? ['c/4', 'd/4', 'e/4', 'f/4', 'g/4', 'a/4', 'b/4', 'c/5', 'd/5', 'e/5', 'f/5', 'g/5'].map(k => [k, 'treble']).concat(['f/2', 'g/2', 'a/2', 'b/2', 'c/3', 'd/3', 'e/3', 'f/3', 'g/3', 'a/3'].map(k => [k, 'bass']))
      : ['g/3', 'a/3', 'b/3', 'c/4', 'd/4', 'e/4', 'f/4', 'g/4', 'a/4', 'b/4', 'c/5', 'd/5', 'e/5', 'f/5', 'g/5', 'a/5', 'b/5'];
    /* el sitio (7-nov-2026) suma notas con alteración ('f/4:#' o [tecla, clave, '#']); aquí se responde con los nombres
       naturales, así que esas se dejan fuera */
    return lista.filter(x => typeof x === 'string' ? x.indexOf(':') < 0 : !x[2])
      .map(x => typeof x === 'string' ? { key: x, clave: 'treble' } : { key: x[0], clave: x[1] });
  }
  const midiDe = key => { const [l, o] = key.split('/'); return 12 * (Number(o) + 1) + SEMI[l]; };
  function dibujarNota(div, n) {
    div.replaceChildren();
    const VF = Vex.Flow, r = new VF.Renderer(div, VF.Renderer.Backends.SVG);
    r.resize(240, 150);
    const ctx = r.getContext(); ctx.setFillStyle('#2B241C'); ctx.setStrokeStyle('#2B241C');
    const st = new VF.Stave(10, 20, 220); st.addClef(n.clave).setContext(ctx).draw();
    const nota = new VF.StaveNote({ keys: [n.key], duration: 'w', clef: n.clave });
    VF.Formatter.FormatAndDraw(ctx, st, [nota]);
    const svg = div.querySelector('svg'); svg.setAttribute('viewBox', '0 0 240 150'); svg.style.width = ''; svg.style.height = '';
  }
  async function notas(cont, o) {
    const pool = poolNotas(o.semana, o.ins), cuantas = o.cuantas || 10;
    const letras = ORDEN.filter(l => pool.some(n => n.key[0] === l));
    const preguntas = []; let ant = null;
    /* 10-nov-2026 (la dueña): con pocas notas (sol y mi) salía siempre sol, mi, sol, mi. Con 3 notas o menos se puede repetir
       la misma, pero nunca 3 veces seguidas; con más notas, nunca la misma dos veces */
    for (let i = 0; i < cuantas; i++) {
      const dos = preguntas.length >= 2 && preguntas[preguntas.length - 1].key === preguntas[preguntas.length - 2].key;
      let n; do { n = uno(o.rnd, pool); } while (pool.length > 1 && ant && n.key === ant.key && (pool.length > 3 || dos));
      preguntas.push(n); ant = n;
    }
    const cuenta = el('span', { class: 'contador' });
    const papel = el('div', { class: 'pentagrama tarjeta' });
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    const botones = {};
    const fila = el('div', { class: 'respuestas-juego' }, letras.map(l => (botones[l] = puff(NOMBRE[l], 'papel', () => responder(l)))));
    cont.append(consigna('¿Qué nota es?', cuenta), papel, msj, fila);
    let i = 0, bien = 0, esperando = null;
    function responder(l) { if (esperando) esperando(l); }

    await ejemplo(cont, async () => {
      const n = preguntas[0]; dibujarNota(papel, n); await espera(900);
      botones[n.key[0]].classList.add('pista', 'bien'); S.nota(midiDe(n.key)); msj.textContent = 'Esta es ' + NOMBRE[n.key[0]];
      await espera(1300); botones[n.key[0]].classList.remove('pista', 'bien'); msj.textContent = '';
    });
    S.reiniciarEscalera();
    bien = await conCorreccion(preguntas, async n => {
      dibujarNota(papel, n);
      const l = await new Promise(r => { esperando = r; });
      esperando = null;
      const ok = l === n.key[0];
      if (ok) { S.acierto(); S.nota(midiDe(n.key), .6); botones[l].classList.add('bien'); msj.className = 'mensaje bien'; msj.textContent = uno(o.rnd, ['¡Sí!', '¡Muy bien!', '¡Eso!', '¡Bravo!']); }
      else { S.error(); botones[l].classList.add('mal'); botones[n.key[0]].classList.add('bien'); msj.className = 'mensaje mal'; msj.textContent = 'Era ' + NOMBRE[n.key[0]]; }
      await espera(ok ? 650 : 1300);
      Object.values(botones).forEach(b => b.classList.remove('bien', 'mal')); msj.textContent = '';
      return ok;
    }, cuenta, msj);
    return { aciertos: bien, intentos: cuantas };
  }

  /* ---------- 2. Dictado de ritmo: escucha un compás y elige cuál sonó (sílabas ta, ti-ti) ---------- */
  const R = window.Ritmo;
  const CELDAS_TODAS = ['pan', 'luna', 'choco', 'gran', 'cama', 's4', 'bla2'];
  function poolRitmo(semana) {
    const r = L.ritmoDe(semana) || {};
    const compas = r.compas || (r.latino ? '4/4' : '4/4');
    let celdas = r.celdas || (compas === '6/8' ? ['tres8', 'negp6', 'neg8'] : CELDAS_TODAS);
    if (compas === '6/8' && !r.celdas) celdas = ['tres8', 'negp6', 'neg8'];
    return { compas, celdas, tempo: Math.max(60, Math.min(r.tempo || 70, 90)) };
  }
  function compasAlAzar(rnd, celdas, largo) {
    for (let intento = 0; intento < 60; intento++) {
      const out = []; let falta = largo;
      while (falta > 0.001) {
        const caben = celdas.filter(id => R.cellDur(R.byId(id)) <= falta + .001);
        if (!caben.length) break;
        const c = uno(rnd, caben); out.push(c); falta = Math.round((falta - R.cellDur(R.byId(c))) * 1000) / 1000;
      }
      if (falta < .001 && out.some(id => R.byId(id).notes.some(n => !n.rest))) return out;
    }
    return null;
  }
  function tocarCompas(ids, compas, tempo) {
    S.callar();   // el compás anterior no se mezcla con este
    const cm = R.COMPASES[compas], beat = 60 / tempo / cm.pulso, t0 = S.ahora() + .15;
    const largo = Math.round(cm.bar / cm.pulso);
    for (let b = 0; b < largo * 2; b++) S.clic(t0 + b * cm.pulso * beat, b % largo === 0);
    let t = largo * cm.pulso;
    ids.forEach(id => R.byId(id).notes.forEach(n => {
      const d = R.noteDur(n);
      if (!n.rest) S.notaRitmo(t0 + t * beat, Math.abs((t % cm.pulso)) < .01, d * beat);
      t += d;
    }));
    return (largo * 2 * cm.pulso * beat + .3) * 1000;
  }
  function dibujoCompas(ids) {
    return el('span', { class: 'celdas' }, ids.map(id => el('span', { class: 'celda', html: R.cellSVG(R.byId(id)) + '<span class="sil">' + (R.SILABAS[id] || '') + '</span>' })));
  }
  async function ritmo(cont, o) {
    const p = poolRitmo(o.semana), largo = R.COMPASES[p.compas].bar, cuantas = o.cuantas || 5;
    const conSonido = p.celdas.filter(id => R.byId(id).notes.some(n => !n.rest));
    if (conSonido.length < 2) return pulso(cont, o);   // con una sola figura no hay qué elegir: se marca el pulso
    const cuenta = el('span', { class: 'contador' });
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    const escuchar = puff('🔊 Escuchar', 'cielo escuchar', () => actual && tocarCompas(actual.ids, p.compas, p.tempo));
    const opciones = el('div', { class: 'respuestas-juego ritmos' });
    cont.append(consigna('¿Cuál sonó?', cuenta), escuchar, msj, opciones);
    let actual = null, bien = 0;
    function pregunta() {
      const objetivo = compasAlAzar(o.rnd, p.celdas, largo);
      const vistas = new Set([objetivo.join()]), ops = [objetivo];
      for (let k = 0; k < 40 && ops.length < 3; k++) { const x = compasAlAzar(o.rnd, p.celdas, largo); if (x && !vistas.has(x.join())) { vistas.add(x.join()); ops.push(x); } }
      return { ids: objetivo, opciones: mezclar(o.rnd, ops) };
    }
    function pintar(pr, alElegir) {
      opciones.replaceChildren();
      pr.opciones.forEach(ids => {
        const b = puff('', 'papel opcion-ritmo', () => alElegir(ids, b));
        b.querySelector('.cara').append(dibujoCompas(ids));
        b.dataset.ids = ids.join();
        opciones.append(b);
      });
    }
    await ejemplo(cont, async () => {
      actual = pregunta(); pintar(actual, () => { });
      await espera(tocarCompas(actual.ids, p.compas, p.tempo));
      const b = opciones.querySelector('[data-ids="' + actual.ids.join() + '"]');
      b.classList.add('pista'); msj.textContent = '¡Esta!'; await espera(1400); b.classList.remove('pista'); msj.textContent = '';
    });
    S.reiniciarEscalera();
    const lista = Array.from({ length: cuantas }, pregunta);
    bien = await conCorreccion(lista, async pr => {
      actual = { ids: pr.ids, opciones: mezclar(o.rnd, pr.opciones) };   // al corregir, las opciones cambian de lugar
      const elegido = await new Promise(r => { pintar(actual, (ids, b) => r({ ids, b })); S.luego(300, () => tocarCompas(actual.ids, p.compas, p.tempo)); });
      const ok = elegido.ids.join() === actual.ids.join();
      opciones.querySelectorAll('.puff').forEach(b => { b.disabled = true; });
      if (ok) { S.acierto(); elegido.b.classList.add('pista'); msj.className = 'mensaje bien'; msj.textContent = '¡Así sonó!'; }
      else { S.error(); opciones.querySelector('[data-ids="' + actual.ids.join() + '"]').classList.add('pista'); msj.className = 'mensaje mal'; msj.textContent = 'Sonó la marcada'; }
      await espera(ok ? 900 : 1700); msj.textContent = '';
      return ok;
    }, cuenta, msj);
    return { aciertos: bien, intentos: cuantas };
  }

  /* ---------- 3. Marcar el pulso: toca el tambor justo con el clic ---------- */
  async function pulso(cont, o) {
    const golpes = 8;
    /* Lección 1 (también cuando sale de repaso): es la primera del alumno y casi nadie lleva el pulso todavía, así que
       el tambor no lo frena (la dueña, 16-dic-2026: «se frustra porque es su primera lección y se queda estancado»).
       Más lento, más margen, sin «¡Otra vez!», y el resultado nunca baja del 70 %: igual ve sus luces verdes y rojas. */
    const facil = o.semana === 1;
    const MARGEN = facil ? .3 : .22, TEMPOS = facil ? [66, 72] : [72, 88];
    const luces = el('div', { class: 'pulso-luces' }, Array.from({ length: golpes }, () => el('i')));
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    let toques = [];
    /* el golpe cuenta al presionar (no al soltar), y vale tocar el tambor, hacer clic o tocar en cualquier parte del ejercicio,
       o apretar cualquier tecla: así es fácil y el sonido sale al instante (pedido de la dueña) */
    const golpe = () => { const t = S.ahora(); toques.push(t); S.tambor(t); tambor.classList.add('golpe'); setTimeout(() => tambor.classList.remove('golpe'), 90); };
    const tambor = el('button', { class: 'puff madera redondo tambor', type: 'button', 'aria-label': 'Tambor: toca con el pulso (o cualquier tecla)' },
      el('span', { class: 'borde' }), el('span', { class: 'cara', text: '🥁' }));
    /* durante el ejemplo el tambor no se toca: el que toca es el osito (11-nov-2026) */
    const alTocar = e => { if (e.button > 0 || cont.classList.contains('ejemplo') || e.target.closest('.puff:not(.tambor)')) return; e.preventDefault(); golpe(); };
    const alTeclear = e => {
      if (!cont.closest('.pantalla.activa')) { soltarTeclas(); return; }   // salió del ejercicio (✕): ya no escucha el teclado
      if (cont.classList.contains('ejemplo')) return;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Escape') return;
      const enBoton = document.activeElement && document.activeElement.closest && document.activeElement.closest('.puff:not(.tambor), .btn-icono');
      if (enBoton && (e.key === 'Enter' || e.key === ' ')) return;   // Enter sigue sirviendo para «¡Ahora tú!»
      e.preventDefault(); golpe();
    };
    cont.addEventListener('pointerdown', alTocar);
    document.addEventListener('keydown', alTeclear);
    const soltarTeclas = () => { cont.removeEventListener('pointerdown', alTocar); document.removeEventListener('keydown', alTeclear); };
    cont.append(consigna('Toca el tambor con el pulso'), luces, tambor, el('p', { class: 'mano pista-tambor', text: 'Vale tocar, hacer clic o apretar cualquier tecla 🥁' }), msj);
    async function ronda(automatico, tempo) {
      const beat = 60 / tempo;
      toques = [];
      luces.querySelectorAll('i').forEach(i => { i.className = ''; });
      const t0 = S.ahora() + .3;
      for (let b = 0; b < 4 + golpes; b++) S.clic(t0 + b * beat, b % 4 === 0);
      for (let b = 0; b < 4; b++) S.luego((t0 - S.ahora() + b * beat) * 1000, () => { msj.textContent = String(b + 1); });
      for (let b = 0; b < golpes; b++) {
        S.luego((t0 - S.ahora() + (4 + b) * beat) * 1000, () => {
          msj.textContent = '';
          luces.children[b].classList.add('ya');
          if (automatico) { S.tambor(S.ahora()); tambor.classList.add('golpe'); setTimeout(() => tambor.classList.remove('golpe'), 90); }
        });
      }
      await espera((t0 - S.ahora() + (4 + golpes) * beat) * 1000 + 300);
      let bien = 0;
      for (let b = 0; b < golpes; b++) {
        // margen flexible (±220 ms) y contando el retraso del parlante: el alumno toca cuando OYE el clic (pedido de la dueña)
        const t = t0 + (4 + b) * beat + S.retraso(), cerca = toques.some(x => Math.abs(x - t) < MARGEN);
        luces.children[b].className = cerca ? 'bien' : 'mal';
        if (cerca) bien++;
      }
      return bien;
    }
    await ejemplo(cont, async () => { await ronda(true, TEMPOS[0]); luces.querySelectorAll('i').forEach(i => { i.className = 'bien'; }); });
    /* dos rondas: la segunda un poco más rápida */
    let total = 0;
    for (const tempo of TEMPOS) {
      let bien = await ronda(false, tempo);
      total += bien;   // cuenta el primer intento
      for (let otra = 0; !facil && bien < 6 && otra < 2; otra++) {
        msj.className = 'mensaje'; msj.textContent = bien + ' de ' + golpes + ' · ¡Otra vez! ✏️'; S.error(); await espera(1600); msj.textContent = '';
        bien = await ronda(false, tempo);
      }
      if (facil && bien < 6) { msj.className = 'mensaje'; msj.textContent = '¡Sigue así! 🥁'; }
      else {
        msj.className = 'mensaje ' + (bien >= 6 ? 'bien' : 'mal');
        msj.textContent = bien >= 6 ? '¡Qué buen pulso!' : bien + ' de ' + golpes + ' a tiempo';
        bien >= 6 ? S.acierto() : S.error();
      }
      await espera(1600); msj.textContent = '';
    }
    soltarTeclas();
    // lección 1: nunca baja del 70 % (12 de 16), así el tambor no le impide pasar
    return { aciertos: facil ? Math.max(total, Math.ceil(golpes * 2 * .7)) : total, intentos: golpes * 2 };
  }

  /* ---------- 4. Oído: escucha y elige (sube o baja, intervalos, mayor o menor, triadas, reposo) ---------- */
  async function oido(cont, o) {
    const [, modo, nivel] = (o.app || 'oido:sube').split(':');
    const M = window.Oido.MODOS[modo] || window.Oido.MODOS.sube;
    window.Oido.sembrar(o.rnd);
    /* semana (15-dic-2026, libro 5 sin desfase): «¿Tensión o reposo?» usa solo los acordes ya aprendidos en esa lección */
    const opts = { nivel: nivel || 'segundas y terceras', forma: M.opciones && M.opciones.forma ? M.opciones.forma[0] : '', semana: o.semana };
    const cuantas = o.cuantas || 6;
    const cuenta = el('span', { class: 'contador' });
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    let actual = null, esperando = null;
    const escuchar = puff('🔊 Escuchar', 'cielo escuchar', () => actual && S.tocar(actual.pasos));
    const fila = el('div', { class: 'respuestas-juego' });
    cont.append(consigna(M.pregunta(), cuenta), escuchar, msj, fila);
    const botones = {};
    function pintar(ops) {
      fila.replaceChildren();
      ops.forEach(op => fila.append(botones[op] = puff(op, 'papel', () => esperando && esperando(op))));
    }
    await ejemplo(cont, async () => {
      actual = M.crear(opts); pintar(actual.opciones);
      await espera(S.tocar(actual.pasos) * 1000 + 200);
      botones[actual.correcta].classList.add('pista', 'bien'); msj.textContent = actual.correcta + '!';
      await espera(1500); botones[actual.correcta].classList.remove('pista', 'bien'); msj.textContent = '';
    });
    S.reiniciarEscalera();
    const lista = Array.from({ length: cuantas }, () => M.crear(opts));
    const bien = await conCorreccion(lista, async pr => {
      actual = pr; pintar(actual.opciones);
      S.luego(250, () => S.tocar(actual.pasos));
      const r = await new Promise(res => { esperando = res; }); esperando = null;
      const ok = r === actual.correcta;
      if (ok) { S.acierto(); botones[r].classList.add('bien'); msj.className = 'mensaje bien'; msj.textContent = '¡Sí!'; }
      else { S.error(); botones[r].classList.add('mal'); botones[actual.correcta].classList.add('bien'); msj.className = 'mensaje mal'; msj.textContent = 'Era ' + actual.correcta; }
      await espera(ok ? 800 : 1600); msj.textContent = '';
      return ok;
    }, cuenta, msj);
    return { aciertos: bien, intentos: cuantas };
  }

  /* ---------- 4b. Intervalos en el teclado (piano; pedido de la dueña, 29-oct: que se vean y se practiquen) ----------
     Se marca una tecla y se pide un intervalo hacia arriba; al tocar, cada tecla avanzada (blanca o negra) muestra su
     número: así se cuentan los semitonos. El mismo juego que el modo «Intervalos» del piano virtual del sitio. */
  const INTERVALOS_TECLADO = { 27: [1, 2, 3, 4], 28: [5, 6, 7, 12], 29: [8, 9, 10, 11] };
  const NOMBRE_INT = { 1: '2ª menor', 2: '2ª mayor', 3: '3ª menor', 4: '3ª mayor', 5: '4ª justa', 6: 'tritono', 7: '5ª justa',
    8: '6ª menor', 9: '6ª mayor', 10: '7ª menor', 11: '7ª mayor', 12: 'octava' };
  const unaInt = st => (st === 6 ? 'un ' : 'una ') + NOMBRE_INT[st];
  const semis = n => n + (n === 1 ? ' semitono' : ' semitonos');
  const NOMBRE_ST = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const BLANCA = [0, 2, 4, 5, 7, 9, 11];
  /* 27-nov-2026: los dos pasos del libro (cuenta las notas → el número; cuenta los semitonos → el nombre). El tritono puede
     ser 4ª o 5ª: ahí solo se cuentan los semitonos. */
  const PASOS_L = { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6, 12: 7 };
  const LETRAS_N = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const notasDe = (desde, st) => { const p = PASOS_L[st]; if (p == null) return null; const i0 = BLANCA.indexOf(desde % 12); return Array.from({ length: p + 1 }, (_, k) => LETRAS_N[(i0 + k) % 7]); };
  const cuentaInt = (desde, st) => { const ns = notasDe(desde, st); return (ns ? ns.length + ' notas · ' : '') + semis(st); };
  async function teclado(cont, o) {
    const cuales = INTERVALOS_TECLADO[o.semana] || [1, 2, 3, 4];
    const cuantas = o.cuantas || 6, HASTA = 19;   // de Do4 (0) a Sol5 (19)
    const cuenta = el('span', { class: 'contador' });
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    const pedido = el('p', { class: 'pedido-intervalo' });
    const teclas = {};
    const tec = el('div', { class: 'teclado-juego', role: 'group', 'aria-label': 'Teclado' });
    let blancas = 0;
    for (let st = 0; st <= HASTA; st++) {
      const negra = BLANCA.indexOf(st % 12) < 0;
      const b = el('button', { type: 'button', class: 'tecla-j ' + (negra ? 'negra' : 'blanca'), 'aria-label': NOMBRE_ST[st % 12] + (st >= 12 ? ' de arriba' : '') });
      if (negra) b.style.left = 'calc(' + blancas + ' * var(--ancho-blanca) - var(--ancho-negra) / 2)';
      else blancas++;
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (esperando) esperando(st); });
      b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && esperando) { e.preventDefault(); esperando(st); } });
      teclas[st] = b; tec.append(b);
    }
    tec.style.setProperty('--blancas', blancas);
    cont.append(consigna('Cuenta notas y semitonos', cuenta), pedido, tec, msj);
    let esperando = null;
    const limpiar = () => Object.values(teclas).forEach(t => { t.classList.remove('desde', 'llega', 'mal'); t.replaceChildren(); });
    const contar = (desde, hasta, mal) => { for (let k = 1; k <= hasta - desde; k++) teclas[desde + k].append(el('span', { class: 'cuenta-st' + (mal ? ' mal' : ''), text: String(k) })); };
    function pregunta() {
      const st = uno(o.rnd, cuales);
      const ops = []; for (let d = 0; d + st <= HASTA; d++) if (BLANCA.indexOf(d % 12) >= 0) ops.push(d);
      return { desde: uno(o.rnd, ops), st };
    }
    function mostrar(pr) {
      limpiar(); teclas[pr.desde].classList.add('desde');
      pedido.textContent = 'Desde ' + NOMBRE_ST[pr.desde % 12] + ', toca ' + unaInt(pr.st);
    }
    await ejemplo(cont, async () => {
      const pr = { desde: 0, st: cuales[cuales.length - 1] };
      mostrar(pr);
      const ns = notasDe(pr.desde, pr.st), [numero, ...tipo] = NOMBRE_INT[pr.st].split(' ');
      if (ns) { msj.textContent = '1 · ' + ns.join(', ') + ' = ' + ns.length + ' notas → ' + numero; await espera(2200); }
      for (let k = 1; k <= pr.st; k++) { teclas[pr.desde + k].append(el('span', { class: 'cuenta-st', text: String(k) })); S.toque(); await espera(260); }
      teclas[pr.desde + pr.st].classList.add('llega');
      S.nota(60 + pr.desde); S.luego(380, () => S.nota(60 + pr.desde + pr.st)); await espera(380);
      msj.textContent = (ns ? '2 · ' + semis(pr.st) + ' → ' + (tipo.join(' ') || numero) + ': ¡' : '¡') + NOMBRE_INT[pr.st].charAt(0).toUpperCase() + NOMBRE_INT[pr.st].slice(1) + '!';
      await espera(2200); msj.textContent = ''; limpiar(); pedido.textContent = '';
    });
    S.reiniciarEscalera();
    const lista = Array.from({ length: cuantas }, pregunta);
    const bien = await conCorreccion(lista, async pr => {
      mostrar(pr);
      const toco = await new Promise(res => { esperando = res; }); esperando = null;
      const d = toco - pr.desde, ok = d === pr.st;
      if (ok) {
        contar(pr.desde, toco); teclas[toco].classList.add('llega');
        S.nota(60 + pr.desde); S.luego(380, () => S.nota(60 + toco)); S.acierto();
        msj.className = 'mensaje bien'; msj.textContent = '¡Sí! ' + cuentaInt(pr.desde, pr.st);
      } else {
        S.error();
        if (d > 0 && NOMBRE_INT[d]) { contar(pr.desde, toco, true); teclas[toco].classList.add('mal'); }
        msj.className = 'mensaje mal';
        msj.textContent = d > 0 && NOMBRE_INT[d] ? 'Esa es ' + unaInt(d) + ' (' + semis(d) + '). Busca ' + cuentaInt(pr.desde, pr.st) + '.' : 'Sube desde la tecla marcada.';
      }
      await espera(ok ? 1300 : 2200); msj.textContent = '';
      return ok;
    }, cuenta, msj);
    limpiar(); pedido.textContent = '';
    return { aciertos: bien, intentos: cuantas };
  }

  /* ---------- 4c. Armaduras (29-oct, pedido de la dueña): el orden de los sostenidos y los bemoles, la tonalidad de una
     armadura y su relativa menor, de varias maneras en la misma práctica para interiorizarlo (como la app «Armaduras»
     del sitio, que comparte sus datos: motores/armaduras.js). ---------- */
  function dibujarArmadura(div, vfKey) {
    div.replaceChildren();
    const VF = Vex.Flow, r = new VF.Renderer(div, VF.Renderer.Backends.SVG);
    r.resize(300, 110);
    const ctx = r.getContext(); ctx.setFillStyle('#2B241C'); ctx.setStrokeStyle('#2B241C');
    const st = new VF.Stave(8, 8, 284); st.addClef('treble'); if (vfKey && vfKey !== 'C') st.addKeySignature(vfKey);
    st.setContext(ctx).draw();
    const A = window.Armaduras, n = A.VF_S.indexOf(vfKey) > 0 ? A.VF_S.indexOf(vfKey) : A.VF_B.indexOf(vfKey), sost = A.VF_S.indexOf(vfKey) > 0;
    div.setAttribute('role', 'img');   // lo que se ve, en palabras (lectores de pantalla)
    div.setAttribute('aria-label', !vfKey || vfKey === 'C' ? 'Pentagrama en clave de sol, sin alteraciones' : 'Armadura con ' + n + (sost ? (n > 1 ? ' sostenidos' : ' sostenido') : (n > 1 ? ' bemoles' : ' bemol')));
    const svg = div.querySelector('svg'); svg.setAttribute('viewBox', '0 0 300 110'); svg.style.width = ''; svg.style.height = '';
  }
  async function armadura(cont, o) {
    const A = window.Armaduras, modo = (o.app || '').split(':')[1] || 'sostenidos';
    const fams = modo === 'sostenidos' ? ['s'] : modo === 'bemoles' ? ['b'] : ['s', 'b'];
    const datos = f => f === 's' ? { orden: A.SOSTENIDOS, signo: '♯', mayores: A.MAYORES_S, menores: A.MENORES_S, vf: A.VF_S }
      : { orden: A.BEMOLES, signo: '♭', mayores: A.MAYORES_B, menores: A.MENORES_B, vf: A.VF_B };
    const cuenta = el('span', { class: 'contador' });
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    const pedido = el('p', { class: 'pedido-intervalo' });
    const pent = el('div', { class: 'pentagrama-armadura' });
    const regla = el('p', { class: 'regla-armadura', 'aria-live': 'polite' });
    const fila = el('div', { class: 'respuestas-juego armaduras' });
    cont.append(consigna('Armaduras', cuenta), pedido, pent, fila, msj, regla);
    const botones = (ops, alElegir) => { fila.replaceChildren(); return ops.map(op => { const b = puff(op, 'papel', () => alElegir(op, b)); b.dataset.op = op; fila.append(b); return b; }); };
    /* las preguntas: primero ordenar, después descubrir la tonalidad, contar las alteraciones y (en el círculo) la relativa */
    function hacer(tipo) {
      const f = uno(o.rnd, fams), d = datos(f), n = 1 + Math.floor(o.rnd() * (tipo === 'relativa' ? 5 : 7));
      return { tipo, f, n, d };
    }
    const tipos = modo === 'relativas' ? ['orden', 'relativa', 'relativa', 'tonalidad', 'relativa', 'cuantas'] : ['orden', 'tonalidad', 'tonalidad', 'cuantas', 'tonalidad', 'cuantas'];
    async function preguntar(pr) {
      const { d, n, f } = pr;
      regla.textContent = ''; msj.textContent = '';
      if (pr.tipo === 'orden') {
        /* 7-nov (pedido de la dueña): no se corta al primer error. 21-nov (la dueña): se pide una cantidad («los 4 primeros
           sostenidos»), cada toque se anota en «Tu orden» (con ↩ se quita la última) y al final aparece debajo «El orden»
           correcto para comparar, casilla por casilla. Sin frase que explique el error: la comparación lo dice sola. */
        const cuantos = 2 + Math.floor(o.rnd() * 6), nombre = f === 's' ? 'sostenidos' : 'bemoles';
        pedido.textContent = cuantos === 7 ? 'Toca los 7 ' + nombre + ' en orden' : 'Toca los ' + cuantos + ' primeros ' + nombre + ' en orden';
        dibujarArmadura(pent, 'C');
        const todas = d.orden.map(x => x + d.signo), correctas = todas.slice(0, cuantos), puestas = [];
        const hilera = titulo => el('div', { class: 'hilera-orden', style: '--n:' + cuantos }, el('span', { class: 'titulo-orden', text: titulo }),
          correctas.map(() => el('span', { class: 'lugar-orden' }, el('b'))));
        const tuya = hilera('Tu orden'), lugares = [...tuya.querySelectorAll('.lugar-orden')];
        const ranuras = el('div', { class: 'ranuras-orden', 'aria-live': 'polite' }, tuya);
        pent.after(ranuras);
        const pintar = () => lugares.forEach((l, i) => { l.firstChild.textContent = puestas[i] ? puestas[i].op : ''; l.classList.toggle('lleno', !!puestas[i]); });
        await new Promise(listo => {
          botones(mezclar(o.rnd, todas), (op, b) => {
            if (b.disabled || puestas.length >= cuantos) return;
            puestas.push({ op, b }); b.disabled = true; S.toque(); pintar();
            if (puestas.length === cuantos) { deshacer.remove(); listo(); }
          });
          var deshacer = puff('↩', 'papel deshacer-orden', () => { const u = puestas.pop(); if (u) { u.b.disabled = false; pintar(); } });
          deshacer.setAttribute('aria-label', 'Quitar la última');
          fila.append(deshacer);
        });
        fila.querySelectorAll('button').forEach(b => { b.disabled = true; });
        let bienPuestas = 0;
        lugares.forEach((l, i) => { const bien = puestas[i].op === correctas[i]; if (bien) bienPuestas++; l.classList.add(bien ? 'bien' : 'mal'); });
        const correcta = hilera('El orden');
        correcta.classList.add('correcta');
        correcta.querySelectorAll('.lugar-orden').forEach((l, i) => { l.firstChild.textContent = correctas[i]; l.classList.add('lleno'); });
        ranuras.append(correcta);
        dibujarArmadura(pent, d.vf[cuantos]);
        const ok = bienPuestas === cuantos;
        ok ? S.acierto() : S.error();
        msj.className = 'mensaje ' + (ok ? 'bien' : 'mal');
        msj.textContent = ok ? '¡Perfecto!' : '';
        await espera(ok ? 1800 : 4200);
        ranuras.remove();
        return ok;
      }
      let ops, correcta, texto;
      if (pr.tipo === 'tonalidad') {
        pedido.textContent = '¿En qué tonalidad mayor estás?'; dibujarArmadura(pent, d.vf[n]);
        correcta = d.mayores[n] + ' mayor';
        ops = mezclar(o.rnd, mezclar(o.rnd, d.mayores.slice(1).map(m => m + ' mayor').filter(m => m !== correcta)).slice(0, 3).concat([correcta]));
        texto = A.reglaDe(f, n);
      } else if (pr.tipo === 'cuantas') {
        pedido.textContent = '¿Cuántos ' + (f === 's' ? 'sostenidos' : 'bemoles') + ' tiene ' + d.mayores[n] + ' mayor?'; dibujarArmadura(pent, 'C');
        correcta = n + ' ' + d.signo; ops = [1, 2, 3, 4, 5, 6, 7].map(k => k + ' ' + d.signo);
        texto = A.reglaDe(f, n);
      } else {
        pedido.textContent = d.mayores[n] + ' mayor: ¿su relativa menor?'; dibujarArmadura(pent, d.vf[n]);
        correcta = d.menores[n] + ' menor';
        ops = mezclar(o.rnd, mezclar(o.rnd, d.menores.slice(0, 7).map(m => m + ' menor').filter(m => m !== correcta)).slice(0, 3).concat([correcta]));
        texto = 'Misma armadura, 3 semitonos abajo: ' + d.mayores[n] + ' → ' + d.menores[n];
      }
      const r = await new Promise(res => botones(ops, op => res(op)));
      const ok = r === correcta;
      fila.querySelectorAll('.puff').forEach(b => { b.disabled = true; if (b.dataset.op === correcta) b.classList.add('bien'); else if (b.dataset.op === r) b.classList.add('mal'); });
      if (pr.tipo === 'cuantas') dibujarArmadura(pent, d.vf[n]);
      ok ? S.acierto() : S.error();
      msj.className = 'mensaje ' + (ok ? 'bien' : 'mal'); msj.textContent = ok ? '¡Sí!' : 'Era ' + correcta;
      regla.textContent = texto;
      await espera(ok ? 1500 : 2600);
      return ok;
    }
    await ejemplo(cont, async () => {
      const d = datos(fams[0]);
      pedido.textContent = 'Mira el orden de los ' + (fams[0] === 's' ? 'sostenidos' : 'bemoles');
      for (let k = 0; k <= 7; k++) { dibujarArmadura(pent, d.vf[k]); regla.textContent = d.orden.slice(0, k).map(x => x + d.signo).join(' · '); if (k) S.toque(); await espera(420); }
      regla.textContent = A.reglaDe(fams[0], 2); await espera(2000);
      regla.textContent = ''; pedido.textContent = ''; dibujarArmadura(pent, 'C');
    });
    S.reiniciarEscalera();
    const lista = tipos.map(hacer);
    const bien = await conCorreccion(lista, preguntar, cuenta, msj);
    return { aciertos: bien, intentos: lista.length };
  }

  /* ---------- 4d. Rondas de elegir (29-oct): el círculo de quintas, acordes e inversiones, modos griegos y palabras de
     música. Todas igual: un ejemplo resuelto, después las preguntas con botones esponjosos, la regla debajo de cada
     respuesta y la vuelta de corrección. crear(rnd) devuelve { texto, ops, correcta, regla, dibujar(div), sonar() }. ---------- */
  async function rondaElegir(cont, o, titulo, crear, cuantas, sinEjemplo) {
    const cuenta = el('span', { class: 'contador' });
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    const pedido = el('p', { class: 'pedido-intervalo' });
    const visual = el('div', { class: 'visual-elegir' });
    const otraVez = puff('🔊', 'cielo escuchar-chico', () => actual && actual.sonar && actual.sonar());
    otraVez.setAttribute('aria-label', 'Escuchar otra vez'); otraVez.hidden = true;
    const fila = el('div', { class: 'respuestas-juego elegir' });
    const regla = el('p', { class: 'regla-armadura', 'aria-live': 'polite' });
    cont.append(consigna(titulo, cuenta), pedido, visual, otraVez, fila, msj, regla);
    let actual = null;
    function mostrar(pr) {
      actual = pr; pedido.textContent = pr.texto; regla.textContent = ''; msj.textContent = '';
      visual.replaceChildren(); if (pr.dibujar) pr.dibujar(visual);
      otraVez.hidden = !pr.sonar; if (pr.sonar) pr.sonar();
    }
    /* dibujarOp (8-dic-2026): la opción es un dibujo y no una palabra (las figuras en «Palabras de música») */
    const botones = (pr, alElegir) => {
      fila.replaceChildren(); fila.classList.toggle('con-dibujos', !!pr.dibujarOp);
      pr.ops.forEach(op => {
        const b = puff(pr.dibujarOp ? '' : op, 'papel', () => alElegir(op)); b.dataset.op = op;
        if (pr.dibujarOp) { b.setAttribute('aria-label', op); pr.dibujarOp(op, b.querySelector('.cara')); }
        fila.append(b);
      });
    };
    if (!sinEjemplo) await ejemplo(cont, async () => {
      const pr = crear(o.rnd); mostrar(pr); botones(pr, () => { });
      await espera(1600);
      const b = fila.querySelector('[data-op="' + CSS.escape(pr.correcta) + '"]'); if (b) b.classList.add('pista');
      msj.textContent = '¡' + pr.correcta + '!'; regla.textContent = pr.regla;
      await espera(2600); if (b) b.classList.remove('pista'); msj.textContent = ''; regla.textContent = '';
    });
    S.reiniciarEscalera();
    const lista = Array.from({ length: cuantas }, () => crear(o.rnd));
    const bien = await conCorreccion(lista, async pr => {
      mostrar(pr);
      const r = await new Promise(res => botones(pr, op => res(op)));
      const ok = r === pr.correcta;
      fila.querySelectorAll('.puff').forEach(b => { b.disabled = true; if (b.dataset.op === pr.correcta) b.classList.add('bien'); else if (b.dataset.op === r) b.classList.add('mal'); });
      ok ? S.acierto() : S.error();
      msj.className = 'mensaje ' + (ok ? 'bien' : 'mal'); msj.textContent = ok ? '¡Sí!' : 'Era ' + pr.correcta;
      regla.textContent = pr.regla;
      if (pr.alResponder) pr.alResponder(visual);
      await espera(ok ? 1600 : 2700);
      return ok;
    }, cuenta, msj);
    return { aciertos: bien, intentos: lista.length };
  }
  const tres = (rnd, todas, correcta) => mezclar(rnd, mezclar(rnd, todas.filter(x => x !== correcta)).slice(0, 3).concat([correcta]));
  /* un pentagrama con notas (acorde o escala); resaltar: índice de la nota en ocre */
  function pentagramaNotas(div, claves, juntas, resaltar) {
    const VF = Vex.Flow, r = new VF.Renderer(div, VF.Renderer.Backends.SVG);
    r.resize(320, 120);
    const ctx = r.getContext(); ctx.setFillStyle('#2B241C'); ctx.setStrokeStyle('#2B241C');
    const st = new VF.Stave(6, 8, 308); st.addClef('treble').setContext(ctx).draw();
    if (juntas) VF.Formatter.FormatAndDraw(ctx, st, [new VF.StaveNote({ keys: claves, duration: 'w' })]);
    else {
      const ocre = getComputedStyle(document.documentElement).getPropertyValue('--hoja-ocre').trim();   // VexFlow necesita el color, no var()
      const ns = claves.map((k, i) => { const n = new VF.StaveNote({ keys: [k], duration: 'q' }); if (i === resaltar) n.setStyle({ fillStyle: ocre, strokeStyle: ocre }); return n; });
      const v = new VF.Voice({ num_beats: claves.length, beat_value: 4 }).setMode(VF.Voice.Mode.SOFT).addTickables(ns);
      new VF.Formatter().joinVoices([v]).format([v], 250); v.draw(ctx, st);
    }
    const svg = div.querySelector('svg'); svg.setAttribute('viewBox', '0 0 320 120'); svg.style.width = ''; svg.style.height = '';
    const NOTA = { c: 'Do', d: 'Re', e: 'Mi', f: 'Fa', g: 'Sol', a: 'La', b: 'Si' };
    div.setAttribute('role', 'img');
    div.setAttribute('aria-label', (juntas ? 'Acorde, de abajo hacia arriba: ' : 'Escala: ') + claves.map(k => NOTA[k[0]] + (k[1] === '#' ? '♯' : k[1] === 'b' && k[2] !== '/' ? '♭' : '')).join(', '));
    div.classList.add('papel-pentagrama');
  }
  const MIDI_LETRA = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const midiDeClave = k => { const [l, oct] = k.split('/'); return 12 * (Number(oct) + 1) + MIDI_LETRA[l]; };

  /* el círculo de quintas en chiquito, con una tonalidad marcada */
  function circuloMini(div, marcada) {
    const C = window.Circulo, NS = 'http:/' + '/www.w3.org/2000/svg';
    const n = (t, a, x) => { const e = document.createElementNS(NS, t); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (x != null) e.textContent = x; return e; };
    const s = n('svg', { viewBox: '0 0 300 300', class: 'circulo-mini', role: 'img', 'aria-label': 'Círculo de quintas, con ' + C.C_MAYORES[marcada] + ' mayor marcado' });
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6;
      [[118, C.C_MAYORES[i], 22, 17], [72, C.C_MENORES[i], 17, 12]].forEach(([R, t, rad, f], k) => {
        const x = 150 + R * Math.cos(a), y = 150 + R * Math.sin(a), es = i === marcada && k === 0;
        s.append(n('circle', { cx: x, cy: y, r: rad, 'stroke-width': es ? 3 : 1.5, style: 'fill:var(' + (es ? '--hoja-marca' : k ? '--hoja-bien-fondo' : '--papel-claro') + ');stroke:var(' + (es ? '--hoja-ocre' : '--hoja-linea') + ')' }));
        s.append(n('text', { x, y: y + f / 3, 'text-anchor': 'middle', 'font-size': f, 'font-family': 'Caveat, cursive', style: 'fill:var(--hoja-bien)' }, t));
      });
    }
    div.append(s); div.classList.add('papel-pentagrama');
  }
  /* ---------- el círculo de quintas (lección 42) ---------- */
  function circulo(cont, o) {
    const C = window.Circulo;
    return rondaElegir(cont, o, 'Círculo de quintas', rnd => {
      const i = uno(rnd, C.PREGUNTABLES), tipo = uno(rnd, ['v', 'iv', 'relativa', 'alt', 'acordes', 'iivi']), M = C.C_MAYORES, m = C.C_MENORES;
      const base = { dibujar: d => circuloMini(d, i) };
      if (tipo === 'v') return Object.assign(base, { texto: '¿Cuál es el V de ' + M[i] + ' mayor? (su vecina de la derecha)', correcta: M[C.vecina(i, 1)], ops: tres(rnd, M, M[C.vecina(i, 1)]), regla: C.reglaAcordes(i) });
      if (tipo === 'iv') return Object.assign(base, { texto: '¿Cuál es el IV de ' + M[i] + ' mayor? (su vecina de la izquierda)', correcta: M[C.vecina(i, -1)], ops: tres(rnd, M, M[C.vecina(i, -1)]), regla: C.reglaAcordes(i) });
      if (tipo === 'relativa') return Object.assign(base, { texto: '¿Cuál es la relativa menor de ' + M[i] + ' mayor?', correcta: m[i], ops: tres(rnd, m, m[i]), regla: 'Justo adentro, con la misma armadura: ' + M[i] + ' → ' + m[i] });
      /* 15-dic-2026 (libro 5 sin desfase): ii – V – I, que el libro enseña en esta lección: el ii es la relativa menor del IV */
      if (tipo === 'iivi') return Object.assign(base, { texto: '¿Cuál es el ii de ii – V – I en ' + M[i] + ' mayor?', correcta: m[C.vecina(i, -1)], ops: tres(rnd, m, m[C.vecina(i, -1)]), regla: 'ii – V – I: ' + m[C.vecina(i, -1)] + ' → ' + M[C.vecina(i, 1)] + ' → ' + M[i] + ' (el ii es la relativa del IV)' });
      if (tipo === 'alt') { const t = C.altTexto(i); return Object.assign(base, { texto: '¿Cuántas alteraciones tiene ' + M[i] + ' mayor?', correcta: t, ops: tres(rnd, C.PREGUNTABLES.map(C.altTexto), t), regla: 'Cada paso hacia la derecha suma un sostenido; hacia la izquierda, un bemol.' }); }
      const fuera = C.PREGUNTABLES.map(k => M[k]).filter(x => ![M[i], M[C.vecina(i, -1)], M[C.vecina(i, 1)]].includes(x));
      const intrusa = uno(rnd, fuera);
      return Object.assign(base, { texto: '¿Qué acorde NO es de ' + M[i] + ' mayor?', correcta: intrusa, ops: mezclar(rnd, [M[i], M[C.vecina(i, -1)], M[C.vecina(i, 1)], intrusa]), regla: C.reglaAcordes(i) });
    }, o.cuantas || 6);
  }
  /* ---------- acordes e inversiones (lección 36) ---------- */
  function acordes(cont, o) {
    const A = window.Acordes;
    return rondaElegir(cont, o, 'Acordes e inversiones', rnd => {
      const a = uno(rnd, A.ACORDES), inv = Math.floor(rnd() * 3), claves = A.clavesDe(a, inv), tipo = uno(rnd, ['inversion', 'nombre', 'barra']);
      const base = { dibujar: d => pentagramaNotas(d, claves, true), sonar: () => { S.callar(); claves.forEach((k, j) => S.luego(j * 110, () => S.nota(midiDeClave(k), 1.4, j > 0))); } };
      if (tipo === 'inversion') return Object.assign(base, { texto: '¿Qué inversión es?', ops: A.INVERSIONES.slice(), correcta: A.INVERSIONES[inv], regla: A.reglaDe(a, inv) });
      if (tipo === 'nombre') { const c = A.nombreAcorde(a); return Object.assign(base, { texto: '¿Qué acorde es?', correcta: c, ops: tres(rnd, A.ACORDES.map(A.nombreAcorde), c), regla: 'En terceras: ' + A.notasDe(a, 0).map(l => A.NOTAS_ES[l]).join('-') + ' → ' + c }); }
      const c = A.conBarra(a, inv);
      return Object.assign(base, { texto: '¿Cómo se escribe con barra?', correcta: c, ops: mezclar(rnd, [...new Set([c, A.conBarra(a, 0), A.conBarra(a, 1), A.conBarra(a, 2)])]), regla: 'Después de la barra va la nota del bajo. ' + A.reglaDe(a, inv) });
    }, o.cuantas || 6);
  }
  /* ---------- modos griegos (lecciones 53 a 60; modos:N = los N primeros) ---------- */
  function modos(cont, o) {
    const Mo = window.Modos, n = Math.max(1, Math.min(7, Number((o.app || '').split(':')[1]) || 7)), conocidos = Mo.MODOS_G.slice(0, n);
    /* lección 1 (15-dic-2026, pedido de la dueña): solo el jónico desde distintas notas («¿qué nota falta?»); antes
       preguntaba los 7 modos, que se aprenden uno por lección */
    const tipos = n === 1 ? ['falta'] : n === 2 ? ['ver', 'oido'] : ['ver', 'car', 'oido'];
    return rondaElegir(cont, o, 'Modos griegos', rnd => {
      const tipo = uno(rnd, tipos);
      if (tipo === 'falta') {
        const f = Mo.jonicoFalta(rnd);
        return { texto: f.notas[0].nombre + ' jónico: ' + f.linea + '. ¿Qué nota falta?', ops: f.ops, correcta: f.correcta, regla: f.regla,
          sonar: () => { S.callar(); f.notas.forEach((x, j) => S.luego(j * 300, () => S.nota(60 + f.raiz + [0, 2, 4, 5, 7, 9, 11, 12][j], .45))); } };
      }
      if (tipo === 'ver') {
        const m = uno(rnd, conocidos), e = Mo.escalaBlanca(m);
        /* 15-dic-2026: las opciones son solo los modos ya aprendidos (antes los 7) */
        return { texto: 'Desde ' + e.nombres[0] + ', con las teclas blancas: ¿qué modo es?', ops: mezclar(rnd, conocidos.map(x => x.n)), correcta: m.n,
          regla: e.nombres[0] + ' → ' + m.n.toLowerCase() + ': ' + m.que, dibujar: d => pentagramaNotas(d, e.claves, false) };
      }
      if (tipo === 'car') {
        const m = uno(rnd, conocidos.filter(x => x.car !== null)), e = Mo.escalaBlanca(m), c = e.nombres[m.car];
        return { texto: '¿Cuál es la nota característica de ' + e.nombres[0] + ' ' + m.n.toLowerCase() + '?', ops: tres(rnd, e.nombres.slice(1, 7), c), correcta: c,
          regla: m.n + ': ' + m.que + ' → ' + c + ' (' + Mo.ORDINAL[m.car] + ')', dibujar: d => pentagramaNotas(d, e.claves, false), alResponder: d => { d.replaceChildren(); pentagramaNotas(d, e.claves, false, m.car); } };
      }
      const m = uno(rnd, conocidos);
      return { texto: 'Escucha: ¿qué modo es? (todos empiezan en Do)', ops: conocidos.map(x => x.n), correcta: m.n,
        regla: (n > 2 ? 'Primero: ¿mayor o menor? Después, la nota característica. ' : '¿Mayor o menor? ') + m.n + ': ' + m.que + '.',   // 15-dic-2026: la nota característica, desde la lección 3
        sonar: () => { S.callar(); m.st.concat([12]).forEach((st, j) => S.luego(j * 300, () => S.nota(60 + st, .45))); } };
    }, o.cuantas || 6);
  }
  /* ---------- palabras de música (en cualquier lección, hasta la etapa del alumno) ---------- */
  const FIGURA_DUR = { Redonda: 'w', Blanca: 'h', Negra: 'q', Corchea: '8', Semicorchea: '16' };   // la figura sola, en VexFlow
  function palabras(cont, o) {
    const todas = (window.PALABRAS_MUSICA || []).filter(x => x.e <= (o.etapa || 7));
    /* las figuras (la dueña, 8-dic-2026: «en lugar de la palabra, mejor las figuras»): si se pregunta por una figura, las
       opciones son las figuras dibujadas que ya conoce, y el nombre sale al responder */
    const figuras = [...new Set(todas.map(x => x.p).filter(p => FIGURA_DUR[p]))];
    return rondaElegir(cont, o, 'Palabras de música', rnd => {
      const w = uno(rnd, todas);
      if (FIGURA_DUR[w.p] && figuras.length >= 2 && window.Hoja.dibujarCelda)
        return { texto: w.d, correcta: w.p, ops: figuras.length <= 4 ? mezclar(rnd, figuras) : tres(rnd, figuras, w.p), regla: '«' + w.p + '»',
          dibujarOp: (op, cara) => { const d = el('span', { class: 'figura-hoja' }); window.Hoja.dibujarCelda(d, { f: [FIGURA_DUR[op]] }); cara.append(d); } };
      return { texto: w.d, correcta: w.p, ops: tres(rnd, todas.map(x => x.p), w.p), regla: '«' + w.p + '»' };
    }, o.cuantas || 5, true);   // sin ejemplo (la dueña, 8-dic)
  }

  /* ---------- 5. La hoja de práctica de la lección, resuelta en la pantalla ---------- */
  async function hoja(cont, o) {
    const papel = el('div', { class: 'hoja-papel' });
    const scroll = el('div', { class: 'hoja-scroll' }, papel);
    const revisar = puff('✓ Revisar', 'grande');
    const acciones = el('div', { class: 'hoja-acciones' }, revisar);
    cont.append(consigna('Resuelve tu hoja'), scroll, acciones);
    window.Hoja.armar(papel, o.semana, o.ins, o.semillaNum);
    /* Al revisar, lo que está bien queda fijo y solo se corrige lo que salió en rojo. Si vuelve a equivocarse,
       aparecen las respuestas de lo que falta. Cuenta lo que estuvo bien la primera vez. */
    return new Promise(listo => {
      let primera = null, vueltas = 0;
      revisar.addEventListener('click', () => {
        const r = window.Hoja.revisar();
        window.Hoja.fijarBien();
        if (!primera) primera = r;
        vueltas++;
        scroll.scrollTo({ top: 0, behavior: 'smooth' });
        if (r.bien < r.total && vueltas < 3) {
          r.bien ? S.acierto() : S.error();
          if (vueltas === 2) window.Hoja.soluciones();
          revisar.querySelector('.cara').textContent = '✏️ Revisar otra vez (' + (r.total - r.bien) + ')';
          const rojo = papel.querySelector('.mal'); if (rojo) rojo.scrollIntoView({ block: 'center', behavior: 'smooth' });
          return;
        }
        r.bien === r.total ? S.festejo() : S.acierto();
        if (r.bien < r.total) window.Hoja.soluciones();
        revisar.remove();
        acciones.append(puff((r.bien === r.total ? '¡Hoja perfecta! ' : '') + 'Seguir →', 'ocre grande', () => listo({ aciertos: primera.bien, intentos: Math.max(1, primera.total) })));
      });
    });
  }

  /* ---------- 5b. La hoja en preguntas sueltas (8-dic-2026, idea de la dueña: «como Duolingo: una sola cosa,
     la pregunta un amigo, no el osito; la pantalla limpia con una imagen bonita»). Las mismas preguntas de la hoja
     (Hoja.piezas), una por pantalla, con botones en vez de escribir:
     - una casilla: se corrige al momento (verde la buena, rojo la elegida si falló), como las demás actividades;
     - varias casillas (completar una serie): se llenan con fichas y se corrigen al final, cada casilla verde o roja con la
       buena debajo (regla de la dueña para los ejercicios de secuencia);
     - el primer ítem de cada ejercicio sale resuelto como ejemplo; lo fallado vuelve al final (conCorreccion);
     - de 8 a 10 preguntas por día (hasta 3 por ejercicio); los ejercicios de tocar el pentagrama se dejan fuera.
     Va en todas las lecciones; ?sueltas=0 muestra la hoja de antes. ---------- */
  const AMIGOS_PREGUNTAN = ['conejo', 'ardilla', 'zorro', 'erizo', 'raton'];
  const NATURALES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const SUELTAS = !/[?&]sueltas=0/.test(location.search);   // 8-dic-2026, la dueña: «quedó perfecto, me encantó» → en todas las lecciones
  function tituloCorto(t, huecos) {
    if (/^Escribe las sílabas/.test(t)) return '¿Qué sílabas son?';
    if (/^Escribe el nombre de cada nota/.test(t)) return '¿Qué nota es?';
    if (/^Completa:|nota que falta/.test(t)) return huecos > 1 ? '¿Qué notas faltan?' : '¿Qué nota falta?';   // «Completa: do, re, mi» casi daba la respuesta
    return t.replace(/^Escribe/, 'Completa');
  }
  const esLista = c => c.el.tagName === 'SELECT';
  const buenaDe = c => esLista(c) ? c.solucion : c.muestra;
  /* las opciones de una casilla: la buena y hasta 3 que el motor de la hoja da por malas (así nunca sale otra buena) */
  function opcionesDe(c, pool, rnd, celdas) {
    if (esLista(c)) return [...c.el.options].map(x => x.value).filter(Boolean);
    const buena = c.muestra, malas = new Set();
    const prueba = v => { v = String(v); if (v && v !== buena && !malas.has(v) && !c.ok(v)) malas.add(v); };
    mezclar(rnd, pool).forEach(v => malas.size < 3 && prueba(v));
    const clase = c.el.className || '';
    if (/nota/.test(clase) && malas.size < 3) { const i = NATURALES.findIndex(x => String(buena).startsWith(x)); [1, -1, 2, -2, 3].forEach(d => malas.size < 3 && prueba(NATURALES[(i + d + 7) % 7])); }
    if (/corto/.test(clase)) { const n = Number(String(buena).replace(',', '.')); if (!isNaN(n)) [n + 1, n - 1, n + 2, n * 2, n / 2, n + .5].filter(x => x > 0).forEach(x => malas.size < 3 && prueba(String(x).replace('.', ','))); }
    const t = String(buena).split(' ');
    for (let k = 0; k < 20 && malas.size < 3 && t.length > 1; k++) {   // sílabas y listas: otra sílaba en un lugar, o dos cambiadas de lugar
      const v = t.slice(), j = Math.floor(rnd() * v.length);
      if (celdas && rnd() < .6) v[j] = uno(rnd, celdas).s; else { const m = Math.floor(rnd() * v.length); [v[j], v[m]] = [v[m], v[j]]; }
      prueba(v.join(' '));
    }
    return mezclar(rnd, [buena].concat([...malas].slice(0, 3)));
  }
  async function sueltas(cont, o) {
    const rnd = o.rnd, piezas = window.Hoja.piezas(o.semana, o.ins, o.semillaNum);
    const pool = {};   // las respuestas de toda la hoja, por tipo de casilla: de ahí salen las fichas que sobran
    piezas.forEach(p => p.items.forEach(it => it.campos.forEach(c => { if (!esLista(c)) (pool[c.el.className] = pool[c.el.className] || new Set()).add(c.muestra); })));
    /* sin ejemplo (la dueña, 8-dic: «para este tipo de preguntas no necesitamos el ejemplo, es muy intuitivo»).
       15-dic-2026: los ítems se reparten por turnos (uno de cada ejercicio, después el segundo…, hasta 3 por ejercicio y 10
       en total) y quedan en el orden de la hoja. Antes se tomaban 3 del primero, 3 del segundo… y en las hojas con muchos
       ejercicios (38 y 42) los últimos, que son lo nuevo del libro, nunca salían. */
    const grupos = [];
    for (const p of piezas) {
      /* tocar el pentagrama entra si es lo único del ítem y se puede mostrar dónde iba (mostrar); el mástil del violín no */
      if (p.items.some(it => it.campos.some(c => c.dibujo) && (it.campos.length > 1 || !it.campos[0].mostrar))) continue;
      const usables = p.items.filter(it => it.campos.length && it.campos.length <= 12);
      if (usables.length) grupos.push({ p, usables, n: 0 });
    }
    let total = 0;
    for (let vuelta = 0; vuelta < 3 && total < 10; vuelta++) grupos.forEach(g => { if (total < 10 && g.usables.length > vuelta) { g.n++; total++; } });
    const preguntas = grupos.flatMap(g => g.usables.slice(0, g.n).map(it => ({ sec: g.p, it })));
    if (!preguntas.length) return null;
    const amigos = mezclar(rnd, AMIGOS_PREGUNTAN);
    const barra = el('div', { class: 'sueltas-avance', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': preguntas.length, 'aria-valuenow': 0 }, el('i'));
    const escena = el('div', { class: 'suelta' });
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    cont.append(barra, msj, escena);
    let hechas = 0;

    function montar(q, i, comoEjemplo) {
      const amigo = amigos[i % amigos.length], tam = (window.BOSQUE_AMIGOS || {})[amigo] || .8;
      const cara = el('img', { class: 'suelta-amigo', src: 'assets/arte/amigo-' + amigo + '.webp', alt: '' });
      cara.style.setProperty('--alto', Math.round(124 * (.62 + .38 * tam / .87)) + 'px');   // los más chicos se ven más chicos (la ficha de tamaños)
      const it = q.it.nodo;
      it.querySelectorAll(':scope > .num, .etiqueta-ejemplo').forEach(x => x.remove());
      const tarjeta = el('div', { class: 'suelta-tarjeta' }, q.sec.consigna ? el('p', { class: 'suelta-consigna', text: q.sec.consigna }) : null, it);
      const botones = el('div', { class: 'respuestas-juego suelta-botones' });
      escena.classList.toggle('es-ejemplo', !!comoEjemplo);
      escena.replaceChildren(el('div', { class: 'suelta-quien' }, cara, el('p', { class: 'suelta-burbuja', text: tituloCorto(q.sec.titulo, q.it.campos.length) })), tarjeta, botones);
      return { cara, botones, it };
    }
    const salta = cara => { cara.classList.remove('salta'); void cara.offsetWidth; cara.classList.add('salta'); };

    /* una casilla: se toca la respuesta y se corrige al momento */
    function una(q, i, comoEjemplo) {
      const { cara, botones, it } = montar(q, i, comoEjemplo), c = q.it.campos[0];
      const ops = q.ops || (q.ops = opcionesDe(c, [...(pool[c.el.className] || [])], rnd, q.sec.celdas));
      const buena = buenaDe(c);
      /* la casilla sola se esconde; si va dentro de una serie («Do · __ · Mi»), queda la serie con un hueco
         (8-dic: la dueña vio el cuadro vacío, porque se escondía la serie entera, y no supo qué poner) */
      const resp = it.querySelector('.respuestas');
      const enSerie = resp && [...resp.children].some(x => x !== c.el && x !== q.hueco && !x.classList.contains('sep'));
      let hueco = null;
      if (enSerie) {
        hueco = q.hueco || (q.hueco = el('span', { class: 'hueco', 'data-sol': buena }));
        if (c.el.parentNode) c.el.replaceWith(hueco);
        hueco.textContent = ''; hueco.className = 'hueco activo';
      } else if (resp) resp.hidden = true;
      /* las sílabas van en palabras, sin dibujar las figuras (la dueña, 8-dic: dibujadas «se vuelve muy fácil»: se comparan dibujos) */
      const bs = ops.map(v => puff('', 'papel', () => elegir(v)));
      bs.forEach((b, k) => { b.dataset.v = ops[k]; b.querySelector('.cara').textContent = ops[k]; });
      botones.replaceChildren(...bs);
      let fin;
      const hecho = new Promise(r => { fin = r; });
      function elegir(v) {
        if (comoEjemplo || !fin) return;
        const f = fin; fin = null;
        const ok = esLista(c) ? v === buena : c.ok(v);
        bs.forEach(b => { b.disabled = true; if (b.dataset.v === buena) b.classList.add('bien'); else if (b.dataset.v === v) b.classList.add('mal'); });
        if (hueco) { hueco.textContent = v; hueco.className = 'hueco ' + (ok ? 'bien' : 'mal'); }
        if (ok) { S.acierto(); salta(cara); } else S.error();
        espera(ok ? 750 : 1500).then(() => f(ok));
      }
      if (comoEjemplo) {
        bs.forEach(b => { b.disabled = true; });
        return espera(700).then(() => { bs.forEach(b => { if (b.dataset.v === buena) b.classList.add('bien', 'pista'); }); salta(cara); return espera(1700); });
      }
      return hecho;
    }
    /* varias casillas: se llenan en orden con fichas (↩ quita la última) y se corrigen al final, todas juntas */
    function varias(q, i, comoEjemplo) {
      const { cara, botones } = montar(q, i, comoEjemplo);
      if (!q.huecos) q.huecos = q.it.campos.map(c => { const h = el('span', { class: 'hueco', 'data-sol': buenaDe(c) }); c.el.replaceWith(h); return h; });
      const huecos = q.huecos, n = huecos.length, puestos = [];
      huecos.forEach(h => { h.textContent = ''; h.className = 'hueco'; });
      if (!q.banco) {
        const s = [];
        q.it.campos.forEach(c => { if (esLista(c)) s.push(...opcionesDe(c)); else s.push(c.muestra); });
        const otra = q.it.campos.find(c => !esLista(c));
        const extra = otra ? opcionesDe(otra, [...(pool[otra.el.className] || [])], rnd, q.sec.celdas).filter(v => !s.includes(v)).slice(0, 2) : [];
        q.banco = mezclar(rnd, [...new Set(s.concat(extra))]);
      }
      const activo = () => huecos.forEach((h, k) => h.classList.toggle('activo', k === puestos.length));
      if (comoEjemplo) {
        return espera(600).then(() => { huecos.forEach(h => { h.textContent = h.dataset.sol; h.classList.add('bien'); }); salta(cara); return espera(2000); });
      }
      let fin;
      const hecho = new Promise(r => { fin = r; });
      const bs = q.banco.map(v => { const b = puff(v, 'papel', () => poner(v)); b.querySelector('.cara').textContent = v; return b; });
      const quitar = puff('↩', 'papel', () => { if (!fin || !puestos.length) return; puestos.pop(); huecos[puestos.length].textContent = ''; activo(); });
      quitar.setAttribute('aria-label', 'Quitar la última');
      botones.replaceChildren(...bs, quitar);
      activo();
      function poner(v) {
        if (!fin || puestos.length >= n) return;
        huecos[puestos.length].textContent = v; puestos.push(v); activo();
        if (puestos.length < n) return;
        const f = fin; fin = null;
        bs.concat(quitar).forEach(b => { b.disabled = true; });
        const oks = q.it.campos.map((c, k) => esLista(c) ? puestos[k] === buenaDe(c) : c.ok(puestos[k]));
        espera(250).then(() => {
          huecos.forEach((h, k) => h.classList.add(oks[k] ? 'bien' : 'mal'));
          const ok = oks.every(Boolean);
          if (ok) { S.acierto(); salta(cara); } else S.error();
          return espera(ok ? 900 : 2600);
        }).then(() => f(oks.every(Boolean)));
      }
      return hecho;
    }

    /* tocar el pentagrama donde va la nota: sin botones; al tocar se corrige, y si falló aparece en verde dónde iba */
    function toque(q, i) {
      const { cara, botones } = montar(q, i), c = q.it.campos[0], svg = c.el.querySelector('svg');
      c.limpiar(); c.el.classList.remove('bien', 'mal');
      botones.replaceChildren();
      return new Promise(res => {
        const al = () => {
          svg.removeEventListener('click', al);
          const ok = c.ok();
          c.el.classList.add(ok ? 'bien' : 'mal');
          if (ok) { S.acierto(); salta(cara); } else { S.error(); c.mostrar(); }
          espera(ok ? 800 : 2000).then(() => res(ok));
        };
        svg.addEventListener('click', al);   // después del de la hoja, que ya marcó la nota tocada
      });
    }

    const bien = await conCorreccion(preguntas, async q => {
      const i = preguntas.indexOf(q), forma = it => it.campos[0].dibujo ? toque : it.campos.length > 1 ? varias : una;
      if (q.ejemplo && !q.ejemploVisto) { q.ejemploVisto = true; const e = { sec: q.sec, it: q.ejemplo }; await forma(e.it)(e, i, true); }
      const ok = await forma(q.it)(q, i);
      if (!q.contada) {
        q.contada = true; hechas++;
        barra.firstChild.style.transform = 'scaleX(' + (hechas / preguntas.length) + ')'; barra.setAttribute('aria-valuenow', hechas);
      }
      return ok;
    }, el('span'), msj);
    return { aciertos: bien, intentos: preguntas.length };
  }

  /* ---------- 6. Lectura en voz alta: di el nombre de cada nota (la lectura hablada del sitio) ---------- */
  const hayVoz = () => !!((window.Voz && window.Voz.soportado()) || window.SpeechRecognition || window.webkitSpeechRecognition);
  async function voz(cont, o) {
    /* 7-nov: la lectura usa una sola clave. Antes pedía solo las de clave de sol, y en las lecciones de clave de fa
       (p. ej. la 21) llegaba una lista vacía: VexFlow fallaba y la actividad quedaba trabada. Ahora usa la clave con más notas. */
    const pool = poolNotas(o.semana, o.ins);
    const deSol = pool.filter(n => n.clave === 'treble'), deFa = pool.filter(n => n.clave === 'bass');
    const clave = deFa.length > deSol.length ? 'bass' : 'treble';
    const keys = (clave === 'bass' ? deFa : deSol).map(n => n.key);
    if (keys.length < 2) return null;   // sin notas para leer: se salta
    cont.append(consigna('Di cada nota en voz alta, sin parar 🎤'));
    /* el oído del osito (Vosk): la primera vez se baja (40 MB) y queda guardado en el celular */
    if (window.Voz && window.Voz.soportado() && !window.Voz.listo()) {
      const barra = el('i'), pct = el('span', { text: '0 %' });
      const carga = el('div', { class: 'tarjeta preparando' }, el('p', { class: 'mano', text: 'Preparando el oído del osito… 👂' }), el('div', { class: 'barra-carga' }, barra), pct);
      cont.append(carga);
      try {
        await window.Voz.preparar(x => { barra.style.transform = 'scaleX(' + x + ')'; pct.textContent = Math.round(x * 100) + ' %'; });
      } catch (e) {
        carga.replaceChildren(el('p', { class: 'mano', text: 'Hoy no se pudo preparar el oído del osito. ¡Seguimos con lo demás! 🌲' }));
        await espera(2200);
        return null;   // se salta: no cuenta en contra
      }
      carga.remove();
    }
    /* 10-dic-2026 (la dueña vio a una alumna: «se vio como una ventana emergente y cuando terminó no supo si seguir haciendo
       una nueva o poner cerrar»): la lectura va DENTRO de la práctica, como un ejercicio más, sin «Otra lectura» ni «Cerrar».
       Con errores quedan las notas rojas y «▶ Otra vez» repite LAS MISMAS notas (7-nov); hasta 3 intentos y vale el primero,
       como en las vueltas de corrección. Con 8 de 8, o al tercer intento, se ve el resultado un momento y sigue sola.
       Si no llega nada por el micrófono (bloqueado, sin sonido), después de un rato aparece «Seguir →» para no quedar trabada. */
    /* impeccable polish (10-dic): se ve como las demás actividades. El pentagrama en su tarjeta de papel, los mensajes con la
       letra del osito (.mensaje) y el botón grande de siempre (puff ocre). El botón del motor queda escondido: el nuestro
       lo toca y copia su texto («▶ Empezar» / «■ Parar» / «▶ Otra vez»). La línea «Escucho: …» del motor es técnica:
       solo se muestra si trae un aviso (micrófono bloqueado, sin micrófono). */
    const lugar = el('div', { class: 'lectura-en-linea' }), seguir = el('div', { class: 'hoja-acciones', hidden: true });
    let motor = null;
    const boton = puff('▶ Empezar', 'ocre grande respira', () => motor && !motor.disabled && motor.click());
    cont.append(lugar, boton, seguir);
    return new Promise(listo => {
      let terminado = false, primero = null, intentos = 0, vigia = 0, otraVez = false;
      const L = window.SprinkloudLectura;
      const fin = () => { if (terminado) return; terminado = true; clearTimeout(vigia); obs.disconnect(); L.cerrar(); listo(primero); };
      seguir.append(puff('Seguir →', 'papel', fin));
      /* el motor escribe su propio mensaje justo después de avisar: el nuestro va un instante después y lo reemplaza */
      L.abrir({ en: lugar, clave, notas: keys, microfono: true, alTerminar: (ok, total) => setTimeout(() => {
        intentos++; clearTimeout(vigia);
        if (!primero) primero = { aciertos: ok, intentos: total };
        const c = lugar.querySelector('.lh-cuenta');
        if (ok >= total || intentos >= 3) {
          c.textContent = ok >= total ? '¡8 de 8! 🎉' : ok + ' de ' + total;
          c.classList.toggle('bien', ok >= total);
          motor.disabled = true; boton.disabled = true; boton.style.visibility = 'hidden';   // ya terminó: sin «Otra vez» apagado; el lugar se guarda para que nada salte
          setTimeout(fin, 2600);
          return;
        }
        c.textContent = ok + ' de ' + total + ' · otra vez';
        c.classList.add('mal');
        otraVez = true; copiar();
      }, 0) });
      motor = lugar.querySelector('.lh-empezar');
      const cuenta = lugar.querySelector('.lh-cuenta'), escucho = lugar.querySelector('.lh-escucho');
      cuenta.classList.add('mensaje');
      /* el texto del botón grande sigue al del motor; mientras lee, deja de «respirar» */
      const copiar = () => {
        const leyendo = /Parar/.test(motor.textContent);
        boton.querySelector('.cara').textContent = leyendo ? '■ Parar' : otraVez ? '▶ Otra vez' : '▶ Empezar';
        boton.classList.toggle('respira', !leyendo && !boton.disabled);
        if (leyendo) cuenta.classList.remove('bien', 'mal');
        escucho.hidden = !escucho.textContent || /^(Escuch|Micrófono listo)/.test(escucho.textContent);
        /* los mensajes largos del motor, cortos y en la voz del osito */
        if (/^No me llegó nada/.test(cuenta.textContent)) cuenta.textContent = 'No te escuché 👂 Habla más cerca';
        else if (/^No reconocí/.test(cuenta.textContent)) cuenta.textContent = 'No te entendí 👂 Di: do, re, mi…';
        else if (/^¿Las dijiste/.test(cuenta.textContent)) cuenta.textContent = '';
      };
      const obs = new MutationObserver(copiar);
      obs.observe(motor, { childList: true, characterData: true, subtree: true });
      obs.observe(escucho, { childList: true, characterData: true, subtree: true });
      obs.observe(cuenta, { childList: true, characterData: true, subtree: true });
      copiar();
      /* cada vuelta dura 12 pulsos (60 por minuto) más la revisión: si no hubo resultado, se puede seguir */
      motor.addEventListener('click', () => {
        clearTimeout(vigia);
        vigia = setTimeout(() => { if (!terminado) seguir.hidden = false; }, 19000);
      });
    });
  }

  /* ---------- El plan de hoy: la actividad de la lección, la hoja, la voz y un repaso ---------- */
  const ICONOS = { notas: '🎼', ritmo: '🥁', oido: '👂', teclado: '🎹', armadura: '♯', circulo: '🧭', acordes: '🎶', modos: '🌈', palabras: '📖', hoja: '📝', voz: '🎤', repaso: '🌰' };
  function tipoDe(app) { return /^oido/.test(app) ? 'oido' : /^armaduras/.test(app) ? 'armadura' : /^circulo/.test(app) ? 'circulo' : /^acordes/.test(app) ? 'acordes' : /^modos/.test(app) ? 'modos' : app === 'notas' ? 'notas' : 'ritmo'; }
  function correr(tipo, cont, o) { return ({ notas, oido, armadura, circulo, acordes, modos, palabras })[tipo] ? ({ notas, oido, armadura, circulo, acordes, modos, palabras })[tipo](cont, o) : ritmo(cont, o); }
  function plan(estado) {
    const l = estado.leccion, ins = estado.instrumento;
    const semillaNum = semillaDe(estado.alumno + '|' + estado.hoy + '|' + l.semana);
    const rnd = azarCon(semillaNum);
    const base = { semana: l.semana, ins, rnd, semillaNum, app: l.app, etapa: l.etapa };
    const tipo = tipoDe(l.app);
    const lista = [{ tipo, icono: ICONOS[tipo], correr: cont => correr(tipo, cont, base) }];
    // piano, lecciones de intervalos: primero en el teclado (se ven los semitonos) y después de oído
    if (ins === 'piano' && INTERVALOS_TECLADO[l.semana]) lista.unshift({ tipo: 'teclado', icono: ICONOS.teclado, correr: cont => teclado(cont, base) });
    if (window.Hoja.tieneHoja(l.semana)) lista.push({ tipo: 'hoja', icono: ICONOS.hoja, correr: cont => SUELTAS ? sueltas(cont, base).then(r => r || hoja(cont, base)) : hoja(cont, base) });
    // palabras de música, un día sí y otro no, con las palabras hasta su etapa (pedido de la dueña, 29-oct)
    if (l.semana > 6 && rnd() < .5) lista.push({ tipo: 'palabras', icono: ICONOS.palabras, correr: cont => palabras(cont, base) });
    if (l.semana >= 8 && hayVoz()) {
      lista.push({ tipo: 'voz', icono: ICONOS.voz, correr: cont => voz(cont, base) });
      if (window.Voz && window.Voz.soportado()) window.Voz.preparar().catch(() => { });   // se va bajando mientras hace las otras actividades
    }
    if (l.semana > 1) {
      /* los temas complejos (intervalos, armaduras, relativas y el círculo) se repasan más: valen 3 veces (pedido de la dueña) */
      const COMPLEJOS = /^(oido:intervalos|armaduras|circulo|acordes|modos|oido:mayorMenor|oido:triadas)/;
      const anteriores = [].concat(...estado.camino.filter(c => c.semana < l.semana).map(c => COMPLEJOS.test(c.app || '') ? [c.semana, c.semana, c.semana] : [c.semana]));
      const s = uno(rnd, anteriores);
      const appRepaso = (estado.camino.find(c => c.semana === s) || {}).app || 'ritmo';
      const t = tipoDe(appRepaso);
      lista.push({ tipo: 'repaso', icono: ICONOS.repaso, correr: cont => correr(t, cont, Object.assign({}, base, { semana: s, app: appRepaso, cuantas: 5 })) });
    }
    return lista;
  }
  return { plan, ICONOS, el, puff, espera, semillaDe, azarCon, cortar };
})();
