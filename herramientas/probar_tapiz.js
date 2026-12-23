/* Prueba del tapiz del bosque (22-dic-2026): 3 botones por lección, el paso animado al lograr una práctica y la lección
   siguiente al lograr la tercera. Hace dos prácticas «perfectas» (envuelve Api.practica para que todo cuente como acierto)
   empezando con 1 botón logrado (?practicas=1) y revisa el camino después de cada una.
   Uso: node herramientas/correr_revision.js herramientas/probar_tapiz.js 390x844   (INS=violin para el violín) */
async (page) => {
  const errores = [], out = { vueltas: [] };
  page.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
  const env = (typeof process !== 'undefined' && process.env) || {};
  const ins = env.INS || 'piano', ya = env.PRACTICAS || '1', vueltas = Number(env.VUELTAS) || 2;   // PRACTICAS=2 VUELTAS=1: el paso a la lección siguiente
  const tocar = async sel => { const l = page.locator(sel).first(); if (await l.count()) { await l.click({ force: true }).catch(() => { }); return true; } return false; };
  const leer = () => page.evaluate(() => {
    const t = document.querySelector('.tapiz'); if (!t) return null;
    const actual = t.querySelector('.boton-tapiz.actual .puff');
    return { etapa: t.querySelector('h2').textContent, actual: actual && actual.getAttribute('aria-label'),
      hechos: t.querySelectorAll('.boton-tapiz.hecho').length, osito: !!t.querySelector('.osito-camino') };
  });
  await page.goto('http://localhost:8020/?demo=1&semana=5&practicas=' + ya + '&ins=' + ins + '&dia=2026-12-23');
  await page.evaluate(() => { localStorage.removeItem('bosque-demo'); localStorage.removeItem('bosque-hoy'); });
  await page.reload(); await page.waitForTimeout(700);
  await page.evaluate(() => { const o = window.Api.practica; window.Api.practica = (x, t) => o(Object.assign({}, x, { aciertos: x.intentos }), t); });
  await tocar('text=/Entrar al bosque/'); await page.waitForTimeout(1500);
  out.inicio = await leer();
  for (let v = 0; v < vueltas; v++) {
    await tocar('.boton-tapiz.actual .puff');
    const abrio = await page.waitForSelector('#practica.activa', { timeout: 6000 }).then(() => true, () => false);   // si no se abre la práctica, se anota
    await page.waitForTimeout(1200);
    for (let paso = 0; paso < 300; paso++) {
      if (await page.locator('#fin.activa').count()) break;
      const d = page.locator('dialog.lh[open] .lh-cerrar');
      if (await d.count()) { await d.click({ force: true }).catch(() => { }); await page.waitForTimeout(500); continue; }
      if (await tocar('.escenario .puff:has-text("Ahora tú")')) { await page.waitForTimeout(500); continue; }
      if (await page.locator('.escenario.ejemplo').count()) { await page.waitForTimeout(600); continue; }
      if (await tocar('.escenario .puff:has-text("Seguir")')) { await page.waitForTimeout(800); continue; }
      if (await tocar('.escenario .puff:has-text("Revisar")')) { await page.waitForTimeout(800); continue; }
      if (await page.locator('.escenario .tambor').count()) { for (let k = 0; k < 10; k++) { await tocar('.escenario .tambor'); await page.waitForTimeout(300); } continue; }
      if (await page.locator('.escenario .tecla').count() && !(await page.locator('.escenario .respuestas-juego .puff').count())) { await tocar('.escenario .tecla >> nth=3'); await page.waitForTimeout(700); continue; }
      if (await tocar('.escenario .respuestas-juego .puff:not([disabled])')) { await page.waitForTimeout(900); continue; }
      { const lug = page.locator('.escenario .mastil-juego .lugar-g[role=button]'), n = await lug.count();
        if (n) { await lug.nth((paso * 7) % n).click({ force: true }).catch(() => { }); await page.waitForTimeout(700); continue; } }
      if (await tocar('.escenario .puff:not([disabled])')) { await page.waitForTimeout(900); continue; }
      if (await tocar('.escenario .hoja-papel button:not([disabled])')) { await page.waitForTimeout(200); continue; }
      await page.waitForTimeout(800);
    }
    const fin = await page.evaluate(() => ({ texto: (document.querySelector('#fin .avance-txt') || {}).textContent || '', minis: [...document.querySelectorAll('#fin .boton-mini')].map(b => b.className.replace('boton-mini', '').trim() || 'vacio') }));
    await tocar('#fin .puff:has-text("Volver al bosque")');
    await page.waitForTimeout(250);
    const durante = await page.evaluate(() => !!document.querySelector('.boton-tapiz.recien'));
    await page.waitForTimeout(1600);
    // una insignia o un amigo nuevo abren su cajón encima del camino: se cierra como lo haría el alumno
    for (let k = 0; k < 3 && await page.locator('.cajon.abierto').count(); k++) { await tocar('.cajon.abierto .puff:last-child'); await page.waitForTimeout(700); }
    out.vueltas.push({ abrio, fin, recien: durante, despues: await leer() });
  }
  out.errores = errores;
  return out;
}
