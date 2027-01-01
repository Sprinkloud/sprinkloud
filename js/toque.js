/* La práctica de ritmo del 4.º botón de cada lección (26-dic-2026). La dueña: «habrá 4 botones esponjosos antes de pasar
   a la siguiente lección. La práctica será de ritmo: con el tap en la pantalla o la barra espaciadora el usuario irá
   siguiendo el ritmo. Los ejercicios serán progresivos mientras va aprendiendo por cada lección; cuando ya sepa todas las
   figuras, ritmos más complejos (el acompañamiento de «Si antes te hubiera conocido», jazz, blues, ragtime, tiempos
   partidos, síncopas…, ritmos que se usan para aprender percusión). Para las notas largas, decirle que tiene que mantener
   presionado. Los niveles son progresivos, de lo contrario se frustrará mucho».

   Cada ejercicio: el osito lo toca una vez (se ve qué nota suena) y después, con la cuenta del metrónomo, lo toca el
   alumno: un toque por nota (pantalla, clic o cualquier tecla) y las notas largas (blanca o más) se mantienen
   presionadas. Al final cada nota queda verde o roja. Tres rondas: calentamiento (👏), la lección (🥁) y el desafío (🎷,
   desde la lección 19 un ritmo de verdad: cumbia, swing, blues, ragtime, clave, bossa nova, tiempo partido, 6/8…).
   Usa el dibujo de las figuras de js/motores/ritmo.js y las utilidades de js/actividades.js. */
