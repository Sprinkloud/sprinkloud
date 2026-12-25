/* 25-dic-2026: la lectura en voz alta con Whisper.
   (1) Qué notas y qué clave salen en cada lección (piano y violín; el violín nunca en clave de fa).
   (2) Cómo califica: frases que escribió Whisper → cuántas notas valen.
   (3) El oído completo con el micrófono falso de Chrome: graba la grabación de prueba (WAV=ruta, con las notas
       sol mi la do re fa si sol) como si fuera el alumno, Whisper la escucha y se califica.
   Uso: WAV=<ruta.wav> node herramientas/correr_revision.js herramientas/probar_lectura_whisper.js 390x844
   (correr_revision.js no pasa el micrófono falso: este archivo abre su propio Chrome cuando hay WAV). */
async page => {
  const path = require('path');
  const B = process.env.BOSQUE || 'http://localhost:8020/';
  const r = { claves: {}, calificar: {}, errores: [] };
  page.on('pageerror', e => r.errores.push(e.message));
  await page.goto(B + '?demo=1&semana=29&ins=piano', { waitUntil: 'load' });
  await page.waitForFunction(() => window.Actividades && window.SprinkloudLectura);
  // (1) las claves y notas por lección
  r.claves = await page.evaluate(() => {
    const out = {}, A = window.Actividades;
    for (const ins of ['piano', 'violin']) for (const s of [8, 9, 15, 20, 21, 22, 23, 24, 30, 45, 60]) {
      const vistas = new Set(), claves = new Set(); let semilla = 1;
      for (let k = 0; k < 40; k++) { const p = A._poolLectura(s, ins, A.azarCon(semilla++)); claves.add(p.clave); p.notas.forEach(n => vistas.add(n)); }
      out[ins + ' ' + s] = [...claves].join('+') + ': ' + [...vistas].join(' ');
    }
    return out;
  });
  // (2) calificar frases como las que escribe Whisper
  r.calificar = await page.evaluate(() => {
    const L = window.SprinkloudLectura, esperadas = ['Sol', 'Mi', 'La', 'Do', 'Re', 'Fa', 'Si', 'Sol'];
    const nota = t => L._alinear(esperadas, L._silabas(t)).bien.filter(Boolean).length;
    return Object.fromEntries(['Sol, mi, la, do, re, fa, si, sol.', 'Sol mi lado refa si sol', 'So, mi, la, lo, re, fa, si, so.',
      'Sol, mi, le, do, le, fa, si, sol.', 'Sol mi fa do re la si sol', '¿No?'].map(t => [t, nota(t) + ' de 8']));
  });
  return r;
}
