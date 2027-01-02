/* El bosque de Sprinkloud: pantallas (entrada, camino, práctica, fin, casita, tienda, biblioteca) y el estado del alumno. */
(function () {
  'use strict';
  const S = window.Sonido, A = window.Actividades, Api = window.Api;
  const { el, puff, espera } = A;
  const $ = s => document.querySelector(s);
  let estado = null, etapaVista = 1;

  /* ---------- Día y noche según la hora real ---------- */
  // Siempre de día (4-nov, pedido de la dueña): de noche la app quedaba casi negra y costaba jugar, practicar, ver la tienda y
  // la biblioteca. Los estilos de :root[data-hora="noche"] siguen en app.css por si algún día se vuelve a probar, pero no se usan.
  document.documentElement.dataset.hora = 'dia';
  /* Navidad (25-nov-2026, pedido de la dueña): lo decide js/config.js por la fecha (o ?navidad=1). Su dibujo del osito con
     gorro, chocolate y regalos reemplaza al del bosque en la entrada y arriba del camino. */
  const NAVIDAD = document.documentElement.dataset.temporada === 'navidad';
  /* ---------- Dibujos chiquitos: fogata, malvavisco ---------- */
  const SVG_FOGATA = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<ellipse cx="32" cy="56" rx="22" ry="4" fill="#5E3B22" opacity=".18"/>' +
    '<rect x="12" y="46" width="40" height="8" rx="4" fill="#8A5A35" transform="rotate(-14 32 50)"/>' +
    '<rect x="12" y="46" width="40" height="8" rx="4" fill="#6E4428" transform="rotate(14 32 50)"/>' +
    '<circle class="brasa" cx="26" cy="47" r="3" fill="#E8742A"/><circle class="brasa" cx="36" cy="46" r="2.4" fill="#FFB54A"/>' +
    '<path class="llama" d="M32 8c6 10 14 16 14 26a14 14 0 0 1-28 0c0-6 4-10 6-14 1 5 3 7 5 7-2-7 0-13 3-19z" fill="#E8742A"/>' +
    '<path class="llama dos" d="M32 22c4 6 8 9 8 15a8 8 0 0 1-16 0c0-4 3-7 4-9 1 3 2 4 3 4-1-4 0-7 1-10z" fill="#FFC75A"/>' +
    '</svg>';
  /* Íconos de la barra del camino (16-dic-2026, pedido de la dueña: «mejorar los íconos de los botones del mapa»).
     Dibujos planos con el mismo trazo café oscuro, para que se lean sobre madera, cielo, rosa y ocre. */
  const T_ = 'stroke="#3B2716" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
  const ICONOS = {
    jugar: '<svg viewBox="0 0 40 40" aria-hidden="true">' +
      '<path d="M14 8.6c0-2.3 2.5-3.7 4.4-2.5l15 10.6c1.8 1.2 1.8 3.8 0 5L18.4 32.4c-2 1.3-4.4-.2-4.4-2.5Z" fill="#FFF6E3" ' + T_ + '/></svg>'
  };
  /* 31-dic-2026: los botones del bosque llevan acuarelas (assets/iconos); solo «jugar» sigue siendo un signo */
  const PINTADOS = { casita: 'casita', vestidor: 'vestidor', tienda: 'tienda', biblioteca: 'biblioteca', energia: 'rayo', estrella: 'estrella' };
  const icono = nombre => '<span class="ico">' + (PINTADOS[nombre] ? '<img src="assets/iconos/' + PINTADOS[nombre] + '.webp" alt="" draggable="false">' : ICONOS[nombre]) + '</span>';
  /* La fogata que se mueve sola (llama, brasas y humo). El 31-dic-2026 se probó una pintada, quieta; la dueña: «me gustaba más antes… se movía natural». Se queda esta. */
  const fogata = (estadoFuego, clase) => '<span class="fogata ' + (clase || '') + '" data-estado="' + estadoFuego + '">' + SVG_FOGATA + '<span class="humo"></span><span class="humo"></span><span class="humo"></span></span>';
  const MALVAVISCO = '<img class="malva" src="assets/iconos/malvavisco.webp" alt="" draggable="false">';   // 31-dic-2026: dos malvaviscos tostados en su palito (el cuadrito de antes no se entendía)

  /* ---------- Arte de la tienda y las insignias (dibujos de Gemini cuando existan; mientras, emojis) ---------- */
  const IMAGENES = new Set(window.BOSQUE_ARTE || []);
  const EMOJI = { 'cuadro-osito': '🖼️', guirnalda: '🍂', 'reloj-cuco': '🕰️', cortinas: '🪟', maceta: '🪴', farolito: '🏮', tetera: '🫖', calcetines: '🧦',
    'olla-chocolate': '🍲', sillon: '🛋️', 'atril-violin': '🎻', 'piano-madera': '🎹', 'alfombra-redonda': '🟠', cojines: '🧶', 'alfombra-hojas': '🍁',
    tazas: '☕', 'pastel-miel': '🍰', lampara: '🪔', libros: '📚', 'tarro-miel': '🍯', metronomo: '⏱️', 'mesa-comedor': '🪑', 'frascos-mermelada': '🫙',
    'cama-parches': '🛏️', 'cama-hojas': '🛌', banca: '🪵', columpio: '🎠', 'flores-jardin': '🌷', calabazas: '🎃', 'palitos-malvavisco': '🍡',
    'mapa-lago': '🏞️', 'lago-canoa': '🛶', 'lago-peces': '🐟', 'lago-nenufares-rana': '🐸', 'lago-patitos': '🦆', 'lago-cana-pescar': '🎣', 'lago-cesta-pesca': '🧺',
    'regalo-galletas': '🍪', 'regalo-cacao': '☕', 'regalo-pescado': '🐟', 'regalo-sopa': '🍲',
    'regalo-sandwich': '🥪', 'regalo-limonada': '🍋', 'regalo-pastel': '🍰', 'regalo-sandia': '🍉', 'regalo-te': '🍵', 'regalo-queso': '🧀',
    'regalo-helado': '🍦', 'regalo-zanahoria': '🥕', 'regalo-fresas': '🍓', 'regalo-miel': '🍯', 'regalo-manzana': '🍎',
    'amigo-osito': '🐻', 'amigo-conejo': '🐰', 'amigo-ardilla': '🐿️', 'amigo-zorro': '🦊', 'amigo-erizo': '🦔', 'amigo-raton': '🐭',
    primera: '🌱', racha3: '🔥', racha7: '🪵', racha14: '🌟', racha30: '👑', perfecta: '💯', aciertos100: '🎯', aciertos500: '🏆', dias10: '🍄', dias30: '🌳', compra: '🛍️', casa5: '🏡',
    // los logros del 26-nov-2026
    dias5: '🌿', dias20: '🌲', dias50: '🏕️', dias100: '💎', dias200: '🌈', dias365: '🎂',
    racha21: '⚡', racha50: '🚀', racha100: '🏅', racha200: '🌠', racha365: '☀️',
    aciertos50: '🎵', aciertos1000: '🎶', aciertos2500: '🎹', aciertos5000: '🎻', aciertos10000: '🎼',
    perfectas10: '✨', perfectas25: '💫', perfectas50: '🌟', perfectas100: '🏆',
    etapa2: '2️⃣', etapa3: '3️⃣', etapa4: '4️⃣', etapa5: '5️⃣', etapa6: '6️⃣', etapa7: '7️⃣', guia: '🎓',
    compras5: '🧺', compras15: '🎁', compras30: '👜', mapa1: '🗺️', mejora1: '🔧', mejoras5: '🛠️', casa10: '🪴', casa20: '🏰', ahorro300: '🍬', ahorro1000: '💰',
    amigos: '🐾', preparados5: '🧑‍🍳', regalo1: '🎀', regalos10: '💝',
    madrugador: '🌅', lunes: '📅', finde: '🎉', extra: '➕', volvio: '🤗',
    tnavidad: '🎄', tanionuevo: '🎆', tsanvalentin: '💖', tnino: '🎈', tmadre: '🌷', tpadre: '💙', tmusica: '🎵' };
  function arte(id) { id = String(id).replace(/^trofeo-/, ''); return IMAGENES.has(id) ? el('img', { src: 'assets/arte/' + id + '.webp', alt: '' }) : document.createTextNode(EMOJI[id] || '✨'); }
  /* La casita es una casa de muñecas vista desde arriba (assets/ilustraciones/casa-vacia.webp, cuadrada).
     Cada lugar: [x, y, tamaño] en % de la imagen. Al elegir un cuarto, la cámara se acerca (CUARTOS: centro y zoom). */
  const LUGARES = { 'sala-pared': 'Pared de la sala', 'sala-sillon': 'Sillón', 'sala-alfombra': 'Alfombra', 'sala-musica': 'Rincón de música', 'sala-mesa': 'Comedor',
    'cocina-estufa': 'Estufa', 'cocina-ventana': 'Ventana', 'cocina-mesa': 'Mesita', 'cocina-repisa': 'Repisa',
    'dorm-cama': 'Cama', 'dorm-mesita': 'Mesita de noche', 'dorm-pared': 'Pared del cuarto',
    'jardin-banca': 'Para sentarse', 'jardin-flores': 'Huerto', 'jardin-fogata': 'Fogata' };
  const POS = { 'sala-pared': [19, 40, 8], 'sala-sillon': [30, 53, 13], 'sala-alfombra': [40, 57, 15], 'sala-musica': [35, 46, 11], 'sala-mesa': [44, 55, 12],
    'cocina-estufa': [71, 46, 10], 'cocina-ventana': [78, 42, 7], 'cocina-mesa': [67, 53, 9], 'cocina-repisa': [75, 44, 7],
    'dorm-cama': [55, 37, 11], 'dorm-mesita': [47, 35, 7], 'dorm-pared': [52, 28, 7],
    'jardin-banca': [63, 85, 10], 'jardin-flores': [19, 72, 11], 'jardin-fogata': [76, 80, 8] };
  const CUARTOS = [
    // más cerca desde el 4-nov (pedido de la dueña: la casa más grande para decorar mejor); antes 1, 2, 2,7 y 2,7
    { id: 'todo', nombre: 'Toda la casa', x: 51, y: 52, zoom: 1.3 },
    { id: 'sala', nombre: 'Sala', x: 38, y: 53, zoom: 2.4 },
    { id: 'cocina', nombre: 'Cocina', x: 71, y: 48, zoom: 3.1 },
    { id: 'dorm', nombre: 'Dormitorio', x: 53, y: 35, zoom: 3.1 },
    { id: 'jardin', nombre: 'Jardín', x: 48, y: 68, zoom: 1.6 }   // el huerto (x 19) y la fogata (x 76) tienen que verse a la vez
  ];
  /* los amigos de ahora (los mismos stickers del álbum; 9-dic-2026, antes eran los dibujos viejos de cuento) */
  const RETRATO = id => 'assets/arte/amigo-' + id + '.webp';
  /* 31-dic-2026: los personajes con movimiento (js/muneco.js). El osito va con la ropa que tiene puesta. Si no se pueden
     armar, queda el dibujo de siempre. */
  const ropaPuesta = de => { const e = de || estado, c = (e && e.catalogo) || {}, puesto = (e && e.juego && e.juego.puesto) || {};
    return (c.ranuras || []).map(r => ({ ranura: r, id: puesto[r] })).filter(q => q.id && ROPA_ARTE.has(q.id)).map(q => ({ ranura: q.ranura, src: 'assets/vestidor/' + q.id + '.webp' })); };
  const vivo = (id, clase) => { try { return window.Muneco && window.Muneco.crear(id, { clase, capas: id === 'osito' ? ropaPuesta() : null }); } catch (e) { return null; } };
  /* un retrato que respira y saluda: en los premios, la prueba de nivel y el final de la práctica */
  const retratoVivo = (id, clase, gesto) => { const m = vivo(id); if (!m) return el('div', { class: clase }, el('img', { src: RETRATO(id), alt: '' })); setTimeout(() => m.haz(gesto || 'saluda'), 600); return el('div', { class: clase + ' con-amigo' }, m); };
  /* quién acompaña cada actividad: el osito y los amigos que ya ganó, por turnos. Los acierta/falla de la práctica le llegan
     por animarCompanero (practicar_). */
  let turnoAmigo = 0;
  window.Companero = () => {
    const ids = ['osito'].concat(misAmigos().filter(id => id !== 'osito' && window.Muneco && window.Muneco.tiene(id)));
    const m = vivo(ids[turnoAmigo++ % ids.length]); if (m) { m.piensa(); setTimeout(() => m.haz('saluda'), 500); } return m;   // atento mientras se responde
  };
  const animarCompanero = ok => { const m = document.querySelector('#practica .companero .muneco'); if (m && m.haz) m.haz(ok ? 'celebra' : 'animo'); };
  /* 1-ene-2027: el búho y el ciervo, de los amigos originales de la dueña. El servidor todavía no los conoce: la app los
     suma sola con los días de amistad y los muestra en el mapa, la chimenea, la biblioteca y las prácticas. NO se pegan en la
     casita (el servidor rechazaría todo el guardado). Cuando estén en su lista de personajes, esto deja de hacer falta. */
  const VECINOS = [{ id: 'buho', nombre: 'Búho', dias: 10 }, { id: 'ciervo', nombre: 'Ciervo', dias: 25 }];
  const todosLosAmigos = e => { const c = ((e || estado).catalogo.personajes || []), l = c.slice(); VECINOS.forEach(v => { if (c.some(a => a.id === v.id)) return; const k = l.findIndex(a => a.dias != null && a.dias > v.dias); l.splice(k < 0 ? l.length : k, 0, v); }); return l; };
  const misAmigos = e => { const s = e || estado, j = (s && s.juego) || {}, si = j.personajes || [], p = j.amistad && j.amistad.puntos || 0; if (!s || !s.catalogo) return si.slice(); return todosLosAmigos(s).filter(a => si.includes(a.id) || (VECINOS.includes(a) && p >= a.dias)).map(a => a.id); };
  const primerNombre = n => String(n || '').trim().split(/\s+/)[0];   // el nombre, nunca el apellido

  /* ---------- Pantallas ---------- */
  /* cada pantalla tiene su canción y su ambiente (Sonido.escena); en la práctica, silencio */
  const ESCENA = { entrada: 'mapa', camino: 'mapa', practica: 'practica', fin: 'silencio', casita: 'casita', tienda: 'tienda', logros: 'logros', vestidor: 'tienda', chimenea: 'chimenea' };
  /* 22-dic-2026 (el violín entra al bosque): las notas de los ejercicios, de la prueba de nivel y de los libros suenan con
     el instrumento del alumno. En violín, el dibujo del mástil se baja ya, para que la práctica no lo espere. */
  let vozDe = null;
  function vozDelInstrumento() {
    const ins = estado && estado.instrumento === 'violin' ? 'violin' : 'piano';
    if (ins === vozDe) return;
    vozDe = ins; S.instrumento(ins);
    if (ins === 'violin') new Image().src = 'assets/violin/mastil-h.webp';
  }
  let premiosEnEspera = [];   // medallas que llegaron mientras practicaba (premiosLuego)
  function ir(id) {
    vozDelInstrumento();
    const antes = document.querySelector('.pantalla.activa');
    document.querySelectorAll('.pantalla').forEach(p => p.classList.toggle('activa', p.id === id));
    document.documentElement.classList.toggle('en-casa', !['entrada', 'camino', 'chimenea'].includes(id));   // las tablas de madera (css/casita.css)
    document.documentElement.dataset.pantalla = id;   // la nieve de Navidad no cae sobre la práctica (css)
    /* 15-dic-2026: al salir de la práctica, la actividad que quedó a medias deja de sonar y de programar sonidos */
    if (antes && antes.id === 'practica' && id !== 'practica' && window.Actividades) window.Actividades.cortar();
    S.callar(); S.pagina();
    if (S.pref.musica) S.escena(ESCENA[id] || 'mapa');
    if (id === 'tienda' && (!antes || antes.id !== 'tienda')) { S.campanaPuerta(); S.frase('tienda', 900); }
    if (id === 'logros' && (!antes || antes.id !== 'logros')) S.frase('biblioteca', 500);   // la voz de la dueña, de vez en nunca
    if (id === 'camino' && !ir.saludo) { ir.saludo = true; S.frase('entrada', 900); }      // la primera vez que entra al bosque
    if (id !== 'practica' && id !== 'fin' && premiosEnEspera.length) {   // la medalla que llegó mientras practicaba (premiosLuego); la pantalla final las junta con las suyas
      const lista = premiosEnEspera; premiosEnEspera = [];
      setTimeout(() => premiosLuego(lista), 2200);
    }
  }
  /* pone los hijos en un elemento y descarta los que no van (null, false): sin esto, el navegador escribe «null» en la
     pantalla (lo vio la dueña el 30-oct en la entrada). Todas las pantallas se llenan con esta función. */
  const llenar = (nodo, ...hijos) => nodo.replaceChildren(...hijos.flat().filter(h => h != null && h !== false));
  /* Mientras carga (pedido de la dueña, 3-nov): el osito «carga» algo de la casita, con frases que cambian, para que no se
     sienta la espera. Si ya existe el dibujo del osito con la carretilla de flores (assets/arte/osito-carretilla.webp), va
     ese; si no, el osito con una cosita de la casita que cambia con cada frase. Con movimiento reducido, quieto. */
  const FRASES_ESPERA = ['Afinando el violín…', 'Juntando malvaviscos…', 'Avivando la fogata…', 'Barriendo la casita…',
    'Despertando a los amigos del bosque…', 'Buscando las partituras…', 'Casi listo, un compás más…'];
  function esperando(primera) {
    const arte = window.BOSQUE_ARTE || [], carretilla = true;   // ya está el dibujo del osito con la carretilla (3-nov): va siempre
    const cosas = arte.filter(id => !/^(aciertos|dias|racha|primera|perfecta|compra|casa5|osito)/.test(id));
    const cosa = carretilla || !cosas.length ? null : el('img', { class: 'espera-cosa', src: 'assets/arte/' + cosas[Math.floor(Math.random() * cosas.length)] + '.webp', alt: '' });
    const frase = el('p', { class: 'espera-frase', text: primera || FRASES_ESPERA[0] });
    const caja = el('div', { class: 'espera', role: 'status' },
      el('div', { class: 'espera-escena', 'aria-hidden': 'true' },
        el('img', { class: 'espera-osito' + (carretilla ? ' carretilla' : ''), src: 'assets/osito-cargando.webp', alt: '' }), cosa),
      frase);
    let i = 0;
    const reloj = setInterval(() => {
      if (!caja.isConnected) { clearInterval(reloj); return; }
      i = (i + 1) % FRASES_ESPERA.length;
      frase.textContent = FRASES_ESPERA[i];
      frase.classList.remove('cambia'); void frase.offsetWidth; frase.classList.add('cambia');
      if (cosa && cosas.length > 1) cosa.src = 'assets/arte/' + cosas[(cosas.indexOf(cosa.src.split('/').pop().replace('.webp', '')) + 1) % cosas.length] + '.webp';
    }, 1800);
    return caja;
  }
  function aviso(texto) {
    const a = $('#aviso'); a.textContent = texto || 'Algo no salió bien. Intenta otra vez.'; a.classList.add('ver');
    clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ver'), 2600);
  }
  function fichas() {
    const j = estado.juego;
    return el('div', { class: 'barra' },
      /* 19-dic-2026: la racha es un botón: abre la chimenea */
      el('button', { class: 'ficha ficha-boton', type: 'button', title: 'Días de racha', 'aria-label': 'Racha: ' + j.racha + (j.racha === 1 ? ' día' : ' días'), html: fogata(j.fogata) + '<span class="num">' + j.racha + '</span>', onclick: () => { S.toque(); chimenea(); } }),
      el('span', { class: 'ficha', title: 'Malvaviscos', html: MALVAVISCO + '<span class="num">' + j.malvaviscos + '</span>' }),
      j.energia ? el('span', { class: 'ficha energia' + (j.energia.queda ? '' : ' vacia'), title: 'Energía de hoy', html: '<span class="rayo" aria-hidden="true">⚡</span><span class="num">' + j.energia.queda + '</span>' }) : null,
      estado.libre && !estado.libre.gratis ? el('button', { class: 'btn-icono club-btn', type: 'button', 'aria-label': 'Club musical Sprinkloud', title: 'Club musical Sprinkloud', text: '⭐', onclick: () => { S.toque(); club(); } }) : null,
      el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Música', text: S.pref.musica ? '🎵' : '🔇', onclick: e => { const on = S.alternarMusica(); e.currentTarget.textContent = on ? '🎵' : '🔇'; } }));
  }

  /* ---------- Entrada: el bosque vivo (31-dic-2026) ----------
     La dueña: la portada de antes era «desproporcionada, poco profesional, poco inmersiva, no invita a quedarse, el botón es muy
     largo»; de las tres opciones, «escoge la que más te gusta y queda con el estilo». Es el mismo mapa del camino a pantalla
     llena: primero el dibujo quieto con el osito (js/muneco.js), que sale al instante; cuando carga el relieve, lo reemplaza.
     Al tocar «Entrar» la cámara avanza y el camino sigue desde ahí con el mismo lienzo. */
  const ROPA_VISTA = 'bosque-ropa-vista';   // la ropa de la última vez, para que el osito no cambie de ropa delante del alumno
  function escenaEntrada(p, pedido, ...abajo) {
    let ropa = [{ ranura: 'cuello', src: 'assets/vestidor/bufanda.webp' }], rel = null, vivo_ = true;
    try { ropa = JSON.parse(localStorage.getItem(ROPA_VISTA)) || ropa; } catch (e) { }
    const mapa = el('img', { class: 'entrada-mapa', src: 'assets/tapiz/mapa-ancho-' + (NAVIDAD ? 'invierno' : 'primavera') + '.webp', alt: '' });
    let oso = null; try { oso = window.Muneco.crear('osito', { clase: 'entrada-osito', capas: ropa }); } catch (e) { }
    llenar(p, mapa, oso, el('div', { class: 'entrada-cielo', 'aria-hidden': 'true' }),
      el('div', { class: 'entrada-titulo' }, el('h1', { html: 'El bosque<span>de Sprinkloud</span>' }), Api.libre ? el('p', { class: 'lema', text: 'Aprende teoría musical jugando, unos minutos cada día' }) : null),
      el('div', { class: 'entrada-abajo' }, ...abajo));
    p.classList.remove('entrando', 'con-relieve');
    /* el mapa es cuadrado: cubre la ventana, y el osito queda parado en el camino */
    const G = {};
    const medir = () => {
      const W = p.clientWidth || innerWidth, H = p.clientHeight || innerHeight, ancha = W > H, ih = Math.max(H * 1.06, W * 1.02);
      Object.assign(G, { W, H, ih, il: (W - ih) / 2, it: (H - ih) * (ancha ? .72 : .6), fx: W * .5, fy: H * .82, ox: W * (ancha ? .5 : .46), oy: H * .80, alto: H * (ancha ? .4 : .33) });
      mapa.style.cssText = `left:${G.il}px;top:${G.it}px;width:${ih}px;height:${ih}px`;
      if (oso) oso.style.cssText += `;left:${G.ox}px;top:${G.oy - G.alto}px;height:${G.alto}px`;
      if (rel) rel.colocar({ W, H, il: G.il, it: G.it, ih, fx: G.fx, fy: G.fy });
    };
    const alCambiar = () => { if (!vivo_) { removeEventListener('resize', alCambiar); return; } medir(); };
    addEventListener('resize', alCambiar); medir(); requestAnimationFrame(medir);
    if (oso) setTimeout(() => oso.haz('saluda'), 700);
    const saludos = setInterval(() => { if (!vivo_) { clearInterval(saludos); return; } if (document.hidden) return; if (rel) rel.saluda(); else if (oso) oso.haz('saluda'); }, 7000);
    const suyo = pedido ? pedido.then(e => { ropa = ropaPuesta(e); try { localStorage.setItem(ROPA_VISTA, JSON.stringify(ropa)); } catch (x) { } if (vivo_ && oso) oso.vestir(ropa).catch(() => { }); return e; }).catch(() => null) : Promise.resolve(null);
    /* el relieve se baja después de la portada y de los datos del alumno, sin estorbarles (como mucho espera 1,5 s) */
    if (relievePuede()) Promise.race([suyo, new Promise(r => setTimeout(r, 1500))]).then(() => new Promise(r => setTimeout(r, 150))).then(pedirRelieve).then(async x => {
      if (!x) return; const e = await suyo;
      if (!vivo_ || !p.classList.contains('activa')) return;
      await x.vestir(ropa).catch(() => { });
      if (!vivo_ || p.classList.contains('entrando')) return;
      rel = x; mapa.after(x.lienzo); x.camina(false);
      const suyos = (e ? misAmigos(e) : []).filter(id => id !== 'osito' && id !== 'erizo' && id !== 'raton' && id !== 'buho' && !(G.W > G.H && (id === 'ardilla' || id === 'ciervo')));   // los que quedarían detrás del osito o del título, no
      x.amigos(suyos, []);
      x.alPintar = () => { if (vivo_) x.osito(G.ox, G.oy, G.alto, true); };
      x.alApagar = por => { if (por === 'lento' || por === 'contexto') { try { localStorage.setItem('bosque-relieve-lento', String(Date.now())); } catch (z) { } } relieve = null; relieveCarga = Promise.resolve(null); rel = null; p.classList.remove('con-relieve'); };
      medir(); x.osito(G.ox, G.oy, G.alto, true);
      requestAnimationFrame(() => requestAnimationFrame(() => { p.classList.add('con-relieve'); setTimeout(() => { if (rel) rel.saluda(); }, 700); }));
    });
    p.onpointermove = ev => { if (rel && vivo_ && ev.pointerType === 'mouse') rel.raton(ev.clientX, ev.clientY); };
    p.onpointerdown = ev => { if (!vivo_ || ev.target.closest('button, .entrada-abajo')) return; if (rel) rel.tocar(ev.clientX, ev.clientY); else if (oso) oso.haz('saluda'); };
    let cuadro = 0;
    return {
      entrar() {
        p.classList.add('entrando'); if (quieto()) return Promise.resolve();
        if (oso && !rel) oso.haz('celebra');
        const r = rel, t0 = performance.now(), D = 1350;
        return new Promise(ya => { (function va(t) { const k = Math.min(1, Math.max(0, (t - t0) / D)), q = k * k * (3 - 2 * k); if (r) r.volar(q * 2.6); if (k < 1 && vivo_) cuadro = requestAnimationFrame(va); else ya(); })(t0); setTimeout(ya, D + 400); });
      },
      demora() { p.classList.add('demora'); },
      volver() { cancelAnimationFrame(cuadro); p.classList.remove('entrando', 'demora'); if (rel) rel.volar(0); },
      soltar() { vivo_ = false; cancelAnimationFrame(cuadro); if (rel) rel.volar(0); }
    };
  }

  /* ---------- Entrada ---------- */
  function entrada() {
    const p = $('#entrada');
    if (!Api.tieneClave()) {
      escenaEntrada(p, null, el('p', { class: 'entrada-nota', text: 'Para entrar, abre el enlace que te mandó tu maestro por WhatsApp.' }));
      ir('entrada'); return;
    }
    /* 12-nov-2026 (la app tardaba muchísimo): el bosque se empieza a pedir apenas se abre la página, mientras el alumno
       mira la portada; al tocar «Entrar» casi siempre ya llegó. Si ese pedido falló, se vuelve a pedir. */
    let pedido = Api.cargar();
    pedido.catch(() => { });
    window.Avisos.iniciar();   // 16-dic-2026: el service worker de los avisos (y, si ya dio permiso, su suscripción al día)
    let escena = null;
    const ENTRAR = 'Entrar<span class="solo-lector"> al bosque</span>';
    const boton = puff(ENTRAR, 'grande ocre', async () => {
      S.despertar();
      boton.disabled = true; boton.querySelector('.cara').textContent = 'Abriendo…';
      const vuelo = escena.entrar();   // la cámara avanza por el camino mientras llega su bosque
      let espera = null; const reloj = setTimeout(() => { espera = el('div', { class: 'entrada-espera' }, esperando('Despertando a los amigos del bosque…')); boton.after(espera); escena.demora(); }, 1900);
      try {
        try { estado = await pedido; } catch (e) { pedido = Api.cargar(); estado = await pedido; }
        await vuelo; clearTimeout(reloj); escena.soltar();
        etapaVista = estado.leccion ? estado.leccion.etapa : 6;
        // 22-dic-2026: quien no es alumno del club escoge su instrumento antes de la prueba de nivel
        estado.encuesta ? (estado.elige ? elegirInstrumento(() => encuesta()) : encuesta()) : camino();
        // ex alumno o app vencida: al entrar, una vez, le cuenta que su avance sigue guardado y cómo volver a todo
        if (estado.libre && estado.libre.motivo && !estado.encuesta) setTimeout(() => club(), 900);
        /* Android: una vez al día revisa las compras de Google Play de este celular (renovaciones, una compra hecha en
           otro celular o que no se pudo anotar). Los alumnos del club y los ex alumnos no compran aquí. */
        if (Api.compra.posible() && (Api.libre || estado.plan || (estado.libre && estado.libre.motivo !== 'exalumno')))
          Api.compra.restaurar(false, !!estado.plan).catch(() => { });
      }
      catch (e) { clearTimeout(reloj); if (espera) espera.remove(); escena.volver(); boton.disabled = false; boton.querySelector('.cara').innerHTML = ENTRAR; aviso(e.message || 'No se pudo abrir. Revisa tu internet.'); }
    });
    escena = escenaEntrada(p, pedido, boton,
      Api.libre && !Api.demo && window.BOSQUE_GOOGLE_ID ? el('button', { class: 'enlace-texto', type: 'button', text: '¿Ya guardaste tu progreso? Entra con Google', onclick: () => { S.toque(); cuenta(true); } }) : null);
    ir('entrada');
  }

  /* ---------- Elegir el instrumento (22-dic-2026; la dueña: una sola app donde se elige piano o violín, «como en Duolingo»).
     Quien no es alumno del club (estado.elige) escoge al entrar la primera vez, antes de la prueba de nivel; después lo
     cambia en la biblioteca. Con el instrumento cambian su libro, su camino, sus prácticas y cómo suenan las notas.
     El alumno del club lleva el de sus clases y no ve esto. ---------- */
  async function cambiarInstrumento(ins) {
    const r = await Api.instrumento(ins);
    estado = r.estado; pasoVisto = null;   // otro camino: el bosque no «da el paso» desde el botón del otro instrumento
  }
  function elegirInstrumento(seguir) {
    const p = $('#practica');
    let ocupado = false;
    const carta = (ins, nombre, img) => {
      const b = el('button', { class: 'instrumento-carta', type: 'button', onclick: async () => {
        if (ocupado) return; ocupado = true; S.toque(); b.classList.add('elegida'); b.setAttribute('aria-busy', 'true');
        try { await cambiarInstrumento(ins); seguir(); }
        catch (e) { ocupado = false; b.classList.remove('elegida'); b.removeAttribute('aria-busy'); aviso(e.message || 'No se pudo guardar. Revisa tu internet.'); }
      } }, el('img', { src: 'assets/arte/' + img + '.webp', alt: '' }), el('span', { text: nombre }));
      return b;
    };
    llenar(p, el('div', { class: 'elegir-instrumento' },
      retratoVivo('osito', 'elegir-osito', 'saluda'),
      el('h1', { class: 'aparece d1', text: '¿Qué instrumento tocas?' }),
      el('div', { class: 'instrumentos aparece d2' }, carta('piano', 'Piano', 'piano-madera'), carta('violin', 'Violín', 'atril-violin'))));
    ir('practica');
  }

  /* ---------- La prueba de nivel (30-oct; más justa desde el 4-nov): al entrar la primera vez, y desde la biblioteca para
     subir de nivel (repetir). Las reglas están en js/encuesta.js: un toque equivocado no decide el nivel. ---------- */
  const PCT_PASAR = 65;   // el porcentaje para pasar de lección (26-dic-2026; antes 70, y hasta el 17-nov-2026, 80). El mismo de js/api.js y del servidor (PARA_PASAR)
  const PAUSA_ENCUESTA = 600;   // ms sin poder responder al aparecer cada pregunta: el toque de la anterior no cuenta aquí
  function encuesta(repetir) {
    const p = $('#practica'), E = window.Encuesta;
    const escenario = el('div', { class: 'escenario encuesta' });
    const respuestas = [];
    /* subir de nivel: solo las preguntas de la etapa en la que va; si la aprueba, pasa a la siguiente (25-nov-2026) */
    const etapaHoy = repetir && estado.leccion ? estado.leccion.etapa : null;
    const preguntas = E.armar(etapaHoy);
    llenar(p, escenario);
    ir('practica');
    llenar(escenario,
      retratoVivo('osito', 'retrato-encuesta'),
      el('h1', { text: repetir ? '¿Listo para subir de nivel? 🎵' : 'Antes de empezar, una prueba cortita 🎵' }),
      el('p', { class: 'mano', text: repetir
        ? 'Contesta con calma. Si te va bien, subes de nivel; si no, sigues en tu lección y la puedes repetir en ' + ((estado.prueba && estado.prueba.dias) || 7) + ' días.'
        : 'Contesta lo que sepas. Si no sabes, toca «' + E.NO_SE + '». Un error no decide tu nivel: así empiezas en tu lección justa.' }),
      el('div', { class: 'acciones-encuesta' },
        puff(repetir ? 'Empezar' : 'Empezar la prueba', 'grande ocre', () => preguntar(0)),
        repetir ? puff('Ahora no', 'papel', () => logros()) : puff('Empezar desde la lección 1', 'papel', () => terminar(1))));
    function preguntar(i) {
      const q = preguntas[i];
      const puntos = el('div', { class: 'puntos-encuesta', 'aria-label': 'Pregunta ' + (i + 1) + ' de ' + preguntas.length }, preguntas.map((_, k) => el('i', { class: k < i ? 'hecho' : k === i ? 'ahora' : '' })));
      const dibujo = q.pentagrama ? el('div', { class: 'pentagrama-encuesta' }) : null;
      const escuchar = q.sonido ? puff('🔊 Escuchar', 'cielo', () => { S.despertar(); S.callar(); S.nota(q.sonido[0], .7); S.luego(800, () => S.nota(q.sonido[1], .7)); }) : null;
      const listaDesde = Date.now() + PAUSA_ENCUESTA;
      let hecha = false;
      const responder = op => {
        if (hecha || Date.now() < listaDesde) return;   // un toque doble o muy rápido no responde por error
        hecha = true;
        S.callar();
        const bien = op === q.correcta;
        if (bien) S.acierto(); else if (op !== E.NO_SE) S.error();
        respuestas.push({ etapa: q.etapa, bien });
        const r = E.evaluar(preguntas, respuestas);
        if (r.siguiente >= 0) setTimeout(() => preguntar(r.siguiente), 250);
        else terminar(E.semanaDe(r.etapa), r);
      };
      const opciones = el('div', { class: 'respuestas-encuesta espera' }, E.mezclar(q.opciones).map(op => puff(op, 'papel', () => responder(op))));
      escenario.classList.add('preguntando');
      llenar(escenario, puntos, el('div', { class: 'pregunta-centro' }, el('h2', { class: 'pregunta-encuesta', text: q.texto }), dibujo, escuchar), opciones,
        el('button', { class: 'enlace-texto', type: 'button', text: E.NO_SE, onclick: () => responder(E.NO_SE) }));
      setTimeout(() => opciones.classList.remove('espera'), PAUSA_ENCUESTA);
      if (dibujo) E.pentagrama(dibujo, q.pentagrama);
      if (q.sonido) setTimeout(() => escuchar.click(), 350);
    }
    async function terminar(semana, resultado) {
      escenario.classList.remove('preguntando');
      llenar(escenario, esperando('Buscando tu lección…'));
      try {
        const r = await Api.nivel(semana);
        estado = r.estado; etapaVista = estado.leccion ? estado.leccion.etapa : 1;
        const l = estado.leccion, subio = !r.repetida || r.subio;
        const cuenta = resultado ? 'Contestaste bien ' + resultado.bien + ' de ' + resultado.total + '. ' : '';
        llenar(escenario,
          retratoVivo('osito', 'retrato-encuesta'),
          el('h1', { text: !r.repetida ? '¡Listo! 🎉' : subio ? '¡Subiste de nivel! 🎉' : '¡Buen intento! 🌱' }),
          el('p', { class: 'mano', text: cuenta + (!r.repetida ? 'Empiezas en la ' + l.nivel + ': ' + l.tema + '.'
            : subio ? 'Ahora vas en la ' + l.nivel + ': ' + l.tema + '.'
            : 'Sigues en la ' + l.nivel + ': ' + l.tema + '. Practica un poco más y vuelve a intentarlo en ' + ((estado.prueba && estado.prueba.dias) || 7) + ' días.') }),
          el('div', { class: 'acciones-encuesta' }, puff('🌲 Ir al bosque', 'grande', () => camino())));
        if (subio) { S.festejo(); S.frase('nivel', 1200); } else if (r.repetida) S.frase('animo', 700);
      } catch (e) {
        aviso(e.message || 'No se pudo guardar. Revisa tu internet.');
        llenar(escenario, el('div', { class: 'acciones-encuesta' }, puff('Intentar otra vez', 'ocre', () => terminar(semana, resultado)),
          repetir ? puff('Volver a la biblioteca', 'papel', () => logros()) : null));
      }
    }
  }

  /* ---------- Reportar un error o un reclamo (30-oct): llega a la hoja «Reportes» del sistema ---------- */
  const TIPOS_REPORTE = ['Error en un ejercicio', 'La app no funciona', 'Reclamo', 'Idea'];
  function reportar(contexto) { adulto(() => escribirReporte(contexto)); }   // en Android, antes pasa un adulto (17-dic-2026)
  function escribirReporte(contexto) {
    contexto = contexto || {};
    let tipo = contexto.actividad ? TIPOS_REPORTE[0] : '', cerrar;
    const chips = el('div', { class: 'pestanas tipos-reporte', role: 'group', 'aria-label': 'Qué pasó' }, TIPOS_REPORTE.map(t => el('button', {
      class: 'pestana', type: 'button', 'aria-pressed': String(t === tipo), text: t,
      onclick: e => { S.toque(); tipo = t; chips.querySelectorAll('.pestana').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); }
    })));
    const texto = el('textarea', { class: 'reporte-texto', rows: '4', maxlength: '1000', 'aria-label': 'Cuéntanos qué pasó', placeholder: 'Cuéntanos qué pasó o qué te gustaría…' });
    const enviar = puff('Enviar', 'ocre', async () => {
      if (!tipo) { aviso('Elige qué pasó 👆'); return; }
      if (texto.value.trim().length < 3) { aviso('Cuéntanos un poquito qué pasó ✏️'); texto.focus(); return; }
      enviar.disabled = true;
      try {
        const l = estado && estado.leccion;
        await Api.reporte({ tipo, mensaje: texto.value, contexto: { leccion: l ? l.nivel : '', actividad: contexto.actividad || '', pantalla: contexto.pantalla || '', dispositivo: navigator.userAgent } });
        cerrar(); aviso('¡Gracias! Ya nos llegó tu mensaje 💛');
      } catch (e) { enviar.disabled = false; aviso(e.message || 'No se pudo enviar. Revisa tu internet.'); }
    });
    cerrar = cajon(el('div', { class: 'premio club reporte' },
      el('h2', { text: 'Cuéntanos qué pasó 💬' }),
      el('p', { text: 'Lo leemos para mejorar la app.' }),
      chips, texto,
      el('div', { class: 'acciones' }, enviar, puff('Cancelar', 'papel', () => cerrar()))));
  }

  /* ---------- El camino ---------- */
  function camino() {
    const p = $('#camino'), l = estado.leccion, j = estado.juego;
    precargarAlbum();
    const lb = estado.libre, sinEnergia = j.energia && !j.energia.queda;
    /* 23-dic-2026, la dueña: «quita el cuadro de arriba donde sale el osito, para que el mapa ocupe todo el espacio y así
       los círculos esponjosos no quedan tan apretados». Se fue la ilustración; el saludo lo dice ahora el osito del tapiz,
       en una burbujita al entrar (la dueña: «el osito puede decir hola…»). */
    const saludo = !l ? '¡Terminaste toda la guía! 🎉'
      : lb && lb.completa ? (lb.gratis ? '¡Terminaste toda la guía! 🎉' : '¡Terminaste la versión libre! 🎉')
      : sinEnergia ? '¡Se acabó tu energía! Vuelve mañana ⚡'
      : j.hoy.terminada ? '¡Ya practicaste hoy! 🌙'   // 2-dic-2026: «Practicar más» también cuenta para pasar de lección
      : (primerNombre(estado.alumno) ? '¡Hola, ' + primerNombre(estado.alumno) + '!' : '¡Hola!');   // 26-nov-2026: solo el nombre
    const practicar = puff(icono(sinEnergia ? 'energia' : j.hoy.terminada ? 'estrella' : 'jugar'), 'grande ' + (j.hoy.terminada || sinEnergia ? '' : 'ocre respira'),
      () => lb && lb.completa ? club('completa') : practicar_(estado.leccion.semana));
    practicar.setAttribute('aria-label', j.hoy.terminada ? 'Practicar más' : 'Practicar');
    if (!l) practicar.disabled = true;
    /* solo los dibujos, sin palabras (pedido de la dueña, 29-oct); el nombre queda para los lectores de pantalla */
    const conNombre = (b, nombre) => { b.setAttribute('aria-label', nombre); b.title = nombre; return b; };
    const nav = el('div', { class: 'nav' },
      conNombre(puff(icono('casita'), 'madera', () => casita()), 'Mi casita'),
      conNombre(puff(icono('vestidor'), 'cielo', () => vestidor()), 'Vestidor'),   // 26-nov-2026: el vestidor del osito
      practicar,
      conNombre(puff(icono('tienda'), 'rosa', () => tienda()), 'Tienda'),
      conNombre(puff(icono('biblioteca'), 'cielo', () => logros()), 'Biblioteca'));
    const reporte = el('button', { class: 'enlace-texto reportar', type: 'button', text: '💬 Reportar un error o reclamo', onclick: () => { S.toque(); reportar({ pantalla: 'camino' }); } });
    /* 23-dic-2026, la dueña: «que todos los botones estén dentro del tapiz para que no parezca algo sobrepuesto, sino que
       todo se vea muy profesional y con buen terminado». Las fichas van arriba y la barra abajo, dentro de la costura. */
    const mapa = tapiz(saludo, fichas(), el('div', { class: 'tapiz-abajo tapiz-hud' }, nav, reporte));
    llenar(p, window.Avisos.cajaFijar(), mapa);   // 16-dic-2026: el cuadro para fijar la app
    ir('camino');
    mapa.empezar();   // ya en pantalla: mide el tapiz y lo dibuja (y da el paso animado si viene de lograr una práctica)
  }
  const NOMBRES_ETAPA = ['Cuerpo y pulso', 'Primeras lecturas', 'Lectura y ritmo', 'Intervalos, escalas y acordes', 'Tonalidad: reposo, mayor y menor', 'Músico completo', 'Los modos griegos'];
  const ZONAS = ['#E1E6CF', '#DCE5E8', '#F1E0BC', '#E6DDEB', '#F3DED8', '#DDE8D6', '#E8E0F0'];   // la 7, los modos (29-oct)

  /* ---------- El tapiz del bosque (22-dic-2026, pedido de la dueña) ----------
     «Que el mapa fuera como un tapiz de bosque de pino con un pequeñito camino hacia el horizonte, donde los botones
     esponjosos van dibujando el caminito; como el bosque es un tapiz, los botones se van deslizando hacia adelante para
     avanzar a la siguiente: así parecerá que nos movemos en un bosque.» Y: 3 botones por lección, para que el alumno
     interiorice cada lección sin sentir que se estanca (cada botón es una práctica con 70 %: PRACTICAS_PARA_PASAR).
     El camino se ve en perspectiva: el botón de ahora adelante y abajo, con el osito al lado; los siguientes se alejan hacia
     el horizonte. Todo lo del bosque (botones, pinos, hongos, el osito) vive en una cinta: «pos» dice qué botón está
     adelante. Al lograr una práctica, el botón se vuelve estrella y la cinta corre un paso hacia el que mira, como si
     caminara. El dibujo del camino no se mueve: los botones corren sobre él.
     Se recorre arrastrando (hacia abajo = avanzar, como quien jala el tapiz), con la rueda, con ↑ ↓ y con ◀ ▶ (etapas). */
  let pasoVisto = null;   // el botón de hoy la última vez que se dibujó el camino: al volver de lograr una práctica, el bosque da el paso
  const R_TAPIZ = 0.74;   // cuánto se achica cada botón hacia el horizonte (el máximo: ver geo.R en medir())
  const azar = k => { const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };   // siempre el mismo bosque
  /* las curvas de app.css (--ease-in-out para el paso, --ease-out para soltar o saltar), para mover la cinta cuadro a cuadro */
  function curva(x1, y1, x2, y2) {
    const b = (t, a, c) => 3 * a * t * (1 - t) * (1 - t) + 3 * c * t * t * (1 - t) + t * t * t;
    return x => { let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (b(m, x1, x2) < x) lo = m; else hi = m; } return b((lo + hi) / 2, y1, y2); };
  }
  const CURVA_PASO = curva(0.77, 0, 0.175, 1), CURVA_SALIDA = curva(0.23, 1, 0.32, 1);

  /* Las escenas pintadas del tapiz (23-dic-2026, dibujos de la dueña: «las ilustraciones se ven demasiado sencillas»):
     el sendero nevado en Navidad y el sendero soleado el resto del año. «camino» es el centro del caminito medido sobre
     el dibujo: [alto en % desde arriba, centro en % del ancho], de abajo hacia el horizonte; el último alto es el horizonte.
     Los botones van sobre ese caminito. Si el dibujo no carga, vuelve el tapiz dibujado (dibujoFondo). */
  /* 23-dic-2026 (tarde), la dueña: «el tapiz que ahora usamos… no me gusta porque las imágenes no van con nuestro estilo,
     te dejé 2 nuevas… una para primavera y otra para invierno». Las dos tienen el mismo sendero (864 × 1152, una sola
     medida: Gemini no da más). Las de la mañana (nieve, sol) quedan para comparar con ?escena=nieve|sol. */
  /* 23-dic-2026 (noche), la dueña: el mapa «estilo watercolor, pintado a mano, cozy classic book, super cute como la imagen
     del bosque base», como el mapa de un juego que sube en curvas. Gemini (Libro_Sprinkloud, etapa 28) pintó dos y ella
     eligió la B («ponle el B para no complicarnos»): mapa-primavera (756 × 1344, vista de pájaro, el sendero cruza un
     puentecito) y mapa-invierno (la misma con nieve, mismo sendero). «centro»: qué parte del ancho del dibujo queda en el
     medio de la pantalla. «sinPinos»: el mapa ya trae sus árboles; los pinos de la cinta tapaban sus cositas. */
  const CAMINO_MAPA = [[100, 48], [95, 48], [90, 52], [85, 50], [80, 46], [77, 42], [75, 38], [72, 34.5], [69, 38], [66, 46], [63, 55],
    [60, 61], [57, 63.5], [54, 63], [51, 59], [48.5, 54], [46.5, 46], [44.5, 37], [42, 30], [39.5, 27.5], [37, 30], [35, 36], [33, 44],
    [31, 51], [29, 55], [27, 54.5], [25, 51.5], [23, 48], [21, 46], [19.5, 46]];
  /* 23-dic-2026, noche, la dueña: en la computadora, sin «esa parte difuminada, porque la verdad queda feo». El mismo mapa
     en CUADRADO (Gemini pintó solo los lados, @ampliar): su centro es el mapa del celular, así el camino es el mismo, corrido
     al centro (el mapa del celular empieza en x = 294 de 1344 y mide 756). Se usa cuando el tapiz es ancho (W/H > 0,75). */
  const caminoAncho = c => c.map(([y, x]) => [y, +((294 + x / 100 * 756) / 1344 * 100).toFixed(2)]);
  const MAPA_ANCHO = { ancho: 1024, alto: 1024, anchos: [1024], centro: 0.5, sinPinos: true, camino: caminoAncho(CAMINO_MAPA) };
  const ESCENAS_TAPIZ = {
    mapa: { img: 'assets/tapiz/mapa-primavera', ancho: 756, alto: 1344, anchos: [756], centro: 0.5, sinPinos: true, camino: CAMINO_MAPA,
      ancha: Object.assign({ img: 'assets/tapiz/mapa-ancho-primavera' }, MAPA_ANCHO) },
    'mapa-invierno': { img: 'assets/tapiz/mapa-invierno', ancho: 756, alto: 1344, anchos: [756], centro: 0.5, sinPinos: true, camino: CAMINO_MAPA,
      ancha: Object.assign({ img: 'assets/tapiz/mapa-ancho-invierno' }, MAPA_ANCHO) }
    /* 28-dic-2026, la dueña: «bórralo de una vez»: se borraron los senderos descartados (primavera, invierno, nieve,
       sol) y sus pinos. Solo queda el mapa B. */
  };
  const ESCENA_TAPIZ = ESCENAS_TAPIZ[(location.search.match(/[?&]escena=([\w-]+)/) || [])[1]] || ESCENAS_TAPIZ[NAVIDAD ? 'mapa-invierno' : 'mapa'];   // 23-dic-2026: el mapa B (la dueña: «pon el B»)
  let sinEscena = false;   // el dibujo no cargó: el tapiz de antes
  const centroCamino = (esc, yPct) => {   // el centro del caminito (en % del ancho) a ese alto del dibujo
    const c = esc.camino;
    if (yPct >= c[0][0]) return c[0][1];
    for (let i = 1; i < c.length; i++) if (yPct >= c[i][0]) { const [y0, x0] = c[i - 1], [y1, x1] = c[i]; return x0 + (x1 - x0) * (y0 - yPct) / (y0 - y1); }
    return c[c.length - 1][1];
  };

  /* los botones de todo el camino: n por lección (n = las prácticas que pide para pasar). En la lección de ahora, los que
     ya logró son estrellas, el siguiente es el de hoy y los demás esperan. */
  function pasosDelCamino() {
    const a = estado.avance || {}, n = a.necesita || 4, hechos = Math.min(n, a.dias || 0), pasos = [];
    const notas = estado.juego.botones || {};
    estado.camino.forEach(c => {
      for (let k = 0; k < n; k++) {
        const tipo = c.premium ? 'premium' : c.estado === 'hecha' ? 'hecho' : c.estado === 'futura' ? 'futura' : k < hechos ? 'hecho' : k === hechos ? 'actual' : 'pendiente';
        pasos.push({ c, k, n, tipo, color: tipo === 'hecho' ? colorNota((notas[String(c.semana)] || [])[k]) : '' });
      }
    });
    return pasos;
  }
  /* 26-dic-2026 (la dueña): el botón logrado se queda con su figurita y toma el color de su nota: 100 % morado, 90 % o más
     dorado, 75 % o más plateado y 65 % o más verde (con 65 % ya pasa). Sin nota guardada (lo logrado antes), verde. */
  const colorNota = p => p >= 100 ? 'morado' : p >= 90 ? 'oro' : p >= 75 ? 'plata' : 'verde';
  /* la figurita de cada botón: el número de la lección en el primero, ♪ en el 2.º y el 3.º, y 🥁 en el 4.º, la práctica de
     ritmo (js/toque.js) */
  const RITMO_BOTON = 3;
  const caraBoton = p => p.tipo === 'premium' ? '🔒' : p.k === RITMO_BOTON ? '🥁' : p.k === 0 || p.tipo === 'actual' ? String(p.c.leccion) : '♪';

  /* ---------- El mapa en relieve (31-dic-2026, pedido de la dueña) ----------
     «En el mapa principal de la app algo más inmersivo, como con relieve, los animalitos que respiran o hacen gestos.»
     js/relieve.js dibuja la misma acuarela con volumen y se pone encima del dibujo quieto cuando termina de cargar. Los
     botones, el orden y las reglas del camino no cambian: solo se apoyan en ese suelo. Si el celular no puede (sin WebGL,
     poca memoria, ahorro de datos, movimiento reducido o demasiado lento), queda el dibujo quieto de siempre.
     ?relieve=0 lo quita y ?relieve=1 lo deja fijo (para las pruebas). Un celular que fue lento se recuerda 14 días. */
  const RELIEVE_PEDIDO = (location.search.match(/[?&]relieve=(\d)/) || [])[1];
  let relieve = null, relieveCarga = null;
  function relievePuede() {
    if (RELIEVE_PEDIDO === '0' || quieto() || sinEscena) return false;
    if (RELIEVE_PEDIDO === '1') return true;
    try { if (Date.now() - Number(localStorage.getItem('bosque-relieve-lento') || 0) < 14 * 864e5) return false; } catch (e) { }
    if ((navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 3)) return false;
    return !!window.WebGL2RenderingContext;
  }
  function pedirRelieve() {
    if (!relieveCarga) relieveCarga = import('./relieve.js').then(m => m.crear({ navidad: NAVIDAD, forzar: RELIEVE_PEDIDO === '1' })).then(x => { relieve = x; x.prender(); return x; })
      .catch(e => { console.warn('[relieve] sin relieve:', e && e.message); return null; });
    return relieveCarga;
  }
  /* ---------- La casita en 3D (2-ene-2027, pedido de la dueña) ----------
     js/casita3d.js (la maqueta) y js/casita-mapa.js (medidas y guardado). Si el equipo no puede, queda el dibujo quieto de la misma
     casa, con las mismas calcomanías en los mismos lugares. ?casa3d=0 la quita. */
  let casa3d = null, casa3dCarga = null;
  function casa3dPuede() {
    if (/[?&]casa3d=0/.test(location.search) || sinEscena || !window.CasaMapa) return false;
    try { if (Date.now() - Number(localStorage.getItem('bosque-casa3d-falla') || 0) < 3 * 864e5) return false; } catch (e) { }
    return !!window.WebGL2RenderingContext;
  }
  function pedirCasa3d() {
    if (!casa3dCarga) casa3dCarga = import('./casita3d.js').then(m => m.crear({ navidad: NAVIDAD })).then(x => { casa3d = x; x.prender(); return x; })
      .catch(e => { console.warn('[casita3d] sin maqueta:', e && e.message); return null; });
    return casa3dCarga;
  }
  const NOTA_AMIGO = { osito: 60, zorro: 64, conejo: 67, erizo: 69, ardilla: 72, raton: 76 };   // cada animalito, su nota

  function tapiz(saludo, barra, abajo) {
    const pasos = pasosDelCamino(), ultimo = pasos.length - 1;
    let hoy = pasos.findIndex(p => p.tipo === 'actual');
    if (hoy < 0) { hoy = 0; pasos.forEach((p, i) => { if (p.tipo === 'hecho') hoy = i; }); }   // terminó la guía (o la versión libre)
    const etapas = [...new Set(estado.camino.map(c => c.etapa))];
    /* 25-dic-2026 (la dueña): tocar el título de la etapa abre su libro en la lección que se está mirando en el camino */
    const tituloBtn = el('button', { class: 'tapiz-titulo', type: 'button', onclick: () => {
      const e = etapaPintada, b = (estado.biblioteca || []).find(x => x.etapa === e);
      const c = pasos[Math.max(0, Math.min(ultimo, Math.round(pos)))].c;
      if (!b) { S.toque(); return; }
      if (!b.abierto) {
        if (b.guardar) { if (sinCuenta()) cuenta(); else { S.toque(); aviso('📚 Guarda tu progreso para abrirlo'); } }
        else if (b.amazon) club('libro');
        else { S.toque(); aviso('🔒 Se abre cuando llegues a la Etapa ' + e); }
        return;
      }
      parar(); logros(); abrirLibro(b, null, c.etapa === e ? c.semana : 0, () => camino());
    } });
    const titulo = el('h2', {}, tituloBtn);
    const ant = el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Etapa anterior', text: '◀', onclick: () => saltarEtapa(-1) });
    const sig = el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Etapa siguiente', text: '▶', onclick: () => saltarEtapa(1) });
    // el osito en un círculo: vuelve al botón de hoy cuando se mira otra parte del camino
    const volver = el('button', { class: 'tapiz-volver' + (NAVIDAD ? ' navidad' : ''), type: 'button', 'aria-label': 'Volver a mi lección', title: 'Volver a mi lección', hidden: true,
      onclick: () => { S.toque(); irA(hoy, Math.min(700, 300 + Math.abs(hoy - pos) * 14), CURVA_SALIDA); } });
    const cielo = el('div', { class: 'tapiz-cielo' }), fondo = el('div', { class: 'tapiz-fondo', 'aria-hidden': 'true' }), mundo = el('div', { class: 'tapiz-mundo' });
    /* arriba, las fichas y el nombre de la etapa; abajo (abajo), la barra de botones: todo dentro del tapiz (23-dic-2026) */
    const arriba = el('div', { class: 'tapiz-arriba tapiz-hud' }, barra, el('div', { class: 'zona tapiz-cabeza' }, ant, titulo, sig));
    const caja = el('div', { class: 'tapiz', role: 'region', 'aria-label': 'Camino de lecciones', tabindex: '-1' },
      cielo, fondo, el('div', { class: 'tapiz-trama', 'aria-hidden': 'true' }), mundo, arriba, abajo, volver);
    const osito = el('div', { class: 'obj osito-camino', 'aria-hidden': 'true' }, ositoVestido(estado.juego.puesto || {}));
    /* el osito saluda al entrar (23-dic-2026): la burbujita sale, se queda un momento y se va. El texto también queda en la
       región del tapiz para los lectores de pantalla. */
    const dice = saludo ? el('div', { class: 'osito-dice', text: saludo }) : null;
    if (dice) { osito.append(dice); caja.setAttribute('aria-label', 'Camino de lecciones. ' + saludo); }
    /* 31-dic-2026: la burbujita no tapa ningún botón del camino. En relieve el osito es más grande y a veces quedaba encima del
       botón que sigue (en todos los celulares, de 320 a 412 px): prueba su lado, el otro y, si no cabe, más abajo. */
    const acomodarDice = () => {
      const bs = [...caja.querySelectorAll('.boton-tapiz .puff')].map(b => b.getBoundingClientRect()), q = caja.getBoundingClientRect();
      const choca = () => { const a = dice.getBoundingClientRect(); return a.left < q.left + 4 || a.right > q.right - 4 || bs.some(b => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2); };
      // si ninguna queda libre, la que menos estorba: lo que se sale del tapiz y lo que tapa de los botones (1-ene-2027)
      const cuanto = () => { const a = dice.getBoundingClientRect(); return Math.max(0, q.left + 4 - a.left) * 3 + Math.max(0, a.right - q.right + 4) * 3 + bs.reduce((t, b) => t + Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / 40, 0); };
      dice.style.translate = '';
      let mejor = null, menos = Infinity;
      for (const c of [[], ['otro-lado'], ['abajo'], ['otro-lado', 'abajo']]) { dice.classList.remove('otro-lado', 'abajo'); dice.classList.add(...c); if (!choca()) return; const m = cuanto(); if (m < menos) { menos = m; mejor = c; } }
      dice.classList.remove('otro-lado', 'abajo'); dice.classList.add(...mejor);
      // nunca fuera de la pantalla: si el lugar que menos estorba se sale por un costado, se corre hacia adentro lo justo
      const a = dice.getBoundingClientRect(), dx = Math.max(0, q.left + 6 - a.left) - Math.max(0, a.right - q.right + 6);
      if (dx) dice.style.translate = Math.round(dx) + 'px 0';
    };
    const decir = () => { if (!dice) return; requestAnimationFrame(() => { if (dice.isConnected) acomodarDice(); dice.classList.add('ver'); }); setTimeout(() => { if (dice.isConnected && dice.classList.contains('ver')) acomodarDice(); }, 700); clearTimeout(decir.t); decir.t = setTimeout(() => dice.classList.remove('ver'), 4200); };
    let pos = hoy, geo = null, anim = 0, caminando = false, etapaPintada = 0;
    const vivos = new Map();   // lo que está en pantalla (solo lo cercano: el camino entero tiene 180 botones)
    let rel = null, posAntes = null;   // el relieve, cuando está puesto en este tapiz
    let ladoOsito = 0;   // en relieve: 1, el osito a la derecha del botón de hoy; -1, a la izquierda (donde hay más espacio)
    let escena = ESCENA_TAPIZ, sinAncha = false;   // el dibujo que se ve: el de la escena o su versión cuadrada (.ancha)

    /* medidas: el botón de adelante mide D; el horizonte queda a 30 % del alto; A es cuánto se curva el camino */
    function medir() {
      const W = caja.clientWidth, H = caja.clientHeight;
      if (!W || !H) return false;
      /* las barras de arriba y de abajo van dentro del tapiz (23-dic-2026): los botones del camino viven entre las dos */
      const arr = arriba.offsetTop + arriba.offsetHeight, aba = abajo ? abajo.offsetHeight : 0;
      caja.style.setProperty('--abajo', aba + 'px');
      const D = Math.round(Math.max(48, Math.min(70, (H - arr - aba) * 0.2)));
      geo = { W, H, D, cx: W / 2, hy: Math.round(arr + (H - arr - aba) * 0.12), by: H - aba - D * 0.62 - 8, A: Math.min(W * 0.2, 92), R: R_TAPIZ };
      if (!sinEscena) {
        // el dibujo cubre el tapiz, apoyado abajo y centrado en el caminito; el horizonte es donde el caminito se pierde
        // en un tapiz ancho (computadora), el mapa cuadrado si la escena lo tiene (23-dic-2026)
        const e = ESCENA_TAPIZ.ancha && !sinAncha && W / H > 0.75 ? ESCENA_TAPIZ.ancha : ESCENA_TAPIZ, hz = e.camino[e.camino.length - 1][0] / 100;
        if (e !== escena) { escena = e; fondo.innerHTML = ''; }
        const k = Math.max(W / e.ancho, H / e.alto);
        const iw = e.ancho * k, ih = e.alto * k;
        const il = iw < W ? (W - iw) / 2 : Math.max(W - iw, Math.min(0, W / 2 - iw * (e.centro || 0.56)));
        /* el dibujo cubre el tapiz, apoyado abajo; si así el horizonte queda detrás de las fichas, baja lo justo (el pie del
           dibujo queda debajo de la barra de abajo). Ya no hay costados difuminados: la dueña, «queda feo». */
        let it = H - ih;
        if (it + ih * hz < arr * 0.85) it = Math.min(0, arr * 0.85 - ih * hz);
        geo.esc = { il, it, iw, ih, medio: iw * 0.13 };   // medio: medio caminito adelante, en px
        geo.hy = it + ih * hz;
        /* 23-dic-2026 (la dueña: «que los círculos esponjosos no queden tan apretados uno encima de otro»): el sendero pintado
           es corto, y con 0,74 los botones se tocaban. Cada paso se achica lo justo para que entre dos botones quede un
           cuarto de botón libre: (1 − R)·L ≥ 1,25·D·(1 + R)/2, con L el largo del caminito en pantalla. */
        const L = geo.by - geo.hy, g = D * 1.25 / 2;
        geo.R = Math.max(0.6, Math.min(R_TAPIZ, (L - g) / (L + g)));
        caja.classList.add('con-escena');
        let img = fondo.querySelector('img.tapiz-dibujo');
        if (!img) {
          fondo.innerHTML = '';
          img = el('img', { class: 'tapiz-dibujo', alt: '', decoding: 'async' });
          img.addEventListener('error', () => {
            if (sinEscena) return;
            if (escena !== ESCENA_TAPIZ) sinAncha = true;   // el cuadrado no cargó: el mapa alto
            else {
              sinEscena = true; caja.classList.remove('con-escena');
              // 31-dic-2026: sin el dibujo, el relieve no tiene dónde ubicarse; se quita y queda el tapiz dibujado (antes quedaba sin botones)
              if (rel) { if (rel.lienzo) rel.lienzo.remove(); rel = null; ladoOsito = 0; caja.classList.remove('con-relieve', 'relieve-listo', 'osito-izq'); }
            }
            if (medir()) pintar();
          });
          img.sizes = Math.round(iw) + 'px';   // antes que srcset, para que elija bien la primera vez
          img.srcset = e.anchos ? e.anchos.map(w => e.img + '.webp ' + w + 'w').join(', ') : e.img + '.webp 960w, ' + e.img + '@2x.webp 1536w'; img.src = e.img + '.webp';
          fondo.append(img);
        }
        img.sizes = Math.round(iw) + 'px';
        Object.assign(img.style, { left: il.toFixed(1) + 'px', top: it.toFixed(1) + 'px', width: iw.toFixed(1) + 'px', height: ih.toFixed(1) + 'px' });
      } else fondo.innerHTML = dibujoFondo();
      vivos.forEach(n => n.remove()); vivos.clear();   // cambió el tamaño: se arman otra vez
      geo.alto = D * 1.55;
      if (rel) geo.alto = Math.max(D * 1.7, Math.min(D * 2.6, geo.by + D * 0.42 - (proy(1).y + D * geo.R * 0.5) + D * 0.06));   // en relieve es más grande, hasta donde empieza el botón que sigue: se le ven los gestos
      osito.style.height = Math.round(geo.alto) + 'px'; osito.style.width = Math.round(geo.alto * (rel ? 0.56 : 700 / 1051)) + 'px';
      if (rel && geo.esc) {   // el relieve usa siempre el mapa cuadrado: el alto es su parte del medio
        const e = geo.esc, k = e.ih / 1344, il = escena === ESCENA_TAPIZ ? e.il - 294 * k : e.il;
        rel.colocar({ W, H, il, it: e.it, ih: e.ih, fx: e.il + e.iw * centroCamino(escena, (geo.by - e.it) / e.ih * 100) / 100, fy: geo.by });
      }
      return true;
    }
    /* poner el relieve en este tapiz, o quitarlo y volver al dibujo quieto */
    function ponerRelieve(x) {
      if (!x || !caja.isConnected || !geo || sinEscena || !geo.esc) return;
      rel = x; fondo.append(rel.lienzo); caja.classList.add('con-relieve');
      const cat = estado.catalogo, puesto = estado.juego.puesto || {};
      rel.vestir((cat.ranuras || []).map(q => ({ ranura: q, id: puesto[q] })).filter(q => q.id && ROPA_ARTE.has(q.id)).map(q => ({ ranura: q.ranura, src: 'assets/vestidor/' + q.id + '.webp' }))).catch(e => console.warn('[relieve] ropa:', e && e.message));
      rel.alPintar = () => { if (rel && caja.isConnected) pintar(); };
      rel.alApagar = por => {
        if (por === 'lento' || por === 'contexto') { try { localStorage.setItem('bosque-relieve-lento', String(Date.now())); } catch (e) { } }
        relieve = null; relieveCarga = Promise.resolve(null); rel = null; ladoOsito = 0; caja.classList.remove('con-relieve', 'relieve-listo', 'osito-izq');
        if (caja.isConnected && medir()) pintar();
      };
      /* 31-dic-2026 (la dueña: «que vayan apareciendo»): en el mapa solo están los amigos que ya ganó; el que llega saluda */
      const suyos = misAmigos(), llave = 'bosque-amigos-vistos'; let vistos = null;
      try { vistos = JSON.parse(localStorage.getItem(llave)); } catch (e) { }
      rel.amigos(suyos, vistos ? suyos.filter(id => !vistos.includes(id)) : []);
      try { localStorage.setItem(llave, JSON.stringify(suyos)); } catch (e) { }
      rel.camina(false); if (medir()) pintar();
      requestAnimationFrame(() => requestAnimationFrame(() => { caja.classList.add('relieve-listo'); if (dice && dice.classList.contains('ver')) { acomodarDice(); setTimeout(() => { if (dice.isConnected && dice.classList.contains('ver')) acomodarDice(); }, 650); } }));   // otra vez cuando el relieve ya se asentó
    }
    const proy = d => {
      const s = Math.pow(geo.R, d), y = geo.hy + (geo.by - geo.hy) * s, e = geo.esc;
      if (e) return { s, y, x: e.il + e.iw * centroCamino(escena, (y - e.it) / e.ih * 100) / 100 };   // sobre el caminito pintado
      return { s, y, x: geo.cx + geo.A * s * Math.sin(Math.PI / 2 * d) };
    };
    const opacidad = d => d < -0.9 || d > 8 ? 0 : d < -0.15 ? (d + 0.9) / 0.75 : d > 6 ? (8 - d) / 2 : 1;
    const pasoPx = () => (geo.by - geo.hy) * (1 - geo.R);   // lo que hay que arrastrar para correr un botón

    /* lo quieto del tapiz: el cielo con la luz del horizonte, las colinas con pinitos, el suelo y el caminito */
    function dibujoFondo() {
      const { W, H, hy, cx, D } = geo;
      let s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' +
        '<defs><radialGradient id="tz-luz"><stop offset="0" stop-color="#FFF8E6" stop-opacity=".95"/><stop offset="1" stop-color="#FFF8E6" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="tz-suelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (NAVIDAD ? '#E4EDF1' : '#C3CFA2') + '"/><stop offset="1" stop-color="' + (NAVIDAD ? '#F8FBFC' : '#93A86C') + '"/></linearGradient></defs>' +
        '<ellipse cx="' + cx + '" cy="' + hy + '" rx="' + (W * 0.55).toFixed(0) + '" ry="' + (hy * 0.95).toFixed(0) + '" fill="url(#tz-luz)"/>';
      // dos filas de colinas con pinitos lejanos
      [[hy - 16, NAVIDAD ? '#B9CCD6' : '#A9B98A', 7], [hy - 7, NAVIDAD ? '#9FB7C4' : '#8A9E68', 11]].forEach(([y, color, paso], f) => {
        s += '<path d="M0 ' + (y + 8) + ' Q' + (W * 0.22).toFixed(0) + ' ' + (y - 6) + ' ' + (W * 0.45).toFixed(0) + ' ' + (y + 4) + ' T' + (W * 0.8).toFixed(0) + ' ' + (y - 2) + ' T' + W + ' ' + (y + 6) + ' V' + (hy + 2) + ' H0Z" fill="' + color + '" opacity=".75"/>';
        for (let x = 4 + f * 5, i = 0; x < W; x += paso + azar(i + f * 50) * paso, i++) {
          const h = 7 + azar(i * 3 + f) * (8 + f * 5), b = y + 6 + azar(i + 9) * 4;
          s += '<path d="M' + x.toFixed(1) + ' ' + (b - h).toFixed(1) + ' l' + (h * 0.36).toFixed(1) + ' ' + h.toFixed(1) + ' h-' + (h * 0.72).toFixed(1) + 'Z" fill="' + (f ? (NAVIDAD ? '#6F8E9E' : '#5F7442') : (NAVIDAD ? '#8CA7B5' : '#7D9160')) + '" opacity=".8"/>';
        }
      });
      s += '<rect x="0" y="' + hy + '" width="' + W + '" height="' + (H - hy) + '" fill="url(#tz-suelo)"/>';
      // el caminito: de abajo al horizonte, cada vez más angosto; puntadas por el centro (es un tapiz)
      const izq = [], der = [], centro = [];
      for (let d = 8.6; d >= -1.7; d -= 0.1) {
        const p = proy(d), m = D * 0.62 * p.s;
        izq.push((p.x - m).toFixed(1) + ',' + p.y.toFixed(1)); der.unshift((p.x + m).toFixed(1) + ',' + p.y.toFixed(1)); centro.push(p.x.toFixed(1) + ',' + p.y.toFixed(1));
      }
      s += '<polygon points="' + izq.concat(der).join(' ') + '" fill="' + (NAVIDAD ? '#DCCDB8' : '#D8B987') + '" stroke="' + (NAVIDAD ? '#B9A78E' : '#B08758') + '" stroke-width="1.5" stroke-opacity=".55"/>' +
        '<polyline points="' + centro.join(' ') + '" fill="none" stroke="#8A5A35" stroke-width="2" stroke-dasharray="3 8" stroke-linecap="round" opacity=".5"/>';
      return s + '</svg>';
    }

    function crearPaso(i) {
      const p = pasos[i], c = p.c;
      const b = puff(caraBoton(p), 'redondo ' + ({ hecho: 'logro-' + p.color, actual: 'ocre', pendiente: 'papel', futura: 'papel', premium: 'plomo' })[p.tipo], () => tocar(i, b));
      b.style.setProperty('--d', geo.D + 'px');
      b.setAttribute('aria-label', 'Lección ' + c.leccion + ': ' + c.tema + ' · práctica ' + (p.k + 1) + ' de ' + p.n + (p.tipo === 'hecho' ? ' (lograda)' : p.tipo === 'futura' || p.tipo === 'premium' ? ' (cerrada)' : ''));
      const nodo = el('div', { class: 'obj boton-tapiz ' + p.tipo + (p.k ? '' : ' cabeza') }, p.tipo === 'actual' ? el('span', { class: 'halo-tapiz', 'aria-hidden': 'true' }) : null, b);
      nodo.style.width = nodo.style.height = geo.D + 'px';
      return nodo;
    }
    function crearDeco(k, soloPino) {
      const hongoAqui = !soloPino && k % 7 === 3, w = geo.D * (hongoAqui ? 0.5 : 1.25 + azar(k + 0.5) * 0.65);
      const nodo = el('div', { class: 'obj deco', 'aria-hidden': 'true', html: hongoAqui ? '<svg viewBox="-14 -22 28 32">' + hongo(0, 0) + '</svg>' : '<svg viewBox="-24 -36 48 60">' + pino(0, 0, 1) + '</svg>' });
      nodo.style.width = w.toFixed(1) + 'px'; nodo.style.height = (w * (hongoAqui ? 32 / 28 : 60 / 48)).toFixed(1) + 'px';
      return nodo;
    }
    function ubicar(nodo, d, lado, ancla, alzar, solido) {
      const p = proy(d), o = solido && d < 0 ? 1 : opacidad(d);
      if (rel) { const q = rel.punto(p.x + p.s * lado, p.y + p.s * alzar); p.x = q.x - p.s * lado; p.y = q.y - p.s * alzar; p.s *= q.r; }   // los pinos de adelante no se borran: salen por abajo del tapiz
      nodo.style.transform = 'translate3d(' + (p.x + p.s * lado).toFixed(1) + 'px,' + (p.y + p.s * alzar).toFixed(1) + 'px,0) translate(-50%,' + ancla + ') scale(' + p.s.toFixed(4) + ')';
      nodo.style.opacity = o.toFixed(3);
      /* 23-dic-2026: los pinos (solido) van siempre detrás de los botones y del osito: con los pinos altos, uno de adelante
         tapaba los botones de más arriba */
      nodo.style.zIndex = String(Math.round((solido ? 1000 : 3000) - d * 100));
      nodo.style.visibility = o > 0 ? '' : 'hidden';
      nodo.style.pointerEvents = o < 0.35 ? 'none' : '';
    }
    function pintar() {
      if (!geo) return;
      if (rel) { if (posAntes !== null && pos !== posAntes) rel.paso(pos - posAntes); posAntes = pos; }
      const a = Math.ceil(pos - 1.6), b = Math.floor(pos + 8.5), quedan = new Set();
      const tener = (clave, crear) => { let n = vivos.get(clave); if (!n) { n = crear(); vivos.set(clave, n); mundo.append(n); } quedan.add(clave); return n; };
      for (let i = Math.max(0, a); i <= Math.min(ultimo, b); i++) ubicar(tener('p' + i, () => crearPaso(i)), i - pos, 0, '-50%', 0);
      for (let k = a * 2 - 1; k <= b * 2 + 1; k++) {
        if (geo.esc) break;   // el mapa ya trae sus árboles (los pinos pintados se borraron el 28-dic-2026)
        const lado = (k % 2 ? 1 : -1) * (k % 7 === 3 ? geo.D * 0.95 : geo.A + geo.D * 0.85 + azar(k) * geo.W * 0.32);
        ubicar(tener('d' + k, () => crearDeco(k)), k / 2 - pos, lado, '-100%', geo.D * 0.32, true);
        // en pantallas anchas (computadora), una segunda fila de pinos más afuera: si no, el prado se veía vacío
        if (geo.W > 420) ubicar(tener('e' + k, () => crearDeco(k + 0.37, true)), k / 2 + 0.25 - pos, (k % 2 ? -1 : 1) * (geo.A + geo.D * 1.6 + geo.W * 0.14 + azar(k + 7.3) * geo.W * 0.22), '-100%', geo.D * 0.32, true);
      }
      // el osito junto al botón de hoy, a la izquierda (el camino dobla a la derecha justo después); mientras el bosque da el paso, camina adelante
      const tO = caminando ? pos : hoy;
      /* en relieve, el osito va del lado del botón donde hay más espacio hasta el borde del tapiz, mirando hacia afuera: la
         patita con la que saluda y su burbujita quedan libres y no tapan los botones que siguen (1-ene-2027, la dueña: «pon el
         osito del otro lado del botón donde hay más espacio y así no tapa nada»). «Más espacio» = cuánto taparía de los
         botones de al lado (el camino dobla y el siguiente suele quedar justo encima de un costado) y cuánto se saldría del
         tapiz. Cambia de lado solo si el otro es claramente mejor, para que no salte mientras se arrastra el camino. */
      let ladoPx = -geo.D * 1.02;
      if (rel) {
        const d0 = tO - pos, p = proy(d0), alto = geo.alto * p.s, w = alto * 0.46, y1 = p.y + geo.D * 0.42 * p.s, y0 = y1 - alto;
        // el centro del osito de cada lado, sin salirse del tapiz (en 320 px, a la izquierda quedaba cortado por el borde)
        const xDe = s => Math.max(12 + w / 2, Math.min(geo.W - 12 - w / 2, p.x + s * (geo.D * 0.62 + geo.alto * 0.27) * p.s));
        const estorbo = s => {
          const x = xDe(s);
          let mal = 0;
          [-1, 0, 1, 2, 3].forEach(k => {
            const b = proy(d0 + k), r = geo.D * b.s * 0.62;   // con un margen: que tampoco quede pegado a un botón
            const ox = Math.min(x + w / 2, b.x + r) - Math.max(x - w / 2, b.x - r), oy = Math.min(y1, b.y + r) - Math.max(y0, b.y - r);
            if (ox > 0 && oy > 0) mal += ox * oy / r;
          });
          return mal;
        };
        const der = estorbo(1), izq = estorbo(-1);
        const nuevo = !ladoOsito ? (izq < der ? -1 : 1) : ladoOsito > 0 && izq < der - 8 ? -1 : ladoOsito < 0 && der < izq - 8 ? 1 : ladoOsito;
        if (nuevo !== ladoOsito) { ladoOsito = nuevo; caja.classList.toggle('osito-izq', ladoOsito < 0); if (dice) requestAnimationFrame(() => { if (dice.isConnected) acomodarDice(); }); }
        ladoPx = (xDe(ladoOsito) - p.x) / p.s;
      }
      if (tO - pos > -1 && tO - pos < 8) { if (!osito.isConnected) mundo.append(osito); ubicar(osito, tO - pos, ladoPx, '-100%', geo.D * 0.42); } else osito.remove();
      if (rel) {
        const d = tO - pos, q = proy(d);
        rel.osito(q.x + q.s * ladoPx, q.y + q.s * geo.D * 0.42, geo.alto * q.s, d > -0.7 && d < 7, ladoOsito < 0);
      }
      vivos.forEach((n, clave) => {
        if (quedan.has(clave)) return;
        if (n.contains(document.activeElement)) caja.focus({ preventScroll: true });   // con teclado: el foco no se pierde
        n.remove(); vivos.delete(clave);
      });
      const e = pasos[Math.max(0, Math.min(ultimo, Math.round(pos)))].c.etapa;
      if (e !== etapaPintada) {
        etapaPintada = e; etapaVista = e;
        const nombre = estado.leccion && estado.leccion.etapa === e ? estado.leccion.nombreEtapa : NOMBRES_ETAPA[e - 1];
        tituloBtn.innerHTML = '<small>Etapa ' + e + '</small>' + esc(nombre || '');
        tituloBtn.setAttribute('aria-label', 'Abrir el libro de la Etapa ' + e + (nombre ? ': ' + nombre : ''));
        ant.disabled = e <= etapas[0]; sig.disabled = e >= etapas[etapas.length - 1];
        cielo.style.backgroundColor = NAVIDAD ? '#DCE8EE' : ZONAS[(e - 1) % ZONAS.length];
      }
      volver.hidden = caminando || Math.abs(pos - hoy) < 1.5;
    }

    /* mover la cinta hasta un botón; con movimiento reducido, de una vez */
    /* lo que el alumno haga (arrastrar, la rueda, otra flecha) corta el paso del bosque, y el osito deja de caminar */
    function parar() {
      cancelAnimationFrame(anim); anim = 0;
      if (caminando) { caminando = false; osito.classList.remove('camina'); if (rel) rel.camina(false); }
    }
    function irA(destino, ms, f, alTerminar) {
      destino = Math.max(0, Math.min(ultimo, destino));
      parar();
      if (quieto() || !ms) { pos = destino; pintar(); if (alTerminar) alTerminar(); return; }
      const desde = pos, t0 = performance.now();
      const cuadro = ahora => {
        if (!caja.isConnected) return;
        const x = Math.min(1, (ahora - t0) / ms);
        pos = desde + (destino - desde) * f(x); pintar();
        if (x < 1) anim = requestAnimationFrame(cuadro); else { anim = 0; if (alTerminar) alTerminar(); }
      };
      anim = requestAnimationFrame(cuadro);
    }
    function saltarEtapa(dir) {
      S.toque();
      const e = pasos[Math.max(0, Math.min(ultimo, Math.round(pos)))].c.etapa, i = etapas.indexOf(e) + dir;
      if (i < 0 || i >= etapas.length) return;
      const destino = etapas[i] === pasos[hoy].c.etapa ? hoy : pasos.findIndex(p => p.c.etapa === etapas[i]);
      irA(destino, Math.min(700, 300 + Math.abs(destino - pos) * 14), CURVA_SALIDA);
    }
    function tocar(i, boton) {
      const p = pasos[i], c = p.c;
      if (p.tipo === 'premium') { club('leccion'); return; }   // versión libre: después de la lección 17, los planes del club
      if (p.tipo === 'futura') { aviso('🔒 Lección ' + c.leccion + ': ' + c.tema + (estado.libre ? ' (se abre cuando pases la anterior con ' + PCT_PASAR + ' %)' : ' (pronto)')); return; }
      // los botones que faltan de la lección de hoy: se mueven un poquito, sin palabras (se llega a ellos practicando)
      if (p.tipo === 'pendiente') { if (!quieto()) boton.animate(cuadros(EASE_IN_OUT, 'rotate(0)', 'rotate(-7deg)', 'rotate(5deg)', 'rotate(-3deg)', 'rotate(0)'), { duration: 380 }); return; }
      practicar_(c.semana, p.k);   // el de hoy, o el repaso de una práctica lograda (el 4.º botón es la de ritmo)
    }

    /* arrastrar: hacia abajo avanza (el tapiz se jala hacia uno); al soltar, se acomoda en un botón */
    let arrastre = null, movio = false, miro = false;
    const enCaja = e => { const q = caja.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
    caja.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.tapiz-hud button, .tapiz-volver') || !geo) return;
      arrastre = { id: e.pointerId, y: e.clientY, desde: pos, v: 0, uy: e.clientY, ut: performance.now(), x: e.clientX, ux: e.clientX, miro: false }; movio = false;
    });
    caja.addEventListener('pointermove', e => {
      if (rel && !arrastre && e.pointerType === 'mouse') { const [x, y] = enCaja(e); rel.raton(x, y); caja.classList.toggle('sobre-amigo', !e.target.closest('button') && rel.sobre(x, y)); }
      if (!arrastre || e.pointerId !== arrastre.id) return;
      const dy = e.clientY - arrastre.y;
      if (rel && (arrastre.miro || Math.abs(e.clientX - arrastre.x) > 10)) { arrastre.miro = true; rel.mirar(e.clientX - arrastre.ux); }   // de lado: se mira alrededor
      arrastre.ux = e.clientX;
      if (!movio) {
        if (Math.abs(dy) < 8) return;
        movio = true; parar(); arrastre.desde = pos; arrastre.y = e.clientY;
        try { caja.setPointerCapture(e.pointerId); } catch (x) { }
      }
      const ahora = performance.now();
      arrastre.v = (e.clientY - arrastre.uy) / Math.max(8, ahora - arrastre.ut); arrastre.uy = e.clientY; arrastre.ut = ahora;
      pos = Math.max(-0.4, Math.min(ultimo + 0.4, arrastre.desde + (e.clientY - arrastre.y) / pasoPx()));
      pintar();
    });
    const soltar = e => {
      if (!arrastre || e.pointerId !== arrastre.id) return;
      const v = arrastre.v; if (arrastre.miro) miro = true; arrastre = null;
      if (movio) irA(Math.round(pos + v * 160 / pasoPx()), 280, CURVA_SALIDA);
    };
    caja.addEventListener('pointerup', soltar); caja.addEventListener('pointercancel', soltar);
    caja.addEventListener('click', e => { if (movio || miro) { e.stopPropagation(); e.preventDefault(); movio = miro = false; } }, true);   // arrastrar no es tocar
    caja.addEventListener('click', e => {   // en relieve, tocar un animalito: saluda y suena su nota
      if (!rel || e.target.closest('button, a')) return;
      const n = rel.tocar(...enCaja(e)), m = NOTA_AMIGO[n];
      if (m) { S.nota(m, 0.5); setTimeout(() => S.nota(m + 7, 0.5), 120); setTimeout(() => S.nota(m + 12, 0.8), 240); }
    });
    let rueda = 0;
    caja.addEventListener('wheel', e => {
      if (!geo) return;
      e.preventDefault(); parar();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? geo.H : 1);
      pos = Math.max(-0.3, Math.min(ultimo + 0.3, pos - dy / (pasoPx() * 2)));
      pintar();
      clearTimeout(rueda); rueda = setTimeout(() => irA(Math.round(pos), 260, CURVA_SALIDA), 140);
    }, { passive: false });
    caja.addEventListener('keydown', e => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault(); irA(Math.round(pos) + (e.key === 'ArrowUp' ? 1 : -1), 280, CURVA_SALIDA);
    });
    const vigia = new ResizeObserver(() => {
      if (!caja.isConnected) { vigia.disconnect(); return; }
      if (geo && caja.clientWidth === geo.W && caja.clientHeight === geo.H) return;
      if (medir()) pintar();
    });

    /* ya en pantalla: se mide y se dibuja. Si viene de lograr una práctica, el botón logrado brilla y el bosque da el paso. */
    caja.empezar = () => {
      vigia.observe(caja);
      if (!medir()) return;
      if (relieve) ponerRelieve(relieve);   // ya estaba cargado: el camino abre directo en relieve
      else if (relievePuede()) setTimeout(() => pedirRelieve().then(ponerRelieve), 350);   // primero el dibujo quieto, enseguida el relieve
      const antes = pasoVisto; pasoVisto = hoy;
      if (antes == null || hoy <= antes || hoy - antes > 2 || quieto()) { pos = hoy; pintar(); decir(); return; }
      pos = antes; pintar();
      const logrado = vivos.get('p' + antes);
      if (logrado) logrado.classList.add('recien');
      S.acierto();
      setTimeout(() => {
        if (!caja.isConnected || anim || arrastre) return;
        irA(hoy, 600 * (hoy - antes), CURVA_PASO, () => { caminando = false; osito.classList.remove('camina'); if (rel) rel.camina(false); pintar(); });
        caminando = true; osito.classList.add('camina'); if (rel) rel.camina(true);   // después de irA, que corta cualquier paso anterior
      }, 460);
    };
    return caja;
  }
  function pino(x, y, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" opacity=".85"><rect x="-3" y="10" width="6" height="12" fill="#8A5A35"/>' +
      '<path d="M0 -34 L18 -6 L8 -6 L22 14 L-22 14 L-8 -6 L-18 -6 Z" fill="#647745"/><path d="M0 -34 L18 -6 L8 -6 L22 14 L0 14 Z" fill="#48592F" opacity=".35"/>' +
      // Navidad: nieve en las puntas y dos esferas
      (NAVIDAD ? '<path d="M0 -34 L8 -21.5 L3 -23 L-1 -20 L-4 -23 L-8 -21.5 Z" fill="#fff"/><path d="M-8 -6 L-18 -6 L-15 -3 L-11 -5 Z M8 -6 L18 -6 L15 -3 L11 -5 Z" fill="#fff" opacity=".9"/>' +
        '<circle cx="-7" cy="4" r="2.6" fill="#D63A3F"/><circle cx="8" cy="-2" r="2.3" fill="#F2B632"/>' : '') + '</g>';
  }
  function hongo(x, y) {
    // Navidad: en vez del hongo, un regalo con moño
    if (NAVIDAD) return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-10" y="-8" width="20" height="16" rx="2" fill="#B8383E"/><rect x="-2" y="-8" width="4" height="16" fill="#F2B632"/>' +
      '<rect x="-12" y="-11" width="24" height="5" rx="1.5" fill="#D04A4F"/><rect x="-2" y="-11" width="4" height="5" fill="#F2B632"/><path d="M0 -11 C-7 -19 -11 -12 0 -11 C11 -12 7 -19 0 -11 Z" fill="#F2B632"/></g>';
    return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-3" y="-2" width="6" height="10" rx="2" fill="#F6F0E2"/><path d="M-12 0 a12 9 0 0 1 24 0z" fill="#B0685A"/>' +
      '<circle cx="-4" cy="-4" r="1.8" fill="#FBF7EE"/><circle cx="4" cy="-6" r="1.4" fill="#FBF7EE"/></g>';
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  /* ---------- La práctica del día ---------- */
  /* La repisa de la práctica (31-dic-2026, la dueña: «se me hace muy sencillo, muy vacío»): una repisa con cositas en el hueco
     más grande que deja la actividad, si caben; si no hay sitio (celular bajito, mucho texto), no sale. Cada actividad, otra. */
  let turnoRepisa = Math.floor(Date.now() / 864e5) % 4;
  function ponerRepisa(p, escenario) {
    const r = el('img', { class: 'repisa-pared', src: 'assets/casita/repisa-' + 'abcd'[turnoRepisa++ % 4] + '.webp', alt: '' });
    p.append(r);
    let pedido = 0;
    const medir = () => {
      pedido = 0; if (!r.isConnected) { vigia.disconnect(); tam.disconnect(); return; }
      const P = p.getBoundingClientRect(), cajas = [...escenario.children].filter(n => n.offsetHeight > 1 && getComputedStyle(n).visibility !== 'hidden').map(n => n.getBoundingClientRect()).sort((a, b) => a.top - b.top);
      let mejor = [0, 0], fin = cajas.length ? cajas[0].bottom : 0;
      cajas.slice(1).forEach(c => { if (c.top - fin > mejor[1]) mejor = [fin, c.top - fin]; fin = Math.max(fin, c.bottom); });
      const pie = escenario.getBoundingClientRect().bottom; if (cajas.length && pie - fin > mejor[1]) mejor = [fin, pie - fin];
      const [y, h] = mejor, W = Math.min(P.width * .88, 470, (h - 30) / (346 / 900)), alto = W * 346 / 900;
      if (W < 210) { r.classList.remove('ver'); return; }
      r.style.width = Math.round(W) + 'px'; r.style.top = Math.round(y - P.top + p.scrollTop + (h - alto) / 2) + 'px'; r.classList.add('ver');
    };
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(medir); };
    const vigia = new MutationObserver(pedir), tam = new ResizeObserver(pedir);
    vigia.observe(escenario, { childList: true, subtree: true }); tam.observe(escenario); r.addEventListener('load', pedir);
  }

  function memoriaHoy(semana, boton) {
    try {
      const m = JSON.parse(localStorage.getItem('bosque-hoy') || 'null');
      return m && m.fecha === estado.hoy && m.semana === semana && (m.boton || 0) === boton ? m : null;
    } catch (e) { return null; }
  }
  function recordar(m) { try { localStorage.setItem('bosque-hoy', JSON.stringify(m)); } catch (e) { } }

  /* semana: la lección que se tocó en el camino (sin semana: la de hoy). Una lección pasada se practica igual, de repaso. */
  /* boton: cuál de los 4 botones de la lección se tocó (26-dic-2026). Sin boton, el de hoy de esa lección. El cuarto es la
     práctica de ritmo (js/toque.js); los otros, la práctica de siempre. */
  async function practicar_(semana, boton) {
    if (typeof semana !== 'number') semana = estado.leccion.semana;
    const n = (estado.avance && estado.avance.necesita) || 4;
    if (typeof boton !== 'number') boton = semana === estado.leccion.semana ? Math.min(n - 1, (estado.avance && estado.avance.dias) || 0) : 0;
    const c = estado.camino.find(x => x.semana === semana) || {};
    const leccion = semana === estado.leccion.semana ? estado.leccion
      : { semana, etapa: c.etapa, numero: c.leccion, nivel: 'Etapa ' + c.etapa + ' · Lección ' + c.leccion, tema: c.tema, app: c.app, propia: c.propia, sinHoja: c.sinHoja };
    const extra = estado.juego.hoy.terminada;   // ya terminó hoy: práctica libre (otras preguntas, menos malvaviscos)
    if (estado.juego.energia && !estado.juego.energia.queda) { club('energia'); return; }
    let mem = memoriaHoy(semana, boton) || { fecha: estado.hoy, semana, boton, hechas: 0, vuelta: 0 };
    if (extra) { mem.vuelta = (mem.vuelta || 0) + 1; mem.hechas = 0; }
    recordar(mem);
    /* lo que tenía al empezar: la tarjeta de la racha muestra la medalla o el amigo que llegó con esta práctica */
    const antes = { insignias: estado.juego.insignias.slice(), personajes: (estado.juego.personajes || []).slice() };
    const base = Object.assign({}, estado, { leccion, boton, alumno: estado.alumno + (mem.vuelta ? '#' + mem.vuelta : '') });
    const lista = A.plan(base);
    const p = $('#practica');
    const pasos = el('div', { class: 'pasos' }, lista.map(a => el('span', { class: 'paso', html: '<span>' + a.icono + '</span>' })));
    const escenario = el('div', { class: 'escenario' });
    const cerrar = el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Volver al bosque', text: '✕', onclick: () => { cancelado = true; soltar(); if (window.SprinkloudLectura) window.SprinkloudLectura.cerrar(); camino(); } });   // la lectura en voz alta apaga el micrófono
    /* versión libre: la energía baja al empezar cada actividad (2) y con cada error (2 más), mientras se juega. Se cuentan los
       sonidos de acierto y de error de las actividades (no los del ejemplo del osito); al terminar cada actividad, la
       cuenta buena es la del servidor (o del celular), con los aciertos e intentos de la actividad. */
    const en = estado.juego.energia;
    const rayo = en ? el('span', { class: 'ficha energia', title: 'Energía de hoy', html: '<span class="rayo" aria-hidden="true">⚡</span><span class="num">' + en.queda + '</span>' }) : null;
    const reporte = el('button', { class: 'enlace-texto reportar', type: 'button', text: '💬 ¿Algo está mal en este ejercicio?', onclick: () => { S.toque(); reportar({ actividad: actual, pantalla: 'practica' }); } });
    llenar(p, el('div', { class: 'practica-arriba' }, cerrar, pasos, rayo, el('span', { class: 'ficha', html: MALVAVISCO + '<span class="num" id="ganados">+0</span>' })), escenario, reporte);
    ponerRepisa(p, escenario);
    ir('practica');
    let cancelado = false, ganados = 0, ultimo = null, vivoA = 0, vivoI = 0, actual = null, cerrada = false;
    let cola = Promise.resolve();   // las actividades que se están guardando, en orden (12-nov-2026)
    const acierto = S.acierto, error = S.error;
    function soltar() { S.acierto = acierto; S.error = error; }
    const queda = () => estado.juego.energia.queda - Api.energia.gasto(vivoA, vivoI);
    function pintarRayo() {
      const n = Math.max(0, queda());
      rayo.querySelector('.num').textContent = n; rayo.classList.toggle('vacia', !n);
      rayo.classList.remove('baja'); void rayo.offsetWidth; rayo.classList.add('baja');
    }
    function contar(ok) {
      if (!en || cancelado || escenario.classList.contains('ejemplo')) return;
      const antes = queda();
      vivoI++; if (ok) vivoA++;
      if (queda() !== antes) pintarRayo();   // el rayo salta solo cuando la energía baja (la primera respuesta y cada error)
      if (queda() <= 0) agotada();
    }
    async function agotada() {
      cancelado = true; soltar();
      try { if (vivoI && actual) await Api.practica({ tipo: actual, aciertos: vivoA, intentos: vivoI }, false).then(x => { estado = x.estado; }); } catch (e) { }
      if (!estado.juego.energia || estado.juego.energia.queda) estado.juego.energia = Object.assign({}, estado.juego.energia, { queda: 0 });
      camino(); club('energia');
    }
    S.acierto = (...a) => { if (en) contar(true); animarCompanero(true); return acierto.apply(S, a); };
    S.error = (...a) => { if (en) contar(false); animarCompanero(false); return error.apply(S, a); };
    for (let i = mem.hechas; i < lista.length; i++) {
      if (cancelado) return;
      [...pasos.children].forEach((x, k) => { x.classList.toggle('hecho', k < i); x.classList.toggle('ahora', k === i); });
      escenario.replaceChildren(); S.callar();
      actual = lista[i].tipo; vivoA = vivoI = 0;
      const r = await lista[i].correr(escenario);
      if (cancelado) return;
      if (r) {
        const ultima = i === lista.length - 1;
        /* la lección va con cada actividad: solo la práctica de la lección de ahora cuenta para pasarla, y desde el 2-dic-2026
           cuenta cada práctica completa, también «Practicar más» (la última actividad la cierra) */
        const datos = { tipo: lista[i].tipo, aciertos: r.aciertos, intentos: r.intentos, semana, boton };
        if (ultima) cerrada = true;
        if (en) {   // con energía (versión libre), cada actividad decide si se puede seguir: se espera la respuesta
          try {
            ultimo = await Api.practica(datos, ultima);
            ganados += ultimo.ganados; estado = ultimo.estado; vivoA = vivoI = 0;
            pintarRayo();
            $('#ganados').textContent = '+' + ganados; if (ultimo.ganados) S.moneda(Math.ceil(ultimo.ganados / 4));
          } catch (e) { if (e.sinEnergia) { vivoA = vivoI = 0; agotada(); return; } aviso(e.message || 'No se pudo guardar. Revisa tu internet.'); }
          if (!estado.juego.energia.queda && !ultima) { agotada(); return; }
        } else {
          /* 12-nov-2026 (la app tardaba muchísimo): la actividad se guarda por detrás, en orden, y el alumno pasa enseguida a
             la siguiente. Los malvaviscos se suman cuando llega la respuesta (sin sonido: puede estar en un ejercicio de oído). */
          vivoA = vivoI = 0;
          cola = cola.then(() => Api.practica(datos, ultima)).then(x => {
            ultimo = x; ganados += x.ganados; estado = x.estado;
            const g = $('#ganados'); if (g) g.textContent = '+' + ganados;
          }).catch(e => { aviso(e.message || 'No se pudo guardar. Revisa tu internet.'); });
        }
      }
      mem.hechas = i + 1; recordar(mem);
      escenario.classList.remove('ejemplo');
    }
    soltar();
    /* lo que quedó guardándose por detrás termina aquí: el osito empuja su carretilla mientras tanto */
    escenario.replaceChildren(esperando('Avivando la fogata…'));
    await cola;
    if (cancelado) return;
    if (!cerrada && (extra || !estado.juego.hoy.terminada)) {   // si la última se saltó, la práctica igual se cierra: prende la fogata y cuenta para pasar
      try { ultimo = await Api.practica({ tipo: 'repaso', aciertos: 0, intentos: 1, cierre: true, semana, boton }, true); estado = ultimo.estado; ganados += ultimo.ganados; } catch (e) { }
    }
    fin(ultimo, ganados, extra, antes, semana);
  }

  /* ---------- La imagen de la tarjeta de la racha (26-nov-2026, pedido de la dueña) ----------
     Los alumnos comparten su racha y ella la sube a las redes. La tarjeta es limpia, como la pantalla final: UNA imagen,
     el nombre y la racha («no quiero tanta información… solo una imagen limpia y pocas letras»). La imagen es lo que
     logró hoy, solo si tiene su dibujo: la medalla que ganó con esta práctica, el amigo que llegó de visita o lo último
     que compró (el sticker solo, sin el álbum alrededor). Si no, la fogata de la pantalla final. */
  function destacado(r, antes) {
    const j = estado.juego, dibujo = id => IMAGENES.has(id) ? 'assets/arte/' + id + '.webp' : null;
    const medallas = (antes ? j.insignias.filter(id => !antes.insignias.includes(id)) : ((r && r.insignias) || [])).filter(dibujo);
    const llegados = antes ? (j.personajes || []).filter(id => !antes.personajes.includes(id)) : [];
    const amigo = llegados[llegados.length - 1] || (r && r.personaje);
    const ultimo = j.inventario.filter(id => !id.startsWith('mapa-')).pop();
    const img = (medallas.length && dibujo(medallas[medallas.length - 1])) || (amigo && dibujo('amigo-' + amigo)) || (ultimo && dibujo(ultimo));
    return img ? { img } : { svg: SVG_FOGATA };
  }

  /* ---------- ¡Terminaste tu práctica de hoy! ---------- */
  function fin(r, ganados, extra, antes, semana) {
    const p = $('#fin'), j = estado.juego;
    llenar(p,
      el('div', { class: 'fin-escena aparece' }, retratoVivo('osito', 'fin-amigo', 'celebra'), el('div', { class: 'fogata-grande', html: fogata(j.fogata) }), (j.personajes || []).filter(id => id !== 'osito').slice(-1).map(id => retratoVivo(id, 'fin-amigo', 'celebra'))),
      el('h1', { class: 'aparece d1', text: extra ? '¡Practicaste más!' : '¡Terminaste tu práctica de hoy!' }),
      el('div', { class: 'ganado aparece d2', html: MALVAVISCO + '+' + ganados }),
      j.racha ? el('div', { class: 'racha-txt aparece d3', text: '🔥 ' + j.racha + (j.racha === 1 ? ' día' : ' días') + ' de racha' + (j.lena ? ' · 🪵 ' + j.lena : '') }) : null,
      avanceTxt(r && r.avance, semana),
      extra ? null : window.Avisos.pregunta(),   // 16-dic-2026: «¿Te aviso para no perder tu fogata?»
      el('div', { class: 'acciones aparece d4' },
        puff('📸 Compartir mi logro', 'rosa', () => adulto(() => window.Compartir.dia(estado, ganados, primerNombre(estado.alumno), destacado(r, antes)))),
        r && r.avance && r.avance.paso && r.avance.ultima ? Api.play ? null : puff('⭐ Seguir con el club', 'ocre', () => club('completa'))
          // 2-dic-2026 (la dueña): si quiere avanzar, la lección nueva se abre en ese momento
          : r && r.avance && r.avance.paso && estado.leccion ? puff('🌟 Siguiente lección', 'ocre', () => practicar_(estado.leccion.semana)) : null,
        !extra && sinCuenta() ? puff('🔐 Guardar mi progreso', 'madera', () => cuenta()) : null,
        puff('🌲 Volver al bosque', 'grande', () => camino())));
    ir('fin');
    S.festejo(); setTimeout(() => S.fuego(), 500); S.frase('fin', 1800);
    confeti();
    const premios = premiosEnEspera.splice(0).concat((r && r.insignias) || [], r && r.personaje ? ['amigo:' + r.personaje] : []);
    if (premios.length) setTimeout(() => premiosLuego(premios), 2200);
  }
  /* 23-dic-2026: la medalla sale 2,2 s después de la pantalla final; si para entonces el alumno ya está en otra práctica
     (volvió al bosque y tocó el botón siguiente enseguida), su cajón tapaba el ejercicio. Ahora espera a que salga de la
     práctica (`ir`; `premiosEnEspera` está junto a `ir`). */
  function premiosLuego(lista) {
    if (document.documentElement.dataset.pantalla === 'practica') premiosEnEspera = premiosEnEspera.concat(lista);
    else mostrarPremios(lista);
  }
  /* cómo le fue para pasar a la lección siguiente (PCT_PASAR). Cada práctica con 70 % enciende uno de los botones de la
     lección (los 3 del camino, 22-dic-2026: antes eran 2 prácticas para el club y 1 en la versión libre); con el último,
     pasa, y la lección siguiente se abre en ese momento. Debajo, los mismos botoncitos del camino, encendidos. */
  function avanceTxt(a, semana) {
    if (!a) return null;
    const pct = a.pct, bien = pct >= PCT_PASAR, n = a.necesita || 4;
    const completa = estado.libre && estado.libre.completa && !a.paso;   // ya terminó la versión libre: solo cuánto acertó
    const texto = a.paso && a.ultima ? (estado.libre && estado.libre.gratis ? '🎉 ¡Terminaste toda la guía con ' + pct + ' %!' : '🎉 ¡' + pct + ' %! Terminaste la versión libre.')
      : a.paso ? '⭐ ¡' + pct + ' %! Lección lograda.'
      : completa || a.dias == null ? (bien ? '⭐ ¡' + pct + ' % de aciertos!' : '💪 ' + pct + ' % de aciertos.')
      : bien ? '⭐ ¡' + pct + ' %! Llevas ' + a.dias + ' de ' + n + ' prácticas.' + (n - a.dias === 1 ? ' ¡Una más y pasas!' : '')
      : '💪 ' + pct + ' % de aciertos. Con ' + PCT_PASAR + ' % avanzas un botón.';
    const lleva = a.paso ? n : a.dias || 0;
    const botones = completa || a.dias == null ? null : el('div', { class: 'botones-avance aparece d3', 'aria-hidden': 'true' },
      Array.from({ length: n }, (_, k) => {
        const nota = ((estado.juego.botones || {})[String(semana)] || [])[k];
        return el('span', { class: 'boton-mini' + (k < lleva ? ' lleno logro-' + colorNota(nota) : '') + (bien && k === lleva - 1 ? ' nuevo' : ''), text: k === RITMO_BOTON ? '🥁' : '' });
      }));
    return [el('p', { class: 'avance-txt aparece d3' + (bien || a.paso ? ' bien' : ''), text: texto }), botones];
  }

  /* ---------- El club (versión libre): planes con acceso total y clases en vivo, y los libros en Amazon ---------- */
  /* Según el instrumento (23-dic-2026): piano tiene 61 lecciones y violín 59, y en Amazon solo está la serie de piano.
     «{N}» en los textos se cambia por las lecciones de su instrumento. */
  const insActual = () => (estado && estado.instrumento) || 'piano';
  const enAmazon = () => insActual() === 'piano';
  const conN = t => t.replace('{N}', ((window.Plan || {})[insActual()] || []).length || 60);
  const MOTIVOS = {
    energia: ['¡Se acabó tu energía de hoy! ⚡', 'Mañana se recarga. ¿Quieres practicar sin límites?'],
    leccion: ['Esta lección es del plan completo 🔒', 'La versión libre llega hasta la lección 3 de la etapa 3.'],
    libro: ['Este libro está en Amazon 📚', 'Cada libro trae sus lecciones con dibujos, ejemplos y prácticas.'],
    completa: ['¡Terminaste la versión libre! 🎉', 'Ya empezaste la etapa 3. ¡No la dejes a medias!'],
    /* el enlace de un alumno inactivo o de una app vencida abre la versión de prueba, con su avance guardado (30-oct) */
    exalumno: ['¡Te extrañamos en el club! 🌲', 'Tu avance sigue guardado. Vuelve al club para seguir con todo.'],
    vencida: ['Tu app venció ⏳', 'Tu avance sigue guardado. Renuévala para seguir con las {N} lecciones y tus libros.']
  };
  /* En Android (17-dic-2026): nada de WhatsApp ni Amazon (Google Play no deja mandar a pagar afuera; la dueña eligió
     dejar solo la compra en Play). Mientras no esté el cobro, la app de Android es gratis y completa: este espacio lo ve
     solo quien entra con un enlace que el servidor deja en la versión de prueba (un ex alumno). */
  const MOTIVOS_PLAY = {
    energia: ['¡Se acabó tu energía de hoy! ⚡', 'Mañana se recarga. Tu fogata te espera.'],
    leccion: ['Esta lección todavía no se abre 🔒', 'Sigue practicando: tu avance queda guardado.'],
    libro: ['Este libro todavía no se abre 📚', 'Sigue practicando: tu avance queda guardado.'],
    completa: ['¡Terminaste! 🎉', 'Puedes repasar cualquier lección del camino.'],
    exalumno: ['¡Te extrañamos en el bosque! 🌲', 'Tu avance sigue guardado.'],
    vencida: ['Tu app venció ⏳', 'Tu avance sigue guardado.']
  };
  /* La compra en Google Play (18-dic-2026; la dueña: «crea el botón»). Cuando ya no es gratis (BOSQUE_PLAY_GRATIS), este
     cajón vende la app completa con los precios que da Google para el país de quien compra (5,99 USD al mes o 49,99 USD
     al año, con 14 días gratis la primera vez). Comprar y «Ya la compré» pasan antes por el filtro de adultos. */
  const MOTIVOS_COMPRA = {
    energia: ['¡Se acabó tu energía de hoy! ⚡', 'Con la app completa practicas sin límite.'],
    leccion: ['Esta lección es de la app completa 🔒', 'Ábrela y sigue todo el camino.'],
    libro: ['Este libro es de la app completa 📚', 'Ábrela y lee tus libros aquí.'],
    completa: ['¡Terminaste la versión libre! 🎉', 'Sigue con las {N} lecciones.'],
    vencida: ['Tu app venció ⏳', 'Tu avance sigue guardado. Renuévala para seguir.']
  };
  const precio = p => { try { return new Intl.NumberFormat('es', { style: 'currency', currency: p.currency }).format(Number(p.value)); } catch (e) { return p.value + ' ' + p.currency; } };
  const diasGratis = p => { const m = /^P(\d+)([DW])$/.exec((p && p.freeTrialPeriod) || ''); return m ? Number(m[1]) * (m[2] === 'W' ? 7 : 1) : 0; };
  function compraPlay(motivo) {
    const [titulo, sub] = (MOTIVOS_COMPRA[motivo] || ['La app completa 🌲', 'Todo el bosque, sin límites.']).map(conN);
    const planes = el('div', { class: 'acciones planes-play' }, el('p', { class: 'cargando', text: 'Buscando los precios…' }));
    const prueba = el('p', { class: 'prueba-play', hidden: true });
    let cerrar;
    cerrar = cajon(el('div', { class: 'premio club' },
      retratoVivo('osito', 'retrato'),
      el('h2', { text: titulo }), el('p', { text: sub }),
      el('ul', { class: 'club-lista' },
        el('li', { text: conN('🌲 Las {N} lecciones, sin límite de energía') }),
        el('li', { text: '📚 Los 7 libros dentro de la app' })),
      prueba, planes,
      el('p', { class: 'renueva-play', text: 'Se renueva sola. Cancélala cuando quieras en Google Play.' }),
      el('div', { class: 'acciones' },
        puff('Ya la compré', 'papel', () => { cerrar(); setTimeout(() => adulto(restaurarCompra), 420); }),
        puff('Ahora no', 'papel', () => cerrar()))));
    Api.compra.planes().then(lista => {
      if (!lista || !lista.length) throw new Error();
      const mes = lista.find(x => x.itemId === 'app_mensual'), ano = lista.find(x => x.itemId === 'app_anual');
      const ahorro = mes && ano && Number(mes.price.value) > 0 ? Math.round((1 - Number(ano.price.value) / (12 * Number(mes.price.value))) * 100) : 0;
      const dias = diasGratis(mes) || diasGratis(ano);
      if (dias) { prueba.textContent = '🎁 ' + dias + ' días gratis la primera vez'; prueba.hidden = false; }
      const boton = (x, cuando, color, extra) => puff(precio(x.price) + ' ' + cuando + (extra || ''), color, () => { cerrar(); setTimeout(() => adulto(() => comprarPlan(x.itemId)), 420); });
      planes.replaceChildren(...[
        ano ? boton(ano, 'al año', 'ocre', ahorro >= 5 ? '<small>ahorras ' + ahorro + ' %</small>' : '') : null,
        mes ? boton(mes, 'al mes', 'cielo') : null].filter(Boolean));
    }).catch(() => llenar(planes, el('p', { class: 'cargando', text: 'La compra no está lista ahora. Intenta más tarde.' })));
  }
  async function comprarPlan(id) {
    try {
      const d = await Api.compra.comprar(id, estado && estado.alumno);
      aviso('🎉 ¡Listo! Abriendo tu bosque completo…');
      setTimeout(() => Api.compra.entrar(d.clave), 1200);
    } catch (e) {
      if (e && e.name === 'AbortError') return;   // cerró la ventana de Google: nada que decir
      aviso(e && e.message ? e.message : 'No se pudo comprar. Intenta otra vez.');
    }
  }
  async function restaurarCompra() {
    aviso('Buscando tu compra…');
    try {
      const r = await Api.compra.restaurar(true, !!(estado && estado.plan));
      if (!r || r.ninguna) aviso('No encontramos una compra en este celular.');
      else if (r.entra) aviso('🎉 ¡Encontramos tu compra!');
      else aviso(r.vigente ? 'Tu compra ya está activa ✓' : 'Esa compra ya venció. Puedes renovarla aquí 🌲');
    } catch (e) { aviso(e && e.message ? e.message : 'No se pudo revisar. Intenta otra vez.'); }
  }
  function clubPlay(motivo) {
    if (Api.compra.posible() && motivo !== 'exalumno') { compraPlay(motivo); return; }
    const [titulo, sub] = (MOTIVOS_PLAY[motivo] || ['El bosque de Sprinkloud 🌲', 'Practica unos minutos cada día.']).map(conN);
    let cerrar;
    cerrar = cajon(el('div', { class: 'premio club' },
      retratoVivo('osito', 'retrato'),
      el('h2', { text: titulo }), el('p', { text: sub }),
      el('div', { class: 'acciones' },
        sinCuenta() ? puff('🔐 Guardar mi progreso', 'madera', () => { cerrar(); setTimeout(cuenta, 420); }) : null,
        puff('Seguir', 'papel', () => cerrar()))));
  }
  function club(motivo) {
    const origen = estado && estado.libre && estado.libre.motivo;   // ex alumno o app vencida
    if (Api.play) { clubPlay(motivo || origen); return; }
    const m = motivo || origen;
    const [titulo, sub] = (m === 'libro' && !enAmazon() ? ['Este libro es del plan completo 📚', 'Cada libro trae sus lecciones con dibujos, ejemplos y prácticas.']
      : MOTIVOS[m] || ['Club musical Sprinkloud ⭐', 'Aprende música con tu maestra, tu app y tus libros.']).map(conN);
    const abrir = url => { S.toque(); window.open(url, '_blank', 'noopener'); };
    /* suscribirse en el sitio (27-dic-2026): el pase se pide al abrir el cajón, así el toque abre la pestaña al instante.
       Si todavía no llegó (o falló), la página abre igual, sin pase: al pagar se crea una cuenta nueva con su correo. */
    let pase = null;
    Api.pase(estado && estado.alumno).then(p => { pase = p; }, () => { });
    const suscribir = () => abrir(window.BOSQUE_CLUB.suscribir + (pase ? '#pase=' + pase : ''));
    const pedir = origen === 'vencida' ? ['🌲 Renovar mi app', null, suscribir] : origen === 'exalumno' ? ['💬 Volver al club', window.BOSQUE_CLUB.volver] : ['💬 Quiero un plan', window.BOSQUE_CLUB.planes];
    let cerrar;
    const contenido = el('div', { class: 'premio club' },
      retratoVivo('osito', 'retrato'),
      el('h2', { text: titulo }), el('p', { text: sub }),
      el('p', { class: 'club-dice', html: 'Con un plan del <b>Club musical Sprinkloud</b> tienes:' }),
      el('ul', { class: 'club-lista' },
        el('li', { text: conN('🌲 Las {N} lecciones del bosque y energía sin límite') }),
        el('li', { text: '📚 Los 7 libros dentro de la app' }),
        el('li', { text: (insActual() === 'violin' ? '🎻' : '🎹') + ' Clases de música en vivo con tu maestra' }),
        el('li', { text: '📱 O solo la app completa: 5,99 USD al mes o 49,99 USD al año' })),
      el('div', { class: 'acciones' },
        puff(pedir[0], 'ocre', pedir[2] || (() => abrir(pedir[1]))),
        origen === 'vencida' ? null : puff('📱 Comprar solo la app', 'rosa', suscribir),
        enAmazon() ? puff('📚 Libros en Amazon', 'cielo', () => abrir(window.BOSQUE_CLUB.amazon)) : null,
        sinCuenta() ? puff('🔐 Guardar mi progreso', 'madera', () => { cerrar(); setTimeout(cuenta, 420); }) : null,
        puff('Ahora no', 'papel', () => cerrar())));
    cerrar = cajon(contenido);
  }

  /* ---------- «Guardar mi progreso con Google» (versión libre, 30-oct) ----------
     El botón lo dibuja Google (Google Identity Services, se carga solo al abrir este cajón). Al entrar, la app se recarga
     con la clave del bosque de esa persona (Api.entrarGoogle). */
  const sinCuenta = () => !!(estado && estado.cuenta === false && window.BOSQUE_GOOGLE_ID);   // alumnos y versión libre (30-oct)
  let googleListo = null;
  function cargarGoogle() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    return googleListo || (googleListo = new Promise((ok, mal) => {
      const s = el('script', { src: 'https://accounts.google.com/gsi/client', async: true });
      s.onload = ok; s.onerror = () => { googleListo = null; mal(new Error('No se pudo abrir Google. Revisa tu internet.')); };
      document.head.append(s);
    }));
  }
  function cuenta(volver) { adulto(() => cuentaGoogle(volver)); }   // en Android, antes pasa un adulto
  function cuentaGoogle(volver) {
    let cerrar;
    const lugar = el('div', { class: 'google-boton' }, el('p', { class: 'cargando', text: 'Abriendo Google…' }));
    const contenido = el('div', { class: 'premio club' },
      retratoVivo('osito', 'retrato'),
      el('h2', { text: volver ? 'Entra con tu cuenta 🔐' : 'Guarda tu progreso 🔐' }),
      el('p', { text: volver ? 'Sigue donde te quedaste, en este celular o en la computadora.' : 'Con tu cuenta de Google no pierdes tu avance y puedes seguir en otro celular o en la computadora.' }),
      lugar,
      el('div', { class: 'acciones' }, puff('Ahora no', 'papel', () => cerrar())));
    cerrar = cajon(contenido);
    cargarGoogle().then(() => {
      google.accounts.id.initialize({
        client_id: window.BOSQUE_GOOGLE_ID,
        callback: async resp => {
          llenar(lugar, el('p', { class: 'cargando', text: 'Guardando tu progreso…' }));
          try { await Api.entrarGoogle(resp.credential); }
          catch (e) { llenar(lugar, el('p', { class: 'cargando', text: e.message || 'No se pudo entrar con Google. Intenta otra vez.' })); }
        }
      });
      lugar.replaceChildren();
      google.accounts.id.renderButton(lugar, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es', width: Math.min(300, lugar.clientWidth || 280) });
    }).catch(e => llenar(lugar, el('p', { class: 'cargando', text: e.message })));
  }

  /* ---------- Solo para adultos (17-dic-2026, app de Android: la política de Familias de Google Play) ----------
     La app también es para niños. En Android, antes de compartir, escribirnos o entrar con Google, un adulto resuelve una
     multiplicación (dos cifras por una: difícil para un niño chico, fácil para un adulto). Borrar la cuenta la pide siempre,
     también en la web. Si se equivoca, otra cuenta. */
  function adulto(seguir, siempre) {
    if (!Api.play && !siempre) { seguir(); return; }
    let a = 0, b = 0, cerrar;
    const pregunta = el('p', { class: 'adulto-pregunta', 'aria-live': 'polite' });
    const nueva = () => { a = 11 + Math.floor(Math.random() * 9); b = 3 + Math.floor(Math.random() * 7); pregunta.textContent = a + ' × ' + b + ' = ?'; };
    const campo = el('input', { class: 'adulto-campo', type: 'text', inputmode: 'numeric', pattern: '[0-9]*', maxlength: '3', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': 'Resultado' });
    const listo = () => {
      const v = campo.value.trim();
      if (v && Number(v) === a * b) { cerrar(); setTimeout(seguir, 420); return; }
      if (v) { aviso('Esa no es. Prueba con esta 🙂'); nueva(); } else aviso('Escribe el resultado ✏️');
      campo.value = ''; campo.focus();
    };
    campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); listo(); } });
    nueva();
    cerrar = cajon(el('div', { class: 'premio club adulto' },
      el('h2', { text: 'Solo para adultos 🔑' }),
      el('p', { text: 'Resuelve para seguir.' }),
      pregunta, campo,
      el('div', { class: 'acciones' }, puff('Seguir', 'ocre', listo), puff('Cancelar', 'papel', () => cerrar()))));
    setTimeout(() => campo.focus({ preventScroll: true }), 60);
  }

  /* ---------- «Borrar mi cuenta» (17-dic-2026: lo pide Google Play; la dueña: «que la borre al instante») ----------
     Al final de la biblioteca. Después del filtro para adultos y de confirmar, el servidor la borra en ese momento
     (Registro_Sprinkloud/maestros, 9h) y el celular olvida todo: el bosque vuelve a empezar como la primera vez.
     estado.borrar: 'local' (versión libre sin cuenta: solo el celular), 'cuenta' o 'google' (un alumno del club quita su
     cuenta de Google; su bosque del club sigue). */
  const TEXTOS_BORRAR = {
    local: ['Borrar mi avance', '¿Borrar tu avance? 🗑️', 'Se borran de este celular tus lecciones, tus malvaviscos y tu casita. No se puede deshacer.', 'Sí, borrar todo'],
    google: ['Borrar mi cuenta de Google', '¿Borrar tu cuenta de Google? 🗑️', 'Se quita tu cuenta de Google del bosque y tus avisos. Tu avance del club sigue con tu maestra.', 'Sí, borrarla'],
    cuenta: ['Borrar mi cuenta', '¿Borrar tu cuenta? 🗑️', 'Se borran tu cuenta, tus lecciones, tus malvaviscos y tu casita. No se puede deshacer.', 'Sí, borrar todo']
  };
  function borrarCuenta() {
    const tipo = TEXTOS_BORRAR[estado.borrar] ? estado.borrar : 'cuenta', [, titulo, texto, si] = TEXTOS_BORRAR[tipo];
    adulto(() => {
      let cerrar;
      const boton = puff(si, 'rosa', async () => {
        boton.disabled = true; boton.querySelector('.cara').textContent = 'Borrando…';
        try {
          await Api.borrar(tipo === 'google');
          cerrar();
          aviso(tipo === 'google' ? 'Listo: quitamos tu cuenta de Google' : 'Listo: borramos todo 🌱');
          // vuelve a empezar: sin la clave en la dirección (en la prueba se queda en la prueba)
          setTimeout(() => tipo === 'google' ? location.reload() : location.replace(location.pathname + (Api.demo ? location.search : '')), 1400);
        } catch (e) { boton.disabled = false; boton.querySelector('.cara').textContent = si; aviso(e.message || 'No se pudo borrar. Revisa tu internet.'); }
      });
      cerrar = cajon(el('div', { class: 'premio club' },
        el('h2', { text: titulo }), el('p', { text: texto }),
        el('div', { class: 'acciones' }, boton, puff('No, volver', 'papel', () => cerrar()))));
    }, true);
  }

  function confeti() {
    if (!window.confetti || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const formas = (NAVIDAD ? ['❄️', '⭐', '🎄', '🎁'] : ['🍂', '⭐', '🎵', '🔥']).map(t => confetti.shapeFromText({ text: t, scalar: 2 }));
    const tiro = (x, ang) => confetti({ particleCount: 40, spread: 70, angle: ang, origin: { x, y: .7 }, shapes: formas, scalar: 2, ticks: 220, disableForReducedMotion: true });
    tiro(.15, 60); tiro(.85, 120); setTimeout(() => tiro(.5, 90), 350);
  }

  /* ---------- Cajón que sube (premios, elegir un mueble) ---------- */
  function cajon(contenido) {
    const antes = document.activeElement;
    const velo = el('div', { class: 'velo' }), c = el('div', { class: 'cajon', role: 'dialog', 'aria-modal': 'true', tabindex: '-1' }, contenido);
    const titulo = c.querySelector('h2'); if (titulo) { titulo.id = 'cajon-titulo'; c.setAttribute('aria-labelledby', 'cajon-titulo'); }
    let cerrado = false;
    const cerrar = () => {
      if (cerrado) return; cerrado = true;
      document.removeEventListener('keydown', teclas);
      velo.classList.remove('abierto'); c.classList.remove('abierto'); setTimeout(() => { velo.remove(); c.remove(); }, 380);
      if (antes && antes.focus && document.contains(antes)) antes.focus();   // el foco vuelve a donde estaba
    };
    /* Escape cierra; Tab da la vuelta dentro del cajón */
    const teclas = e => {
      if (e.key === 'Escape') { e.preventDefault(); cerrar(); return; }
      if (e.key !== 'Tab') return;
      const f = [...c.querySelectorAll('button, [href], input, select, [tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener('keydown', teclas);
    velo.addEventListener('click', cerrar);
    document.body.append(velo, c);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      velo.classList.add('abierto'); c.classList.add('abierto');
      (c.querySelector('.ficha-cosa, .hoja-lugares') ? c : c.querySelector('button') || c).focus({ preventScroll: true });   // en una ficha, el foco va a la hoja: no marca el dibujo
    }));
    return cerrar;
  }
  const festejar = r => { if (r && r.insignias && r.insignias.length) mostrarPremios(r.insignias); };
  function mostrarPremios(lista) {
    if (!lista.length) return;
    /* 26-nov-2026: con los logros nuevos, un alumno que ya practicaba puede ganar muchas medallas de una vez. Si son más de
       dos, van todas juntas en un solo festejo (los amigos siguen saliendo de a uno). */
    const medallas = lista.filter(x => !x.startsWith('amigo:'));
    if (medallas.length > 2) {
      const otros = lista.filter(x => x.startsWith('amigo:'));
      const nombreDe = id => (estado.catalogo.insignias.find(i => i.id === id) || {}).nombre || '';
      S.festejo(); S.frase('insignia', 1200);
      let cerrarVarias;
      const varias = el('div', { class: 'premio' },
        el('h2', { text: '¡Ganaste ' + medallas.length + ' medallas!' }),
        el('div', { class: 'insignias premio-varias' }, medallas.map(id => el('div', { class: 'insignia' }, el('div', { class: 'medalla' }, arte(id)), el('span', { text: nombreDe(id) })))),
        el('div', { class: 'acciones' }, puff('¡Genial!', 'ocre', () => { cerrarVarias(); setTimeout(() => mostrarPremios(otros), 450); })));
      cerrarVarias = cajon(varias);
      return;
    }
    const [x, ...resto] = lista;
    const amigo = x.startsWith('amigo:') ? x.slice(6) : null;
    const nombre = amigo ? (estado.catalogo.personajes.find(p => p.id === amigo) || {}).nombre : (estado.catalogo.insignias.find(i => i.id === x) || {}).nombre;
    S.festejo(); S.frase(amigo ? 'amigo' : 'insignia', 1200);
    let cerrar;
    const contenido = el('div', { class: 'premio' },
      amigo ? retratoVivo(amigo, 'retrato', 'celebra') : el('div', { class: 'medalla' }, arte(x)),
      el('h2', { text: amigo ? '¡Llegó ' + (amigo === 'ardilla' ? 'la ' : 'el ') + nombre.toLowerCase() + ' a tu bosque!' : '¡Nueva insignia!' }),
      el('p', { text: amigo ? '¡Ya está en tus calcomanías!' : nombre }),
      el('div', { class: 'acciones' },
        puff('📸 Compartir', 'rosa', () => adulto(() => amigo ? window.Compartir.amigo(estado, amigo, nombre) : window.Compartir.insignia(estado, x, nombre))),
        puff('¡Genial!', 'ocre', () => { cerrar(); setTimeout(() => mostrarPremios(resto), 450); })));
    cerrar = cajon(contenido);
  }

  /* ---------- Mi casita: un lienzo de calcomanías (idea de la dueña) ----------
     Cada compra queda en la bandeja; al tocarla se pega en el cuarto que se está viendo y se arrastra donde uno quiera.
     La que se pega o se sube después queda encima (z). Tocar una pegada la elige: agrandar, achicar, voltear, subir, bajar o guardarla. */
  /* ---------- El álbum (16-nov-2026, idea de la dueña): la casita y los mapas son páginas donde se pegan calcomanías ----------
     Cada calcomanía pegada dice en qué página está (`e`: el mapa; sin `e`, la casita). Los amigos que están de visita son
     calcomanías («amigo-<id>») y los mapas se compran en la tienda. */
  const NOMBRE_REGALO = { galletas: 'Galletas', cacao: 'Cacao', pescado: 'Pescado', sopa: 'Sopa',
    sandwich: 'Sándwich', limonada: 'Limonada', pastel: 'Pastel', sandia: 'Sandía', te: 'Té', queso: 'Queso', helado: 'Helado',
    zanahoria: 'Zanahoria', fresas: 'Fresas', miel: 'Miel', manzana: 'Manzana' };
  const ACCION_ICO = { hornear: '🍪', servir: '☕', cancion: '🎵', melodia: '🎶', cucu: '🐦', dormir: '💤', mecer: '🍃', pulso: '🎼', luz: '💡',
    navegar: '🌊', nadar: '💦', saltar: '💦', croar: '🐸', pescar: '🎣',
    revolotear: '🦋', esconder: '🐢', aletear: '🪶', viento: '🍃', roer: '🪵', campana: '🔔',
    // 26-nov-2026, el picnic y el huerto
    volar: '🪁', girar: '🌀', caminar: '🐌', timbre: '🔔', rodar: '🛞', burbujas: '🫧', picotear: '🐦', regar: '💧', balde: '🪣' };
  /* el dibujito del sello de una mejora: lo que prepara (si da un regalo) o lo que hace */
  const icoMejora = m => (m.regalo && EMOJI['regalo-' + m.regalo]) || ACCION_ICO[m.accion] || '⭐';
  const itemDe = id => estado.catalogo.tienda.find(t => t.id === id);
  /* ---------- Los trofeos también se colocan (31-dic-2026) ----------
     La dueña: «hay imágenes de los trofeos que también se pueden colocar en la casita, en los mapas, en lugar de que solo se
     queden como trofeos». Un trofeo colocado se llama «trofeo-<insignia>». El servidor todavía no los conoce (rechazaría TODO
     el guardado de la casita), así que por ahora su lugar se recuerda en este celular (localStorage) y nunca se le manda. */
  const esTrofeo = id => id.startsWith('trofeo-');
  const llaveTrofeos = () => 'bosque-trofeos-' + (estado.alumno || '') + '-' + (estado.instrumento || '');
  function trofeosPuestos() {
    let t = {}; try { t = JSON.parse(localStorage.getItem(llaveTrofeos())) || {}; } catch (e) { }
    const mios = new Set(estado.juego.insignias), inv = estado.juego.inventario;
    return Object.fromEntries(Object.entries(t).filter(([id, c]) => esTrofeo(id) && mios.has(id.slice(7)) && c && (!c.e || inv.includes('mapa-' + c.e))));
  }
  const dondeEsta = id => { const c = esTrofeo(id) ? trofeosPuestos()[id] : (estado.juego.casa || {})[id]; return c ? c.e || 'casa' : null; };
  /* el tamaño de cada trofeo en la casita (en % de la página) y lo que hace al tocarlo; los demás miden 8 y brillan */
  const TROFEO_TAM = { dias20: 11, tnavidad: 14, dias30: 24, dias50: 17, racha14: 13, racha3: 10, racha21: 8, aciertos500: 8, aciertos2500: 16, guia: 9, casa5: 14, casa20: 14, volvio: 13, tmusica: 11 };
  const TROFEO_HACE = { racha21: 'luz', racha3: 'hornear', racha14: 'hornear', racha50: 'volar', tnino: 'volar', dias5: 'viento', dias20: 'viento', dias30: 'viento', tmadre: 'viento', racha30: 'mecer', racha100: 'campana',
    aciertos50: 'melodia', aciertos1000: 'melodia', aciertos2500: 'cancion', aciertos5000: 'melodia', aciertos10000: 'melodia', tmusica: 'melodia', madrugador: 'servir', preparados5: 'hornear', dias50: 'dormir' };
  const mejorada = id => (estado.juego.mejoras || []).includes(id);
  /* el fondo suave de cada lugar y su versión borrosa (herramientas/relieve/suaves.py) */
  const escenaDe = id => 'assets/ilustraciones/' + (id === 'casa' ? 'casita-quieta' : 'escenario-' + id) + '.webp';
  const anchaDe = id => escenaDe(id).replace('.webp', '-ancho.webp');   // el mismo dibujo con más paisaje alrededor (herramientas/relieve/escenas.py)
  const SOBRA = id => id === 'casa' ? { x: .45, y: .6 } : { x: .6, y: .35 };   // cuánto paisaje de más trae a cada lado, en partes de la página
  const paginas = () => [{ id: 'casa', nombre: 'Mi casita', img: 'assets/ilustraciones/casita-quieta.webp', mini: 'assets/ilustraciones/casita-quieta-mini.webp', tengo: true }]
    .concat(estado.catalogo.tienda.filter(t => t.tipo === 'mapa').map(t => ({ id: t.mapa, nombre: t.nombre, img: 'assets/ilustraciones/escenario-' + t.mapa + '.webp',
      mini: 'assets/ilustraciones/escenario-' + t.mapa + '-mini.webp', item: t, tengo: estado.juego.inventario.includes(t.id) })));
  let paginaVista = 'casa';
  const luces = new Set();   // lámparas encendidas (mientras la app está abierta)
  /* el ancho de cada calcomanía en % de la página. Los amigos guardan su tamaño entre ellos (BOSQUE_AMIGOS, del osito al
     ratón); en un mapa todo se ve un poco más grande que en la casita, que se mira de cerca cuarto por cuarto */
  const AMIGO_ANCHO = { casa: 13, mapa: 19 };
  const EN_CASA = .72;   // 2-ene-2027: en la casita 3D los cuartos son más amplios, así que cada cosa ocupa un poco menos
  function tamBase(id, pagina) { return tamCrudo(id, pagina) * (!pagina || pagina === 'casa' ? EN_CASA : 1); }
  function tamCrudo(id, pagina) {
    const enMapa = !!pagina && pagina !== 'casa';
    if (id.startsWith('amigo-')) return AMIGO_ANCHO[enMapa ? 'mapa' : 'casa'] * ((window.BOSQUE_AMIGOS || {})[id.slice(6)] || .7);
    if (esTrofeo(id)) return (TROFEO_TAM[id.slice(7)] || 8) * (enMapa ? 1.4 : 1);
    const t = itemDe(id) || {};
    if (t.tam) return enMapa ? t.tam : t.tam * .7;
    return (POS[t.lugar] || [0, 0, 9])[2] * 1.35 * (enMapa ? 1.25 : 1);
  }

  /* ---------- Los stickers mejorados hacen algo (movimiento con la API de animaciones del navegador: solo transform y opacity) ---------- */
  const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)', EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';   // las mismas curvas de app.css
  const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SUBE = 'cubic-bezier(0.5, 1, 0.89, 1)', CAE = 'cubic-bezier(0.11, 0, 0.5, 0)';   // lo que salta: frena al subir y acelera igual al caer (easings.net, «Quad»)
  const cuadros = (curva, ...t) => t.map(x => ({ transform: x, easing: curva }));
  /* un péndulo: del centro a un extremo, después de extremo a extremo (pasa por el centro a su mayor velocidad, sin
     detenerse ahí) y de vuelta al centro. Con 4 extremos en 2 s cruza el centro en 0,5, 1 y 1,5 s: los clics del metrónomo */
  const pendulo = (grados, extremos) => [{ transform: 'rotate(0)', easing: SUBE, offset: 0 }]
    .concat(Array.from({ length: extremos }, (_, i) => ({ transform: 'rotate(' + (i % 2 ? grados : -grados) + 'deg)', easing: EASE_IN_OUT, offset: (i + .5) / extremos })),
      [{ transform: 'rotate(0)', offset: 1 }]);
  /* el reloj se sacude con cada «cu-cú» (en 0 y en 0,7 s) y espera quieto entre los dos */
  const CUCU = [[0, 0], [.083, -5], [.167, 5], [.25, -3], [.333, 0], [.667, 0], [.75, -5], [.833, 5], [.917, -3], [1, 0]]
    .map(([offset, g]) => ({ transform: 'rotate(' + g + 'deg)', easing: EASE_OUT, offset }));
  /* cada acción: [cuadros, opciones, origen del giro, chispitas, cada cuánto sale una chispita (ms)] */
  const MOVIMIENTOS = {
    cancion: d => [cuadros(EASE_IN_OUT, 'translateY(0) rotate(0)', 'translateY(-5%) rotate(-2deg)', 'translateY(0) rotate(0)', 'translateY(-5%) rotate(2deg)', 'translateY(0) rotate(0)'), { duration: 1200, iterations: Math.max(1, Math.round(d / 1.2)) }, '50% 100%', ['♪', '♫', '♪', '♫', '♪'], 420],
    melodia: d => [pendulo(3, Math.max(2, Math.round(d / .68))), { duration: Math.round(d * 1000) }, '50% 100%', ['♪', '♫', '♪', '♫'], 520],
    cucu: () => [CUCU, { duration: 1050 }, '50% 0', ['🐦', '🐦'], 700],
    dormir: () => [cuadros(EASE_IN_OUT, 'scale(1)', 'scale(1.04)', 'scale(1)'), { duration: 1300, iterations: 2 }, '50% 100%', ['z', 'z', 'Z'], 600],
    mecer: () => [cuadros(EASE_IN_OUT, 'rotate(0)', 'rotate(7deg)', 'rotate(-7deg)', 'rotate(5deg)', 'rotate(-5deg)', 'rotate(0)'), { duration: 1800 }, '50% 0', ['🍃'], 0],
    pulso: () => [pendulo(8, 4), { duration: 2000 }, '50% 100%', [], 0],
    navegar: () => [cuadros(EASE_IN_OUT, 'translateX(0) rotate(0)', 'translateX(45%) rotate(-2deg)', 'translateX(0) rotate(0)'), { duration: 2400 }, '50% 50%', ['💧', '💧'], 900],
    nadar: () => [cuadros(EASE_IN_OUT, 'translateX(0) rotate(0)', 'translateX(18%) rotate(3deg)', 'translateX(35%) rotate(-3deg)', 'translateX(18%) rotate(3deg)', 'translateX(0) rotate(0)'), { duration: 1800 }, '50% 50%', ['💧'], 0],
    /* el pez sube frenando y cae acelerando, como cualquier cosa que salta: la única caída con una curva que acelera */
    saltar: () => [[{ transform: 'translateY(0) rotate(0)', easing: SUBE }, { transform: 'translateY(-40%) rotate(-12deg)', easing: CAE }, { transform: 'translateY(0) rotate(0)' }], { duration: 750, iterations: 2 }, '50% 50%', ['💧', '💧'], 750],
    croar: () => [cuadros(EASE_OUT, 'scale(1, 1)', 'scale(1.1, .86)', 'translateY(-14%) scale(.96, 1.06)', 'scale(1.06, .94)', 'scale(1, 1)'), { duration: 500, iterations: 2 }, '50% 100%', [], 0],
    hornear: () => [cuadros(EASE_IN_OUT, 'rotate(0)', 'rotate(-2deg)', 'rotate(2deg)', 'rotate(-2deg)', 'rotate(0)'), { duration: 900 }, '50% 100%', ['💨', '💨'], 350],
    servir: () => [cuadros(EASE_IN_OUT, 'rotate(0)', 'rotate(-2deg)', 'rotate(2deg)', 'rotate(0)'), { duration: 700 }, '50% 100%', ['💨'], 0],
    pescar: () => [cuadros(EASE_OUT, 'rotate(0)', 'rotate(-14deg)', 'rotate(6deg)', 'rotate(0)'), { duration: 900 }, '50% 100%', ['💧'], 500],
    /* 20-nov-2026, los del lago: las libélulas dan una vuelta, la tortuga se encoge y asoma, la garza aletea, los juncos
       se doblan desde la raíz, el castor roe (tres mordiscos, como su sonido) y la boya se balancea con su campana */
    revolotear: () => [cuadros(EASE_IN_OUT, 'translate(0, 0) rotate(0)', 'translate(14%, -16%) rotate(6deg)', 'translate(-12%, -24%) rotate(-6deg)', 'translate(10%, -8%) rotate(4deg)', 'translate(0, 0) rotate(0)'), { duration: 1800 }, '50% 50%', [], 0],
    esconder: () => [[{ transform: 'scale(1, 1)', easing: EASE_OUT, offset: 0 }, { transform: 'scale(.94, .82)', easing: EASE_OUT, offset: .2 }, { transform: 'scale(.94, .82)', easing: EASE_OUT, offset: .62 }, { transform: 'scale(1.03, 1.05)', easing: EASE_OUT, offset: .82 }, { transform: 'scale(1, 1)', offset: 1 }], { duration: 1500 }, '50% 100%', [], 0],
    aletear: () => [cuadros(EASE_IN_OUT, 'translateY(0) scale(1, 1)', 'translateY(-7%) scale(1.07, .95)', 'translateY(0) scale(.97, 1.03)', 'translateY(-7%) scale(1.07, .95)', 'translateY(0) scale(1, 1)'), { duration: 1200 }, '50% 100%', [], 0],
    viento: () => [cuadros(EASE_IN_OUT, 'rotate(0)', 'rotate(6deg)', 'rotate(-4deg)', 'rotate(4deg)', 'rotate(-2deg)', 'rotate(0)'), { duration: 1800 }, '50% 100%', ['🍃'], 0],
    roer: () => [cuadros(EASE_OUT, 'rotate(0)', 'rotate(-3deg)', 'rotate(2deg)', 'rotate(-3deg)', 'rotate(2deg)', 'rotate(-3deg)', 'rotate(0)'), { duration: 1000 }, '50% 100%', [], 0],
    campana: () => [pendulo(9, 4), { duration: 1800 }, '50% 100%', ['🔔'], 0],
    regalo: () => [cuadros(EASE_OUT, 'translateY(0)', 'translateY(-12%)', 'translateY(0)', 'translateY(-7%)', 'translateY(0)'), { duration: 700 }, '50% 100%', ['💛', '💛', '💛'], 160],
    /* 26-nov-2026, el picnic y el huerto: la cometa y los globos flotan, el rehilete, la sombrilla y la veleta se
       mueven con el aire, las hormiguitas y el caracol pasean, la bicicleta y la carretilla avanzan y vuelven, las
       burbujas salen del frasco, los pajaritos y la gallina picotean, la regadera riega y el pozo sube su balde */
    volar: () => [cuadros(EASE_IN_OUT, 'translate(0, 0) rotate(0)', 'translate(6%, -14%) rotate(5deg)', 'translate(-5%, -20%) rotate(-4deg)', 'translate(3%, -8%) rotate(3deg)', 'translate(0, 0) rotate(0)'), { duration: 2000 }, '50% 100%', [], 0],
    girar: () => [pendulo(10, 4), { duration: 1600 }, '50% 100%', ['🍃'], 0],
    caminar: () => [cuadros(EASE_IN_OUT, 'translateX(0)', 'translateX(22%)', 'translateX(0)'), { duration: 2400 }, '50% 100%', [], 0],
    timbre: () => [cuadros(EASE_IN_OUT, 'translateX(0)', 'translateX(30%)', 'translateX(0)'), { duration: 2000 }, '50% 100%', ['🔔'], 0],
    rodar: () => [cuadros(EASE_IN_OUT, 'translateX(0) rotate(0)', 'translateX(24%) rotate(-2deg)', 'translateX(0) rotate(0)'), { duration: 1800 }, '50% 100%', [], 0],
    burbujas: () => [cuadros(EASE_OUT, 'scale(1)', 'scale(1.06, .95)', 'scale(1)'), { duration: 500, iterations: 2 }, '50% 100%', ['🫧', '🫧', '🫧', '🫧'], 280],
    picotear: () => [cuadros(EASE_OUT, 'rotate(0)', 'rotate(7deg)', 'rotate(0)', 'rotate(7deg)', 'rotate(0)', 'rotate(7deg)', 'rotate(0)'), { duration: 1200 }, '50% 100%', ['♪'], 0],
    regar: () => [[{ transform: 'rotate(0)', easing: EASE_OUT, offset: 0 }, { transform: 'rotate(-18deg)', easing: EASE_OUT, offset: .25 }, { transform: 'rotate(-18deg)', easing: EASE_OUT, offset: .75 }, { transform: 'rotate(0)', offset: 1 }], { duration: 1600 }, '50% 100%', ['💧', '💧', '💧'], 260],
    balde: () => [cuadros(EASE_IN_OUT, 'translateY(0)', 'translateY(-3%)', 'translateY(0)', 'translateY(-3%)', 'translateY(0)'), { duration: 1400 }, '50% 100%', ['💧', '💧'], 500],
    /* 31-dic-2026: todo responde al tocarlo. Lo que no está mejorado hace un gestito; un trofeo brilla */
    gesto: () => [cuadros(EASE_OUT, 'scale(1, 1)', 'scale(1.05, .94)', 'scale(.985, 1.03)', 'scale(1, 1)'), { duration: 420 }, '50% 100%', [], 0],
    brillar: () => [cuadros(EASE_OUT, 'scale(1)', 'scale(1.09) rotate(-2deg)', 'scale(.99) rotate(1deg)', 'scale(1)'), { duration: 700 }, '50% 100%', ['✨', '✨'], 180]
  };
  /* una chispita (una nota, una gota, un corazón, o el dibujo de un regalo) que sale de arriba de la calcomanía y sube */
  function chispa(capa, b, contenido, espera, lado) {
    const s = el('span', { class: 'chispa', 'aria-hidden': 'true', style: 'left:' + b.style.left + ';top:calc(' + b.style.top + ' - ' + (parseFloat(b.style.width) * .38) + '%)' }, contenido);
    capa.append(s);
    const dx = (lado || 0) * .9, op = { duration: 1300, delay: espera || 0, fill: 'both' };
    /* dos animaciones: sube frenando (transform) y se ve casi todo el viaje (opacity); con una sola curva se borraba enseguida */
    if (!quieto()) s.animate([{ transform: 'translate(-50%, -50%) scale(.9)' }, { transform: 'translate(calc(-50% + ' + dx + 'em), -260%) scale(1)' }], Object.assign({ easing: EASE_OUT }, op));
    else s.style.transform = 'translate(-50%, -100%)';
    s.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .6 }, { opacity: 0 }], op).onfinish = () => s.remove();
    return s;
  }
  function jugar(capa, b, accion) {
    const m = MOVIMIENTOS[accion], dibujo = b.querySelector('.calco-arte');
    if (!m || !dibujo) return false;
    /* si ya está actuando, otro toque no lo reinicia: una animación que vuelve a empezar hace saltar el dibujo a su
       lugar (la canoa a mitad de viaje). Termina lo suyo y recién entonces puede actuar otra vez */
    if (dibujo.getAnimations().some(a => a.id === 'accion' && a.playState === 'running')) return false;
    S.callar();
    dibujo.getAnimations().forEach(a => { if (!a.animationName) a.cancel(); });   // un saludo a medias sí se corta (la respiración de los amigos, no)
    const callado = accion === 'gesto' || accion === 'brillar';
    const dur = callado ? 0 : S.juguete(accion);
    if (callado) S.toque(); else S.frase('juguete:' + accion, (dur || 1.6) * 1000 + 150);
    if (dur > 1.5 && S.pref.musica && S.musica && S.musica.silenciar) S.musica.silenciar(dur * 1000);   // la canción de la casita se calla mientras suena
    const [marcos, op, origen, chispitas, cada] = m(dur || 1.6);
    dibujo.style.transformOrigin = origen;
    const a = quieto() ? dibujo.animate([{ opacity: 1 }, { opacity: .6 }, { opacity: 1 }], { duration: 400, easing: 'ease' })   // sin moverse: solo parpadea
      : dibujo.animate(marcos, op);
    a.id = 'accion';
    chispitas.forEach((c, i) => chispa(capa, b, c, i * cada, i % 2 ? 1 : -1));
    return true;
  }

  /* ---------- Sin esperas (16-nov-2026, la dueña: «la carga y el tiempo de espera tienen que estar nulos o mínimos») ----------
     Cada pedido al servidor tarda de 2 a 3 segundos (Google). Por eso comprar, mejorar, preparar un regalo, darlo y
     guardar el álbum se ven AL INSTANTE: la app aplica el cambio con las mismas reglas del servidor y lo manda por
     detrás, en orden. Cuando llega la última respuesta, el estado del servidor reemplaza al de la app. Si el servidor
     rechaza algo, se avisa, se vuelve a pedir el estado y se repinta la pantalla. */
  let colaJuego = Promise.resolve(), pendientes = 0, filtroTienda = null, volverTienda = null;
  function porDetras(cambio, pedido, alLlegar) {
    cambio(estado.juego);
    pendientes++;
    colaJuego = colaJuego.then(pedido).then(r => {
      pendientes--;
      if (!pendientes && r && r.estado) estado = r.estado;   // ya no queda nada en camino: manda el servidor
      if (alLlegar) alLlegar(r);
    }, async e => {
      pendientes--;
      aviso(e.message);
      try { estado = await Api.cargar(); } catch (x) { return; }
      const activa = document.querySelector('.pantalla.activa');
      if (activa && activa.id === 'casita') casita(); else if (activa && activa.id === 'tienda') tienda(filtroTienda, volverTienda);
    });
  }
  /* los dibujos del álbum se bajan apenas entra, mientras mira el camino: al abrir la casita o un mapa ya están */
  let precargado = false;
  function precargarAlbum() {
    if (precargado || !estado) return; precargado = true;
    const pedir = () => {
      const jg = estado.juego;
      paginas().filter(pg => pg.tengo).map(pg => pg.img)
        .concat(jg.inventario.filter(id => !id.startsWith('mapa-')).concat((jg.personajes || []).map(a => 'amigo-' + a)).filter(id => IMAGENES.has(id)).map(id => 'assets/arte/' + id + '.webp'))
        .forEach(src => { new Image().src = src; });
      if (casa3dPuede()) import('./casita3d.js').catch(() => { });   // la maqueta, lista para cuando abra la casita
    };
    (window.requestIdleCallback || (f => setTimeout(f, 1200)))(pedir);
  }

  /* mejorar un sticker: se ve qué va a hacer (su dibujito) y cuánto cuesta; sin frases */
  function ofrecerMejora(t, listo) {
    const m = t.mejora, falta = m.precio - estado.juego.malvaviscos;
    let cerrar, ocupado = false;
    cerrar = cajon(el('div', { class: 'premio mejora' },
      el('div', { class: 'mejora-arte' }, arte(t.id), el('span', { class: 'sello', 'aria-hidden': 'true', text: icoMejora(m) })),
      el('h2', { text: t.nombre }),
      el('span', { class: 'precio', html: MALVAVISCO + m.precio }),
      el('div', { class: 'acciones', style: 'grid-template-columns:1fr' },
        puff(falta > 0 ? 'Faltan ' + falta : '⭐ Mejorar', falta > 0 ? 'plomo' : 'ocre', () => {
          if (falta > 0) { S.error(); S.frase('falta', 500); return; }
          if (ocupado || mejorada(t.id)) return; ocupado = true;
          porDetras(j => { j.malvaviscos -= m.precio; j.mejoras = (j.mejoras || []).concat([t.id]); }, () => Api.mejorar(t.id), festejar);
          S.caja(); S.frase('mejora', 800); cerrar(); listo && listo();
        }))));
  }

  /* La cámara de cada página (16-nov-2026, pedido de la dueña: «en lugar de las etiquetas de las habitaciones, que se pueda
     hacer zoom y deslizarse por el escenario»): z = cuánto se acerca; tx, ty = corrimiento en % del lienzo. */
  const ZOOM_MAX = 4;
  const camaras = {};   // dónde quedó la cámara de cada página (mientras la app está abierta)
  const LUPA = mas => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M7.5 10.5h6' + (mas ? 'M10.5 7.5v6' : '') + '"/></svg>';

  /* dónde se dibuja una cosa de la casita en el dibujo quieto (la tienda, el respaldo): su centro, en % de la página */
  function enDibujo(id, p, ancho) {
    const CM = window.CasaMapa, q = CM.proyecta(p); if (CM.esPared(p.pl) || CM.tipo(id) === 'acostado') return q;
    return { x: q.x, y: q.y + ancho * (CM.fondo(id) * .69 - .45) };   // su pie, no su centro, es lo que toca el piso
  }
  /* Guardar la casita. El lugar 3D viaja en `z` (un número grande). Si algún día el servidor no lo aceptara, se guarda con un número chico,
     como siempre, y el lugar 3D se recuerda en este celular: nunca se pierde lo que el alumno decoró */
  const llaveLugares = () => 'bosque-casita-lugares-' + (estado.alumno || '') + '-' + (estado.instrumento || '');
  const plana = c => Object.fromEntries(Object.entries(c).map(([id, o]) => [id, o.z >= 10000 ? Object.assign({}, o, { z: o.z % 100 }) : o]));
  let casaPlana = false; try { casaPlana = localStorage.getItem('bosque-casita-plana') === '1'; } catch (e) { }
  function guardarCasa(c) {
    const lugares = () => { try { localStorage.setItem(llaveLugares(), JSON.stringify(Object.fromEntries(Object.entries(c).filter(([, o]) => o.z >= 10000).map(([id, o]) => [id, [o.x, o.y, o.z]])))); } catch (e) { } };
    if (casaPlana) { lugares(); return Api.guardarCasa(plana(c)); }
    return Api.guardarCasa(c).catch(e => { if (!/calcoman/i.test((e && e.message) || '') || !Object.values(c).some(o => o.z >= 10000)) throw e; lugares(); return Api.guardarCasa(plana(c)).then(r => { casaPlana = true; try { localStorage.setItem('bosque-casita-plana', '1'); } catch (x) { } return r; }); });
  }
  function conLugares(c) {   // los lugares recordados en este celular, si lo guardado sigue en el mismo sitio
    let L = {}; try { L = JSON.parse(localStorage.getItem(llaveLugares())) || {}; } catch (e) { }
    Object.keys(L).forEach(id => { const o = c[id], l = L[id]; if (o && !o.e && o.z < 10000 && Math.abs(o.x - l[0]) < .06 && Math.abs(o.y - l[1]) < .06) o.z = l[2]; }); return c;
  }
  /* Dos maneras de estar en el álbum (16-nov-2026, la dueña):
     - JUGAR (como se abre): tocar una cosa la hace actuar, sin elegirla. Las cosas no se mueven; arrastrar desliza la
       cámara. Los amigos sí se mueven siempre, y reciben regalos.
     - LÁPIZ ✏️: las calcomanías se eligen, se arrastran, se agrandan, se voltean y vuelven a la bandeja. */
  let cajonVisto = 'cosas';   // el cajón abierto: cosas, trofeos, amigos o regalos
  /* 31-dic-2026, la propuesta que aprobó la dueña («primero el lugar»): arriba, el nombre del lugar abre los cuatro lugares;
     abajo, cuatro cajones (Cosas, Trofeos, Amigos, Regalos); todo lo pegado responde al tocarlo. `colocar`: una cosa o un
     trofeo que se pega al entrar (viene de la tienda o de la vitrina). */
  function casita(colocar) {
    const p = $('#casita');
    let casa = JSON.parse(JSON.stringify(Object.assign({}, estado.juego.casa || {}, trofeosPuestos()))), elegida = null, guardar = null, arrastrada = false;
    let editando = false, regaloArmado = null, amigoActivo = null;
    const pags = paginas();
    if (!pags.some(x => x.id === paginaVista && x.tengo)) paginaVista = 'casa';
    const enPagina = id => (casa[id].e || 'casa') === paginaVista;
    /* ---- la casita 3D: qué es cada cosa en la maqueta ---- */
    const CM = window.CasaMapa, enCasa = () => paginaVista === 'casa';
    let maqueta = null;   // la maqueta, cuando ya está puesta en esta pantalla
    const d3 = () => maqueta && enCasa();
    const enMundo = id => tamBase(id, 'casa') * casa[id].s / CM.MUNDO;   // su ancho, en unidades de la casa
    const ordenadas = pag => Object.keys(casa).filter(id => (casa[id].e || 'casa') === pag).sort((a, b) => CM.orden(casa[a]) - CM.orden(casa[b]));
    casa = conLugares(casa);   // lo pegado antes de la maqueta encuentra su lugar en ella (no cambia lo guardado)
    { const viejas = ordenadas('casa').some(id => casa[id].z < 10000); ordenadas('casa').forEach((id, i) => { const c = casa[id]; CM.escribe(c, c.z >= 10000 ? CM.lee(c) : CM.deViejo(id, c.x, c.y, tamCrudo(id, 'casa') * c.s, enMundo(id)), viejas ? Math.min(i, 99) : CM.orden(c)); }); }
    const lupas3D = () => { const t = maqueta.topes(); menos.disabled = t.lejos; mas.disabled = t.cerca; giraIzq.disabled = t.izq; giraDer.disabled = t.der; };
    const enMaqueta = () => ordenadas('casa').filter(id => IMAGENES.has(id.replace(/^trofeo-/, ''))).map(id => ({ id, src: 'assets/arte/' + id.replace(/^trofeo-/, '') + '.webp', p: CM.lee(casa[id]), w: enMundo(id), f: !!casa[id].f, orden: CM.orden(casa[id]), luz: luces.has(id) && (esTrofeo(id) || mejorada(id)) }));
    const moviendo = new Set();
    /* poner una encima o debajo de las demás de su página: se numeran otra vez, sin perder en qué pared está */
    function reordenar(id, arriba) { const L = ordenadas(paginaVista).filter(x => x !== id); arriba ? L.push(id) : L.unshift(id); L.forEach((x, i) => { const c = casa[x]; c.z = (c.z >= 10000 ? c.z - c.z % 100 : 0) + Math.min(i, 99); }); }
    /* ▲ ▼: en la casita, lo que está de pie sube o baja un poquito (encima de una repisa, de una mesa); lo demás pasa adelante o atrás */
    function altura(d) {
      const c = casa[elegida]; if (!enCasa() || CM.tipo(elegida) === 'acostado' || CM.esPared(CM.lee(c).pl)) return reordenar(elegida, d > 0);
      const p = CM.lee(c), k = entre(p.pl - CM.SUELO + d, 0, CM.ALTURAS); p.pl = CM.SUELO + k; p.y = k / 10; CM.escribe(c, p, CM.orden(c));
    }
    const esAmigo = id => id.startsWith('amigo-');
    /* 31-dic-2026 (la dueña: «que en lugar de que cada escena se vea algo aparte o montado se quedara en toda la pantalla
       como el mapa del bosque»; y después: «los escenarios están perfectos… pero no los difumines»): la escena llena la
       pantalla, nítida y a todo color. Se sale del lienzo por debajo de la cabecera y de los cajones: debajo de la página va
       el mismo dibujo con más paisaje (-ancho), y zMin() no deja alejarse más de lo que ese paisaje alcanza a cubrir. */
    const fondo = el('img', { src: escenaDe(paginaVista), alt: '', draggable: 'false' });
    const ancha = el('img', { class: 'casa-ancha', alt: '', draggable: 'false', 'aria-hidden': 'true' });
    const ponerAncha = id => { const e = SOBRA(id); ancha.src = anchaDe(id); ancha.style.cssText = 'left:' + -e.x * 100 + '%;top:' + -e.y * 100 + '%;width:' + (1 + 2 * e.x) * 100 + '%;height:' + (1 + 2 * e.y) * 100 + '%'; };
    ponerAncha(paginaVista);
    const capa = el('div', { class: 'casa-capa' }, ancha, fondo);
    const lienzo = el('div', { class: 'casa casa-arriba' }, capa);
    const bandeja = el('div', { class: 'bandeja' });
    const extras = el('span', { class: 'extras-calco' });
    const herramientas = el('div', { class: 'herramientas-calco', hidden: true },
      extras,
      boton('−', 'Achicar', () => cambiar(c => { c.s = Math.max(.3, +(c.s / 1.15).toFixed(2)); })),
      boton('+', 'Agrandar', () => cambiar(c => { c.s = Math.min(3, +(c.s * 1.15).toFixed(2)); })),
      boton('⇆', 'Voltear', () => cambiar(c => { c.f = !c.f; })),
      boton('▲', 'Subir', () => cambiar(() => altura(1))),
      boton('▼', 'Bajar', () => cambiar(() => altura(-1))),
      boton('↩', 'Guardar en su cajón', () => { cajonVisto = esTrofeo(elegida) ? 'trofeos' : esAmigo(elegida) ? 'amigos' : 'cosas'; delete casa[elegida]; elegir(null); pintar(); guardarPronto(); }));
    function boton(ico, nombre, fn, clase) { return el('button', { class: 'btn-icono' + (clase ? ' ' + clase : ''), type: 'button', 'aria-label': nombre, title: nombre, html: ico, onclick: () => { S.toque(); fn(); } }); }
    function pastilla(clase, nombre, dibujo, numero, fn) {
      return el('button', { class: 'pastilla ' + clase, type: 'button', 'aria-label': nombre, title: nombre, onclick: () => { S.toque(); fn(); } },
        el('span', { class: 'pastilla-arte' }, dibujo), el('span', { class: 'num', html: numero }));
    }
    const maxZ = () => ordenadas(paginaVista).reduce((m, id) => Math.max(m, CM.orden(casa[id])), 0);
    const calco = id => [...capa.querySelectorAll('.calco')].find(b => b.dataset.id === id);
    const entre = (v, a, b) => Math.max(a, Math.min(b, v));
    function cambiar(fn) { if (!elegida) return; fn(casa[elegida]); pintar(); guardarPronto(); }
    function elegir(id) {
      elegida = id; herramientas.hidden = !id;
      capa.querySelectorAll('.calco').forEach(b => b.classList.toggle('elegida', b.dataset.id === id));
      /* con el lápiz, la calcomanía elegida que se puede mejorar muestra su estrella con el precio */
      const t = id && !esAmigo(id) ? itemDe(id) : null, m = t && t.mejora;
      llenar(extras, m && !mejorada(id) ? pastilla('mejorar', 'Mejorar', document.createTextNode('⭐'), MALVAVISCO + m.precio, () => ofrecerMejora(t, () => {
        pintarMonedas(); elegir(t.id);   // ya mejorada: muestra sola lo que hace
        setTimeout(() => { const b = calco(t.id); if (b) m.accion === 'luz' ? actuar(t.id) : jugar(capa, b, m.accion); }, 420);
      })) : null);
      extras.hidden = !extras.children.length;
    }
    function editar(si) {
      editando = si; lienzo.classList.toggle('editando', si); lapiz.setAttribute('aria-pressed', String(si)); lapiz.classList.toggle('listo', si); lapiz.textContent = si ? '✓ Listo' : '✏️';
      if (!si) elegir(null);
    }

    /* ---- la cámara: dos dedos o la rueda acercan, un dedo desliza; los botones de lupa hacen lo mismo ---- */
    const cam = { z: 1, tx: 0, ty: 0 };
    /* la primera vez, cada página se abre ya acercada (la dueña, 8-dic: «la pantalla primera tiene que verse con los
       mapas en zoom»); se aleja con la lupa o con dos dedos. La casita, un poco menos: su dibujo trae margen de bosque
       y de cerca se ven sus cuartos */
    const inicial = id => id === 'casa' ? (H > W ? { z: 1.3, tx: -1.3, ty: -2.6 } : { z: 1.2, tx: 0, ty: -2 }) : { z: 1.4, tx: 0, ty: 0 };
    /* 8-dic: el lienzo llena todo el alto libre de la pantalla y la página (cuadrada) lo cubre entera, con su lado = el
       lado más largo del lienzo: se ve de cerca y el dedo desliza para recorrerla. z = 1 es «cubre el lienzo»; alejando
       del todo (zMin) se ve la página completa. tx y ty van en % de la página */
    let W = 1, H = 1, lado = 1, libre = [0, 0, 0, 0];   // libre: cuánta pantalla queda fuera del lienzo (izquierda, derecha, arriba, abajo)
    function medir() {
      const w = lienzo.clientWidth, h = lienzo.clientHeight;
      if (d3()) { medir3D(); return; }
      if (!w || !h || (w === W && h === H)) return;
      W = w; H = h; lado = Math.max(W, H);
      const a = p.getBoundingClientRect(), b = lienzo.getBoundingClientRect();
      libre = [b.left - a.left, a.right - b.right, b.top - a.top, a.bottom - b.bottom].map(v => Math.max(0, v) + 2);
      Object.assign(capa.style, { width: lado + 'px', height: lado + 'px', left: (W - lado) / 2 + 'px', top: (H - lado) / 2 + 'px' });
    }
    /* lo más lejos: la página entera, o lo que haga falta para que el paisaje de alrededor siga cubriendo la pantalla */
    const zMin = () => {
      const e = SOBRA(paginaVista), pide = (fuera, largo, sobra) => { const c = (fuera + largo / 2) / (.5 + sobra); return c < largo ? c : Math.max(largo, fuera / sobra); };
      return Math.max(Math.min(W, H), pide(libre[0], W, e.x), pide(libre[1], W, e.x), pide(libre[2], H, e.y), pide(libre[3], H, e.y)) / lado;
    };
    /* hasta dónde se corre sin que el dibujo deje un hueco en el lienzo (si de un lado ya entra entera, queda al centro) */
    const topes = () => ({ x: Math.max(0, (cam.z - W / lado) * 50), y: Math.max(0, (cam.z - H / lado) * 50) });
    /* pasado el borde, la página cede cada vez menos (como una goma) en vez de chocar contra una pared; al soltar vuelve */
    const goma = (v, t) => { const sobra = Math.abs(v) - t; return sobra <= 0 ? v : Math.sign(v) * (t + sobra / (1 + sobra / 10)); };
    let puesto = {}, relojZoom = null;
    /* lo que depende del zoom y hace recalcular el estilo de todas las calcomanías se escribe solo cuando cambia, y la
       variable --zoom espera a que el gesto descanse (antes iba en cada cuadro del pellizco) */
    function fijar(clave, valor, poner) { if (puesto[clave] !== valor) { puesto[clave] = valor; poner(valor); } }
    function fijarZoom(ya) {
      const poner = () => fijar('zoom', cam.z.toFixed(2), v => capa.style.setProperty('--zoom', v));   // el borde de la elegida y las chispitas no engordan con el zoom
      clearTimeout(relojZoom);
      if (ya || puesto.zoom == null) poner(); else relojZoom = setTimeout(poner, 120);
    }
    /* modo: false (sigue al dedo), 'suave' (botones de lupa y vuelta del borde) o 'deriva' (la inercia al soltar).
       sinTope: mientras el dedo arrastra, la página puede pasarse un poco del borde */
    function camara(modo, sinTope) {
      if (d3()) { lupas3D(); return; }
      cam.z = entre(cam.z, zMin(), ZOOM_MAX);
      if (!sinTope) { const t = topes(); cam.tx = entre(cam.tx, -t.x, t.x); cam.ty = entre(cam.ty, -t.y, t.y); }
      modo = modo === true ? 'suave' : modo;
      /* antes de pedir una transición, el navegador tiene que haber visto dónde está la página ahora: si el último
         movimiento del dedo y el soltar llegan en el mismo cuadro, sin esto animaría también ese último tramo */
      if (modo) getComputedStyle(capa).transform;
      capa.classList.toggle('suave', modo === 'suave' && !quieto()); capa.classList.toggle('deriva', modo === 'deriva' && !quieto());
      capa.style.transform = 'translate(' + cam.tx.toFixed(3) + '%, ' + cam.ty.toFixed(3) + '%) scale(' + cam.z.toFixed(4) + ')';
      fijarZoom(!!modo);
      fijar('cuarto', cam.z * lado < 600 ? 'todo' : 'cerca', v => { lienzo.dataset.cuarto = v; });   // de lejos, las calcomanías tienen una zona de toque más grande
      const t = topes();
      fijar('toque', t.x > .01 || t.y > .01 ? 'none' : 'pan-y', v => { lienzo.style.touchAction = v; });   // si la página entra entera no hay nada que deslizar: el dedo baja la pantalla
      fijar('menos', cam.z <= zMin() + .01, v => { menos.disabled = v; }); fijar('mas', cam.z >= ZOOM_MAX - .01, v => { mas.disabled = v; });
      camaras[paginaVista] = { z: cam.z, tx: entre(cam.tx, -t.x, t.x), ty: entre(cam.ty, -t.y, t.y) };   // cada página recuerda dónde quedó su cámara
    }
    /* un dedo que cae mientras la cámara todavía se mueve (inercia o lupa) la detiene donde va. Si iba volviendo de
       pasarse del borde, queda en el borde: nunca descansa mostrando un hueco */
    function detener() {
      if (!capa.classList.contains('suave') && !capa.classList.contains('deriva')) return;
      if (capa.getAnimations().some(x => x.playState === 'running') && capa.offsetWidth) {   // si ya llegó, no hay nada que medir
        const m = new DOMMatrixReadOnly(getComputedStyle(capa).transform), casi = (v, destino, margen) => Math.abs(v - destino) < margen ? destino : v;
        if (m.a > 0) { cam.z = casi(m.a, cam.z, .003); cam.tx = casi(m.e / capa.offsetWidth * 100, cam.tx, .06); cam.ty = casi(m.f / capa.offsetHeight * 100, cam.ty, .06); }
      }
      camara(false);
    }
    /* acerca o aleja dejando quieto el punto (px, py) de la pantalla; sin punto, el centro del lienzo */
    function acercar(factor, px, py, suave) {
      const r = lienzo.getBoundingClientRect();
      const sx = px == null ? 0 : (px - r.left - r.width / 2) / lado * 100, sy = py == null ? 0 : (py - r.top - r.height / 2) / lado * 100;
      const z = entre(cam.z * factor, zMin(), ZOOM_MAX), k = z / cam.z;
      cam.tx = sx - (sx - cam.tx) * k; cam.ty = sy - (sy - cam.ty) * k; cam.z = z;
      camara(suave);
    }
    const menos = boton(LUPA(false), 'Alejar', () => d3() ? (maqueta.acercar(1 / 1.35), lupas3D()) : acercar(1 / 1.5, null, null, true));
    const mas = boton(LUPA(true), 'Acercar', () => d3() ? (maqueta.acercar(1.35), lupas3D()) : acercar(1.5, null, null, true));
    const GIRO = der => '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (der ? ' style="transform:scaleX(-1)"' : '') + '><path d="M4.5 12.5a7.5 7.5 0 1 0 2.6-5.7"/><path d="M7.6 2.9v4.3h4.3"/></svg>';
    const giraIzq = boton(GIRO(false), 'Girar la casita a la izquierda', () => d3() && maqueta.cuarto(-1), 'solo-3d'), giraDer = boton(GIRO(true), 'Girar la casita a la derecha', () => d3() && maqueta.cuarto(1), 'solo-3d');
    const lapiz = el('button', { class: 'btn-icono lapiz', type: 'button', 'aria-label': 'Mover las calcomanías', title: 'Mover las calcomanías', 'aria-pressed': 'false', text: '✏️', onclick: () => { S.toque(); if (editando) S.frase('decorar', 300); editar(!editando); } });
    const punteros = new Map();
    let gesto = null, paneo = false, arrastrando = false;
    const distancia = () => { const [a, b] = [...punteros.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    lienzo.addEventListener('pointerdown', e => {   // en la fase de captura: se cuentan los dedos antes de que una calcomanía decida
      if (e.isPrimary) punteros.clear();
      if (d3()) maqueta.frenar(); else detener();
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (punteros.size === 1) { paneo = false; gesto = null; }
      if (punteros.size === 2 && !arrastrando) { gesto = Object.assign({ tipo: 'pellizco' }, distancia()); paneo = true; }
    }, true);
    lienzo.addEventListener('pointerdown', e => {   // llega aquí si no lo tomó una calcomanía que se mueve
      if (punteros.size !== 1) return;
      if (d3()) { gesto = { tipo: 'gira', id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, mueve: e.button === 2 || e.button === 1 || e.shiftKey, v: 0, t: performance.now(), activo: false }; if (!e.target.closest('.calco')) { amigoActivo = null; if (editando) elegir(null); } return; }
      gesto = { tipo: 'desliza', id: e.pointerId, x: e.clientX, y: e.clientY, tx: cam.tx, ty: cam.ty, activo: false };
      if (!e.target.closest('.calco')) { amigoActivo = null; if (editando) elegir(null); }
    });
    lienzo.addEventListener('pointermove', e => {
      if (!punteros.has(e.pointerId) || !gesto) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) { punteros.delete(e.pointerId); gesto = null; return; }   // el mouse se soltó fuera del lienzo
      punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (gesto.tipo === 'gira' && gesto.id === e.pointerId) {   // un dedo gira la casita (y la mira más de arriba o más de frente); con el botón derecho o Mayús, la corre
        if (!gesto.activo && Math.hypot(e.clientX - gesto.x0, e.clientY - gesto.y0) < 5) return;
        if (!gesto.activo) { gesto.activo = true; paneo = true; try { lienzo.setPointerCapture(e.pointerId); } catch (err) { } }
        const dx = e.clientX - gesto.x, dy = e.clientY - gesto.y, ahora = performance.now(), dt = Math.max(4, ahora - gesto.t);
        if (gesto.mueve) maqueta.mover(dx, dy, true); else { const k = 1.9 / Math.min(620, Math.max(340, lienzo.clientWidth)); maqueta.girar(dx * k, dy * .0042, true); gesto.v = .6 * -dx * k / dt * 1000 + .4 * gesto.v; }
        Object.assign(gesto, { x: e.clientX, y: e.clientY, t: ahora }); return;
      }
      if (gesto.tipo === 'pellizco' && d3() && punteros.size >= 2) {   // dos dedos: acercan, corren y giran a la vez
        const n = distancia(), [a, b] = [...punteros.values()], g = Math.atan2(b.y - a.y, b.x - a.x); let q = gesto.g == null ? 0 : g - gesto.g; if (q > Math.PI) q -= 2 * Math.PI; if (q < -Math.PI) q += 2 * Math.PI;
        maqueta.mover(n.x - gesto.x, n.y - gesto.y, true); maqueta.acercar(n.d / gesto.d, n.x, n.y, true); maqueta.girar(q, 0, true); lupas3D(); Object.assign(gesto, n, { g }); return;
      }
      if (gesto.tipo === 'pellizco' && punteros.size >= 2) {
        const n = distancia();
        cam.tx += (n.x - gesto.x) / lado * 100; cam.ty += (n.y - gesto.y) / lado * 100;   // los dos dedos también arrastran
        acercar(n.d / gesto.d, n.x, n.y);
        Object.assign(gesto, n);
      } else if (gesto.tipo === 'desliza' && gesto.id === e.pointerId) {
        const dx = e.clientX - gesto.x, dy = e.clientY - gesto.y;
        if (!gesto.activo && Math.hypot(dx, dy) < 5) return;   // un dedo nunca está del todo quieto: menos de 5 px es un toque
        if (!gesto.activo) { gesto.activo = true; paneo = true; try { lienzo.setPointerCapture(e.pointerId); } catch (err) { } }
        const t = topes(), ahora = performance.now(), tx0 = cam.tx, ty0 = cam.ty;
        cam.tx = goma(gesto.tx + dx / lado * 100, t.x); cam.ty = goma(gesto.ty + dy / lado * 100, t.y);
        /* la velocidad del dedo (en % del lienzo por milisegundo), suavizada, para la inercia al soltar */
        const dt = ahora - (gesto.t || ahora);
        if (dt >= 4) { gesto.vx = .6 * (cam.tx - tx0) / dt + .4 * (gesto.vx || 0); gesto.vy = .6 * (cam.ty - ty0) / dt + .4 * (gesto.vy || 0); gesto.t = ahora; }
        else if (!gesto.t) gesto.t = ahora;
        camara(false, true);
      }
    });
    const suelta = e => {
      punteros.delete(e.pointerId);
      if (!gesto) return;
      if (d3()) {
        if (gesto.tipo === 'pellizco' && punteros.size === 1) { const [[id, pt]] = [...punteros.entries()]; gesto = { tipo: 'gira', id, x: pt.x, y: pt.y, x0: pt.x, y0: pt.y, v: 0, t: performance.now(), activo: true }; }
        else if (!punteros.size) { const g = gesto; gesto = null; setTimeout(() => { paneo = false; }, 0); if (g.tipo === 'gira' && g.activo && !g.mueve && performance.now() - g.t < 80 && !quieto()) maqueta.impulso(g.v); }
        return;
      }
      if (gesto.tipo === 'pellizco' && punteros.size === 1) {   // quedó un dedo: sigue deslizando desde donde está
        const [[id, pt]] = [...punteros.entries()];
        gesto = { tipo: 'desliza', id, x: pt.x, y: pt.y, tx: cam.tx, ty: cam.ty, activo: true };
      } else if (!punteros.size) {
        const g = gesto; gesto = null; setTimeout(() => { paneo = false; }, 0);   // el «click» de este toque ya pasó
        if (g.tipo === 'desliza' && g.activo) {
          /* al soltar con impulso la página sigue un poco y frena sola; si quedó pasada del borde, vuelve */
          const rapido = g.t && performance.now() - g.t < 90 && Math.hypot(g.vx || 0, g.vy || 0) > .03 && !quieto();
          const t = topes(), pasada = Math.abs(cam.tx) > t.x + .01 || Math.abs(cam.ty) > t.y + .01;
          if (rapido) { cam.tx += g.vx * 240; cam.ty += g.vy * 240; }
          camara(rapido ? 'deriva' : pasada ? 'suave' : false);   // sin impulso y dentro del borde: se queda donde la dejó el dedo
        } else fijarZoom(true);
      }
    };
    lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
    lienzo.addEventListener('contextmenu', e => { if (d3()) e.preventDefault(); });
    lienzo.addEventListener('dblclick', e => { if (!d3() || e.target.closest('.calco')) return; maqueta.topes().cerca || maqueta.C.ve < 4.5 ? maqueta.acercar(.3) : maqueta.acercar(1.9, e.clientX, e.clientY); lupas3D(); });
    lienzo.addEventListener('wheel', e => {
      if (d3()) { e.preventDefault(); maqueta.acercar(Math.exp(-e.deltaY * .0014), e.clientX, e.clientY); lupas3D(); return; }
      if (e.deltaY > 0 && cam.z <= zMin() + .01) return;   // ya está lejos del todo: la rueda baja la pantalla
      e.preventDefault();
      acercar(Math.exp(-e.deltaY * .0016), e.clientX, e.clientY);
    }, { passive: false });

    function estilo(id) {
      const c = casa[id];
      if (enCasa()) { const q = enDibujo(id, CM.lee(c), tamBase(id, 'casa') * c.s), pl = CM.lee(c).pl; return 'left:' + q.x + '%;top:' + q.y + '%;width:' + (tamBase(id, 'casa') * c.s) + '%;z-index:' + (CM.esPared(pl) ? 1 + CM.orden(c) : CM.tipo(id) === 'acostado' ? 101 + CM.orden(c) : 210 + Math.round(c.y * 8) + (pl > CM.SUELO ? 60 : 0)) + ';transform:translate(-50%,-50%)' + (c.f ? ' scaleX(-1)' : ''); }
      return 'left:' + c.x + '%;top:' + c.y + '%;width:' + (tamBase(id, paginaVista) * c.s) + '%;z-index:' + (c.z + 1) + ';transform:translate(-50%,-50%)' + (c.f ? ' scaleX(-1)' : '');
    }
    function pintar() {
      capa.querySelectorAll('.calco').forEach(b => b.remove());
      ordenadas(paginaVista).forEach(id => {
        const viva = !esAmigo(id);
        const b = el('button', { class: 'calco' + (id === elegida ? ' elegida' : '') + (esAmigo(id) ? ' es-amigo' : '') + (viva ? ' viva' : '') + (luces.has(id) && (esTrofeo(id) || mejorada(id)) ? ' encendida' : ''),
          type: 'button', 'data-id': id, style: estilo(id), 'aria-label': nombreItem(id) }, el('span', { class: 'calco-arte' }, arte(id)));
        arrastrable(b, id);
        conTeclado(b, id);
        capa.append(b);
      });
      if (d3()) { maqueta.poner(enMaqueta()); maqueta.sucio(); seguir(); }
      pintarBandeja();
    }
    /* los cajones solos: se repintan sin tocar las calcomanías, que pueden estar moviéndose. En «Cosas», primero lo de este lugar */
    const lugarDe = id => (itemDe(id) || {}).mapa || 'casa';
    function abrirCajon(c) { if (cajonVisto === c) return; cajonVisto = c; pintarBandeja(); }
    function pintarBandeja() {
      const jg = estado.juego;
      const cosas = jg.inventario.filter(id => !id.startsWith('mapa-') && !casa[id] && itemDe(id)).reverse().sort((a, b) => (lugarDe(b) === paginaVista) - (lugarDe(a) === paginaVista));
      const trofeos = jg.insignias.map(id => 'trofeo-' + id).filter(id => !casa[id] && IMAGENES.has(id.slice(7))).reverse();
      const amigos = (jg.personajes || []).map(a => 'amigo-' + a).filter(id => !casa[id]);
      const regalos = Object.keys(jg.despensa || {}).filter(r => jg.despensa[r] > 0);
      if (!regalos.includes(regaloArmado)) regaloArmado = null;
      const ficha = id => el('button', { class: 'calco-bandeja', type: 'button', 'data-id': id, 'aria-label': 'Colocar ' + nombreItem(id), onclick: () => pegar(id) }, el('span', { class: 'arte-mini' }, arte(id)));
      const ir = (icono, texto, fn) => el('button', { class: 'calco-bandeja ir', type: 'button', onclick: () => { S.toque(); fn(); } }, el('img', { src: 'assets/iconos/' + icono + '.webp', alt: '' }), el('span', { text: texto }));
      const nada = t => el('p', { class: 'mano cajon-vacio', text: t });
      const CAJONES = {
        cosas: ['Cosas', cosas.length, () => [ir('tienda', 'Tienda', () => tienda(paginaVista, 'casita'))].concat(cosas.map(ficha))],
        trofeos: ['Trofeos', trofeos.length, () => [ir('saxo', 'Vitrina', () => { vistaBiblioteca = 'medallas'; logros(); })].concat(trofeos.map(ficha), trofeos.length || jg.insignias.length ? [] : [nada('Practica y gana tu primer trofeo')])],
        amigos: ['Amigos', amigos.length, () => amigos.length ? amigos.map(ficha) : [nada('Todos ya están en su lugar')]],
        regalos: ['Regalos', regalos.reduce((n, r) => n + jg.despensa[r], 0), () => regalos.length ? regalos.map(r => el('button', { class: 'calco-bandeja regalo' + (r === regaloArmado ? ' armado' : ''), type: 'button', 'data-regalo': r, 'aria-pressed': String(r === regaloArmado), 'aria-label': NOMBRE_REGALO[r] + ': ' + jg.despensa[r], onclick: () => ofrecer(r) },
          el('span', { class: 'arte-mini' }, arte('regalo-' + r)), el('span', { class: 'cuenta', text: String(jg.despensa[r]) }))) : [nada('La estufa y la olla mejoradas preparan regalos')]]
      };
      const antes = bandeja.querySelector('.bandeja-fila'), x = antes && antes.dataset.c === cajonVisto ? antes.scrollLeft : 0;
      const fila = el('div', { class: 'bandeja-fila', 'data-c': cajonVisto, role: 'tabpanel' }, CAJONES[cajonVisto][2]());
      llenar(bandeja, el('div', { class: 'cajones', role: 'tablist' }, Object.keys(CAJONES).map(c => el('button', { class: 'cajon-tab', type: 'button', role: 'tab', 'data-c': c, 'aria-selected': String(c === cajonVisto), onclick: () => { S.toque(); abrirCajon(c); } },
        el('span', { text: CAJONES[c][0] }), el('b', { text: String(CAJONES[c][1]) })))), fila);
      fila.scrollLeft = x;
    }
    /* una calcomanía de la bandeja se pega en el centro de lo que se está viendo. Una cosa entra con el lápiz puesto
       (hay que acomodarla); un amigo no lo necesita: se mueve siempre */
    function pegar(id) {
      S.pegar();
      const azar = () => Math.round((Math.random() - .5) * 8 / cam.z);
      if (enCasa()) {
        casa[id] = { x: 50, y: 58, s: 1, z: 0, f: false };
        const w = enMundo(id), p = (d3() && maqueta.alCentro(id, w)) || CM.acomoda(CM.tipo(id) === 'pared' ? { pl: 3, x: azar() / 3, y: 1.3, z: 0 } : { pl: CM.SUELO, x: azar() / 3, y: 0, z: 1.8 }, w * CM.fondo(id), w);
        CM.escribe(casa[id], p, 0); reordenar(id, CM.tipo(id) !== 'acostado');   // las alfombras, debajo de lo demás
      } else casa[id] = { x: entre(50 - cam.tx / cam.z + azar(), 4, 96), y: entre(50 - cam.ty / cam.z + azar(), 4, 96), s: 1, z: maxZ() + 1, f: false };
      if (paginaVista !== 'casa') casa[id].e = paginaVista;
      if (!esAmigo(id) && !editando) editar(true);
      pintar(); if (editando) elegir(id); guardarPronto();
    }
    /* un sticker mejorado hace lo suyo (la lámpara se enciende o se apaga; los demás se mueven y suenan) */
    function actuar(id) {
      const b = calco(id), m = (itemDe(id) || {}).mejora, accion = esTrofeo(id) ? TROFEO_HACE[id.slice(7)] || 'brillar' : m && mejorada(id) ? m.accion : 'gesto';
      if (!b) return;
      if (accion === 'luz') { luces.has(id) ? luces.delete(id) : luces.add(id); b.classList.toggle('encendida', luces.has(id)); if (d3()) maqueta.luz(id, luces.has(id)); S.juguete('luz'); return; }
      jugar(capa, b, accion);
    }
    /* la estufa hornea, la olla sirve, la caña pesca: cuesta unos malvaviscos (se ven salir) y el regalo queda en la bandeja */
    let ultimo = { id: null, t: 0 };
    function preparar(id) {
      const m = itemDe(id).mejora, jg = estado.juego, ahora = Date.now();
      if (ultimo.id === id && ahora - ultimo.t < 600) return;   // dos toques pegados no cobran dos veces
      if (jg.malvaviscos < m.uso) { S.error(); S.frase('falta', 500); aviso('Te faltan ' + (m.uso - jg.malvaviscos) + ' malvaviscos 🍡'); return; }
      if (((jg.despensa || {})[m.regalo] || 0) >= 9) {   // la despensa está llena: los amigos piden su parte
        S.error(); abrirCajon('regalos'); const f = bandeja.querySelector('[data-regalo="' + m.regalo + '"]');
        if (f && !quieto()) f.animate(cuadros(EASE_OUT, 'scale(1)', 'scale(1.14)', 'scale(1)'), { duration: 320 });
        return;
      }
      ultimo = { id, t: ahora };
      porDetras(j => { j.malvaviscos -= m.uso; j.despensa = Object.assign({}, j.despensa, { [m.regalo]: ((j.despensa || {})[m.regalo] || 0) + 1 }); }, () => Api.usar(id), festejar);
      const b = calco(id);
      if (b) {
        jugar(capa, b, m.accion);
        chispa(capa, b, el('span', { class: 'chispa-precio', html: '−' + m.uso + MALVAVISCO }), 0, 1);
        chispa(capa, b, arte('regalo-' + m.regalo), 700, 0).classList.add('grande');
      }
      pintarMonedas(); cajonVisto = 'regalos'; pintarBandeja();
      const ficha = bandeja.querySelector('[data-regalo="' + m.regalo + '"]');
      if (ficha && !quieto()) ficha.animate(cuadros(EASE_OUT, 'scale(1)', 'scale(1.14)', 'scale(1)'), { duration: 320, delay: 900 });
    }
    function dar(regalo, amigo) {
      if (!((estado.juego.despensa || {})[regalo] > 0) || !(estado.juego.personajes || []).includes(amigo)) return;
      porDetras(j => { const d = Object.assign({}, j.despensa); d[regalo]--; if (!d[regalo]) delete d[regalo]; j.despensa = d; }, () => Api.dar(regalo, amigo), festejar);
      const b = calco('amigo-' + amigo);
      if (b) jugar(capa, b, 'regalo');
      regaloArmado = null; pintarBandeja();
    }
    const saltito = (cosas) => { if (!quieto()) cosas.forEach((a, i) => a && a.animate(cuadros(EASE_OUT, 'translateY(0)', 'translateY(-10%)', 'translateY(0)'), { duration: 300, delay: i * 50 })); };
    /* tocar un regalo de la bandeja: va para el amigo que se acaba de tocar; si no hay, queda listo para el próximo
       amigo que se toque (y los amigos dan un saltito para pedirlo) */
    function ofrecer(regalo) {
      S.toque();
      if (amigoActivo && calco('amigo-' + amigoActivo)) { dar(regalo, amigoActivo); return; }
      regaloArmado = regaloArmado === regalo ? null : regalo;
      pintarBandeja();
      if (regaloArmado) saltito([...capa.querySelectorAll('.calco.es-amigo .calco-arte')].concat([...bandeja.querySelectorAll('.calco-bandeja')].filter(b => (b.dataset.id || '').startsWith('amigo-'))));
    }
    /* JUGAR: lo que pasa al tocar una calcomanía sin el lápiz */
    function tocar(id) {
      if (esAmigo(id)) {
        if (regaloArmado) { dar(regaloArmado, id.slice(6)); return; }
        amigoActivo = id.slice(6); S.toque();
        if (Object.values(estado.juego.despensa || {}).some(n => n > 0)) abrirCajon('regalos');   // si hay regalos, se los ofrece
        const b = calco(id);
        saltito([b && b.querySelector('.calco-arte')].concat([...bandeja.querySelectorAll('.calco-bandeja.regalo')]));   // saluda, y los regalos se ofrecen
        return;
      }
      const m = (itemDe(id) || {}).mejora;
      if (!m || !mejorada(id)) {   // 31-dic-2026: todo responde. Si se puede mejorar, una estrella con su precio lo avisa
        const b = calco(id); if (!b) return;
        actuar(id); if (m) chispa(capa, b, el('span', { class: 'chispa-precio', html: '⭐ ' + m.precio + MALVAVISCO }), 0, 0);
        return;
      }
      if (m.regalo) preparar(id); else actuar(id);
    }
    /* se arrastran las calcomanías con el lápiz puesto, y los amigos siempre. Lo demás no se mueve: el dedo desliza la cámara */
    function arrastrable(b, id) {
      b.addEventListener('pointerdown', e => {
        if (!(editando || esAmigo(id)) || punteros.size > 1 || e.button > 0) return;
        e.preventDefault(); e.stopPropagation();
        b.setPointerCapture(e.pointerId); arrastrando = true;
        if (editando) elegir(id);
        if (d3()) { arrastrar3D(b, id, e); return; }
        const caja = capa.getBoundingClientRect(), c = casa[id];   // caja: la capa ya con el zoom de la cámara
        const dx = e.clientX - (caja.left + caja.width * c.x / 100), dy = e.clientY - (caja.top + caja.height * c.y / 100);
        let movio = false;
        const x0 = c.x, y0 = c.y, giro = c.f ? ' scaleX(-1)' : '', ex0 = e.clientX, ey0 = e.clientY;
        const mover = ev => {
          if (!movio && Math.hypot(ev.clientX - ex0, ev.clientY - ey0) < 5) return;
          // mientras se arrastra solo cambia el transform (GPU); left/top se fijan al soltar
          movio = true;
          c.x = entre((ev.clientX - dx - caja.left) / caja.width * 100, 0, 100);
          c.y = entre((ev.clientY - dy - caja.top) / caja.height * 100, 0, 100);
          b.style.transform = 'translate(calc(-50% + ' + ((c.x - x0) / 100 * capa.offsetWidth) + 'px), calc(-50% + ' + ((c.y - y0) / 100 * capa.offsetHeight) + 'px))' + giro;
        };
        const soltar = () => {
          b.removeEventListener('pointermove', mover); b.removeEventListener('pointerup', soltar); b.removeEventListener('pointercancel', soltar);
          arrastrada = movio; arrastrando = false;
          setTimeout(() => { arrastrada = false; }, 0);   // el «click» de este toque ya pasó
          if (movio && enCasa()) { CM.escribe(c, CM.acomoda(CM.lee(c), enMundo(id) * CM.fondo(id), enMundo(id)), CM.orden(c)); b.setAttribute('style', estilo(id)); S.pegar(); guardarPronto(); }
          else if (movio) { b.style.left = c.x + '%'; b.style.top = c.y + '%'; b.style.transform = 'translate(-50%,-50%)' + giro; S.pegar(); guardarPronto(); }
        };
        b.addEventListener('pointermove', mover); b.addEventListener('pointerup', soltar); b.addEventListener('pointercancel', soltar);
      });
      /* un toque (o Enter) sin arrastrar ni deslizar: sin el lápiz, la calcomanía hace lo suyo */
      b.addEventListener('click', () => {
        if (arrastrada) { arrastrada = false; return; }
        if (paneo || editando) return;
        tocar(id);
      });
    }
    /* con el teclado: lo que se mueve (con el lápiz, todo; sin él, los amigos) va con las flechas (Mayús: más lejos);
       con el lápiz, + y − cambian el tamaño y Supr o Retroceso la devuelven a la bandeja */
    function conTeclado(b, id) {
      b.addEventListener('focus', () => { if (editando) elegir(id); });
      b.addEventListener('keydown', e => {
        if (!(editando || esAmigo(id))) return;
        const c = casa[id], paso = e.shiftKey ? 5 : 1;
        const mov = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[e.key];
        if (mov && enCasa()) { e.preventDefault(); const w = enMundo(id), a = d3() && maqueta.ancla(id), q = a ? maqueta.lugar(id, a.x + mov[0] * 14, a.y + mov[1] * 14, w) : CM.acomoda(CM.lee({ x: c.x + mov[0], y: c.y + mov[1], z: c.z }), w * CM.fondo(id), w); if (q) { CM.escribe(c, q, CM.orden(c)); if (a) { maqueta.mueve(id, CM.lee(c)); } else b.setAttribute('style', estilo(id)); guardarPronto(); } return; }
        if (mov) { e.preventDefault(); c.x = entre(c.x + mov[0], 0, 100); c.y = entre(c.y + mov[1], 0, 100); b.style.left = c.x + '%'; b.style.top = c.y + '%'; guardarPronto(); return; }
        if (!editando) return;
        if (e.key === '+' || e.key === '=') { e.preventDefault(); c.s = Math.min(3, +(c.s * 1.15).toFixed(2)); retocar(b, id); guardarPronto(); }
        else if (e.key === '-') { e.preventDefault(); c.s = Math.max(.3, +(c.s / 1.15).toFixed(2)); retocar(b, id); guardarPronto(); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); delete casa[id]; elegir(null); pintar(); guardarPronto(); }
      });
    }
    function guardarPronto() {
      /* los trofeos van a este celular; al servidor, solo lo que conoce */
      const deServidor = Object.fromEntries(Object.entries(casa).filter(([id]) => !esTrofeo(id)));
      try { localStorage.setItem(llaveTrofeos(), JSON.stringify(Object.fromEntries(Object.entries(casa).filter(([id]) => esTrofeo(id))))); } catch (e) { }
      if (JSON.stringify(deServidor) === JSON.stringify(estado.juego.casa || {})) return;   // solo se movió un trofeo: nada que mandar
      estado.juego.casa = JSON.parse(JSON.stringify(deServidor));   // si sale y vuelve a entrar antes de que llegue al servidor, la ve igual
      if (guardar) clearTimeout(guardar); else pendientes++;   // cuenta como pendiente desde ya: una respuesta vieja no la pisa
      guardar = setTimeout(() => {
        guardar = null; pendientes--;
        porDetras(() => { }, () => guardarCasa(deServidor), r => { if (r.insignias && r.insignias.length) mostrarPremios(r.insignias); });
      }, 700);
    }
    /* los lugares: la casita y cada mapa, con cuántas cosas suyas tiene. El que todavía no tiene lleva a la tienda, a ese mapa */
    const titulo = el('h1', { text: pags.find(x => x.id === paginaVista).nombre });
    const tarjetaLugar = (pg, alTocar) => {
      const jg = estado.juego, de = estado.catalogo.tienda.filter(t => t.tipo !== 'mapa' && t.lugar !== 'navidad' && (t.mapa || 'casa') === pg.id), n = de.filter(t => jg.inventario.includes(t.id)).length;
      return el('button', { class: 'lugar' + (pg.tengo ? '' : ' cerrado'), type: 'button', 'data-pagina': pg.id, 'aria-current': String(pg.id === paginaVista), 'aria-label': pg.tengo ? pg.nombre : pg.nombre + ', en la tienda por ' + pg.item.precio + ' malvaviscos', onclick: () => { S.toque(); if (alTocar) alTocar(); irPagina(pg.id); } },
        el('span', { class: 'lugar-foto' }, el('img', { src: pg.img, alt: '' }), pg.tengo ? null : el('img', { class: 'lugar-candado', src: 'assets/iconos/candado.webp', alt: '' })), el('strong', { text: pg.nombre }),
        pg.tengo ? el('small', { text: n + ' de ' + de.length + ' cosas' }) : [el('span', { class: 'barrita' }, el('i', { style: 'transform:scaleX(' + Math.min(1, jg.malvaviscos / pg.item.precio).toFixed(3) + ')' })), el('small', { text: Math.min(jg.malvaviscos, pg.item.precio) + ' de ' + pg.item.precio })]);
    };
    const navLugares = el('nav', { class: 'lado-lugares', 'aria-label': 'Lugares' });
    const pintarLado = () => llenar(navLugares, pags.map(pg => tarjetaLugar(pg)));
    const cambiarLugar = el('button', { class: 'cambiar-lugar', type: 'button', 'aria-haspopup': 'dialog', onclick: () => { S.toque(); let cerrar; cerrar = cajon(el('div', { class: 'premio hoja-lugares' }, el('h2', { text: 'Lugares' }), el('div', { class: 'lugares' }, pags.map(pg => tarjetaLugar(pg, () => cerrar()))))); } },
      titulo, el('span', { class: 'cambiar-flecha', 'aria-hidden': 'true' }));
    function irPagina(id) {
      const pg = pags.find(x => x.id === id);
      if (!pg.tengo) { tienda(pg.id, 'casita'); return; }
      if (id === paginaVista) return;
      paginaVista = id; editar(false); amigoActivo = null; W = H = 1;
      if (maqueta) { p.classList.toggle('en-3d', enCasa()); maqueta.sucio(); if (!enCasa()) { capa.style.transform = ''; puesto = {}; } medir(); }
      Object.assign(cam, camaras[id] || inicial(id));
      fondo.src = escenaDe(id); ponerAncha(id); titulo.textContent = pg.nombre;
      pintarLado();
      pintar(); camara(); fijarZoom(true);   // de una página a otra no hay viaje de cámara: la página nueva aparece
      lienzo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: EASE_OUT });
    }
    const cabecera = el('div', { class: 'cabecera' }, el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Volver', text: '←', onclick: () => camino() }), cambiarLugar, fichas().children[1]);
    function pintarMonedas() { cabecera.replaceChild(fichas().children[1], cabecera.lastChild); }
    /* el marco toma todo el alto libre; el lápiz, las lupas y las herramientas flotan encima del dibujo (así, elegir una
       calcomanía no achica el lienzo) */
    const compartir = boton('📸', 'Compartir', () => adulto(() => window.Compartir.casa(Object.assign({}, estado, { juego: Object.assign({}, estado.juego, { casa: enCasa() ? Object.fromEntries(ordenadas('casa').map(id => [id, Object.assign({}, casa[id], enDibujo(id, CM.lee(casa[id]), tamBase(id, 'casa') * casa[id].s))])) : casa }) }), POS, EMOJI, IMAGENES,
      id => tamBase(id, paginaVista), Object.assign({}, pags.find(x => x.id === paginaVista), { img: escenaDe(paginaVista), foto: d3() ? maqueta.foto(1080, 1920) : null }), d3() ? null : vistaActual())));
    const marco = el('div', { class: 'casa-marco' }, lienzo,
      el('div', { class: 'controles-album' }, lapiz, el('span', { class: 'zoom-album' }, giraIzq, giraDer, menos, mas, compartir)),
      herramientas);
    llenar(p, cabecera, navLugares, marco, bandeja);
    pintarLado(); pintarBandeja();   // antes de medir: los cajones le quitan alto al lienzo
    /* el pedazo de la página que se ve ahora (de 0 a 1): se comparte eso, de cerca, y no la página entera de lejos */
    function vistaActual() {
      const u = (d, t) => entre(.5 + (d / lado - t / 100) / cam.z, 0, 1);
      return { x0: u(-W / 2, cam.tx), x1: u(W / 2, cam.tx), y0: u(-H / 2, cam.ty), y1: u(H / 2, cam.ty) };
    }
    ir('casita');
    medir(); Object.assign(cam, camaras[paginaVista] || inicial(paginaVista));
    if (colocar && !casa[colocar]) cajonVisto = esTrofeo(colocar) ? 'trofeos' : 'cosas';
    pintar(); camara();
    if (enCasa() && casa3dPuede()) { if (casa3d) encender(casa3d); else pedirCasa3d().then(x => { if (x && lienzo.isConnected) encender(x, true); }); }
    if (colocar) { if (casa[colocar]) { if (d3() && enPagina(colocar)) maqueta.irA(CM.lee(casa[colocar])); const b = calco(colocar); if (b) setTimeout(() => actuar(colocar), 450); } else pegar(colocar); }
    /* ---- la maqueta en esta pantalla ---- */
    function encender(x, llega) {
      maqueta = x; p.prepend(x.lienzo); x.alPintar = seguir; x.antes = gestos;
      x.alApagar = () => { casa3d = null; casa3dCarga = Promise.resolve(null); try { localStorage.setItem('bosque-casa3d-falla', String(Date.now())); } catch (e) { } if (!lienzo.isConnected) return; maqueta = null; p.classList.remove('en-3d'); W = H = 1; puesto = {}; medir(); pintar(); camara(); };
      p.classList.toggle('en-3d', enCasa()); if (!enCasa()) return;
      medir(); maqueta.poner(enMaqueta()); seguir(); lupas3D();
      if (llega && !quieto()) x.lienzo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: EASE_OUT });
    }
    function medir3D() {
      const a = p.getBoundingClientRect(), b = lienzo.getBoundingClientRect(); if (!b.width || !a.width) return;
      Object.assign(capa.style, { width: a.width + 'px', height: a.height + 'px', left: a.left - b.left + 'px', top: a.top - b.top + 'px', transform: 'none' }); capa.classList.remove('suave', 'deriva'); capa.style.setProperty('--zoom', 1);
      lienzo.style.touchAction = 'none'; lienzo.dataset.cuarto = 'cerca'; puesto = {};
      maqueta.medir({ W: a.width, H: a.height, x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height });
    }
    function retocar(b, id) { if (d3()) { maqueta.poner(enMaqueta()); } else b.setAttribute('style', estilo(id)); }
    /* el botón invisible de cada calcomanía, encima de su dibujo en la maqueta */
    function seguir() {
      if (!d3()) return; const r = capa.getBoundingClientRect(); if (!r.width) return; lupas3D();
      capa.querySelectorAll('.calco').forEach(b => { const q = maqueta.caja(b.dataset.id); if (!q) return; const s = b.style; s.left = (q.x / r.width * 100).toFixed(2) + '%'; s.top = (q.y / r.height * 100).toFixed(2) + '%'; s.width = (q.w / r.width * 100).toFixed(2) + '%'; s.height = (q.h / r.height * 100).toFixed(2) + '%'; s.zIndex = Math.max(1, q.z); s.visibility = q.ve ? '' : 'hidden'; });
    }
    /* lo que se mueve al tocarlo: la animación corre en el botón invisible y la maqueta la copia */
    function gestos() {
      if (!d3()) return; const ahora = new Set();
      capa.getAnimations({ subtree: true }).forEach(a => { const n = a.effect && a.effect.target, b = n && n.classList.contains('calco-arte') && n.closest('.calco'); if (!b || a.playState !== 'running') return; const id = b.dataset.id, c = getComputedStyle(n), w = n.offsetWidth || 1, h = n.offsetHeight || 1, m = new DOMMatrixReadOnly(c.transform), [ox, oy] = c.transformOrigin.split(' ').map(parseFloat); ahora.add(id); maqueta.gesto(id, [m.a, m.b, m.c, m.d], m.e / w, m.f / h, ox / w, oy / h); });
      moviendo.forEach(id => { if (!ahora.has(id)) maqueta.gesto(id, null); }); moviendo.clear(); ahora.forEach(id => moviendo.add(id));
    }
    /* arrastrar en la maqueta: la cosa va por el piso, sube a la pared o se apoya en una mesa, según dónde esté el dedo */
    function arrastrar3D(b, id, e) {
      const r = p.getBoundingClientRect(), a = maqueta.ancla(id), dx = e.clientX - r.left - a.x, dy = e.clientY - r.top - a.y, x0 = e.clientX, y0 = e.clientY, c = casa[id], w = enMundo(id), con = maqueta.encima(id); let movio = false, q = null;
      b.classList.add('en-mano');
      const mover = ev => {
        if (!movio && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return; movio = true;
        const n = maqueta.lugar(id, ev.clientX - r.left - dx, ev.clientY - r.top - dy, w); if (!n) return; q = n; maqueta.mueve(id, q);
        con.forEach(k => maqueta.mueve(k.id, { pl: CM.SUELO + Math.round(k.y * 10), x: q.x + k.dx, y: k.y, z: q.z + k.dz }));   // lo que está encima va con ella
      };
      const soltar = () => {
        ['pointermove', 'pointerup', 'pointercancel'].forEach((t, i) => b.removeEventListener(t, i ? soltar : mover)); b.classList.remove('en-mano');
        arrastrada = movio; arrastrando = false; setTimeout(() => { arrastrada = false; }, 0);
        if (movio && q) { CM.escribe(c, q, CM.orden(c)); con.forEach(k => { if (casa[k.id]) CM.escribe(casa[k.id], { pl: CM.SUELO + Math.round(k.y * 10), x: q.x + k.dx, y: k.y, z: q.z + k.dz }, CM.orden(casa[k.id])); }); maqueta.poner(enMaqueta()); S.pegar(); guardarPronto(); }
      };
      b.addEventListener('pointermove', mover); b.addEventListener('pointerup', soltar); b.addEventListener('pointercancel', soltar);
    }
    /* si cambia el alto libre (celular girado, ventana más chica), la página vuelve a cubrir el lienzo */
    if (window.ResizeObserver) new ResizeObserver(() => { if (!lienzo.isConnected) return; medir(); camara(false); }).observe(lienzo);
  }
  const nombreItem = id => id.startsWith('trofeo-') ? (estado.catalogo.insignias.find(i => i.id === id.slice(7)) || {}).nombre || id : id.startsWith('amigo-') ? (estado.catalogo.personajes.find(a => a.id === id.slice(6)) || {}).nombre || id : (itemDe(id) || {}).nombre || id;

  /* ---------- Tienda ordenada por lugar (31-dic-2026, la propuesta que aprobó la dueña: «la tienda es como todo muy mezclado») ----------
     Arriba, los lugares con su dibujo (la casita y los tres mapas; en Navidad, también sus amigos). Adentro, la casita va por
     cuartos y cada mapa en «Cobran vida» y «Para decorar». Tocar una cosa abre su ficha: se ve puesta en su lugar, qué hace,
     y ahí se compra, se mejora y se coloca. */
  const HACE = { luz: ['foco', 'Se enciende'], cancion: ['musica', 'Toca una canción'], melodia: ['acorde', 'Toca una melodía'], cucu: ['ave', 'Da la hora'], dormir: ['zeta', 'Duerme la siesta'], mecer: ['hojita', 'Se mece'], pulso: ['partitura', 'Marca el pulso'],
    navegar: ['ola', 'Navega'], nadar: ['gota', 'Nada'], saltar: ['pez', 'Salta'], croar: ['gota', 'Croa'], pescar: ['pez', 'Pesca'], revolotear: ['mariposa', 'Revolotea'], esconder: ['hojita', 'Se esconde y asoma'], aletear: ['ave', 'Aletea'], viento: ['hojita', 'Se mueve con el viento'],
    roer: ['tronco', 'Roe su tronco'], campana: ['campana', 'Suena su campana'], volar: ['hojita', 'Vuela'], girar: ['hojita', 'Gira con el viento'], caminar: ['huella', 'Pasea'], timbre: ['campana', 'Da una vuelta'], rodar: ['huella', 'Rueda'], burbujas: ['burbujas', 'Hace burbujas'],
    picotear: ['ave', 'Picotea'], regar: ['gota', 'Riega'], balde: ['gota', 'Sube agua'], hornear: ['fuego', 'Se calienta'], servir: ['taza', 'Sirve'], brillar: ['estrella', 'Brilla'] };
  const iconoDe = t => t.mejora.accion === 'saltar' && !/pe(z|ces)/.test(t.id) ? 'chispas' : HACE[t.mejora.accion][0];   // la pelota también salta, y no es un pez
  const enLugar = n => n.toLowerCase().replace(/^el /, 'en el ').replace(/^mi /, 'en mi ');
  const irA = (lugar, colocar) => { paginaVista = lugar; casita(colocar); };
  /* una cosa o un trofeo puesto en su lugar, de cerca; tocarlo muestra lo que hace */
  function vistaEnLugar(id, lugar, accion) {
    const pg = paginas().find(x => x.id === lugar), t = itemDe(id) || {}, ancho = tamBase(id, lugar), CM = window.CasaMapa, [vx, vy] = POS[t.lugar] || [44, 60], q = lugar === 'casa' ? enDibujo(id, CM.deViejo(id, vx, vy, tamCrudo(id, 'casa'), ancho / CM.MUNDO), ancho) : { x: 50, y: 62 }, x = q.x, y = q.y;
    const b = el('button', { class: 'calco viva', type: 'button', 'aria-label': 'Ver qué hace', style: 'left:' + x + '%;top:' + y + '%;width:' + tamBase(id, lugar) + '%;transform:translate(-50%,-50%)' }, el('span', { class: 'calco-arte' }, arte(id)));
    const escena = el('div', { class: 'ficha-escena' }, el('img', { src: escenaDe(lugar), alt: '' }), b), caja = el('div', { class: 'ficha-vista' }, escena);
    const medir = () => {
      const A = caja.clientWidth, H = caja.clientHeight; if (!A) return;
      const z = Math.min(A * 3, Math.max(A * 1.15, H * .62 / (tamBase(id, lugar) / 100)));   // la cosa ocupa algo más de la mitad del alto
      escena.style.cssText = 'width:' + z + 'px;height:' + z + 'px;left:' + Math.min(0, Math.max(A - z, A / 2 - z * x / 100)) + 'px;top:' + Math.min(0, Math.max(H - z, H / 2 - z * y / 100)) + 'px';
    };
    requestAnimationFrame(medir); if (window.ResizeObserver) new ResizeObserver(medir).observe(caja);
    b.addEventListener('click', () => { if (accion === 'luz') { b.classList.toggle('encendida'); S.juguete('luz'); } else jugar(escena, b, accion || 'gesto'); });
    return { caja, mostrar: () => b.click() };
  }
  function fichaTrofeo(i) {
    const id = 'trofeo-' + i.id, donde = dondeEsta(id), lugar = donde || paginaVista, accion = TROFEO_HACE[i.id] || 'brillar', v = vistaEnLugar(id, lugar, accion);
    let cerrar;
    cerrar = cajon(el('div', { class: 'premio ficha-cosa' }, el('h2', { text: i.nombre }), v.caja,
      el('p', { class: 'ficha-hace' }, el('img', { src: 'assets/iconos/' + (donde ? donde === 'casa' ? 'casita' : 'pino' : HACE[accion][0]) + '.webp', alt: '' }), donde ? 'Está ' + enLugar(paginas().find(x => x.id === donde).nombre) : HACE[accion][1]),
      el('div', { class: 'acciones' },
        puff('📸 Compartir', 'papel', () => { cerrar(); adulto(() => window.Compartir.insignia(estado, i.id, i.nombre)); }),
        IMAGENES.has(i.id) ? puff(donde ? 'Ir a verlo' : 'Colocar', 'musgo', () => { cerrar(); irA(lugar, id); }) : null)));
  }
  function tienda(filtro, desde) {
    const p = $('#tienda'), jg = estado.juego, cat = estado.catalogo.tienda;
    volverTienda = desde || null;
    const lugares = paginas().concat(NAVIDAD ? [{ id: 'navidad', nombre: 'Navidad', corto: 'Navidad', img: 'assets/ilustraciones/navidad-amigos.webp', mini: 'assets/ilustraciones/navidad-amigos.webp', tengo: true }] : []);
    const lugar = lugares.some(l => l.id === filtro) ? filtro : filtro === 'lena' || !filtro ? 'casa' : 'casa', L = lugares.find(l => l.id === lugar);
    filtroTienda = lugar;
    const viejo = p.querySelector('.lista-scroll'), queda = viejo && p.dataset.lugar === lugar && p.classList.contains('activa') ? viejo.scrollTop : 0; p.dataset.lugar = lugar;
    const suyas = l => cat.filter(t => t.tipo !== 'mapa' && (l === 'navidad' ? t.lugar === 'navidad' : t.lugar !== 'navidad' && (t.mapa || 'casa') === l));
    const precio = n => el('span', { class: 'precio', html: MALVAVISCO + n });
    const cosa = t => {
      const tengo = jg.inventario.includes(t.id), falta = t.precio - jg.malvaviscos, m = t.mejora;
      return el('button', { class: 'cosa' + (tengo ? ' mia' : ''), type: 'button', 'data-cosa': t.id, 'aria-label': t.nombre + (tengo ? ', ya es tuya' : ': ' + t.precio + ' malvaviscos'), onclick: () => { S.toque(); ficha(t); } },
        el('span', { class: 'cosa-arte' }, arte(t.id)), m && HACE[m.accion] ? el('img', { class: 'cosa-vive', src: 'assets/iconos/' + (mejorada(t.id) ? 'estrella' : iconoDe(t)) + '.webp', alt: '' }) : null,
        el('span', { class: 'cosa-nombre', text: t.nombre }), tengo ? el('span', { class: 'cosa-tuya', text: '✓ Tuya' }) : el('span', { class: 'precio' + (falta > 0 || !L.tengo ? ' lejos' : ''), html: MALVAVISCO + t.precio }));
    };
    const seccion = (nombre, lista) => lista.length ? [el('div', { class: 'seccion-cosas' }, el('h2', { text: nombre }), el('span', { text: lista.filter(t => jg.inventario.includes(t.id)).length + ' de ' + lista.length })), el('div', { class: 'rejilla-cosas' }, lista.map(cosa))] : [];
    const comprar = (t, listo) => {
      if (estado.juego.malvaviscos < t.precio) { S.error(); S.frase('falta', 500); aviso('Practica un poco más para juntar ' + (t.precio - estado.juego.malvaviscos) + ' malvaviscos 🍡'); return; }
      if (estado.juego.inventario.includes(t.id)) return;
      porDetras(x => { x.malvaviscos -= t.precio; x.inventario = x.inventario.concat([t.id]); }, () => Api.comprar(t.id),
        r => { if (r.insignias && r.insignias.length) mostrarPremios(r.insignias); });
      S.caja(); S.frase(t.tipo === 'mapa' ? 'mapa' : 'compra', 800);
      if (t.tipo === 'mapa') { confeti(); aviso('¡' + t.nombre + ' ya es tuyo! 🎉'); }
      tienda(lugar, desde); if (listo) listo();
    };
    /* la ficha de una cosa */
    function ficha(t, recien) {
      const x = estado.juego, m = t.mejora, tengo = x.inventario.includes(t.id), lista = mejorada(t.id), donde = dondeEsta(t.id), falta = t.precio - x.malvaviscos;
      const sitio = t.mapa || (lugar === 'navidad' ? 'casa' : 'casa'), cerrado = sitio !== 'casa' && !x.inventario.includes('mapa-' + sitio), v = vistaEnLugar(t.id, sitio, m ? m.accion : 'gesto');
      const hace = m && HACE[m.accion];
      let cerrar;
      const boton = !tengo
        ? cerrado ? puff('Primero, ' + paginas().find(q => q.id === sitio).nombre.toLowerCase(), 'plomo', () => S.error())
          : puff(falta > 0 ? 'Faltan ' + falta : MALVAVISCO + '<span class="num">' + t.precio + '</span>', (falta > 0 ? 'papel' : 'ocre') + ' boton-precio', () => { if (falta > 0) { comprar(t); return; } cerrar(); comprar(t, () => ficha(t, true)); })
        : [m && !lista ? puff('⭐ Mejorar ' + m.precio, x.malvaviscos >= m.precio ? 'ocre' : 'papel', () => {
            if (estado.juego.malvaviscos < m.precio) { S.error(); S.frase('falta', 500); aviso('Te faltan ' + (m.precio - estado.juego.malvaviscos) + ' malvaviscos 🍡'); return; }
            porDetras(q => { q.malvaviscos -= m.precio; q.mejoras = (q.mejoras || []).concat([t.id]); }, () => Api.mejorar(t.id), festejar);
            S.caja(); S.frase('mejora', 800); cerrar(); tienda(lugar, desde); ficha(t, true);
          }) : null,
          puff(donde ? 'Ir a verla' : 'Colocar', 'musgo', () => { cerrar(); irA(donde || (sitio === 'casa' && t.lugar === 'navidad' ? paginaVista : sitio), t.id); })];
      cerrar = cajon(el('div', { class: 'premio ficha-cosa' }, el('h2', { text: t.nombre }), v.caja,
        el('p', { class: 'ficha-hace' }, hace ? [el('img', { src: 'assets/iconos/' + (m.regalo ? 'regalo' : iconoDe(t)) + '.webp', alt: '' }), (m.regalo ? 'Prepara ' + NOMBRE_REGALO[m.regalo].toLowerCase() + ' para tus amigos' : hace[1]) + (lista ? '' : ' cuando la mejoras')] : [el('img', { src: 'assets/iconos/casita.webp', alt: '' }), 'Para decorar']),
        el('div', { class: 'acciones' }, boton)));
      if (recien && m && lista) setTimeout(v.mostrar, 520);
    }
    /* la leña (19-dic-2026): va al leñero de la chimenea, donde caben 12 (LENA_MAX) */
    const lena = () => {
      const pr = estado.catalogo.lena || 50, n = jg.lena || 0, llena = n >= LENA_MAX;
      return [el('div', { class: 'seccion-cosas' }, el('h2', { text: 'Chimenea' }), el('span', { text: n + ' de ' + LENA_MAX + ' leñas' })), el('div', { class: 'rejilla-cosas' },
        el('button', { class: 'cosa', type: 'button', 'data-cosa': 'lena', 'aria-label': llena ? 'Leña: tu chimenea está llena' : 'Comprar leña por ' + pr + ' malvaviscos', onclick: () => {
          if ((estado.juego.lena || 0) >= LENA_MAX) { S.error(); aviso('Tu chimenea ya está llena 🔥'); return; }
          if (estado.juego.malvaviscos < pr) { S.error(); S.frase('falta', 500); aviso('Practica un poco más para juntar ' + (pr - estado.juego.malvaviscos) + ' malvaviscos 🍡'); return; }
          porDetras(q => { q.malvaviscos -= pr; q.lena = (q.lena || 0) + 1; }, () => Api.comprarLena());
          S.caja(); S.frase('compra', 800); aviso('¡Una leña más para tu chimenea! 🔥'); tienda(lugar, desde);
        } }, el('span', { class: 'cosa-arte' }, el('img', { src: 'assets/iconos/tronco.webp', alt: '' })), el('span', { class: 'cosa-nombre', text: 'Leña' }), llena ? el('span', { class: 'cosa-tuya', text: '✓ Llena' }) : el('span', { class: 'precio' + (jg.malvaviscos < pr ? ' lejos' : ''), html: MALVAVISCO + pr })))];
    };
    /* un mapa que todavía no tiene: el paisaje, cuánto cuesta y cuánto lleva ahorrado */
    const anuncio = () => {
      const t = L.item, falta = t.precio - jg.malvaviscos;
      return el('div', { class: 'anuncio-mapa' }, el('img', { src: L.img, alt: '' }), el('div', null, el('h2', { text: L.nombre }), el('p', { text: falta > 0 ? 'Tienes ' + jg.malvaviscos + ' de ' + t.precio + ' malvaviscos' : 'Un lugar nuevo para decorar' }),
        el('span', { class: 'barrita' }, el('i', { style: 'transform:scaleX(' + Math.min(1, jg.malvaviscos / t.precio).toFixed(3) + ')' })), puff(falta > 0 ? 'Faltan ' + falta : MALVAVISCO + '<span class="num">' + t.precio + '</span>', falta > 0 ? 'papel' : 'ocre', () => comprar(t))));
    };
    const cosas = suyas(lugar);
    const contenido = lugar === 'casa' ? CUARTOS.filter(c => c.id !== 'todo').flatMap(c => seccion(c.nombre, cosas.filter(t => (t.lugar || '').startsWith(c.id + '-')))).concat(lena())
      : lugar === 'navidad' ? seccion('Amigos de invierno', cosas) : (L.tengo ? [] : [anuncio()]).concat(seccion('Cobran vida', cosas.filter(t => t.mejora)), seccion('Para decorar', cosas.filter(t => !t.mejora)));
    const lista = el('div', { class: 'lista-scroll' }, contenido);
    llenar(p,
      el('div', { class: 'cabecera' }, el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Volver', text: '←', onclick: () => { if (desde === 'casita') casita(); else camino(); } }), el('h1', { text: 'Tienda' }), fichas().children[1]),
      el('nav', { class: 'tienda-lugares', role: 'tablist', 'aria-label': 'Para qué lugar' }, lugares.map(l => el('button', { class: 'tienda-lugar' + (l.tengo ? '' : ' cerrado'), type: 'button', role: 'tab', 'data-lugar': l.id, 'aria-selected': String(l.id === lugar), onclick: () => { S.toque(); tienda(l.id, desde); } },
        el('img', { src: l.mini, alt: '' }), l.tengo ? null : el('img', { class: 'lugar-candado', src: 'assets/iconos/candado.webp', alt: 'Todavía cerrado' }), el('span', { text: l.id === 'casa' ? 'Casita' : l.nombre.replace(/^El /, '').replace(/^./, c => c.toUpperCase()) })))),
      lista);
    lista.scrollTop = queda;
    if (document.querySelector('.pantalla.activa') !== p) ir('tienda');
  }

  /* ---------- El vestidor del osito (26-nov-2026, pedido de la dueña) ----------
     Como en Pou o Talking Tom: el osito grande y, abajo, la ropa por ranura (gorra, bufanda, camiseta, chaqueta, pantalón,
     medias, zapatos, reloj), con dibujos y sin palabras. Tocar una prenda suya la pone; tocarla otra vez la quita. Tocar
     una que no es suya se la PRUEBA (se ve puesta) y aparece el botón con su precio para comprarla; al salir sin comprar,
     se le quita. El osito da un saltito al estrenar algo y se ríe si lo tocan. Todas las prendas están dibujadas sobre el
     mismo lienzo que el osito (Libro_Sprinkloud/herramientas/vestidor.py), así que se apilan sin acomodarlas. */
  const ICONO_RANURA = { cabeza: '🧢', cuello: '🧣', torso: '👕', abrigo: '🧥', piernas: '👖', medias: '🧦', pies: '👟', muneca: '⌚' };
  const NOMBRE_RANURA = { cabeza: 'Gorros', cuello: 'Bufandas', torso: 'Camisetas', abrigo: 'Abrigos', piernas: 'Pantalones', medias: 'Medias', pies: 'Zapatos', muneca: 'Relojes' };
  const ROPA_ARTE = new Set(window.BOSQUE_ROPA_ARTE || []);
  let ranuraVista = null, guardarRopa = null;
  /* el osito con lo que tiene puesto (y lo que se está probando), capa por capa en el orden de las ranuras */
  function ositoVestido(puesto, clase) {
    const cat = estado.catalogo, capas = (cat.ranuras || []).map(r => puesto[r]).filter(id => id && ROPA_ARTE.has(id));
    return el('div', { class: 'osito-vestido ' + (clase || ''), role: 'img', 'aria-label': 'El osito' },
      el('img', { src: 'assets/vestidor/base.webp', alt: '' }),
      el('img', { class: 'boca', src: 'assets/muneco/osito-boca-suave.webp', alt: '' }),
      capas.map(id => el('img', { src: 'assets/vestidor/' + id + '.webp', alt: '' })));
  }
  function vestidor() {
    const p = $('#vestidor'), cat = estado.catalogo;
    const prendas = (cat.ropa || []).filter(r => ROPA_ARTE.has(r.id));
    const ranuras = (cat.ranuras || []).filter(r => prendas.some(x => x.ranura === r)).reverse();   // de la cabeza a los pies
    if (!ranuraVista || !ranuras.includes(ranuraVista)) ranuraVista = ranuras[0];
    let probando = null;   // la prenda que se está probando (todavía no es suya)
    const mia = id => (estado.juego.ropa || []).includes(id);
    const puestoDe = () => Object.assign({}, estado.juego.puesto || {});
    /* 30-dic-2026: cada pestaña muestra ropa del bosque (la que tiene puesta o la primera de esa ranura), no un emoji */
    const dibujoRanura = r => {
      const suyas = prendas.filter(x => x.ranura === r), x = suyas.find(y => y.id === (estado.juego.puesto || {})[r]) || suyas[0];
      return x ? el('img', { src: 'assets/vestidor/' + x.id + '-mini.webp', alt: '' }) : document.createTextNode(ICONO_RANURA[r] || '✨');
    };
    const escena = el('div', { class: 'vestidor-escena' });
    const lista = el('div', { class: 'ropa' });
    const saltito = () => { const o = escena.querySelector('.osito-vestido'); if (o && !quieto()) o.animate(cuadros(EASE_OUT, 'translateY(0)', 'translateY(-4%) scale(1.02, .98)', 'translateY(0)'), { duration: 380 }); };
    const pintar = () => {
      const puesto = puestoDe();
      if (probando) puesto[probando.ranura] = probando.id;
      const osito = ositoVestido(puesto);
      osito.addEventListener('pointerdown', () => {   // tocarlo: se ríe y se mueve un poquito
        S.toque(); if (!quieto()) osito.animate(cuadros(EASE_OUT, 'rotate(0)', 'rotate(-3deg)', 'rotate(2deg)', 'rotate(0)'), { duration: 420 });
      });
      const falta = probando ? probando.precio - estado.juego.malvaviscos : 0;
      llenar(escena, osito, probando ? el('div', { class: 'comprar-prenda' },
        puff(MALVAVISCO + probando.precio, falta > 0 ? 'plomo' : 'ocre', () => comprarPrenda(probando))) : null);
      llenar(lista, prendas.filter(x => x.ranura === ranuraVista).map(x => {
        const puesta = puesto[x.ranura] === x.id, suya = mia(x.id);
        return el('button', { class: 'prenda' + (puesta ? ' puesta' : '') + (suya ? '' : ' ajena'), type: 'button', 'aria-label': x.nombre, 'aria-pressed': String(puesta),
          onclick: () => tocarPrenda(x) },
          el('img', { src: 'assets/vestidor/' + x.id + '-mini.webp', alt: '' }),
          suya ? null : el('span', { class: 'precio-prenda', html: MALVAVISCO + x.precio }));
      }));
    };
    function tocarPrenda(x) {
      S.toque();
      if (!mia(x.id)) { probando = probando && probando.id === x.id ? null : x; pintar(); if (probando) saltito(); return; }
      probando = null;
      const puesto = puestoDe();
      if (puesto[x.ranura] === x.id) delete puesto[x.ranura]; else puesto[x.ranura] = x.id;
      estado.juego.puesto = puesto;
      pintar(); if (puesto[x.ranura]) saltito();
      /* se guarda 0,7 s después del último toque: cambiarse varias veces seguidas manda un solo pedido */
      clearTimeout(guardarRopa);
      guardarRopa = setTimeout(() => { const pu = puestoDe(); porDetras(() => {}, () => Api.vestir(pu)); }, 700);
    }
    function comprarPrenda(x) {
      const jg = estado.juego;
      if (jg.malvaviscos < x.precio) { S.error(); S.frase('falta', 500); aviso('Practica un poco más para juntar ' + (x.precio - jg.malvaviscos) + ' malvaviscos 🍡'); return; }
      if (mia(x.id)) return;
      clearTimeout(guardarRopa);
      porDetras(j => { j.malvaviscos -= x.precio; j.ropa = (j.ropa || []).concat([x.id]); j.puesto = Object.assign({}, j.puesto, { [x.ranura]: x.id }); },
        () => Api.comprarRopa(x.id), festejar);
      probando = null; S.caja(); confeti(); S.frase('ropa', 800);
      pintar(); saltito();
      const f = p.querySelector('.cabecera .ficha .num'); if (f) f.textContent = estado.juego.malvaviscos;
    }
    const pestanas = el('div', { class: 'ranuras', role: 'tablist' }, ranuras.map(r => el('button', {
      class: 'ranura', type: 'button', role: 'tab', 'aria-selected': String(r === ranuraVista), 'aria-label': NOMBRE_RANURA[r] || r,
      onclick: e => { S.toque(); ranuraVista = r; pestanas.querySelectorAll('.ranura').forEach(b => b.setAttribute('aria-selected', String(b === e.currentTarget))); pintar(); }
    }, dibujoRanura(r))));
    pintar();
    llenar(p,
      el('div', { class: 'cabecera' }, el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Volver', text: '←', onclick: () => camino() }), el('h1', { text: 'Vestidor' }), fichas().children[1]),
      escena, pestanas, el('div', { class: 'lista-scroll' }, lista));
    if (document.querySelector('.pantalla.activa') !== p) ir('vestidor');
  }

  /* ---------- La chimenea (19-dic-2026, pedido de la dueña) ----------
     «Cuando el alumno presione en su racha se abre el interior de una casita de madera con una chimenea y un lugar para
     la leña… como un cuento clásico, súper cozy y tierno». La escena (832 × 1120): la chimenea con el fuego de la racha
     (grande o encendida: llamas; brasas: faltó, pero todavía no la pierde; apagada: el hogar frío), el leñero con la leña que tiene
     (ganada con 7 días seguidos o comprada, sin límite; lleno, el número en la esquina), el osito que echa leña al fuego
     y un amigo de visita tomando su taza. Sin textos ni instrucciones: se toca el fuego, el osito o el amigo.
     CHIMENEA: [x del centro, y de abajo, ancho] en % de la escena; `repisas`, las 2 del leñero, de abajo hacia arriba.
     El hogar se abre de 51 a 70 a lo ancho y de 60 a 77 a lo alto: el fuego cabe adentro también cuando crece. Salen
     del dibujo de Gemini (assets/ilustraciones/chimenea.webp, de herramientas/chimenea.py): si se cambia el dibujo, se miden otra vez. */
  const CHIMENEA = { fuego: [60.6, 77.2, 13.5], repisas: [[90, 81, 14.4], [90, 71, 14.4]], osito: [38, 96.5, 36], amigo: [22.5, 76.5, 34] };   // el del amigo es su ALTO (no el ancho: la cola de la ardilla ocupa mucho), por su tamaño (BOSQUE_AMIGOS)
  const LENA_REPISA = 6, LENA_MAX = LENA_REPISA * CHIMENEA.repisas.length;   // 12: el mismo tope de LENA_MAX en el servidor y en api.js
  const SVG_TRONCO = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#B9824F" stroke="#5E3B22" stroke-width="2.5"/>' +
    '<circle cx="20" cy="20" r="11.5" fill="#E9C38C"/><circle cx="20" cy="20" r="7" fill="none" stroke="#C49461" stroke-width="1.6"/>' +
    '<circle cx="20" cy="20" r="2.4" fill="#C49461"/></svg>';
  /* el fondo mientras llega el de Gemini: pared de tablas, ventana con luna, chimenea de piedra, leñero y sillón */
  const FONDO_CHIMENEA = '<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs><linearGradient id="chp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9A86C"/><stop offset="1" stop-color="#C98F55"/></linearGradient>' +
    '<radialGradient id="chl" cx=".47" cy=".72" r=".55"><stop offset="0" stop-color="#FFC56B" stop-opacity=".55"/><stop offset="1" stop-color="#FFC56B" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="300" height="400" fill="url(#chp)"/>' +
    [40, 80, 120, 160, 200, 240, 280].map(y => '<path d="M0 ' + y + 'H300" stroke="#A9733F" stroke-width="2" opacity=".45"/>').join('') +
    '<rect x="16" y="34" width="58" height="72" rx="6" fill="#3F5F8F" stroke="#7A4E2C" stroke-width="6"/><path d="M45 34v72M16 70h58" stroke="#7A4E2C" stroke-width="4"/>' +
    '<circle cx="58" cy="52" r="8" fill="#FFF4CF"/><circle cx="28" cy="88" r="1.6" fill="#FFF4CF"/><circle cx="36" cy="48" r="1.3" fill="#FFF4CF"/>' +
    '<rect x="0" y="330" width="300" height="70" fill="#A56B3C"/>' + [345, 362, 380].map(y => '<path d="M0 ' + y + 'H300" stroke="#8A5530" stroke-width="1.5" opacity=".6"/>').join('') +
    '<path d="M78 334V128h126v206Z" fill="#C7B39A" stroke="#857059" stroke-width="3"/>' +
    [[90, 150], [130, 145], [170, 152], [86, 190], [186, 188], [84, 240], [190, 236], [86, 290], [188, 292]].map(([x, y]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="9" fill="#D8C7AE" stroke="#9A8468" stroke-width="1.5"/>').join('') +
    '<rect x="66" y="116" width="150" height="15" rx="4" fill="#8A5A35" stroke="#5E3B22" stroke-width="2"/>' +
    '<path d="M102 334V236q0-30 39-30t39 30v98Z" fill="#2F2420" stroke="#6E5A45" stroke-width="3"/>' +
    '<rect x="96" y="96" width="14" height="20" rx="3" fill="#C2503F"/><rect x="170" y="98" width="20" height="18" rx="3" fill="#E9C38C" stroke="#8A5A35" stroke-width="1.5"/>' +
    '<rect x="219" y="158" width="66" height="162" rx="6" fill="#6E4527" stroke="#4A2D18" stroke-width="3"/><rect x="226" y="165" width="52" height="148" rx="3" fill="#3E2716"/>' +
        '<ellipse cx="150" cy="368" rx="120" ry="20" fill="#C2503F"/><ellipse cx="150" cy="368" rx="104" ry="14" fill="none" stroke="#F2D39B" stroke-width="2.5" stroke-dasharray="6 5"/>' +
    '<path d="M10 360v-52q0-26 26-26h22q26 0 26 26v52Z" fill="#B8383E" stroke="#7E2328" stroke-width="3"/><rect x="4" y="318" width="86" height="34" rx="12" fill="#C8484D" stroke="#7E2328" stroke-width="3"/>' +
    '<path d="M22 318v34M40 318v34M58 318v34M76 318v34M4 335h86" stroke="#F4E6D0" stroke-width="2" opacity=".55"/>' +
    '<rect width="300" height="400" fill="url(#chl)"/></svg>';
  function chimenea() {
    const p = $('#chimenea'), j = estado.juego;
    const fuegoDe = () => estado.juego.fogata;   // 'grande' · 'encendida' · 'brasas' · 'apagada'
    const pos = ([x, y, w], extra) => 'left:' + x + '%;bottom:' + (100 - y) + '%;width:' + w + '%;' + (extra || '');
    const precio = (estado.catalogo && estado.catalogo.lena) || 50;
    const escena = el('div', { class: 'chimenea-escena' });
    /* el fondo: el dibujo de Gemini si ya está; si no carga, el dibujado aquí */
    const fondo = el('img', { class: 'chimenea-fondo', src: 'assets/ilustraciones/chimenea-alta.webp', alt: '' });   // 31-dic-2026: a pantalla llena, con más techo y más piso (herramientas/relieve/chimenea_alta.py)
    const provisional = el('div', { class: 'chimenea-fondo', html: FONDO_CHIMENEA, hidden: true });
    fondo.addEventListener('error', () => { fondo.remove(); provisional.hidden = false; });
    /* el fuego, en el hogar */
    const fuego = el('button', { class: 'chim-fuego', type: 'button', 'aria-label': 'El fuego', style: pos(CHIMENEA.fuego) });
    const pintarFuego = () => {
      const f = fuegoDe(), id = f === 'brasas' ? 'chimenea-brasas' : f === 'apagada' ? null : 'chimenea-fuego';
      fuego.dataset.estado = f;
      llenar(fuego, id && IMAGENES.has(id) ? el('img', { class: 'llamas', src: 'assets/arte/' + id + '.webp', alt: '' })
        : f === 'apagada' ? null : el('span', { class: 'llamas', html: fogata(f) }));
    };
    /* el leñero: un tronco por cada leña, desde la repisa de abajo; caben 12 */
    const lenero = el('div', { class: 'lenero' });
    const tronco = () => el('span', { class: 'tronco' }, IMAGENES.has('lena-tronco') ? el('img', { src: 'assets/arte/lena-tronco.webp', alt: '' }) : el('span', { html: SVG_TRONCO }));
    const pintarLena = () => {
      const n = estado.juego.lena || 0;
      llenar(lenero, CHIMENEA.repisas.map((r, i) => el('span', { class: 'repisa', style: pos(r) }, ...Array.from({ length: Math.max(0, Math.min(n - i * LENA_REPISA, LENA_REPISA)) }, tronco))));
      lenero.setAttribute('role', 'img'); lenero.setAttribute('aria-label', n === 1 ? '1 leña' : n + ' leñas');
    };
    /* 31-dic-2026 (la dueña: «quedará mejor con los personajes actuales»): el osito vestido y los amigos que ya ganó, con
       movimiento (js/muneco.js), sentados a la luz del fuego. Al tocar al osito, echa un tronco. */
    const osoVivo = vivo('osito');
    const osito = el('button', { class: 'chim-osito' + (osoVivo ? ' vivo' : ''), type: 'button', 'aria-label': 'El osito', style: osoVivo ? 'left:37%;bottom:2%;height:41%' : pos(CHIMENEA.osito) },
      osoVivo || (IMAGENES.has('osito-echa-lena') ? el('img', { src: 'assets/arte/osito-echa-lena.webp', alt: '' }) : arte('amigo-osito')));
    /* los demás amigos, repartidos por la sala; cada uno con su tamaño */
    const PUESTOS = [[83.5, 4, 'zorro'], [20.5, 3, 'conejo'], [51.5, 1.5, 'erizo'], [91, 29, 'ardilla'], [65.5, 2.5, 'raton'], [75.5, 49.5, 'buho', .84], [21, 20, 'ciervo']];   // el fuego (54 a 67 %) queda siempre a la vista; en el celular se ve del 13 al 97 % del ancho
    const amigos = misAmigos().filter(id => id !== 'osito').map(id => {
      const p = PUESTOS.find(q => q[2] === id), m = p && vivo(id); if (!m) return null;
      const alto = 38 * (p[3] || 1) * ((window.BOSQUE_AMIGOS || {})[id] || .5), b = el('button', { class: 'chim-amigo vivo', type: 'button', 'aria-label': (todosLosAmigos().find(a => a.id === id) || {}).nombre || id,
        style: 'left:' + p[0] + '%;bottom:' + p[1] + '%;height:' + alto.toFixed(1) + '%;z-index:' + (p[1] > 8 ? 1 : 3) }, m);
      b.addEventListener('click', () => { S.toque(); m.haz('saluda'); subir([p[0], 100 - p[1] - alto * .9, alto * .5], '💛', 2, 220); });
      return b;
    }).filter(Boolean);
    /* chispitas que suben del fuego (o corazones del amigo) */
    const subir = (de, contenido, n, cada) => {
      if (quieto()) return;
      for (let i = 0; i < n; i++) {
        const s = el('span', { class: 'chispa', 'aria-hidden': 'true', style: 'left:' + (de[0] + (Math.random() - .5) * de[2] * .5) + '%;top:' + de[1] + '%' }, contenido);
        escena.append(s);
        const op = { duration: 1200, delay: i * cada, fill: 'both' }, dx = (Math.random() - .5) * 2;
        s.animate([{ transform: 'translate(-50%, 0) scale(.8)' }, { transform: 'translate(calc(-50% + ' + dx + 'em), -240%) scale(1)' }], Object.assign({ easing: EASE_OUT }, op));
        s.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .55 }, { opacity: 0 }], op).onfinish = () => s.remove();
      }
    };
    const arriba = ([x, y, w]) => [x, y - w * 1.1, w];   // de dónde salen las chispas del fuego
    const avivar = () => {
      const f = fuegoDe();
      if (f === 'apagada') return false;
      S.fuego();
      const ll = fuego.querySelector('.llamas');
      if (ll && !quieto()) ll.animate(cuadros(EASE_OUT, 'scale(1)', 'scale(1.08, 1.13)', 'scale(1)'), { duration: 700 });
      subir(arriba(CHIMENEA.fuego), f === 'brasas' ? '·' : '✦', f === 'brasas' ? 3 : 6, 90);
      return true;
    };
    fuego.addEventListener('click', () => { if (!avivar()) S.toque(); });
    /* el osito echa su tronco al fuego: se inclina hacia la chimenea y el fuego crece. Con el fuego apagado, se encoge de hombros */
    osito.addEventListener('click', () => {
      const d = osito.firstElementChild;
      if (d.haz) {   // 31-dic-2026: el tronco vuela de su mano al fuego
        S.toque();
        if (fuegoDe() === 'apagada') { d.haz('animo'); return; }
        d.haz('celebra'); if (quieto()) { avivar(); return; }
        const t = el('span', { class: 'tronco vuela', 'aria-hidden': 'true' }, el('img', { src: 'assets/iconos/tronco.webp', alt: '' })); escena.append(t);
        const W = escena.clientWidth, H = escena.clientHeight;
        t.animate([{ transform: `translate(${W * .42}px, ${H * .62}px) rotate(-30deg)`, opacity: 0 }, { transform: `translate(${W * .42}px, ${H * .56}px) rotate(-20deg)`, opacity: 1, offset: .15 },
          { transform: `translate(${W * .52}px, ${H * .5}px) rotate(120deg)`, opacity: 1, offset: .55 }, { transform: `translate(${W * .57}px, ${H * .7}px) rotate(260deg) scale(.6)`, opacity: .9 }], { duration: 760, easing: 'ease-in', fill: 'both' }).onfinish = () => { t.remove(); avivar(); };
        return;
      }
      if (d.getAnimations().some(a => a.playState === 'running')) return;
      S.toque();
      if (fuegoDe() === 'apagada') { if (!quieto()) d.animate(cuadros(EASE_OUT, 'rotate(0)', 'rotate(-4deg)', 'rotate(3deg)', 'rotate(0)'), { duration: 520 }); return; }
      if (quieto()) { avivar(); return; }
      d.animate([{ transform: 'translateX(0) rotate(0)', easing: EASE_OUT }, { transform: 'translateX(14%) rotate(7deg)', easing: EASE_IN_OUT, offset: .45 },
        { transform: 'translateX(14%) rotate(7deg)', easing: EASE_OUT, offset: .6 }, { transform: 'translateX(0) rotate(0)' }], { duration: 1000 });
      setTimeout(avivar, 520);
    });
    /* comprar leña aquí mismo (también se compra en la tienda): el tronco nuevo aparece en el leñero */
    const comprar = el('div', { class: 'chimenea-comprar' });
    const pintarBoton = () => {
      const falta = precio - estado.juego.malvaviscos;
      llenar(comprar, puff('<img class="malva" src="assets/iconos/tronco.webp" alt="">' + MALVAVISCO + precio, (estado.juego.lena || 0) >= LENA_MAX ? 'plomo' : falta > 0 ? 'papel' : 'ocre', () => comprarLena()));
    };
    const monedas = el('span', { class: 'chim-monedas' }, fichas().children[1]);
    function comprarLena() {
      const jg = estado.juego;
      if ((jg.lena || 0) >= LENA_MAX) {   // no cabe más: el leñero se sacude
        S.error();
        if (!quieto()) lenero.animate(cuadros(EASE_OUT, 'translateX(0)', 'translateX(-.6%)', 'translateX(.6%)', 'translateX(0)'), { duration: 240 });
        return;
      }
      if (jg.malvaviscos < precio) { S.error(); S.frase('falta', 500); aviso('Practica un poco más para juntar ' + (precio - jg.malvaviscos) + ' malvaviscos 🍡'); return; }
      porDetras(x => { x.malvaviscos -= precio; x.lena = (x.lena || 0) + 1; }, () => Api.comprarLena());
      S.caja(); S.frase('compra', 800);
      pintarLena(); pintarBoton(); llenar(monedas, fichas().children[1]);
      const nuevo = [...lenero.querySelectorAll('.tronco')].pop();
      if (nuevo && !quieto()) nuevo.animate(cuadros(EASE_OUT, 'scale(.6)', 'scale(1.15)', 'scale(1)'), { duration: 380 });
    }
    pintarFuego(); pintarLena(); pintarBoton();
    llenar(escena, fondo, provisional, lenero, fuego, amigos, osito, el('span', { class: 'chim-luz', 'data-estado': fuegoDe(), 'aria-hidden': 'true' }));
    setTimeout(() => { [...amigos.map(b => b.firstElementChild), osoVivo].filter(Boolean).forEach((m, i) => setTimeout(() => m.haz('saluda'), i * 260)); }, 500);
    llenar(p,
      el('div', { class: 'cabecera' }, el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Volver', text: '←', onclick: () => camino() }),
        el('span', { class: 'ficha', title: 'Días de racha', html: fogata(j.fogata) + '<span class="num">' + j.racha + '</span>' }), el('span', { class: 'espacio' }), monedas),
      escena, comprar);
    if (document.querySelector('.pantalla.activa') !== p) ir('chimenea');
  }

  /* ---------- Biblioteca (antes «Logros»): los libros de cada etapa, las medallas y los amigos del bosque ----------
     Pedido de la dueña (29-oct): los libros se van juntando en el estante según avanza el alumno, cada libro viene
     COMPLETO (para volver a cualquier lección si algo no entiende), cada hoja suena al pasar y de fondo suena un piano
     tranquilo, como en una biblioteca elegante. Los libros vienen del sistema con la clave del alumno (Api.libro). */
  let vistaBiblioteca = 'libros';   // la pestaña abierta
  /* en el lomo, una sola palabra por libro (el nombre completo va en aria-label y al abrirlo) */
  const PALABRA_LIBRO = ['Pulso', 'Lectura', 'Ritmo', 'Acordes', 'Tonalidad', 'Expresión', 'Modos'];
  function logros() {
    const p = $('#logros'), j = estado.juego;
    const actual = estado.leccion ? estado.leccion.etapa : 1;
    /* 31-dic-2026 (la dueña: «arregla ese librero horrible… se ve desorganizada, con muchas cosas que no se llegan a apreciar,
       y los libros no siguen el estilo de cuento clásico en acuarela»): los libros de frente, con su tapa pintada
       (assets/biblioteca, sacadas del arte de las etapas), sobre repisas de la madera de la chimenea. Y la biblioteca en tres
       pestañas: Libros · Medallas · Amigos, para que cada cosa se vea sola y grande. */
    const tapa = b => {
      /* b.guardar (Android gratis, 17-dic-2026): un libro de su etapa que se abre al guardar su avance con Google */
      const cerrado = !b.abierto && !b.amazon && !b.guardar;
      const boton = el('button', { class: 'tapa tapa-' + b.etapa + (b.abierto ? '' : cerrado ? ' cerrado' : ' amazon') + (b.etapa === actual ? ' actual' : ''), type: 'button',
        'aria-label': b.abierto ? 'Libro ' + b.etapa + ': ' + b.nombre : b.guardar ? 'Libro ' + b.etapa + ': ' + b.nombre + ', se abre al guardar tu progreso' : b.amazon ? 'Libro ' + b.etapa + ': ' + b.nombre + (Api.play ? ', todavía cerrado' : enAmazon() ? ', en Amazon' : ', con el plan completo') : 'Libro ' + b.etapa + ', se abre cuando llegues a la Etapa ' + b.etapa,
        onclick: () => b.abierto ? abrirLibro(b, boton) : b.guardar ? (sinCuenta() ? cuenta() : (S.toque(), aviso('📚 Guarda tu progreso para abrirlo'))) : b.amazon ? club('libro') : (S.toque(), aviso('🔒 Se abre cuando llegues a la Etapa ' + b.etapa)) },
        el('img', { src: 'assets/biblioteca/tapa' + b.etapa + '.webp', alt: '', width: '330', height: '440' }),
        el('span', { class: 'tapa-titulo', 'aria-hidden': 'true', text: PALABRA_LIBRO[b.etapa - 1] || b.nombre }),
        el('span', { class: 'tapa-num', 'aria-hidden': 'true', text: 'Libro ' + b.etapa }),
        b.abierto ? null : el('img', { class: 'tapa-candado', src: 'assets/iconos/candado.webp', alt: '' }),
        b.etapa === actual ? el('span', { class: 'tapa-cinta', 'aria-hidden': 'true' }) : null);
      return boton;
    };
    const adorno = id => el('img', { class: 'repisa-adorno adorno-' + id, src: 'assets/casita/' + id + '.webp', alt: '' });
    const libros = (estado.biblioteca || []).map(tapa);
    const estante = el('div', { class: 'librero' },
      el('div', { class: 'fila-libros' }, libros.slice(0, 3)), el('div', { class: 'fila-libros' }, libros.slice(3, 6)),
      el('div', { class: 'fila-libros' }, adorno('huerto-macetas-hierbas'), libros.slice(6), adorno('farolito')));
    const numeros = el('div', { class: 'numeros' },
      el('div', { class: 'numero', html: '<b>' + j.mejor + '</b><span>mejor racha</span>' }),
      el('div', { class: 'numero', html: '<b>' + j.dias + '</b><span>días de práctica</span>' }),
      el('div', { class: 'numero', html: '<b>' + j.aciertos + '</b><span>aciertos</span>' }));
    /* 26-nov-2026: las medallas van por grupo (Constancia, Racha, Aciertos…), cada grupo con cuántas tiene */
    /* en la repisa, el nombre corto (el completo va en su ficha) */
    const CORTO = { primera: 'Primer día', dias365: 'Un año', racha365: 'Un año seguido', guia: 'Toda la guía', compra: 'Primera compra', compras30: 'Coleccionista', mapa1: 'Primer mapa', casa10: 'Llena de vida', casa20: 'Decorador', ahorro300: 'Ahorro 300', ahorro1000: 'Tesoro 1000', amigos: 'Todos los amigos', preparados5: 'Cocinero', tnavidad: 'Navidad', tanionuevo: 'Año nuevo', finde: 'Fin de semana', lunes: 'Lunes', volvio: '¡Volviste!' };
    const corto = i => CORTO[i.id] || i.nombre.replace(/^(\d+) días de práctica$/, '$1 días').replace(/^(\d+) días de racha$/, 'Racha $1').replace(/^Llegaste a la /, '').replace(/ rondas perfectas$/, ' perfectas').replace(/ cosas compradas$/, ' compras');
    const medalla = (i, enRepisa) => {
      const tiene = j.insignias.includes(i.id);
      return el('button', { class: 'insignia' + (tiene ? '' : ' bloqueada'), type: 'button', onclick: () => { S.toque(); tiene ? fichaTrofeo(i) : aviso('🔒 ' + i.nombre); } },
        el('div', { class: 'medalla' }, arte(i.id), tiene && dondeEsta('trofeo-' + i.id) ? el('img', { class: 'trofeo-puesto', src: 'assets/iconos/' + (dondeEsta('trofeo-' + i.id) === 'casa' ? 'casita' : 'pino') + '.webp', alt: 'Ya está colocado' }) : null), el('span', { text: enRepisa === true ? corto(i) : i.nombre }));
    };
    /* la siguiente de cada grupo, con cuánto le falta (los números salen de su id: dias30, racha21, aciertos500…) */
    const meta = i => {
      const m = /^(dias|racha|aciertos|ahorro)(\d+)$/.exec(i.id), v = m && { dias: [j.dias, 'días'], racha: [j.mejor, 'días'], aciertos: [j.aciertos, 'aciertos'], ahorro: [j.malvaviscos, 'malvaviscos'] }[m[1]], n = m && Number(m[2]);
      return el('div', { class: 'meta' }, el('span', { class: 'meta-arte' }, arte(i.id)), el('div', null, el('strong', { text: i.nombre }),
        v ? [el('span', { class: 'barrita' }, el('i', { style: 'transform:scaleX(' + Math.min(1, v[0] / n).toFixed(3) + ')' })), el('small', { text: Math.min(v[0], n) + ' de ' + n + ' ' + v[1] })] : null));
    };
    const grupos = [...new Set(estado.catalogo.insignias.map(i => i.grupo || 'Medallas'))];
    const totalMedallas = estado.catalogo.insignias.length, ganadas = estado.catalogo.insignias.filter(i => j.insignias.includes(i.id)).length;
    /* 26-nov-2026 (la dueña: «no quiero que se vean todas, deja solo 6 visibles y lo demás se scrolea»): un recuadro con
       6 medallas a la vista (2 filas de 3) y el resto se desliza adentro */
    const mias = estado.catalogo.insignias.filter(i => j.insignias.includes(i.id));
    const siguen = grupos.map(g => estado.catalogo.insignias.find(i => (i.grupo || 'Medallas') === g && !j.insignias.includes(i.id))).filter(Boolean).slice(0, 6);
    const todas = el('div', { class: 'grupos-medallas', hidden: true }, grupos.map(g => {
      const del = estado.catalogo.insignias.filter(i => (i.grupo || 'Medallas') === g);
      return el('section', { class: 'grupo-medallas' },
        el('h3', null, el('span', { text: g }), el('span', { class: 'cuenta-grupo', text: del.filter(i => j.insignias.includes(i.id)).length + ' de ' + del.length })),
        el('div', { class: 'insignias' }, del.map(i => medalla(i))));
    }));
    const verTodas = puff('Ver las ' + totalMedallas + ' medallas', 'papel', () => { todas.hidden = !todas.hidden; verTodas.querySelector('.cara').textContent = todas.hidden ? 'Ver las ' + totalMedallas + ' medallas' : 'Ver menos'; });
    const insignias = el('div', { class: 'vitrina' },
      el('h2', { class: 'seccion-titulo', text: ganadas ? 'Las tuyas · ' + ganadas : 'Tu primera medalla te espera' }),
      mias.length ? el('div', { class: 'insignias mias' }, mias.slice().reverse().map(i => medalla(i, true))) : null,
      siguen.length ? [el('h2', { class: 'seccion-titulo', text: 'Las que siguen' }), el('div', { class: 'metas' }, siguen.map(meta))] : null,
      verTodas, todas);
    const mios = misAmigos(), puntos = j.amistad && j.amistad.puntos || 0, luego = todosLosAmigos().find(a => !mios.includes(a.id));
    const amigos = el('div', { class: 'amigos' }, todosLosAmigos().map(a => {
      const tiene = mios.includes(a.id), sig = luego !== a ? null : VECINOS.includes(a) ? { faltan: a.dias - puntos } : j.amistad && j.amistad.siguiente && j.amistad.siguiente.id === a.id ? j.amistad.siguiente : null;
      const m = tiene ? vivo(a.id) : null;
      if (m) return el('button', { class: 'amigo con-vida', type: 'button', onclick: () => { S.toque(); m.haz('saluda'); } }, el('span', { class: 'amigo-lugar' }, el('span', { class: 'amigo-alto', style: 'height:' + Math.round(34 + 66 * ((window.BOSQUE_AMIGOS || {})[a.id] || .8)) + '%' }, m)), el('span', { text: a.nombre }));
      return el('div', { class: 'amigo' + (tiene ? '' : ' bloqueado') }, el('div', { class: 'retrato' }, el('img', { src: RETRATO(a.id), alt: '' })),
        el('span', { text: tiene ? a.nombre : sig ? 'Faltan ' + sig.faltan + (sig.faltan === 1 ? ' día' : ' días') : '🔒' }));
    }));
    const cuentaMia = [miInstrumento(),
      sinCuenta() ? el('div', { class: 'casa-acciones', style: 'grid-template-columns:1fr;margin-top:18px' }, puff('🔐 Guardar mi progreso con Google', 'madera', () => cuenta())) : null,
      // «Borrar mi cuenta» (17-dic-2026, lo pide Google Play): quieto, al final, como en cualquier app
      estado.borrar && TEXTOS_BORRAR[estado.borrar] ? el('button', { class: 'enlace-texto borrar-cuenta', type: 'button', text: TEXTOS_BORRAR[estado.borrar][0], onclick: () => { S.toque(); borrarCuenta(); } }) : null];
    const paginas = {
      libros: ['libros', 'Libros', () => [el('p', { class: 'mano pista-estante', text: estado.libre ? (estado.libre.gratis ? 'Guarda tu progreso para abrir tus libros' : Api.play ? 'Sigue practicando para abrir tus libros' : enAmazon() ? 'Los libros de la serie están en Amazon' : 'Tus libros se abren con el plan completo') : 'Toca un libro para leerlo cuando quieras' }), estante, pruebaNivel(), cuentaMia]],
      medallas: ['saxo', 'Medallas', () => [numeros, insignias]],
      amigos: ['huella', 'Amigos', () => [amigos]]
    };
    const cuerpo = el('div', { class: 'lista-scroll' });
    const lenguetas = el('div', { class: 'lenguetas', role: 'tablist' }, Object.keys(paginas).map(k => el('button', { class: 'lengueta', type: 'button', role: 'tab', 'data-k': k, onclick: () => { S.toque(); abrir(k); } },
      el('img', { src: 'assets/iconos/' + paginas[k][0] + '.webp', alt: '' }), el('span', { text: paginas[k][1] }))));
    function abrir(k) {
      vistaBiblioteca = k; [...lenguetas.children].forEach(b => b.setAttribute('aria-selected', String(b.dataset.k === k)));
      llenar(cuerpo, ...paginas[k][2]().flat(Infinity)); cuerpo.scrollTop = 0;
      if (k === 'amigos') [...cuerpo.querySelectorAll('.muneco')].forEach((m, i) => setTimeout(() => m.haz('saluda'), 350 + i * 220));
    }
    llenar(p,
      el('div', { class: 'cabecera' }, el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Volver', text: '←', onclick: () => camino() }), el('h1', { text: 'Biblioteca' })),
      lenguetas, cuerpo);
    abrir(vistaBiblioteca);
    ir('logros');
    /* 12-nov-2026: el libro de su etapa se empieza a bajar al entrar a la biblioteca, antes de tocar el lomo */
    const suyo = (estado.biblioteca || []).find(b => b.abierto && estado.leccion && b.etapa === estado.leccion.etapa);
    if (suyo) Api.libro(suyo.etapa).catch(() => { });
  }

  /* cambiar de instrumento (22-dic-2026): solo quien no es alumno del club; el de ahora, dorado */
  function miInstrumento() {
    if (!estado.elige) return null;
    let ocupado = false;
    const boton = (ins, texto) => {
      const b = puff(texto, estado.instrumento === ins ? 'ocre' : 'papel', async () => {
        if (ocupado || estado.instrumento === ins) return;
        ocupado = true;
        try { await cambiarInstrumento(ins); logros(); }
        catch (e) { ocupado = false; aviso(e.message || 'No se pudo guardar. Revisa tu internet.'); }
      });
      b.setAttribute('aria-pressed', String(estado.instrumento === ins));
      return b;
    };
    return [el('h2', { class: 'seccion-titulo', text: 'Mi instrumento' }),
      el('div', { class: 'casa-acciones mi-instrumento', style: 'grid-template-columns:1fr 1fr' }, boton('piano', '🎹 Piano'), boton('violin', '🎻 Violín'))];
  }

  /* repetir la prueba de nivel para subir (4-nov): una vez por semana; si todavía no se puede, dice desde qué día */
  function pruebaNivel() {
    const pr = estado.prueba;
    if (!pr || (estado.leccion && estado.leccion.etapa >= 7)) return null;
    const f = pr.desde.split('-');
    // antes de los 7 días el botón queda gris (plomo), sin frases (pedido de la dueña, 4-nov): al tocarlo, solo la fecha
    return el('div', { class: 'prueba-nivel casa-acciones', style: 'grid-template-columns:1fr;margin-top:14px' },
      pr.puede ? puff('Subir de nivel', 'ocre', () => encuesta(true)) : puff('Subir de nivel', 'plomo', () => aviso('⏳ Desde el ' + f[2] + '/' + f[1])));
  }

  /* el estilo del libro (LIBRO_CSS) se encierra en .libro-hoja para que no cambie el resto de la app */
  function estiloLibro(css) {
    if ($('#css-libro')) return;
    const encerrado = css.replace(/@font-face[^}]*}/g, '').replace(/([^{}]+)\{/g, (m, sel) =>
      sel.split(',').map(x => { x = x.trim(); return x === 'body' ? '.libro-hoja' : '.libro-hoja ' + x; }).join(', ') + ' {');
    document.head.append(el('style', { id: 'css-libro', text: encerrado }));
  }
  /* cada lección del libro tiene dos hojas (la explicación y la práctica): en la app son dos páginas, como en papel */
  function hojasDe(libro, terminado) {
    const hojas = [];
    const dueno = String(libro.alumno || '').replace(/[<>&"]/g, '');
    libro.paginas.forEach((pg, grupo) => {
      let html = pg.html;
      if (pg.id === 'portada' && dueno) html += '<p class="dueno">Este libro es de ' + dueno + '</p>';
      // si ya terminó la etapa, el certificado del final lleva su nombre
      if (pg.id === 'fin' && dueno && terminado) html = html.replace('<p>Nombre</p><div class="linea"></div>', '<p>Nombre</p><p class="dueno">' + dueno + '</p>');
      let partes = pg.semana ? html.split(/(?=<div class="hoja2">)/) : [html];
      /* 11-nov-2026 (la dueña): el libro de la app es solo teoría, así que la segunda hoja de varias lecciones quedaba vacía
         y en el celular «Míralo» se cortaba abajo de la primera. Como en el PDF: «Míralo» pasa a la segunda hoja, y una
         hoja sin texto ni dibujo no se muestra. */
      if (pg.semana && partes.length === 2) {
        const doc = new DOMParser().parseFromString('<div id="r">' + html + '</div>', 'text/html');
        const h1 = doc.querySelector('.hoja1'), h2 = doc.querySelector('.hoja2');
        if (h1 && h2) {
          const hijos = [...h1.children], iM = hijos.findIndex(k => k.tagName === 'H3' && k.textContent.trim() === 'Míralo');
          if (iM >= 0) h2.prepend(...hijos.slice(iM));   // 14-nov-2026: también los párrafos que van entre dos dibujos (ligadura → síncopa)
          partes = [h1.outerHTML, h2.outerHTML].filter((p, k) => k === 0 || /\S/.test(h2.textContent) || h2.querySelector('img'));
        }
      }
      partes.forEach((h, k) => hojas.push({ titulo: pg.titulo, grupo, segunda: k > 0, html: h, semana: pg.semana || 0 }));
    });
    return hojas;
  }
  /* Ejemplos que suenan (pedido de la dueña, 29-oct): debajo del dibujo de cada lección, botones 🔊 que tocan lo que
     muestra el dibujo (js/ejemplos.js); el dibujo brilla mientras suena */
  function ponerEjemplos(cont, h) {
    const dibujos = cont.querySelectorAll('.diagrama'), dib = dibujos[dibujos.length - 1];   // «Míralo» va en la segunda hoja (11-nov-2026); con dos dibujos, debajo del último (14-nov)
    const lista = h.semana && dib ? window.Ejemplos.de(h.semana, estado.instrumento) : [];
    if (!lista.length || !dib) return;
    let fin = 0;
    const fila = el('div', { class: 'ejemplos-sonido' }, lista.map(([etiqueta, partitura]) => {
      const b = el('button', { type: 'button', class: 'ejemplo-sonido' }, el('span', { class: 'ico', 'aria-hidden': 'true', text: '🔊' }), el('span', { text: etiqueta }));
      b.addEventListener('click', () => {
        S.despertar();
        const seg = window.Ejemplos.tocar(partitura, S);
        fila.querySelectorAll('.sonando').forEach(x => x.classList.remove('sonando'));
        b.classList.add('sonando'); dib.classList.add('sonando');
        clearTimeout(fin); fin = setTimeout(() => { b.classList.remove('sonando'); dib.classList.remove('sonando'); }, seg * 1000);
      });
      return b;
    }));
    dib.after(el('p', { class: 'ejemplos-titulo', text: 'Escúchalo' }), fila);
  }
  /* semana y alCerrar (25-dic-2026): desde el título de la etapa en el camino, el libro abre en esa lección y al cerrarlo vuelve al camino */
  async function abrirLibro(b, lomo, semana, alCerrar) {
    S.toque();
    const p = $('#logros');
    const cerrar = el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Cerrar el libro', text: '✕' });
    const indiceBtn = el('button', { class: 'btn-icono', type: 'button', 'aria-label': 'Índice del libro', text: '☰' });
    const hoja = el('div', { class: 'libro-pagina', tabindex: '0' }, esperando('Abriendo el libro…'));
    const cuenta = el('span', { class: 'libro-cuenta', 'aria-live': 'polite' });
    const antes = puff('◀', 'papel libro-ant', () => pasar(-1)), despues = puff('▶', 'ocre libro-sig', () => pasar(1));
    antes.setAttribute('aria-label', 'Página anterior'); despues.setAttribute('aria-label', 'Página siguiente');
    antes.disabled = despues.disabled = true;
    const lector = el('div', { class: 'lector', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Libro ' + b.etapa + ': ' + b.nombre },
      el('div', { class: 'lector-barra' }, cerrar, el('h2', { text: 'Libro ' + b.etapa + ' · ' + b.nombre }), indiceBtn),
      hoja, el('div', { class: 'lector-pie' }, antes, cuenta, despues));
    p.append(lector);
    cerrar.focus();
    let hojas = [], i = 0, libro = null;
    const llave = 'bosque-libro-' + estado.instrumento + '-' + b.etapa;
    function salir() { document.removeEventListener('keydown', teclas); lector.remove(); S.callar(); S.pagina(); if (alCerrar) alCerrar(); else if (lomo) lomo.focus(); }
    cerrar.onclick = salir;
    function teclas(e) {
      if (!lector.isConnected) { document.removeEventListener('keydown', teclas); return; }
      const ind = lector.querySelector('.libro-indice');
      if (e.key === 'Escape') { e.preventDefault(); if (ind) { ind.remove(); indiceBtn.focus(); } else salir(); }
      else if (e.key === 'ArrowRight' && !ind) { e.preventDefault(); pasar(1, true); }
      else if (e.key === 'ArrowLeft' && !ind) { e.preventDefault(); pasar(-1, true); }
      else if (e.key === 'Tab') {   // el foco no se sale del libro
        const f = [...lector.querySelectorAll('button:not([disabled]), [tabindex="0"]')];
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    document.addEventListener('keydown', teclas);
    try { libro = await window.Api.libro(b.etapa); }
    catch (e) { llenar(hoja, el('p', { class: 'cargando', text: e.message })); return; }
    if (!lector.isConnected) return;
    estiloLibro(libro.css);
    hojas = hojasDe(libro, b.etapa < (estado.leccion ? estado.leccion.etapa : 1));
    try { i = Math.min(hojas.length - 1, Math.max(0, Number(localStorage.getItem(llave)) || 0)); } catch (e) { }
    const deLeccion = semana ? hojas.findIndex(h => h.semana === semana) : -1;
    if (deLeccion >= 0) i = deLeccion;
    const dato = k => 'data:image/webp;base64,' + libro.imgs[k].replace(/-/g, '+').replace(/_/g, '/');
    function mostrar(dir) {
      S.callar();   // el ejemplo de la hoja anterior no sigue sonando en la nueva
      const h = hojas[i];
      const cont = el('div', { class: 'libro-hoja' + (h.segunda ? ' segunda' : ''), html: h.html });
      cont.querySelectorAll('[data-img]').forEach(im => { if (libro.imgs[im.dataset.img]) im.src = dato(im.dataset.img); });
      cont.querySelectorAll('a').forEach(a => a.replaceWith(...a.childNodes));   // en el libro de la app no hay enlaces
      ponerEjemplos(cont, h);
      if (dir) cont.classList.add(dir > 0 ? 'entra-sig' : 'entra-ant');
      llenar(hoja, cont);
      hoja.scrollTop = 0;
      if (dir) requestAnimationFrame(() => requestAnimationFrame(() => cont.classList.remove('entra-sig', 'entra-ant')));
      cuenta.textContent = (i + 1) + ' de ' + hojas.length;
      antes.disabled = i === 0; despues.disabled = i === hojas.length - 1;
      try { localStorage.setItem(llave, String(i)); } catch (e) { }
    }
    /* el giro de la hoja solo se anima al tocar o deslizar; con el teclado o pasando hojas seguidas (menos de 250 ms) la
       hoja aparece al instante: quien hojea quiere llegar, no ver girar cada página (revisión de animaciones, 29-oct) */
    let ultimaVuelta = 0;
    function pasar(d, porTeclado) {
      const n = i + d;
      if (!hojas.length || n < 0 || n >= hojas.length) return;
      const ahora = performance.now(), seguidas = ahora - ultimaVuelta < 250;
      ultimaVuelta = ahora;
      i = n; S.hojaLibro(); mostrar(porTeclado || seguidas ? 0 : d);
    }
    function irA(n) { if (n === i) return; const d = n > i ? 1 : -1; i = n; S.hojaLibro(); mostrar(d); }
    /* deslizar con el dedo pasa la hoja (si el movimiento es más de lado que hacia abajo) */
    let x0 = null, y0 = 0;
    hoja.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
    hoja.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) pasar(dx < 0 ? 1 : -1);
    });
    hoja.addEventListener('pointercancel', () => { x0 = null; });
    indiceBtn.onclick = () => {
      S.toque();
      const viejo = lector.querySelector('.libro-indice'); if (viejo) { viejo.remove(); return; }
      const lista = el('ol', { class: 'libro-indice-lista' }, libro.paginas.map((pg, g) => {
        const n = hojas.findIndex(h => h.grupo === g);
        return el('li', {}, el('button', { type: 'button', class: hojas[i].grupo === g ? 'aqui' : '', text: pg.titulo, onclick: () => { indice.remove(); irA(n); despues.focus(); } }));
      }));
      const indice = el('div', { class: 'libro-indice' }, el('h3', { text: 'Índice' }), lista);
      lector.append(indice);
      (lista.querySelector('.aqui') || lista.querySelector('button')).focus();
    };
    mostrar(0);
  }

  window.addEventListener('pointerdown', () => S.despertar(), { once: true });
  entrada();
})();
