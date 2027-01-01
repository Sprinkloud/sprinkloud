/* Corre una revisión de Playwright (revisar_cortes.js o revisar_textos.js) con Chrome propio, sin el MCP.
   Uso: node herramientas/correr_revision.js herramientas/revisar_cortes.js 360x780 [lecciones separadas por coma]
   Usa playwright-core de Libro_Sprinkloud y el Chrome instalado. Necesita el servidor local (node servidor-local.js). */
const path = require('path'), fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'Libro_Sprinkloud', 'node_modules', 'playwright-core'));
(async () => {
  const [archivo, tam = '360x780', lecciones] = process.argv.slice(2);
  const [w, h] = tam.split('x').map(Number);
  if (lecciones) process.env.LECCIONES = lecciones;   // y INS=piano,violin en el entorno para los dos instrumentos
  /* 31-dic-2026: --disable-gpu. Con el mapa en relieve (three.js), cada Chrome de prueba usaba ~935 MB (el proceso de la
     GPU, ~650 MB, por WebGL en la tarjeta Intel); con poca memoria libre en la PC salían GL_OUT_OF_MEMORY, la GPU se caía,
     fallaban cargas (ERR_INSUFFICIENT_RESOURCES) y la página terminaba en «Target crashed». Sin GPU, WebGL sigue andando
     con SwiftShader (el relieve se prueba igual) y el Chrome usa ~490 MB. GPU=1 lo deja como antes. */
  const navegador = await chromium.launch({ channel: 'chrome', headless: true, args: process.env.GPU === '1' ? [] : ['--disable-gpu'] });
  const page = await navegador.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
  const fn = eval('(' + fs.readFileSync(archivo, 'utf8').replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '') + ')');
  try { console.log(JSON.stringify(await fn(page), null, 1)); } finally { await navegador.close(); }
})();
