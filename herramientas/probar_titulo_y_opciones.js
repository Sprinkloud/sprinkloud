/* 25-dic-2026: (1) tocar el título de la etapa en el camino abre su libro en la lección que se mira y, al cerrarlo, vuelve
   al camino; (2) los intervalos de oído (lección 29, «todos») muestran 4 opciones como máximo: la correcta y 3 más.
   Uso: node herramientas/correr_revision.js herramientas/probar_titulo_y_opciones.js 390x844 (con node servidor-local.js) */
async page => {
  const B = process.env.BOSQUE || 'http://localhost:8020/';
  const r = {};
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  // 1) el título abre el libro en la lección
  const entrar = async q => {
    await page.goto(B + q, { waitUntil: 'load' });
    await page.evaluate(() => { localStorage.removeItem('bosque-demo'); localStorage.removeItem('bosque-hoy'); });
    await page.reload(); await page.waitForTimeout(700);
    const e = page.locator('text=/Entrar al bosque/').first(); if (await e.count()) await e.click({ force: true });
    await page.waitForSelector('#camino .tapiz-titulo', { timeout: 15000 });
  };
  await entrar('?demo=1&semana=29&ins=piano');
  await page.waitForTimeout(800);
  r.titulo = await page.textContent('.tapiz-titulo');
  await page.click('.tapiz-titulo', { force: true });
  await page.waitForSelector('.libro-hoja', { timeout: 15000 });
  r.libro = await page.textContent('.lector-barra h2');
  r.hoja = (await page.textContent('.libro-hoja')).replace(/\s+/g, ' ').slice(0, 90);
  r.cuenta = await page.textContent('.libro-cuenta');
  await page.click('.lector-barra .btn-icono[aria-label="Cerrar el libro"]');
  await page.waitForTimeout(700);
  r.volvioAlCamino = await page.evaluate(() => !!document.querySelector('#camino .tapiz-titulo') && getComputedStyle(document.querySelector('#camino')).visibility !== 'hidden');
  // 2) intervalos de oído en violín, lección 29: 4 opciones
  await entrar('?demo=1&semana=29&ins=violin');
  await page.waitForTimeout(800);
  await page.locator('.boton-tapiz.actual .puff').first().click({ force: true });
  const cuentas = [];
  for (let k = 0; k < 4; k++) {
    await page.waitForSelector('.respuestas-juego .puff', { timeout: 20000 });
    cuentas.push(await page.$$eval('.respuestas-juego .puff', b => b.length));
    const ahora = await page.$('button:has-text("¡Ahora tú!"):not([disabled])');
    if (ahora) { await ahora.click({ force: true }); await page.waitForTimeout(600); continue; }
    await page.$eval('.respuestas-juego .puff', b => b.click());
    await page.waitForTimeout(2000);
  }
  r.opcionesPorPregunta = cuentas;
  r.errores = errores;
  return r;
}
