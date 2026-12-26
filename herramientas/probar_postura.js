/* 26-dic-2026: la postura del violín, lección 1 del libro 1 de violín. Un alumno de violín nuevo empieza por ella; la
   práctica son dos rondas: «Toca dónde va» (tocar el lugar en la acuarela) y «¿Cómo va?». Quien toca los lugares buenos y
   elige bien saca 100 % y enciende el primer botón; un toque lejos se marca con ✕ y vuelve a salir en la corrección.
   Uso: node herramientas/correr_revision.js herramientas/probar_postura.js 390x844 (con node servidor-local.js) */
async page => {
  const B = process.env.BOSQUE || 'http://localhost:8020/';
  const r = { errores: [] };
  page.on('pageerror', e => r.errores.push(e.message));
  await page.goto(B + '?demo=1&ins=violin'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(700);
  const e = page.locator('text=/Entrar al bosque/').first(); if (await e.count()) await e.click({ force: true });
  await page.waitForSelector('#camino .boton-tapiz.actual', { timeout: 15000, state: 'attached' }); await page.waitForTimeout(900);
  r.actual = await page.$eval('#camino .boton-tapiz.actual .puff', b => b.getAttribute('aria-label'));
  r.titulo = (await page.textContent('.tapiz-titulo')).trim();
  await page.locator('.boton-tapiz.actual .puff').first().click({ force: true });
  await page.waitForSelector('.postura-foto', { timeout: 15000 });
  r.pasos = await page.$$eval('.practica-arriba .paso', ps => ps.map(p => p.textContent).join(' '));
  const P = await page.evaluate(() => window.Actividades._POSTURA);
  let tocadas = 0, elegidas = 0, malaHecha = false, vueltas = 0, empezo = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 180000) {
    if (await page.$('#fin.pantalla.activa .avance-txt')) break;
    const ahora = await page.$('button:has-text("¡Ahora tú!"):not([disabled])');
    if (ahora) { await ahora.click({ force: true }); empezo = true; await page.waitForTimeout(500); continue; }
    const estado = await page.evaluate(() => {
      const f = document.querySelector('.escenario .postura-foto'), ped = document.querySelector('.pedido-intervalo');
      const listo = f && !f.querySelector('.postura-marca') && !document.querySelector('.escenario.ejemplo');
      const ops = [...document.querySelectorAll('.respuestas-juego .puff:not([disabled])')].map(b => b.dataset.op);
      return { foto: !!f, listo, pedido: ped && ped.textContent, ops, elegir: !!document.querySelector('.respuestas-juego.elegir .puff') };
    });
    if (estado.elegir && estado.ops.length) {
      const p = P.find(x => x[4] === estado.pedido);
      if (p) { await page.click('.respuestas-juego .puff[data-op="' + p[5] + '"]', { force: true }); elegidas++; await page.waitForTimeout(400); }
    } else if (empezo && estado.foto && estado.listo && !estado.elegir) {
      const p = P.find(x => x[3] === estado.pedido);
      const caja = await page.$('.escenario .postura-foto'), bb = await caja.boundingBox();
      // la primera pregunta se toca lejos a propósito: tiene que salir ✕ y volver en la corrección
      const lejos = [[12, 12], [88, 12], [12, 88], [88, 88], [50, 12]].sort((a, c) => Math.hypot(c[0] - p[1], c[1] - p[2]) - Math.hypot(a[0] - p[1], a[1] - p[2]))[0];
      const x = !malaHecha ? lejos[0] : p[1], y = !malaHecha ? lejos[1] : p[2];
      await page.mouse.click(bb.x + bb.width * x / 100, bb.y + bb.height * y / 100);
      if (!malaHecha) { malaHecha = true; await page.waitForTimeout(250); r.marcaMal = await page.$$eval('.postura-marca.mal', m => m.length); } else tocadas++;
      await page.waitForTimeout(400);
    }
    vueltas++;
    await page.waitForTimeout(300);
  }
  r.tocadas = tocadas; r.elegidas = elegidas;
  r.fin = (await page.textContent('#fin .avance-txt')).trim();
  r.desborde = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  return r;
}
