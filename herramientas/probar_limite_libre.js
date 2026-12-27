/* 27-dic-2026: la versión libre llega hasta la lección 3 de la etapa 3 (la 17, piano y violín); la dueña: «puede llegar a
   la lección 1 de la etapa 3, porque siente que ya empezó algo y no lo puede dejar así», y eligió unas más. Quien ya iba
   más adelante se queda donde está, nunca más allá del final del libro 3 (piano 27, violín 27.5).
   Con la versión libre sin cuenta (?demo=1&libre=1, guardada en el celular) revisa, para varios avances guardados: la
   última lección libre, dónde empieza el candado, que pasar la última termina la versión libre, la prueba de nivel y el
   aviso del candado. Uso: node herramientas/correr_revision.js herramientas/probar_limite_libre.js 390x844 */
async page => {
  const B = process.env.BOSQUE || 'http://localhost:8020/';
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  const r = {};
  for (const [ins, semana, espera] of [['piano', 16, 17], ['piano', 17, 17], ['piano', 20, 20], ['piano', 27, 27], ['piano', 60, 27], ['violin', 4, 17], ['violin', 25, 25]]) {
    await page.goto(B + '?demo=1&libre=1&navidad=0', { waitUntil: 'load' });
    await page.evaluate(([ins, semana]) => {
      localStorage.clear();
      localStorage.setItem('bosque-libre', JSON.stringify({ malvaviscos: 60, racha: 0, mejor: 0, ultimo: '', lena: 0, dias: 0, aciertos: 0, insignias: [], casa: {}, inventario: [], hoy: {},
        libre: { semana, paso: '', ins, nivelado: '2026-12-01' } }));
    }, [ins, semana]);
    await page.reload({ waitUntil: 'load' });
    const e = await page.evaluate(() => window.Api.cargar());
    const abiertas = e.camino.filter(c => !c.premium).map(c => c.semana);
    r[ins + ' ' + semana] = { ultima: e.libre.ultima, ok: e.libre.ultima === espera, leccion: e.leccion.semana,
      ultimaAbierta: abiertas[abiertas.length - 1], primerCandado: (e.camino.find(c => c.premium) || {}).semana };
  }
  // pasar la 17 con 4 prácticas termina la versión libre (no abre la 18)
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('bosque-libre', JSON.stringify({ malvaviscos: 60, racha: 0, mejor: 0, ultimo: '', lena: 0, dias: 0, aciertos: 0, insignias: [], casa: {}, inventario: [], hoy: {}, libre: { semana: 17, paso: '', nivelado: '2026-12-01' } })); });
  r.pasar17 = await page.evaluate(async () => {
    let x;
    for (let k = 0; k < 4; k++) x = await window.Api.practica({ tipo: 'notas', aciertos: 8, intentos: 8, semana: 17, boton: k }, true);
    return { paso: x.avance.paso, ultima: x.avance.ultima, completa: x.estado.libre.completa, leccion: x.estado.leccion.semana };
  });
  // la prueba de nivel no pasa de la 17
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('bosque-libre', JSON.stringify({ malvaviscos: 60, racha: 0, mejor: 0, ultimo: '', lena: 0, dias: 0, aciertos: 0, insignias: [], casa: {}, inventario: [], hoy: {}, libre: { semana: 1, paso: '' } })); });
  r.prueba40 = await page.evaluate(async () => (await window.Api.nivel(40)).estado.leccion.semana);
  r.errores = errores;
  return r;
}
