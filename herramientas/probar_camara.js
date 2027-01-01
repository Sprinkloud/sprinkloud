/* El álbum en varios tamaños de pantalla, con un Chrome propio (no usa el navegador que la dueña está mirando):
   la cámara (lupa, deslizar, pellizco), el modo de jugar (tocar = acción; solo los amigos se mueven), el lápiz (mover)
   y que nada espere al servidor (se prueba con un servidor que tarda 2,5 s en cada pedido).
   Con el servidor local en 8020: `node herramientas/probar_camara.js`. Usa playwright-core de Libro_Sprinkloud. */
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || path.join(__dirname, '..', '..', 'Libro_Sprinkloud', 'node_modules', 'playwright-core'));
/* para probar la app publicada: BOSQUE=https://sprinkloud.github.io/sprinkloud/ node herramientas/probar_camara.js */
const BASE = process.env.BOSQUE || 'http://localhost:8020/';
const TAMANOS = [[320, 640], [390, 844], [768, 1024], [1280, 720]];
let fallos = 0, pasos = 0;
const ok = (c, msg, extra) => { pasos++; if (!c) { fallos++; console.log('  ✗ ' + msg, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } else console.log('  ✓ ' + msg); };

(async () => {
  /* 31-dic-2026: sin GPU, como correr_revision.js (con el relieve, la GPU se quedaba sin memoria y la página se caía) */
  const navegador = await chromium.launch({ channel: 'chrome', headless: true, args: process.env.GPU === '1' ? [] : ['--disable-gpu'] });
  for (const [w, h] of TAMANOS) {
    console.log('\n' + w + ' × ' + h);
    const ctx = await navegador.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700 });
    const pag = await ctx.newPage();
    const errores = [];
    pag.on('pageerror', e => errores.push(e.message));
    pag.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
    await pag.goto(BASE + '?demo=1&malvaviscos=3000&amistad=14');
    await pag.waitForSelector('#entrada .puff'); await pag.click('#entrada .puff', { force: true });
    await pag.waitForSelector('#camino.activa'); await pag.waitForTimeout(400);
    /* se compran unas cosas por el motor de la app, para tener qué tocar: el piano y la estufa mejorados, el reloj sin mejorar */
    await pag.evaluate(async () => { for (const id of ['piano-madera', 'sillon', 'tetera', 'reloj-cuco', 'mapa-lago', 'lago-canoa']) await window.Api.comprar(id); await window.Api.mejorar('piano-madera'); await window.Api.mejorar('tetera'); });
    await pag.reload(); await pag.click('#entrada .puff', { force: true }); await pag.waitForSelector('#camino.activa'); await pag.waitForTimeout(400);
    await pag.evaluate(() => document.querySelector('#camino [aria-label="Mi casita"]').click());
    await pag.waitForSelector('#casita.activa'); await pag.waitForTimeout(500);
    const r = await pag.evaluate(async () => {
      const espera = ms => new Promise(x => setTimeout(x, ms));
      const pe = (el, tipo, x, y, id) => el.dispatchEvent(new PointerEvent(tipo, { bubbles: true, clientX: x, clientY: y, pointerId: id || 1, isPrimary: (id || 1) === 1, pointerType: 'touch' }));
      const centro = b => { const q = b.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; };
      const calco = id => [...document.querySelectorAll('.calco')].find(b => b.dataset.id === id);
      const toque = b => { const [x, y] = centro(b); pe(b, 'pointerdown', x, y); pe(b, 'pointerup', x, y); b.click(); };
      const arrastra = (b, dx, dy) => { const [x, y] = centro(b); pe(b, 'pointerdown', x, y); for (let i = 1; i <= 4; i++) pe(b, 'pointermove', x + dx * i / 4, y + dy * i / 4); pe(b, 'pointerup', x + dx, y + dy); b.click(); };
      const cam = () => document.querySelector('.casa-capa').style.transform;
      const pos = id => calco(id).style.left + ' ' + calco(id).style.top;
      const anim = id => calco(id).querySelector('.calco-arte').getAnimations().filter(a => !a.animationName).length;   // sin contar la respiración de los amigos
      const dinero = () => Number(document.querySelector('.pantalla.activa .cabecera .num').textContent);
      const sale = () => { const ancho = document.documentElement.clientWidth, mal = []; document.querySelectorAll('#casita *').forEach(e => { if (e.closest('.casa-capa, .casa-lejos, .bandeja-fila, .lado-lugares')) return; const q = e.getBoundingClientRect(); if (q.width && (q.right > ancho + 1 || q.left < -1)) mal.push(e.className); }); return mal; };
      const chicos = () => [...document.querySelectorAll('#casita button')].filter(b => !b.closest('.casa-capa') && !b.hidden && b.offsetParent && (b.getBoundingClientRect().height < 43.5 || b.getBoundingClientRect().width < 43.5)).map(b => b.getAttribute('aria-label') || b.textContent);
      const o = {};
      o.pestanas = document.querySelectorAll('#casita .cuartos').length;
      o.controles = [...document.querySelectorAll('.controles-album button')].map(b => b.getAttribute('aria-label'));
      document.querySelector('.cambiar-lugar').click(); await espera(400); o.lugares = [...document.querySelectorAll('.hoja-lugares .lugar strong')].map(i => i.textContent); document.querySelector('.velo').click(); await espera(450);
      // pegar: un amigo no enciende el lápiz; una cosa sí
      const cajon = c => document.querySelector('.cajon-tab[data-c=' + c + ']').click();
      const ficha = id => { cajon(id.startsWith('amigo-') ? 'amigos' : id.startsWith('trofeo-') ? 'trofeos' : 'cosas'); return [...document.querySelectorAll('.calco-bandeja')].find(b => b.dataset.id === id); };
      const lapiz = document.querySelector('.lapiz');
      ficha('amigo-osito').click(); await espera(150); o.lapizTrasAmigo = lapiz.getAttribute('aria-pressed');
      ficha('piano-madera').click(); await espera(150); o.lapizTrasCosa = lapiz.getAttribute('aria-pressed'); o.elegidaTrasCosa = (document.querySelector('.calco.elegida') || { dataset: {} }).dataset.id;
      o.saleConHerramientas = sale(); o.chicos = chicos();
      for (const id of ['sillon', 'tetera', 'reloj-cuco']) { ficha(id).click(); await espera(120); }
      arrastra(calco('sillon'), -60, 40); arrastra(calco('amigo-osito'), 50, -50); arrastra(calco('tetera'), 60, 50); arrastra(calco('reloj-cuco'), -50, -50); await espera(100);
      lapiz.click(); await espera(100); o.lapizApagado = lapiz.getAttribute('aria-pressed') + ' · elegidas ' + document.querySelectorAll('.calco.elegida').length;
      // jugar, con la cámara como se abre: una cosa sin mejorar muestra solo una estrella con su precio (sin cajón)
      toque(calco('reloj-cuco')); await espera(150);
      o.estrella = [...document.querySelectorAll('.chispa')].map(c => c.textContent).join('|') + ' · cajones ' + document.querySelectorAll('.cajon').length + ' · elegidas ' + document.querySelectorAll('.calco.elegida').length;
      // tocar el piano lo hace sonar y no lo elige
      toque(calco('piano-madera')); await espera(250); o.pianoToca = anim('piano-madera') + ' · elegidas ' + document.querySelectorAll('.calco.elegida').length;
      // revisión de animaciones (16-nov): otro toque mientras suena no lo reinicia (antes el dibujo saltaba a su lugar)
      const a1 = calco('piano-madera').querySelector('.calco-arte').getAnimations()[0], t1 = a1.currentTime;
      toque(calco('piano-madera')); await espera(60);
      const a2 = calco('piano-madera').querySelector('.calco-arte').getAnimations();
      o.sinReinicio = a2.length === 1 && a2[0] === a1 && a2[0].currentTime > t1;
      // la sombra va en el dibujo que se mueve, no en el botón
      o.sombra = getComputedStyle(calco('piano-madera')).filter + ' | ' + getComputedStyle(calco('piano-madera').querySelector('.calco-arte')).filter.slice(0, 11);
      await espera(2600);
      // la cámara
      const c1 = cam(); document.querySelector('[aria-label="Acercar"]').click(); await espera(350); o.lupa = c1 + ' → ' + cam();
      const lienzo = document.querySelector('.casa-arriba'), q = lienzo.getBoundingClientRect(), cx = q.x + q.width / 2, cy = q.y + q.height / 2, img = document.querySelector('.casa-capa > img');
      let c0 = cam(); arrastra(img, -40, -30); o.desliza = cam() !== c0;
      let p0 = pos('piano-madera'); c0 = cam(); arrastra(calco('piano-madera'), 30, 20); o.pianoQuieto = pos('piano-madera') === p0; o.camaraSigue = cam() !== c0; o.pianoCallado = anim('piano-madera') === 0;
      p0 = pos('amigo-osito'); c0 = cam(); arrastra(calco('amigo-osito'), -20, 20); o.ositoSeMueve = pos('amigo-osito') !== p0; o.camaraQuieta = cam() === c0;
      c0 = cam(); pe(img, 'pointerdown', cx - 30, cy, 1); pe(img, 'pointerdown', cx + 30, cy, 2);
      for (let i = 1; i <= 4; i++) { pe(img, 'pointermove', cx - 30 - i * 6, cy, 1); pe(img, 'pointermove', cx + 30 + i * 6, cy, 2); }
      pe(img, 'pointerup', cx - 54, cy, 1); pe(img, 'pointerup', cx + 54, cy, 2); o.pellizco = c0 + ' → ' + cam();
      // la variable --zoom se pone al descansar el gesto, no en cada cuadro
      const capa = document.querySelector('.casa-capa'), zoomDe = () => Number((cam().match(/scale\(([\d.]+)\)/) || [])[1]);
      const durante = capa.style.getPropertyValue('--zoom'); await espera(200);
      o.zoomVar = { durante, despues: capa.style.getPropertyValue('--zoom'), z: zoomDe().toFixed(2) };
      // el borde cede como una goma mientras el dedo tira, y al soltar la página vuelve a su tope
      const txDe = () => Number((cam().match(/translate\(([-\d.]+)%/) || [])[1]), topeAhora = Math.max(0, (zoomDe() - q.width / capa.offsetWidth) * 50);   // 8-dic: la página (de lado capa.offsetWidth) cubre el lienzo
      pe(img, 'pointerdown', cx, cy); for (let i = 1; i <= 6; i++) pe(img, 'pointermove', cx + i * q.width, cy);   // un tirón más largo que toda la página
      const tirando = txDe(); pe(img, 'pointerup', cx + 6 * q.width, cy); await espera(450);
      o.goma = { tope: +topeAhora.toFixed(1), tirando: +tirando.toFixed(1), suelta: +txDe().toFixed(1) };
      // inercia: un dedo que suelta con impulso deja la página andando un poco más; otro dedo la detiene donde va
      pe(img, 'pointerdown', cx, cy); for (let i = 1; i <= 6; i++) { await espera(16); pe(img, 'pointermove', cx - i * 9, cy); }
      const alSoltar = txDe(); pe(img, 'pointerup', cx - 54, cy);
      await espera(120); pe(img, 'pointerdown', cx, cy); const detenida = txDe(); pe(img, 'pointerup', cx, cy);
      await espera(400); o.inercia = { alSoltar: +alSoltar.toFixed(1), detenida: +detenida.toFixed(1), quieta: +txDe().toFixed(1) };
      o.sale = sale(); o.alto = document.querySelector('#casita').scrollHeight + '/' + document.querySelector('#casita').clientHeight;
      await espera(1200);   // lo movido ya se guardó
      // con cinco calcomanías pegadas llega la insignia «Casita decorada»: se cierra su cajón antes de seguir
      for (let i = 0; i < 4; i++) { const g = [...document.querySelectorAll('.cajon .puff')].find(b => b.textContent.includes('Genial')); if (!g) break; g.click(); await espera(900); }

      // ---- SIN ESPERAS: el servidor tarda 2,5 s en cada pedido y la app responde igual al instante ----
      const pedidos = [];
      ['comprar', 'mejorar', 'usar', 'dar', 'guardarCasa'].forEach(n => { const f = window.Api[n]; window.Api[n] = (...a) => { pedidos.push(n); return new Promise(x => setTimeout(x, 2500)).then(() => f(...a)); }; });
      const d0 = dinero(), t0 = performance.now();
      toque(calco('tetera'));
      o.hornea = { cobro: d0 - dinero(), bandeja: (document.querySelector('.calco-bandeja.regalo') || { getAttribute: () => '' }).getAttribute('aria-label'), animada: anim('tetera'), ms: Math.round(performance.now() - t0) };
      toque(calco('amigo-osito')); document.querySelector('.calco-bandeja.regalo').click();
      o.da = { regalos: document.querySelectorAll('.calco-bandeja.regalo').length, festeja: anim('amigo-osito'), ms: Math.round(performance.now() - t0) };
      // con el lápiz: mejorar el reloj, también al instante
      lapiz.click(); toque(calco('reloj-cuco')); document.querySelector('.pastilla.mejorar').click(); await espera(450);
      const d1 = dinero(); document.querySelector('.premio.mejora .puff').click();
      o.mejora = { cobro: d1 - dinero(), pastilla: document.querySelectorAll('.pastilla.mejorar').length };
      lapiz.click(); await espera(500);
      // tienda: comprar al instante, y se ve el álbum de vuelta con lo comprado en la bandeja
      cajon('cosas'); document.querySelector('.calco-bandeja.ir').click(); await espera(300); document.querySelector('[data-lugar=casa]').click();
      const cosa = () => document.querySelector('[data-cosa=cojines]');
      cosa().click(); await espera(400); const d2 = dinero(); document.querySelector('.ficha-cosa .boton-precio').click();
      o.compra = { cobro: d2 - dinero(), tarjeta: cosa().textContent }; await espera(500);
      [...document.querySelectorAll('.cajon.abierto .puff')].find(b => b.textContent.includes('Colocar')); [...document.querySelectorAll('.velo')].forEach(v => v.click()); await espera(450);
      document.querySelector('#tienda [aria-label="Volver"]').click(); await espera(300);
      o.enBandeja = !!ficha('cojines'); o.relojSigue = !!calco('reloj-cuco') && !!calco('tetera');
      o.pedidosEnCamino = pedidos.join();
      await espera(2500 * 5 + 1500);   // llegan todas las respuestas, en orden
      const g = JSON.parse(localStorage.getItem('bosque-demo'));
      o.guardado = { pedidos: pedidos.join(), mejoras: g.extras.mejoras.join(), despensa: JSON.stringify(g.extras.despensa || {}), cojines: g.inventario.includes('cojines'), malvaviscos: g.malvaviscos, enPantalla: dinero() };
      // compartir lleva el pedazo que se ve (8-dic): se atrapa lo que recibe la tarjeta
      const compartirReal = window.Compartir.casa; let recibido = null; window.Compartir.casa = (...a) => { recibido = a; };
      document.querySelector('#casita [aria-label="Compartir"]').click(); await espera(60);
      /* la puerta de adultos: se contesta la multiplicación */ const adulto = document.querySelector('.cajon.abierto .adulto-campo, .cajon .adulto-campo'); if (adulto) { const m = document.querySelector('.cajon').textContent.match(/(\d+)\s*[×x]\s*(\d+)/); if (m) { const campo = adulto.matches('input') ? adulto : adulto.querySelector('input'); campo.value = m[1] * m[2]; campo.dispatchEvent(new Event('input', { bubbles: true })); [...document.querySelectorAll('.cajon .puff')].pop().click(); await espera(500); } } window.Compartir.casa = compartirReal;
      o.vista = recibido && recibido[6];
      o.lienzoAlto = Math.round(document.querySelector('.casa-arriba').getBoundingClientRect().height / innerHeight * 100);
      // el lago: se abre acercado y su cámara es otra
      const irA = async l => { const lado = document.querySelector('.lado-lugares'); if (lado.offsetParent) lado.querySelector('[data-pagina=' + l + ']').click(); else { document.querySelector('.cambiar-lugar').click(); await espera(350); document.querySelector('.hoja-lugares [data-pagina=' + l + ']').click(); } await espera(450); };
      await irA('lago');
      o.lago = cam() + ' · ' + lienzo.isConnected + ' · ' + document.querySelector('.casa-arriba').style.touchAction;
      await irA('casa');
      o.casaRecuerda = cam();
      return o;
    });
    ok(r.pestanas === 0 && r.controles.join() === 'Mover las calcomanías,Alejar,Acercar,Compartir', 'sin etiquetas de cuartos: lápiz, dos lupas y la cámara', r.controles);
    ok(r.lugares.join() === 'Mi casita,El lago,El picnic,El huerto', 'el nombre del lugar abre los cuatro lugares', r.lugares);
    ok(r.lapizTrasAmigo === 'false' && r.lapizTrasCosa === 'true' && r.elegidaTrasCosa === 'piano-madera', 'pegar un amigo no enciende el lápiz; pegar una cosa sí, y queda elegida', [r.lapizTrasAmigo, r.lapizTrasCosa, r.elegidaTrasCosa]);
    ok(!r.saleConHerramientas.length && !r.chicos.length, 'con las herramientas a la vista nada se sale y los botones miden 44 px o más', [r.saleConHerramientas, r.chicos]);
    ok(r.lapizApagado === 'false · elegidas 0', 'al apagar el lápiz no queda nada elegido', r.lapizApagado);
    ok(/(⭐ )?120/.test(r.estrella) && / cajones 0 · elegidas 0/.test(r.estrella), 'jugar: una cosa sin mejorar muestra solo una estrella con su precio', r.estrella);
    ok(r.pianoToca === '1 · elegidas 0', 'jugar: tocar el piano lo hace sonar sin elegirlo', r.pianoToca);
    ok(r.sinReinicio, 'otro toque mientras actúa no lo reinicia', r.sinReinicio);
    ok(/^none \| drop-shadow$/.test(r.sombra), 'la sombra va en el dibujo que se mueve, no en el botón', r.sombra);
    ok(r.zoomVar.despues === r.zoomVar.z, 'la variable --zoom queda al día cuando el gesto descansa', r.zoomVar);
    ok(r.goma.tirando > r.goma.tope + 1 && r.goma.tirando < r.goma.tope + 12 && Math.abs(r.goma.suelta - r.goma.tope) < .2, 'el borde cede como una goma y la página vuelve al soltar', r.goma);
    ok(r.inercia.detenida < r.inercia.alSoltar - 1 && Math.abs(r.inercia.quieta - r.inercia.detenida) < .6, 'al soltar con impulso la página sigue andando, y un dedo la detiene donde va', r.inercia);
    ok((z => Math.abs(z[1] / z[0] - 1.5) < .01)((r.lupa.match(/scale\(([\d.]+)\)/g) || []).map(x => Number(x.slice(6, -1)))) && r.desliza && /scale\((2|3|4)/.test(r.pellizco), 'la lupa acerca, un dedo desliza y dos dedos acercan más', [r.lupa, r.pellizco]);
    ok(r.pianoQuieto && r.camaraSigue && r.pianoCallado, 'jugar: arrastrar desde el piano desliza la cámara; el piano no se mueve ni suena', [r.pianoQuieto, r.camaraSigue, r.pianoCallado]);
    ok(r.ositoSeMueve && r.camaraQuieta, 'jugar: el osito sí se mueve, y la cámara se queda quieta', [r.ositoSeMueve, r.camaraQuieta]);
    ok(!r.sale.length, 'nada se sale de la pantalla (' + r.alto + ')', r.sale);
    ok(r.hornea.cobro === 10 && r.hornea.bandeja === 'Galletas: 1' && r.hornea.animada === 1 && r.hornea.ms < 150, 'sin esperas: la estufa hornea al instante (' + r.hornea.ms + ' ms) con el servidor a 2,5 s', r.hornea);
    ok(r.da.regalos === 0 && r.da.festeja === 1 && r.da.ms < 250, 'sin esperas: el osito recibe las galletas al instante', r.da);
    ok(r.mejora.cobro === 120 && r.mejora.pastilla === 0, 'sin esperas: mejorar cobra y queda mejorado al instante', r.mejora);
    ok(r.compra.cobro === 25 && /tuya/i.test(r.compra.tarjeta) && r.enBandeja && r.relojSigue, 'sin esperas: comprar se ve al instante y la calcomanía ya está en la bandeja', [r.compra, r.enBandeja, r.relojSigue]);
    ok(r.guardado.pedidos === 'usar,dar,mejorar,comprar' || r.guardado.pedidos === 'usar,dar,mejorar,guardarCasa,comprar' || /^usar,dar,(guardarCasa,)?mejorar,(guardarCasa,)?comprar/.test(r.guardado.pedidos), 'los pedidos salen por detrás y en orden', r.guardado.pedidos);
    ok(/tetera/.test(r.guardado.mejoras) && /reloj-cuco/.test(r.guardado.mejoras) && r.guardado.despensa === '{}' && r.guardado.cojines && r.guardado.malvaviscos === r.guardado.enPantalla, 'al llegar las respuestas, lo guardado es igual a lo que se ve', r.guardado);
    ok(/scale\(1\.4\)/.test(r.lago) && /none$/.test(r.lago) && /scale\((2|3|4)/.test(r.casaRecuerda), 'el lago se abre acercado y la casita recuerda dónde quedó su cámara', [r.lago, r.casaRecuerda]);
    ok(r.vista && r.vista.x1 - r.vista.x0 < .9 && r.vista.y1 - r.vista.y0 < .9 && r.vista.x0 >= 0 && r.vista.y1 <= 1, 'compartir lleva el pedazo que se ve, de cerca', r.vista);
    ok(r.lienzoAlto >= 45, 'el dibujo ocupa el alto libre (' + r.lienzoAlto + ' % de la pantalla)', r.lienzoAlto);
    ok(!errores.length, 'sin errores de JavaScript', errores);
    await ctx.close();
  }
  await navegador.close();
  console.log(`\n${pasos - fallos}/${pasos} comprobaciones bien` + (fallos ? ` · ${fallos} FALLARON` : ''));
  process.exit(fallos ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
