/* El dibujo quieto de la casita 3D (respaldo, tienda y miniatura): una foto de la maqueta vacía, desde la vista fija de js/casita-mapa.js.
   Con el servidor local prendido (node servidor-local.js):  node herramientas/relieve/casita_quieta.js <carpeta con playwright> */
const { chromium } = require(process.argv[2] || 'playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 900, height: 900 } });
  await p.goto('http://localhost:8020/manifest.json'); const html = '<base href="/"><body style="margin:0"><div id=z style="position:fixed;inset:0"></div><script src="js/casita-huellas.js"></script><script src="js/casita-mapa.js"></script>'; await p.route('**/_foto', r => r.fulfill({ contentType: 'text/html', body: html })); await p.goto('http://localhost:8020/_foto');
  const L = await p.evaluate(async () => { const o = await (await import('/js/casita3d.js')).crear(); z.append(o.lienzo); o.medir({ W: 900, H: 900, x: 0, y: 0, w: 900, h: 900 }); o.prender(); await new Promise(r => setTimeout(r, 2500)); const f = (w, h, q) => o.foto(w, h, q).toDataURL('image/png');
    return { 'casita-quieta': f(1400, 1400, { x0: 0, x1: 100, y0: 0, y1: 100 }), 'casita-quieta-ancho': f(1760, 2080, { x0: -60, x1: 160, y0: -80, y1: 180 }) }; });
  for (const n in L) fs.writeFileSync(path.join(process.argv[3] || '.', n + '.png'), Buffer.from(L[n].split(',')[1], 'base64')); await b.close();
})();
