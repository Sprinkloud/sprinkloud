/* 26-dic-2026: los 4 botones por lección, sus colores y la práctica de ritmo del 4.º botón (js/toque.js).
   (1) El camino: los botones logrados conservan su figurita (número, ♪ o 🥁, nunca ★) y toman el color de su nota
       (100 % morado, 90 % dorado, 75 % plateado, 65 % verde).
   (2) La práctica de ritmo: un «alumno» que toca justo cuando cada nota se marca (y mantiene las largas mientras dura su
       marca) saca 100 %, pasa la lección y su 4.º botón queda morado; uno que no toca nada no pasa.
   (3) La lección 5: «salta arriba / salta abajo» en vez de «sube / baja».
   Uso: node herramientas/correr_revision.js herramientas/probar_toque.js 390x844 (con node servidor-local.js)
   SEMANA=33 (swing) o SEMANA=45 (6/8) para probar otra lección. */
async page => {
  const B = process.env.BOSQUE || 'http://localhost:8020/';
  const SEMANA = Number(process.env.SEMANA || 12);
  const r = {};
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  const entrar = async q => {
    await page.goto(B + q, { waitUntil: 'load' });
    await page.evaluate(() => { localStorage.clear(); });
    await page.reload(); await page.waitForTimeout(700);
    const e = page.locator('text=/Entrar al bosque/').first(); if (await e.count()) await e.click({ force: true });
    await page.waitForSelector('#camino .boton-tapiz', { timeout: 15000, state: 'attached' });
    await page.waitForTimeout(900);
  };
  const botones = () => page.$$eval('#camino .boton-tapiz', ns => ns.map(n => ({ cls: n.className.replace('obj boton-tapiz ', ''), puff: n.querySelector('.puff').className.replace('puff ', ''), cara: n.querySelector('.cara').textContent, et: n.querySelector('.puff').getAttribute('aria-label') })));

  // 1) colores y figuras del camino
  await entrar('?demo=1&semana=' + SEMANA + '&ins=piano&practicas=3&notas=100,92,80&colores=1');
  const bs = await botones();
  r.camino = bs.slice(0, 8).map(b => b.cara + ' ' + b.puff.replace('redondo ', '') + ' · ' + b.et.replace(/^Lección (\d+).*práctica (\d) de (\d).*/, 'L$1 p$2/$3'));
  r.sinEstrellas = bs.every(b => !b.cara.includes('★'));
  r.cuatroPorLeccion = bs.filter(b => / de 4/.test(b.et)).length === bs.length;
  const deHoy = bs.filter(b => b.et.startsWith('Lección ' + bs.find(x => x.cls.includes('actual')).et.match(/Lección (\d+)/)[1] + ':'));
  r.leccionDeHoy = deHoy.map(b => b.cara + ' ' + b.puff.replace('redondo ', ''));
  /* 31-dic-2026: el camino solo arma los botones desde 1,6 pasos antes del de hoy (pintar() en js/app.js), así que de la
     lección de hoy se ven 2 (la práctica 3 y la 4), no los 4. Cada botón se compara con el color de SU práctica
     (1 morado, 2 dorado, 3 plateado, 4 la de hoy); los colores de las 4 se ven igual en los mini botones del final (r.mini). */
  const COLOR = ['logro-morado', 'logro-oro', 'logro-plata', 'ocre'];
  r.coloresBien = deHoy.length >= 2 && deHoy.every(b => COLOR[Number(b.et.match(/práctica (\d) de/)[1]) - 1].split(' ').every(c => b.puff.includes(c)))
    && deHoy.some(b => /ocre/.test(b.puff) && (b.cara === '🥁' || b.cara === ''))   /* 30-dic-2026: el tambor es un dibujo (js/iconos.js), sin letra */;

  // 2) la práctica de ritmo: el alumno toca con la marca de cada nota
  await page.evaluate(() => {
    window.__tocar = true;
    const abajo = new Set();
    new MutationObserver(ms => {
      if (!window.__tocar) return;
      ms.forEach(m => {
        const g = m.target;
        if (m.type !== 'attributes' || !g.classList || !g.classList.contains('nt')) return;
        if (g.classList.contains('guia') && !abajo.has(g)) {
          abajo.add(g);
          document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
          const larga = g.closest('.toque-celda').classList.contains('larga');
          if (!larga) setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true })), 90);
        } else if (!g.classList.contains('guia') && abajo.has(g)) {
          abajo.delete(g);
          if (g.closest('.toque-celda').classList.contains('larga')) document.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true }));
        }
      });
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  await page.locator('.boton-tapiz.actual .puff').first().click({ force: true });
  await page.waitForSelector('.toque-ritmo', { timeout: 15000 });
  r.pasos = await page.$$eval('.practica-arriba .paso', ps => ps.map(p => p.textContent).join(' '));
  const vistos = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 300000) {
    if (await page.$('#fin.activa, #fin.pantalla.activa')) break;
    const v = await page.evaluate(() => {
      const c = document.querySelector('.toque-ritmo'), e = document.querySelector('.toque-estilo');
      return c ? [...c.querySelectorAll('.sil')].map(s => s.textContent).join(' ') + (e && !e.hidden ? ' [' + e.textContent + ']' : '') + (document.querySelector('.toque-pista:not([hidden])') ? ' ✋' : '') : null;
    });
    if (v && vistos[vistos.length - 1] !== v) vistos.push(v);
    await page.waitForTimeout(400);
  }
  r.ejercicios = vistos;
  r.desborde = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  await page.waitForSelector('#fin .avance-txt', { timeout: 30000 });
  r.fin = (await page.textContent('#fin .avance-txt')).trim();
  r.mini = await page.$$eval('#fin .boton-mini', b => b.map(x => x.className.replace('boton-mini ', '') + (x.textContent ? ' ' + x.textContent : '')));
  await page.locator('text=/Volver al bosque/').first().click({ force: true });
  await page.waitForTimeout(2500);
  const bs2 = await botones();
  const lec = 'Lección ' + deHoy[0].et.match(/Lección (\d+)/)[1] + ':';
  r.despues = bs2.filter(b => b.et.startsWith(lec)).map(b => b.cara + ' ' + b.puff.replace('redondo ', ''));

  console.log(JSON.stringify(r, null, 1));
  if (process.env.SOLO1) return r;
  // 2b) sin tocar nada: no pasa (el botón de ritmo sigue siendo el de hoy)
  await entrar('?demo=1&semana=3&ins=violin&practicas=3');
  await page.evaluate(() => { window.__tocar = false; });
  await page.locator('.boton-tapiz.actual .puff').first().click({ force: true });
  await page.waitForSelector('#fin .avance-txt', { timeout: 560000 });
  r.sinTocar = (await page.textContent('#fin .avance-txt')).trim();

  // 3) lección 5: la melodía con «salta»
  r.leccion5 = await page.evaluate(() => {
    const textos = [];
    for (let semilla = 1; semilla < 40; semilla++) window.Hoja.piezas(5, 'piano', semilla).forEach(p => (p.items || []).forEach(it => textos.push(((it.nodo && it.nodo.textContent) || '').replace(/^\d+/, ''))));
    const mel = textos.filter(t => /^Empieza en/.test(t));
    return { conSalta: mel.filter(t => /salta/.test(t)).length, conSube: mel.filter(t => /\bsube\b|\bbaja\b/.test(t)).length, ejemplo: mel[0] };
  });
  r.errores = errores;
  return r;
}
