/* 27-dic-2026: la fracción del compás al principio del ritmo y la cuenta de un compás entero (la dueña: «que apareciera
   la fracción en el principio 3/4 4/4 2/2… así ya se sabrá de antemano cuál va a ser el conteo inicial»).
   Abre la práctica de ritmo (4.º botón), toca con cada marca (como probar_toque.js) y, en cada ejercicio, anota la
   fracción que se ve, los números de la cuenta del alumno y si la fracción queda dentro de la tarjeta del ritmo, antes
   de la primera figura. 3/4 cuenta 1 2 3; 4/4, 1 2 3 4; 2/4, 2/2 y 6/8, 1 2 1 2.
   Uso: SEMANA=13 node herramientas/correr_revision.js herramientas/probar_compas.js 390x844 (con node servidor-local.js) */
async page => {
  const B = process.env.BOSQUE || 'http://localhost:8020/';
  const SEMANA = Number(process.env.SEMANA || 13);
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  await page.goto(B + '?demo=1&navidad=0&ins=piano&semana=' + SEMANA + '&practicas=3', { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForTimeout(700);
  const e = page.locator('text=/Entrar al bosque/').first(); if (await e.count()) await e.click({ force: true });
  await page.waitForSelector('#camino .boton-tapiz', { timeout: 15000, state: 'attached' });
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    // el alumno toca con cada marca; la cuenta se anota por ejercicio
    const abajo = new Set();
    window.__ej = [];
    new MutationObserver(ms => ms.forEach(m => {
      const g = m.target;
      if (m.type === 'attributes' && g.classList && g.classList.contains('nt')) {
        if (g.classList.contains('guia') && !abajo.has(g)) {
          abajo.add(g);
          document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
          if (!g.closest('.toque-celda').classList.contains('larga')) setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true })), 90);
        } else if (!g.classList.contains('guia') && abajo.has(g)) {
          abajo.delete(g);
          if (g.closest('.toque-celda').classList.contains('larga')) document.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true }));
        }
      }
      const msj = document.querySelector('.escenario .mensaje'), p = document.querySelector('.escenario .consigna p');
      const f = document.querySelector('.toque-compas');
      if (!msj || !f) return;
      const fr = [...f.children].map(x => x.textContent).join('/'), t = msj.textContent.trim(), quien = /Ahora/.test(p.textContent) ? 'tú' : 'osito';
      let u = window.__ej[window.__ej.length - 1];
      if (!u || u.ritmo !== f.parentNode) { u = { ritmo: f.parentNode, fraccion: fr, osito: [], tu: [] }; window.__ej.push(u); }
      const lista = u[quien === 'tú' ? 'tu' : 'osito'];
      if (t !== u.ultimo) { u.ultimo = t; if (/^\d$/.test(t)) lista.push(t); }   // cada número nuevo, aunque se repita (1 2 1 2)
      if (!u.medida) {
        const a = f.getBoundingClientRect(), b = u.ritmo.getBoundingClientRect(), c = u.ritmo.querySelector('.toque-celda').getBoundingClientRect();
        u.medida = { dentro: a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom, antes: a.right <= c.left + 1 };
      }
    })).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true, characterData: true });
  });
  await page.locator('.boton-tapiz.actual .puff').first().click({ force: true });
  await page.waitForSelector('.toque-ritmo', { timeout: 15000 });
  const t0 = Date.now();
  while (Date.now() - t0 < 280000 && !(await page.$('#fin.activa, #fin.pantalla.activa'))) await page.waitForTimeout(500);
  const ej = await page.evaluate(() => window.__ej.map(u => ({
    fraccion: u.fraccion,
    osito: u.osito.join(' '),
    tu: u.tu.join(' '),
    dentro: u.medida && u.medida.dentro, antes: u.medida && u.medida.antes
  })));
  /* 31-dic-2026: la cuenta ya no se escribe (la dueña: «quita el numerito suelto»); solo se oye. Ningún número suelto
     debe aparecer, y la fracción sigue al principio del ritmo. */
  const mal = ej.filter(x => x.osito !== '' || x.tu !== '' || !['3/4', '4/4', '2/4', '2/2', '6/8'].includes(x.fraccion) || !x.dentro || !x.antes);
  const fin = await page.$eval('#fin', n => n.textContent.match(/¡\d+ %![^.]*\./)?.[0] || '').catch(() => '');
  const desborde = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  return { ejercicios: ej, mal: mal.length, fin, desborde, errores };
}
