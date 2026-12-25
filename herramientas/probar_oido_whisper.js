/* 25-dic-2026: el oído del osito (js/voz.js, Whisper) de punta a punta, con el micrófono falso de Chrome: la grabación de
   prueba entra como si fuera el alumno, el Reconocedor graba, Whisper la escucha al parar y la lectura la califica.
   Uso: node herramientas/probar_oido_whisper.js <grabación.wav> [notas, p. ej. Sol,Mi,La,Do,Re,Fa,Si,Sol]
   (con node servidor-local.js; la grabación tiene que durar unos 13 s, como una lectura: cuenta de 4 y 8 notas) */
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', '..', 'Libro_Sprinkloud', 'node_modules', 'playwright-core'));
(async () => {
  const wav = path.resolve(process.argv[2]), notas = (process.argv[3] || 'Sol,Mi,La,Do,Re,Fa,Si,Sol').split(',');
  const nav = await chromium.launch({ channel: 'chrome', headless: true,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-audio-capture=' + wav + '%noloop'] });
  const page = await nav.newPage();
  const errores = []; page.on('pageerror', e => errores.push(e.message));
  await page.goto((process.env.BOSQUE || 'http://localhost:8020/') + '?demo=1&semana=29&ins=piano');
  await page.waitForFunction(() => window.Voz && window.SprinkloudLectura);
  const t0 = Date.now();
  await page.evaluate(() => window.Voz.preparar());
  const prepara = Math.round((Date.now() - t0) / 100) / 10;
  const r = await page.evaluate(notas => new Promise(res => {
    const rec = new window.BosqueReconocedor(); let texto = '', t1 = 0;
    rec.onresult = e => { texto = e.results.map(x => x[0].transcript).join(' '); };
    rec.onend = () => {
      const L = window.SprinkloudLectura, bien = L._alinear(notas, L._silabas(texto)).bien;
      res({ texto, aciertos: bien.filter(Boolean).length, escucha: Math.round((performance.now() - t1) / 100) / 10 });
    };
    rec.start();
    setTimeout(() => { t1 = performance.now(); rec.stop(); }, 14000);
  }), notas);
  console.log(JSON.stringify(Object.assign({ prepara }, r, { errores }), null, 1));
  await nav.close();
})();
