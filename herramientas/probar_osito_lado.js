// El osito del mapa en relieve y su burbuja no tapan ningún botón (1-ene-2027).
// Uso (con `node servidor-local.js` en 8020): node herramientas/probar_osito_lado.js
// Abre su propio Chrome sin ventana, con WebGL por software (swiftshader) para que el relieve cargue.
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT || path.join(__dirname, '..', '..', 'Libro_Sprinkloud', 'node_modules', 'playwright-core'));
const BOSQUE = process.env.BOSQUE || 'http://localhost:8020/';
const TAMANOS = [[320, 640], [360, 740], [390, 844], [412, 915], [1024, 600], [1366, 768], [1920, 1080]];
const SEMANAS = [1, 9, 30];

(async () => {
  let mal = 0, sinRelieve = 0;
  for (const [w, h] of TAMANOS) {
    // Un Chrome nuevo por tamaño: el 3D por software acumula memoria y Chrome se cae.
    const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    try { for (const sem of SEMANAS) {
      const page = await nav.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
      const errores = [];
      page.on('pageerror', e => errores.push(e.message));
      await page.goto(BOSQUE + '?demo=1&relieve=1&semana=' + sem);
      await page.evaluate(() => localStorage.clear()); await page.reload();
      await page.locator('#entrada .puff').first().click({ force: true, timeout: 20000 });
      await page.waitForFunction(() => document.querySelector('.relieve-listo'), null, { timeout: 25000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const r = await page.evaluate(() => {
        const caja = e => e && e.getBoundingClientRect();
        const choca = (a, b) => a && b && a.left < b.right - 4 && b.left < a.right - 4 && a.top < b.bottom - 4 && b.top < a.bottom - 4;
        const dice = caja(document.querySelector('.osito-dice.ver')), os = caja(document.querySelector('.osito-camino'));
        const botones = [...document.querySelectorAll('.boton-tapiz')].filter(b => !b.classList.contains('actual')).map(b => caja(b.querySelector('.puff') || b));
        return {
          relieve: !!document.querySelector('.relieve-listo'), lado: document.querySelector('.tapiz.osito-izq') ? 'izq' : 'der',
          diceChoca: botones.filter(b => choca(dice, b)).length, ositoChoca: botones.filter(b => choca(os, b)).length,
          diceFuera: !!dice && (dice.left < 0 || dice.right > innerWidth), ancho: document.documentElement.scrollWidth - innerWidth,
        };
      });
      const bien = r.diceChoca === 0 && r.ositoChoca === 0 && !r.diceFuera && r.ancho <= 0 && !errores.length;
      if (!r.relieve) sinRelieve++;
      if (!bien) mal++;
      console.log(`${bien ? 'ok ' : 'MAL'} ${w}x${h} lección ${sem}: relieve ${r.relieve ? 'sí' : 'no'}, osito a la ${r.lado}, burbuja sobre botones ${r.diceChoca}, osito sobre botones ${r.ositoChoca}${r.diceFuera ? ', burbuja fuera' : ''}${r.ancho > 0 ? ', scroll lateral' : ''}${errores.length ? ', errores: ' + errores.join(' | ') : ''}`);
      await page.close();
    } } finally { await nav.close(); }
  }
  console.log(mal ? `${mal} con problemas` : 'Todo bien' + (sinRelieve ? ` (${sinRelieve} sin relieve: revisar)` : ''));
  process.exit(mal ? 1 : 0);
})();
