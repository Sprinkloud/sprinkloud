/* Lo nuevo apaga lo anterior (15-dic-2026, la dueña: «a veces suena algo y cuando se vuelve a poner play o cuando empieza a
   sonar otra cosa, lo anterior sigue sonando y se mezcla todo»).
   Comprueba en el bosque, con el instrumento de página_Sprinkloud/pruebas/contar_sonidos.js (cuenta lo que de verdad llega a
   los parlantes), que:
   - una nota, una melodía de oído, un ejemplo del libro o un festejo nuevos apagan lo anterior;
   - las notas de un acorde que se toca de abajo hacia arriba suenan juntas;
   - al salir de la práctica con ✕, la actividad que quedó a medias (el pulso de la lección 1) deja de sonar y no programa
     nada más;
   - la música de una pantalla no se superpone con la de la otra.
   Necesita node servidor-local.js (8020). Abre su propio Chrome sin ventana.
   Uso: node herramientas/probar_sonidos.js */
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', '..', 'Libro_Sprinkloud', 'node_modules', 'playwright-core'));
const BASE = process.env.BOSQUE || 'http://localhost:8020/';
const INSTRUMENTO = path.join(__dirname, '..', '..', 'página_Sprinkloud', 'pruebas', 'contar_sonidos.js');
const fallas = [];
let pasadas = 0;
const espera = ms => new Promise(r => setTimeout(r, ms));
const anotar = (bien, texto) => { if (bien) pasadas++; else fallas.push(texto); console.log((bien ? 'ok   ' : 'MAL  ') + texto); };

(async () => {
  const br = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript({ path: INSTRUMENTO });
  /* sin la voz de la dueña (sale al azar) para que la cuenta no dependa de la suerte */
  await ctx.addInitScript(() => { const d = new Date(); localStorage.setItem('bosque-frase', JSON.stringify({ dia: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5, id: 'x' })); });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errores.push(m.text()); });
  const S = expr => page.evaluate('window.__sonido.' + expr);

  async function caso(nombre, accion1, accion2, o = {}) {
    await page.evaluate(accion1);
    await espera(o.antes || 350);
    const habia = await S('pendientes()');
    await S('marca()');
    await page.evaluate(accion2);
    await espera(o.despues || 200);
    const viejos = await S('viejos()'), nuevos = await S('nuevos()');
    anotar(habia > 0 && viejos === 0 && nuevos > 0, `${nombre} (antes ${habia} · quedan ${viejos} · nuevos ${nuevos})`);
  }

  // 1. Sonidos sueltos (sin música de fondo, para contar solo lo de la práctica)
  await page.goto(BASE + '?demo=1&semana=1');
  await page.evaluate(() => { localStorage.setItem('bosque-musica', '0'); });
  await page.reload();
  await page.waitForSelector('#entrada .puff'); await page.click('#entrada .puff', { force: true });
  await page.waitForSelector('#camino.activa'); await espera(500);
  await caso('nota: la siguiente apaga a la anterior', 'Sonido.nota(60)', 'Sonido.nota(64)');
  await page.evaluate('window.__sonido.marca(); Sonido.nota(60, 1.4); Sonido.nota(64, 1.4, true); Sonido.nota(67, 1.4, true)');
  await espera(150);
  const acorde = await S('nuevos()');
  anotar(acorde === 18, `acorde de abajo hacia arriba: suenan juntas las 3 notas (${acorde / 6})`);
  await caso('oído: escuchar dos veces', 'Sonido.tocar([[[60], .5], [[64], .5], [[67], .5], [[72], 1]])', 'Sonido.tocar([[[60], .5], [[64], .5], [[67], .5], [[72], 1]])');
  await caso('ejemplo del libro mientras suena otro', "Ejemplos.tocar('@100 c4 d4 e4 f4 g4:2 & c3+e3+g3:4', Sonido)", "Ejemplos.tocar('@100 g4 f4 e4 d4 c4:2', Sonido)");
  await caso('festejo de Navidad encima de otro', 'Sonido.callar(); Sonido.festejo()', 'Sonido.festejo()', { antes: 1500 });
  await page.goto(BASE + '?demo=1&semana=1&navidad=0');   // fuera de Navidad el festejo es el jingle (Howler)
  await page.click('#entrada .puff', { force: true }); await page.waitForSelector('#camino.activa'); await espera(400);
  await caso('jingle encima de otro jingle', 'Sonido.callar(); Sonido.festejo()', 'Sonido.festejo()', { antes: 1500 });

  // 2. Salir de la práctica a la mitad: el pulso de la lección 1 no sigue sonando ni programando clics
  await page.evaluate(() => [...document.querySelectorAll('#camino button')].find(b => /^Practicar/.test(b.getAttribute('aria-label') || '')).click());
  await page.waitForSelector('#practica.activa'); await espera(2500);   // el osito está marcando el pulso del ejemplo
  const antesSalir = await S('pendientes()');
  await page.evaluate(() => document.querySelector('#practica .btn-icono').click());   // ✕
  await espera(150);
  await S('marca()');
  await espera(4000);
  const quedan = await S('viejos()'), nuevas = await S('creadasDesde()');
  anotar(antesSalir > 0 && quedan === 0 && nuevas === 0, `salir con ✕ a mitad del pulso: sonaba ${antesSalir}, quedan ${quedan}, se programaron ${nuevas} sonidos nuevos en 4 s`);

  // 3. La música: nunca dos canciones de pantalla a la vez
  await page.evaluate(() => { localStorage.setItem('bosque-musica', '1'); });
  await page.reload();
  await page.click('#entrada .puff', { force: true }); await page.waitForSelector('#camino.activa');
  const maximo = await page.evaluate(async () => {
    const cancion = () => (window.Howler ? Howler._howls : []).filter(h => /musica\//.test(h._src) && !/pajaros/.test(h._src) && h.playing() && h.volume() > 0.001).length;
    let max = 0; const medir = () => { max = Math.max(max, cancion()); };
    const t = setInterval(medir, 25);
    await new Promise(r => setTimeout(r, 1500));
    Sonido.escena('tienda'); await new Promise(r => setTimeout(r, 1200));
    Sonido.escena('casita'); await new Promise(r => setTimeout(r, 120));
    Sonido.escena('logros'); await new Promise(r => setTimeout(r, 1500));
    clearInterval(t);
    return { max, ahora: cancion() };
  });
  anotar(maximo.max === 1 && maximo.ahora === 1, `música de pantalla: como mucho ${maximo.max} canción a la vez (al final ${maximo.ahora})`);

  if (errores.length) fallas.push('errores de consola: ' + [...new Set(errores)].slice(0, 5).join(' | '));
  await br.close();
  console.log(`\n${pasadas} casos bien, ${fallas.length} fallas`);
  fallas.forEach(f => console.log(' - ' + f));
  process.exit(fallas.length ? 1 : 0);
})();