window.Toque = (function () {
  'use strict';
  const S = window.Sonido, R = window.Ritmo;
  const A = () => window.Actividades;
  const el = (...x) => A().el(...x), puff = (...x) => A().puff(...x), espera = ms => A().espera(ms);
  const uno = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
  const redondo = x => Math.round(x * 1000) / 1000;

  /* figuras que el motor no tiene como una sola tarjeta: la síncopa (ti ta ti) y la negra con puntillo con su corchea */
  const PROPIAS = { sinc: { id: 'sinc', notes: [{ b: .5 }, { b: 1 }, { b: .5 }] }, leey: { id: 'leey', notes: [{ b: 1, dot: 1 }, { b: .5 }] } };
  const SIL = { sinc: 'ta di di', leey: 'ta-i ti' };
  const celda = id => PROPIAS[id] || R.byId(id);
  const dur = id => R.cellDur(celda(id));
  const silaba = id => SIL[id] || R.SILABAS[id] || '';
  const conSonido = id => celda(id).notes.some(n => !n.rest);
  /* bar: el compás en negras; pulso: cuánto dura el pulso del metrónomo (6/8: negra con puntillo; 2/2: blanca) */
  const COMPAS = { '4/4': { bar: 4, pulso: 1 }, '3/4': { bar: 3, pulso: 1 }, '2/4': { bar: 2, pulso: 1 }, '6/8': { bar: 3, pulso: 1.5 }, '2/2': { bar: 4, pulso: 2 } };
  const SEIS = new Set(['tres8', 'negp6', 'neg8', 'och4', 'blap6']);
  const LENTO = .93;   // 26-dic-2026, la dueña: «si le bajamos solo un poquito la velocidad, pero muy poquito»: 7 % más lento
  const LARGA = 2;   // desde la blanca (2 negras), la nota se mantiene presionada
  const PESO = { s4: .45, ct: .6, bla2: .55, red: .3, bla3: .4, blap6: .4, sinc: .8, leey: .8 };   // los silencios y las largas, menos seguido

  /* ---------- Lo que sabe en cada lección (la guía: 1 pulso, 2 ta y ti-ti, 3 silencio, 11 figuras, 12 compases,
     15 puntillo, 16 semicorcheas, 17 ta di-mi y ta-ka di, 18 síncopa y contratiempo, 45 el 6/8 y el tresillo) ---------- */
  const TODAS = ['pan', 'luna', 's4', 'bla2', 'red', 'bla3', 'leey', 'choco', 'gran', 'cama', 'sinc', 'ct'];
  function nivel(s) {
    if (s <= 1) return { compases: ['4/4'], celdas: ['pan'], nuevas: [], tempo: 66 };
    if (s === 2) return { compases: ['4/4'], celdas: ['pan', 'luna'], nuevas: ['luna'], tempo: 66 };
    if (s <= 10) return { compases: ['4/4'], celdas: ['pan', 'luna', 's4'], nuevas: s === 3 ? ['s4'] : [], tempo: 66 + Math.min(8, s - 3) };
    if (s === 11) return { compases: ['4/4'], celdas: ['pan', 'luna', 's4', 'bla2', 'red'], nuevas: ['bla2', 'red'], tempo: 72 };
    if (s <= 14) return { compases: ['2/4', '3/4', '4/4'], celdas: ['pan', 'luna', 's4', 'bla2', 'red'], nuevas: [], tempo: 74 };
    if (s === 15) return { compases: ['3/4', '4/4'], celdas: ['pan', 'luna', 's4', 'bla2', 'red', 'bla3', 'leey'], nuevas: ['bla3', 'leey'], tempo: 72 };
    if (s === 16) return { compases: ['2/4', '4/4'], celdas: ['pan', 'luna', 's4', 'bla2', 'choco'], nuevas: ['choco'], tempo: 60 };
    if (s === 17) return { compases: ['2/4', '4/4'], celdas: ['pan', 'luna', 's4', 'bla2', 'choco', 'gran', 'cama'], nuevas: ['gran', 'cama'], tempo: 60 };
    if (s === 18) return { compases: ['4/4'], celdas: ['pan', 'luna', 's4', 'bla2', 'gran', 'cama', 'sinc', 'ct'], nuevas: ['sinc', 'ct'], tempo: 64 };
    /* desde la 19 ya conoce todas las figuras: todas, cada vez un poco más rápido; desde la 45, también el 6/8 */
    return { compases: s >= 45 ? ['2/4', '3/4', '4/4', '6/8'] : ['2/4', '3/4', '4/4'], celdas: s >= 45 ? TODAS.concat(['tres8', 'negp6', 'neg8', 'och4', 'blap6']) : TODAS,
      nuevas: s === 45 ? ['tres8', 'neg8'] : [], tempo: Math.round(66 + Math.min(16, (s - 19) * .6)) };
  }

  /* ---------- Los ritmos de verdad del desafío, de lo más fácil a lo más difícil (desde: la lección en que aparece).
     Los ritmos que se aprenden en percusión y los de cada estilo; el tempo es el del pulso. ---------- */
  const ESTILOS = [
    { desde: 19, nombre: 'Marcha', compas: '2/4', ids: ['pan', 'pan', 'luna', 'pan'], tempo: 96 },
    { desde: 19, nombre: 'Bolero', compas: '4/4', ids: ['pan', 'luna', 'pan', 'pan', 'pan', 'luna', 'pan', 'pan'], tempo: 80 },
    { desde: 20, nombre: 'Rock', compas: '4/4', ids: ['luna', 'luna', 'luna', 'luna', 'luna', 'luna', 'pan', 'pan'], tempo: 88 },
    { desde: 20, nombre: 'Bachata', compas: '4/4', ids: ['pan', 'pan', 'pan', 'luna', 'pan', 'pan', 'pan', 'luna'], tempo: 96 },
    { desde: 21, nombre: 'Vals criollo', compas: '3/4', ids: ['pan', 'luna', 'luna', 'pan', 'luna', 'luna', 'pan', 'luna', 'luna', 'bla3'], tempo: 100 },
    /* el acompañamiento de «Si antes te hubiera conocido» (Partituras_Sprinkloud: «acordes:cumbia»): el bajo en el pulso y
       el acorde a contratiempo */
    { desde: 21, nombre: 'Cumbia · «Si antes te hubiera conocido»', compas: '4/4', ids: ['pan', 'ct', 'pan', 'ct', 'pan', 'ct', 'pan', 'ct'], tempo: 92 },
    { desde: 22, nombre: 'Redoble de tambor', compas: '4/4', ids: ['choco', 'pan', 'choco', 'pan', 'choco', 'choco', 'pan', 's4'], tempo: 72 },
    { desde: 23, nombre: 'Contratiempo', compas: '4/4', ids: ['ct', 'ct', 'ct', 'ct', 'pan', 'pan', 'bla2'], tempo: 84 },
    { desde: 24, nombre: 'Habanera', compas: '2/4', ids: ['blan', 'luna', 'blan', 'luna'], tempo: 72 },
    { desde: 25, nombre: 'Síncopa', compas: '4/4', ids: ['pan', 'sinc', 'pan', 'sinc', 'sinc'], tempo: 80 },
    { desde: 26, nombre: 'Charleston', compas: '4/4', ids: ['lee', 'y', 's2', 'lee', 'y', 'pan', 'pan'], tempo: 100 },
    { desde: 27, nombre: 'Tresillo cubano', compas: '4/4', ids: ['lee', 'lee', 'pan', 'lee', 'lee', 'pan'], tempo: 84 },
    { desde: 28, nombre: 'Reguetón', compas: '4/4', ids: ['blan', 'luna', 'blan', 'luna', 'blan', 'luna', 'blan', 'luna'], tempo: 88 },
    { desde: 29, nombre: 'Pasillo', compas: '3/4', ids: ['pan', 'ct', 'pan', 'pan', 'ct', 'pan', 'pan', 'ct', 'pan', 'bla3'], tempo: 100 },
    { desde: 30, nombre: 'Clave 3-2', compas: '4/4', ids: ['lee', 'lee', 'pan', 's4', 'pan', 'pan', 's4'], tempo: 84 },
    { desde: 31, nombre: 'Clave 2-3', compas: '4/4', ids: ['s4', 'pan', 'pan', 's4', 'lee', 'lee', 'pan'], tempo: 84 },
    { desde: 32, nombre: 'Swing (jazz)', compas: '4/4', ids: ['pan', 'luna', 'pan', 'luna', 'pan', 'luna', 'pan', 'luna'], tempo: 100, swing: true },
    { desde: 33, nombre: 'Blues shuffle', compas: '4/4', ids: ['luna', 'luna', 'luna', 'luna', 'luna', 'luna', 'pan', 'pan'], tempo: 88, swing: true },
    { desde: 34, nombre: 'Bossa nova', compas: '4/4', ids: ['lee', 'lee', 'pan', 's4', 'lee', 'lee'], tempo: 88 },
    { desde: 35, nombre: 'Tiempo partido', compas: '2/2', ids: ['bla2', 'pan', 'pan', 'luna', 'luna', 'bla2'], tempo: 56 },
    { desde: 36, nombre: 'Sanjuanito', compas: '2/4', ids: ['gran', 'gran', 'gran', 'gran', 'gran', 'gran', 'pan', 'pan'], tempo: 92 },
    { desde: 37, nombre: 'Ragtime', compas: '4/4', ids: ['vali', 'vali', 'pan', 'pan', 'vali', 'pan', 'vali', 'pan'], tempo: 72 },
    { desde: 38, nombre: 'Funk', compas: '4/4', ids: ['gran', 'cama', 'choco', 'pan', 'cama', 'gran', 'pan', 'pan'], tempo: 72 },
    { desde: 39, nombre: 'Cinquillo cubano', compas: '4/4', ids: ['pan', 'y', 'pan', 'y', 'pan', 'pan', 'y', 'pan', 'y', 'pan'], tempo: 84 },
    { desde: 40, nombre: 'Cumbia rápida', compas: '4/4', ids: ['pan', 'ct', 'pan', 'ct', 'pan', 'ct', 'luna', 'ct'], tempo: 108 },
    { desde: 45, nombre: 'Tresillos', compas: '4/4', ids: ['musi', 'pan', 'musi', 'pan', 'musi', 'musi', 'pan', 'pan'], tempo: 72 },
    { desde: 45, nombre: 'Huapango', compas: '6/8', ids: ['tres8', 'neg8', 'tres8', 'neg8', 'tres8', 'neg8', 'blap6'], tempo: 60 },
    { desde: 46, nombre: 'Son jarocho', compas: '6/8', ids: ['neg8', 'neg8', 'neg8', 'neg8', 'neg8', 'tres8', 'blap6'], tempo: 60 },
    { desde: 47, nombre: 'Joropo', compas: '6/8', ids: ['tres8', 'tres8', 'tres8', 'tres8', 'neg8', 'tres8', 'blap6'], tempo: 66 }
  ];

  /* un compás al azar con esas figuras; `debe`: una de estas tiene que estar */
  function compasAlAzar(rnd, nombre, celdas, debe) {
    const largo = COMPAS[nombre].bar, seis = nombre === '6/8';
    const usar = celdas.filter(id => SEIS.has(id) === seis && dur(id) <= largo);
    if (!usar.length) return null;
    for (let intento = 0; intento < 80; intento++) {
      const out = []; let falta = largo;
      while (falta > .001) {
        const caben = usar.filter(id => dur(id) <= falta + .001);
        if (!caben.length) break;
        const total = caben.reduce((s, id) => s + (PESO[id] || 1), 0);
        let r = rnd() * total, id = caben[0];
        for (const c of caben) { r -= PESO[c] || 1; if (r <= 0) { id = c; break; } }
        out.push(id); falta = redondo(falta - dur(id));
      }
      if (falta > .001 || !out.some(conSonido)) continue;
      if (debe && debe.length && !out.some(id => debe.includes(id))) continue;
      return out;
    }
    return null;
  }
  /* un ejercicio: {compas, ids, tempo, nombre, swing}. cual: 'calentar' | 'leccion' | 'desafio'; i: el número dentro de la ronda */
  function ejercicio(rnd, s, cual, i, vistos) {
    for (let intento = 0; intento < 30; intento++) {
      const e = armar(rnd, s, cual, i, vistos);
      if (e && !vistos.has(e.compas + e.ids.join())) { vistos.add(e.compas + e.ids.join()); return e; }
    }
    return armar(rnd, s, cual, i, vistos);
  }
  function armar(rnd, s, cual, i, vistos) {
    if (cual === 'desafio' && s >= 19) {
      const abiertos = ESTILOS.filter(e => e.desde <= s);
      const nuevos = abiertos.slice(-3);
      const e = rnd() < .6 ? uno(rnd, nuevos) : uno(rnd, abiertos);
      if (vistos.has(e.compas + e.ids.join())) return null;
      // cada lección después de la suya, un poquito más rápido (hasta 12 %)
      return { compas: e.compas, ids: e.ids.slice(), nombre: e.nombre, swing: !!e.swing, tempo: Math.round(e.tempo * LENTO * (1 + Math.min(.12, (s - e.desde) * .006))) };
    }
    const lv = cual === 'calentar' && s > 2 ? nivel(s >= 19 ? 18 : s - 1) : nivel(s);
    const metros = lv.compases;
    // en la lección del 6/8 (la 45), la mitad de los ejercicios de la lección van en 6/8
    const compas = cual === 'leccion' && s === 45 ? (i % 2 ? '4/4' : '6/8') : cual === 'leccion' && metros.length > 1 ? metros[i % metros.length] : uno(rnd, metros);
    const barras = cual === 'calentar' && s < 12 ? 1 : 2;
    const debe = cual === 'calentar' ? null : lv.nuevas.filter(id => celda(id) && SEIS.has(id) === (compas === '6/8'));
    const ids = [];
    for (let b = 0; b < barras; b++) {
      const c = compasAlAzar(rnd, compas, lv.celdas, b === 0 ? debe : null);
      if (!c) return null;
      ids.push(...c);
    }
    const tempo = lv.tempo + (cual === 'desafio' ? 6 : cual === 'calentar' ? -2 : 0) + (s <= 1 ? i * 4 : 0);   // lección 1: solo negras, cada vez un poco más rápido
    return { compas, ids, tempo: Math.round(tempo * LENTO * (compas === '6/8' ? .8 : 1)), nombre: '', swing: false };
  }

  /* las notas en el tiempo: {t, d} en negras desde el principio, con el swing (las corcheas largo-corto, 2/3 y 1/3) */
  const conSwing = x => { const f = redondo(x - Math.floor(x)); return Math.floor(x) + (Math.abs(f - .5) < .001 ? 2 / 3 : f); };
  function notasDe(ej) {
    const notas = []; let t = 0;
    ej.ids.forEach((id, ci) => {
      celda(id).notes.forEach((n, ni) => {
        const d = R.noteDur(n);
        if (!n.rest) {
          let a = t, b = t + d;
          if (ej.swing) { a = conSwing(a); b = conSwing(b); }
          notas.push({ t: a, d: b - a, larga: d >= LARGA, ci, ni });
        }
        t = redondo(t + d);
      });
    });
    return { notas, total: t };
  }

  /* el dibujo del ritmo: las tarjetas con sus sílabas y las barras de compás; las largas llevan su barrita de «mantener» */
  function dibujar(ej, notas) {
    const caja = el('div', { class: 'toque-ritmo' });
    const largo = COMPAS[ej.compas].bar;
    // la fracción al principio, como en la partitura: dice de antemano cuánto se cuenta
    const [arriba, abajo] = ej.compas.split('/');
    caja.append(el('span', { class: 'toque-compas', 'aria-label': 'Compás de ' + ej.compas }, el('b', { text: arriba }), el('b', { text: abajo })));
    let t = 0;
    ej.ids.forEach((id, ci) => {
      const larga = notas.some(n => n.ci === ci && n.larga);
      caja.append(el('span', { class: 'toque-celda' + (larga ? ' larga' : '') },
        el('span', { class: 'toque-figura', html: R.cellSVG(celda(id), { prefix: 'n' + ci }) }),
        larga ? el('span', { class: 'toque-mantener', 'aria-hidden': 'true' }, el('i')) : null,
        el('span', { class: 'sil', text: silaba(id) })));
      t = redondo(t + dur(id));
      if (ci < ej.ids.length - 1 && Math.abs(t / largo - Math.round(t / largo)) < .001) caja.append(el('span', { class: 'toque-barra', 'aria-hidden': 'true' }));
    });
    notas.forEach(n => { n.g = caja.querySelector('[data-nid="n' + n.ci + '-' + n.ni + '"]'); n.celda = n.g && n.g.closest('.toque-celda'); });
    return caja;
  }

  /* ---------- Una ronda (una actividad de la práctica): varios ejercicios, uno tras otro ---------- */
  async function ronda(cont, o, cual, cuantos) {
    const s = Math.floor(o.semana), facil = s <= 1;
    const vistos = new Set();
    const lista = Array.from({ length: cuantos }, (_, i) => ejercicio(o.rnd, s, cual, i, vistos)).filter(Boolean);
    if (!lista.length) return null;
    const texto = el('p', { text: 'Escucha 👂' }), cuenta = el('span', { class: 'contador' });
    const consigna = ((m) => el('div', { class: 'tarjeta consigna' + (m ? ' con-amigo' : '') }, m ? el('span', { class: 'companero' }, m) : el('span', { class: 'cara-osito' }, el('img', { src: 'assets/ilustraciones/osito-bosque.webp', alt: '' })), texto, cuenta))(window.Actividades.companero());
    const estilo = el('div', { class: 'toque-estilo', hidden: true });
    const lugar = el('div', { class: 'toque-lugar' });
    const pista = el('p', { class: 'toque-pista', hidden: true, text: '✋ Las notas largas: mantén presionado' });
    const msj = el('div', { class: 'mensaje', 'aria-live': 'polite' });
    const tambor = el('button', { class: 'puff madera redondo tambor', type: 'button', 'aria-label': 'Tambor: toca el ritmo (también con la barra espaciadora)' },
      el('span', { class: 'borde' }), el('span', { class: 'cara', text: '🥁' }));
    cont.append(consigna, estilo, lugar, pista, msj, tambor, el('p', { class: 'mano pista-tambor', text: 'Toca la pantalla o la barra espaciadora 🥁' }));

    /* los toques: al presionar suena y empieza a llenarse la barrita si la nota es larga; al soltar se anota */
    let oyendo = false, toques = [], abierto = null, actual = null;
    const ahora = () => S.ahora();
    function presionar() {
      if (!oyendo || abierto) return;
      const t = ahora();
      abierto = { t, r: null }; toques.push(abierto);
      tambor.classList.add('golpe');
      // la nota esperada más cercana: suena con su largo y, si es larga, su barrita se llena mientras se mantiene
      const n = actual && actual.cerca(t);
      if (n && n.larga) {
        S.notaRitmo(t, true, n.d * actual.q);
        const i = n.celda && n.celda.querySelector('.toque-mantener i');
        if (i) { i.style.transition = 'none'; i.style.transform = 'scaleX(0)'; void i.offsetWidth; i.style.transition = 'transform ' + (n.d * actual.q).toFixed(2) + 's linear'; i.style.transform = 'scaleX(1)'; abierto.barra = i; }
      } else S.tambor(t);
    }
    function soltar() {
      if (!abierto) return;
      abierto.r = ahora();
      if (abierto.barra) { const b = abierto.barra, m = getComputedStyle(b).transform; b.style.transition = 'none'; b.style.transform = m === 'none' ? 'scaleX(0)' : m; }
      abierto = null;
      tambor.classList.remove('golpe');
    }
    const fuera = () => !cont.isConnected || !cont.closest('.pantalla.activa');
    const alTocar = e => { if (e.button > 0 || e.target.closest('.puff:not(.tambor), .btn-icono, a')) return; e.preventDefault(); presionar(); };
    const alSoltar = () => { if (fuera()) return limpiar(); soltar(); };
    const tecla = e => e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Escape';
    const alBajar = e => { if (fuera()) return limpiar(); if (tecla(e) || !oyendo) return; e.preventDefault(); presionar(); };
    const alSubir = e => { if (fuera()) return limpiar(); if (e.key === 'Tab' || e.key === 'Escape') return; if (oyendo) e.preventDefault(); soltar(); };
    function limpiar() {
      cont.removeEventListener('pointerdown', alTocar);
      window.removeEventListener('pointerup', alSoltar); window.removeEventListener('pointercancel', alSoltar);
      document.removeEventListener('keydown', alBajar); document.removeEventListener('keyup', alSubir);
    }
    cont.classList.add('toque-activo');   // sin menú ni selección al mantener presionado
    cont.addEventListener('contextmenu', e => e.preventDefault());
    cont.addEventListener('pointerdown', alTocar);
    window.addEventListener('pointerup', alSoltar); window.addEventListener('pointercancel', alSoltar);
    document.addEventListener('keydown', alBajar); document.addEventListener('keyup', alSubir);

    /* el ejercicio sonando: con `osito`, lo toca el osito; si no, escucha los toques del alumno. Devuelve cuándo empezó */
    async function sonar(ej, notas, q, osito) {
      const cm = COMPAS[ej.compas], porCompas = Math.round(cm.bar / cm.pulso);
      // la cuenta antes de empezar es un compás entero, como dice la fracción del principio (3/4: 1, 2, 3; 4/4: 1, 2, 3, 4);
      // los compases de 2 pulsos (2/4, 2/2, 6/8) cuentan dos veces: 1, 2, 1, 2 (27-dic-2026, la dueña: «que apareciera la fracción
      // en el principio… así ya se sabrá de antemano cuál va a ser el conteo inicial»)
      const previa = porCompas < 3 ? porCompas * 2 : porCompas;
      const pulsos = Math.round(notasDe(ej).total / cm.pulso);
      const t0 = ahora() + .3, ini = t0 + previa * cm.pulso * q;
      if (!osito && actual) actual.ini = ini;
      for (let b = 0; b < previa + pulsos; b++) S.clic(t0 + b * cm.pulso * q, (b < previa ? b : b - previa) % porCompas === 0);
      // la cuenta previa solo se oye (los clics, el primero de cada compás más fuerte) y la fracción la dice de antemano;
      // el número suelto que salía debajo se quitó (31-dic-2026, la dueña: «quita el numerito suelto»)
      S.luego((t0 - ahora()) * 1000, () => { msj.className = 'mensaje'; msj.textContent = ''; });
      notas.forEach(n => {
        const cuando = ini + n.t * q;
        if (osito) S.notaRitmo(cuando, Math.abs(n.t - Math.round(n.t)) < .01, n.d * q);
        S.luego((cuando - ahora()) * 1000, () => { if (n.g) { n.g.classList.add(osito ? 'suena' : 'guia'); setTimeout(() => n.g && n.g.classList.remove('suena', 'guia'), Math.max(160, n.d * q * 1000 - 40)); } });
      });
      await espera((ini - ahora() + notasDe(ej).total * q) * 1000 + 350);
      return ini;
    }

    /* califica: cada nota vale si hubo un toque cerca (y, si es larga, se mantuvo); los toques de más restan desde el segundo */
    function calificar(notas, ini, q) {
      const lat = S.retraso();
      let gap = Infinity;
      for (let k = 1; k < notas.length; k++) gap = Math.min(gap, (notas[k].t - notas[k - 1].t) * q);
      const margen = Math.min(facil ? .28 : s <= 10 ? .22 : s <= 18 ? .19 : .17, gap * .48);
      const usados = new Set();
      let bien = 0, corta = false;
      notas.forEach(n => {
        const te = ini + n.t * q + lat;
        let mejor = -1, dist = Infinity;
        toques.forEach((x, i) => { const dd = Math.abs(x.t - te); if (!usados.has(i) && dd < margen && dd < dist) { dist = dd; mejor = i; } });
        let ok = mejor >= 0;
        if (ok) {
          usados.add(mejor);
          const fin = toques[mejor].r == null ? Infinity : toques[mejor].r;
          if (n.larga && fin - te < n.d * q * .7 - margen) { ok = false; corta = true; }
        }
        if (n.g) n.g.classList.add(ok ? 'bien' : 'mal');
        if (ok) bien++;
      });
      const extras = toques.filter((x, i) => !usados.has(i) && x.t > ini - margen).length;
      return { bien, total: notas.length, puntos: Math.max(0, bien - Math.max(0, extras - 1)), corta };
    }

    let aciertos = 0, intentos = 0;
    for (let i = 0; i < lista.length; i++) {
      const ej = lista[i];
      cuenta.textContent = (i + 1) + ' / ' + lista.length;
      estilo.hidden = !ej.nombre; estilo.textContent = ej.nombre ? '🎶 ' + ej.nombre + (ej.swing ? ' · largo-corto' : '') : '';
      let primera = null;
      for (let vez = 0; vez < 2; vez++) {
        const { notas } = notasDe(ej);
        const q = 60 / ej.tempo / COMPAS[ej.compas].pulso;   // segundos por negra
        const dibujo = dibujar(ej, notas);
        lugar.replaceChildren(dibujo);
        pista.hidden = !notas.some(n => n.larga);
        actual = { q, cerca: t => { let m = null, dd = Infinity; notas.forEach(n => { const x = Math.abs(actual.ini + n.t * q - t); if (x < dd) { dd = x; m = n; } }); return dd < .35 ? m : null; }, ini: 0 };
        // 1) el osito lo toca
        texto.textContent = 'Escucha 👂'; tambor.disabled = true; cont.classList.add('ejemplo');
        await sonar(ej, notas, q, true);
        await espera(500);
        // 2) el alumno
        texto.textContent = '¡Ahora tú! 🥁'; tambor.disabled = false; cont.classList.remove('ejemplo');
        toques = []; oyendo = true;
        const ini = await sonar(ej, notas, q, false);
        oyendo = false; soltar();
        const r = calificar(notas, ini, q);
        if (!primera) primera = r;   // cuenta el primer intento
        const pct = r.puntos / r.total;
        msj.className = 'mensaje ' + (pct >= .65 ? 'bien' : 'mal');
        msj.textContent = r.corta ? 'Mantén presionado en las notas largas ✋' : pct >= 1 ? '¡Perfecto! ⭐' : pct >= .9 ? '¡Muy bien!' : pct >= .65 ? '¡Bien!' : facil ? '¡Sigue así! 🥁' : '¡Otra vez! ✏️';
        pct >= .65 ? S.acierto() : S.error();
        await espera(r.corta ? 2200 : 1600); msj.textContent = '';
        if (pct >= .65 || facil) break;   // con menos de 65 %, una vez más (no cuenta)
      }
      aciertos += primera.puntos; intentos += primera.total;
    }
    limpiar();
    // el servidor recibe hasta 60 por actividad: se guarda la misma proporción
    if (intentos > 60) { aciertos = Math.round(aciertos * 60 / intentos); intentos = 60; }
    // lección 1: como el pulso, nunca baja del 70 % (es su primera lección)
    if (facil) aciertos = Math.max(aciertos, Math.ceil(intentos * .7));
    return { aciertos, intentos };
  }

  /* el plan del 4.º botón: tres rondas, todas de ritmo */
  function plan(base) {
    return [
      { tipo: 'toque', icono: '👏', correr: cont => ronda(cont, base, 'calentar', 2) },
      { tipo: 'toque', icono: '🥁', correr: cont => ronda(cont, base, 'leccion', 3) },
      { tipo: 'toque', icono: '🎷', correr: cont => ronda(cont, base, 'desafio', 2) }
    ];
  }
  return { plan, _nivel: nivel, _ejercicio: ejercicio, _notasDe: notasDe, _ESTILOS: ESTILOS, _dur: dur, COMPAS };
})();
