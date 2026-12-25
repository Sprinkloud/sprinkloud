/* 25-dic-2026: la lectura en voz alta dentro de una práctica, con Whisper y el micrófono falso de Chrome. Responde las
   actividades hasta llegar a la lectura, toca «▶ Empezar» y espera que Whisper escuche y aparezca «N de 8».
   Uso: node herramientas/probar_lectura_app.js <grabación.wav> [semana] [piano|violin]   (con node servidor-local.js) */
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', '..', 'Libro_Sprinkloud', 'node_modules', 'playwright-core'));
(async () => {
  const wav = path.resolve(process.argv[2]), semana = process.argv[3] || '24', ins = process.argv[4] || 'piano';
  const nav = await chromium.launch({ channel: 'chrome', headless: true,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-audio-capture=' + wav, '--autoplay-policy=no-user-gesture-required'] });
  const page = await nav.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errores = [], out = {}; page.on('pageerror', e => errores.push(e.message));
  const tocar = async sel => { const l = page.locator(sel).first(); if (await l.count()) { await l.click({ force: true }).catch(() => { }); return true; } return false; };
  await page.goto('http://localhost:8020/?demo=1&semana=' + semana + '&ins=' + ins);
  await page.evaluate(() => { localStorage.removeItem('bosque-demo'); localStorage.removeItem('bosque-hoy'); });
  await page.reload(); await page.waitForTimeout(700);
  await tocar('text=/Entrar al bosque/'); await page.waitForSelector('#camino .tapiz-titulo', { timeout: 15000 });
  await tocar('.boton-tapiz.actual .puff'); await page.waitForSelector('#practica.activa', { timeout: 8000 });
  for (let paso = 0; paso < 400; paso++) {
    if (await page.locator('.lectura-en-linea .lh-papel svg').count()) break;
    if (await page.locator('#fin.activa').count()) { out.sinLectura = true; break; }
    if (await tocar('.escenario .puff:has-text("Ahora tú")')) { await page.waitForTimeout(400); continue; }
    if (await page.locator('.escenario.ejemplo').count()) { await page.waitForTimeout(500); continue; }
    if (await page.locator('.preparando').count()) { await page.waitForTimeout(500); continue; }
    if (await tocar('.escenario .puff:has-text("Seguir")')) { await page.waitForTimeout(600); continue; }
    if (await tocar('.escenario .puff:has-text("Revisar")')) { await page.waitForTimeout(700); continue; }
    if (await page.locator('.escenario .tecla').count() && !(await page.locator('.escenario .respuestas-juego .puff').count())) { await tocar('.escenario .tecla >> nth=3'); await page.waitForTimeout(600); continue; }
    if (await tocar('.escenario .respuestas-juego .puff:not([disabled])')) { await page.waitForTimeout(700); continue; }
    if (await tocar('.escenario .puff:not([disabled])')) { await page.waitForTimeout(700); continue; }
    await page.waitForTimeout(400);
  }
  if (!out.sinLectura) {
    out.clave = await page.evaluate(() => { const t = document.querySelector('.lectura-en-linea svg'); return t ? (t.innerHTML.includes('bass') || /gClef|fClef/.test(t.innerHTML) ? 'svg' : 'svg') : ''; });
    await page.waitForTimeout(1500);
    await tocar('.escenario .puff:has-text("Empezar")');
    const t0 = Date.now();
    await page.waitForFunction(() => /de 8/.test((document.querySelector('.lh-cuenta') || {}).textContent || ''), null, { timeout: 90000 }).catch(() => { });
    out.cuenta = await page.textContent('.lh-cuenta').catch(() => '');
    out.segundos = Math.round((Date.now() - t0) / 1000);
    out.oyo = await page.textContent('.lh-escucho').catch(() => '');
  }
  out.errores = errores;
  console.log(JSON.stringify(out, null, 1));
  await nav.close();
})();
