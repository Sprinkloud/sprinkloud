/* 25-dic-2026: los intervalos de la hoja con sostenidos y bemoles, y pocas opciones.
   (1) En muchas hojas de las lecciones 27 a 29 (piano y violín): «Nombra el intervalo» trae casillas coherentes (notas =
       número del intervalo, semitonos = los de su nombre) y la nota de abajo a veces lleva ♯ o ♭; «Escribe la nota de
       arriba» también. La nota de arriba se recalcula aparte (letras y semitonos) y tiene que dar la misma.
   (2) En la práctica, cada casilla de «Nombra el intervalo» muestra 4 opciones como máximo.
   Uso: node herramientas/correr_revision.js herramientas/probar_intervalos_hoja.js 390x844 */
async page => {
  const B = process.env.BOSQUE || 'http://localhost:8020/';
  const r = { datos: {}, practica: {}, errores: [] };
  page.on('pageerror', e => r.errores.push(e.message));
  await page.goto(B + '?demo=1&semana=29&ins=piano', { waitUntil: 'load' });
  await page.waitForFunction(() => window.Hoja && window.Hoja.piezas);
  r.datos = await page.evaluate(() => {
    const NUM = { '2ª': 1, '3ª': 2, '4ª': 3, '5ª': 4, '6ª': 5, '7ª': 6, '8ª': 7 };
    const ST = { '2ª menor': 1, '2ª mayor': 2, '3ª menor': 3, '3ª mayor': 4, '4ª justa': 5, 'Tritono': 6, '5ª justa': 7, '6ª menor': 8, '6ª mayor': 9,
      '7ª menor': 10, '7ª mayor': 11, '8ª justa': 12, '2ª aumentada': 3, '4ª aumentada': 6, '5ª disminuida': 6, '5ª aumentada': 8, 'octava': 12 };
    const LET = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], SEM = [0, 2, 4, 5, 7, 9, 11];
    const leer = t => { const m = t.match(/^(Do|Re|Mi|Fa|Sol|La|Si)(♯|♭)?/); return m && { l: LET.indexOf(m[1]), a: m[2] === '♯' ? 1 : m[2] === '♭' ? -1 : 0 }; };
    const out = {};
    for (const ins of ['piano', 'violin']) for (const s of [27, 28, 29]) {
      let items = 0, malos = 0, conAlt = 0, arribaN = 0, arribaAlt = 0, arribaMal = 0;
      for (let semilla = 1; semilla <= 40; semilla++) {
        for (const p of window.Hoja.piezas(s, ins, semilla)) {
          if (/Nombra el intervalo/.test(p.titulo)) p.items.forEach(it => {
            if (it.campos.length !== 3) return;
            items++;
            const nombre = it.campos[2].solucion, notas = Number(it.campos[0].muestra), st = Number(it.campos[1].muestra);
            const num = nombre === 'Tritono' ? null : NUM[nombre.slice(0, 2)];
            if ((num !== null && notas !== num + 1) || ST[nombre] !== st) malos++;
            /* la nota de abajo con ♯ o ♭: en el dibujo, una figura (stavenote) con algo más que la cabeza: la alteración */
            const sn = it.nodo.querySelectorAll('.vf-stavenote')[0];
            if (sn && [...sn.querySelectorAll('path')].some(x => !x.closest('.vf-notehead'))) conAlt++;
          });
          if (/nota de arriba/.test(p.titulo)) p.items.forEach(it => {
            const t = it.nodo.textContent.replace(/^\d+/, '');
            const base = leer(t.trim()); if (!base) return;
            arribaN++; if (base.a) arribaAlt++;
            const nombre = (t.split('+')[1] || '').trim().replace(/\s.*$/, '').trim();
            const iv = Object.keys(ST).find(k => t.includes('+ ' + k));
            if (!iv) return;
            const pasos = iv === 'octava' ? 7 : iv === 'Tritono' ? 3 : NUM[iv.slice(0, 2)], l = base.l + pasos;
            const alt = SEM[base.l] + base.a + ST[iv] - (SEM[l % 7] + 12 * Math.floor(l / 7));
            const sol = LET[l % 7] + (alt === 1 ? '♯' : alt === -1 ? '♭' : alt === 0 ? '' : '?');
            if (it.campos[0].muestra !== sol && !it.campos[0].ok(sol)) arribaMal++;
          });
        }
      }
      out[ins + ' ' + s] = { nombraIntervalo: items, incoherentes: malos, conAlteracion: conAlt, notaArriba: arribaN, abajoConAlteracion: arribaAlt, arribaMal };
    }
    return out;
  });
  // (2) en la práctica: cuántas fichas tiene cada casilla de «Nombra el intervalo» (hasta 3 preguntas)
  const tocar = async sel => { const l = page.locator(sel).first(); if (await l.count()) { await l.click({ force: true }).catch(() => { }); return true; } return false; };
  for (const ins of ['piano', 'violin']) {
    // se salta directo a la hoja: en piano va después del teclado y del oído (hechas: 2); en violín, después del oído (1)
    await page.goto(B + '?demo=1&semana=28&dia=2026-12-25&ins=' + ins + '&x=' + Date.now());
    await page.evaluate(h => { localStorage.removeItem('bosque-demo'); localStorage.setItem('bosque-hoy', JSON.stringify({ fecha: '2026-12-25', semana: 28, hechas: h, vuelta: 0 })); }, ins === 'piano' ? 2 : 1);
    await page.reload(); await page.waitForTimeout(700);
    await tocar('text=/Entrar al bosque/'); await page.waitForSelector('#camino .tapiz-titulo', { timeout: 15000 });
    await tocar('.boton-tapiz.actual .puff'); await page.waitForSelector('#practica.activa', { timeout: 8000 });
    const fichas = [];
    for (let paso = 0; paso < 80 && fichas.length < 9; paso++) {
      if (await page.locator('#fin.activa').count()) break;
      const burbuja = await page.locator('.suelta-burbuja').first().textContent().catch(() => '');
      if (/intervalo/i.test(burbuja || '') && await page.locator('.suelta-botones .puff:not([disabled])').count()) {
        /* 31-dic-2026: el ↩ (quitar la última) ahora es un dibujo (js/iconos.js) y su textContent queda vacío: se salta igual */
        const caras = await page.$$eval('.suelta-botones .puff:not([disabled])', bs => bs.map(b => b.textContent.trim()).filter(t => t !== '↩' && t !== ''));
        fichas.push(caras.length + ' (' + caras.join(', ') + ')');
        await page.locator('.suelta-botones .puff:not([disabled])').first().click({ force: true });
        await page.waitForTimeout(450);
        continue;
      }
      if (await tocar('.escenario .puff:has-text("Ahora tú")')) { await page.waitForTimeout(400); continue; }
      if (await page.locator('.escenario.ejemplo').count()) { await page.waitForTimeout(500); continue; }
      if (await tocar('.escenario .puff:has-text("Seguir")')) { await page.waitForTimeout(600); continue; }
      if (await tocar('.escenario .puff:has-text("Revisar")')) { await page.waitForTimeout(700); continue; }
      if (await page.locator('.escenario .tecla').count() && !(await page.locator('.escenario .respuestas-juego .puff').count())) { await tocar('.escenario .tecla >> nth=3'); await page.waitForTimeout(600); continue; }
      if (await tocar('.escenario .respuestas-juego .puff:not([disabled])')) { await page.waitForTimeout(700); continue; }
      if (await tocar('.escenario .puff:not([disabled])')) { await page.waitForTimeout(700); continue; }
      await page.waitForTimeout(400);
    }
    r.practica[ins] = fichas;
  }
  return r;
}
