/* El violín del bosque (22-dic-2026): comprueba, sin navegador, que la práctica de violín pide solo lo que el alumno puede
   hacer y lo mismo que el sitio.
   1) las tablas del mástil (js/actividades.js) son las del violín virtual del sitio (practica/violin.html);
   2) cada lección del libro de violín tiene su actividad, y cada lección propia su hoja;
   3) todo lo que se pide tocar (acordes de las 36 y 37, escalas de las 30, 31, 43 y 44, arpegios de las 34 y 35, las notas
      de «Toca en el violín») está en un lugar que el alumno ya conoce en esa lección (Hoja.NOTAS_VIOLIN);
   4) ningún sostenido ni bemol antes de la lección 25 (regla de la dueña), y la tercera posición solo trae notas naturales;
   5) las palabras de música: en violín no sale «clave de fa» ni ninguna definición con teclas;
   6) cómo se dice cada lugar: en ninguna lección hay dos lugares que se digan igual, y las palabras «bajo» y «alto» salen
      solo desde la lección en que el libro las enseña.
   Corre con: node herramientas/probar_violin.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const RAIZ = path.join(__dirname, '..'), SITIO = path.join(RAIZ, '..', 'página_Sprinkloud', 'practica');
const lee = (...p) => fs.readFileSync(path.join(...p), 'utf8');

/* una página de mentira: lo justo para cargar los motores y las actividades (nada se dibuja aquí) */
const nodo = () => new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'style' ? {} : k === 'classList' ? { add() { }, remove() { }, toggle() { }, contains: () => false } : nodo(), apply: () => nodo(), set: () => true });
const window = { Sonido: {}, addEventListener() { }, AudioContext: function () { } };
const ctx = { window, document: { createElement: nodo, createElementNS: nodo, querySelector: () => null, querySelectorAll: () => [], addEventListener() { }, documentElement: { dataset: {} } },
  location: { search: '', pathname: '/' }, navigator: { userAgent: 'node' }, localStorage: { getItem: () => null, setItem() { } },
  console, setTimeout, clearTimeout, Promise, Math, JSON, Date, URLSearchParams, Vex: { Flow: nodo() } };
ctx.self = ctx.globalThis = window;
vm.createContext(ctx);
for (const f of ['js/plan.js', 'js/motores/leccion.js', 'js/motores/palabras.js', 'js/motores/hoja.js', 'js/motores/escalas.js', 'js/actividades.js'])
  vm.runInContext(lee(RAIZ, f), ctx, { filename: f });
const { Plan, Leccion: L, Hoja: H, SprinkloudEscalas: E, Actividades: A, PALABRAS_MUSICA } = window;
const V = A.VIOLIN;

let fallos = 0, pasos = 0;
const ok = (c, msg, extra) => { pasos++; if (!c) { fallos++; console.log('  ✗ ' + msg, extra !== undefined ? JSON.stringify(extra).slice(0, 400) : ''); } else console.log('  ✓ ' + msg); };
const igual = (a, b) => JSON.stringify(Object.keys(a).sort().map(k => [k, a[k]])) === JSON.stringify(Object.keys(b).sort().map(k => [k, b[k]]));
const midiDe = key => { const [c, k] = key.split('-'); return H.AIRE_MIDI[c] + Number(k); };

console.log('\n1) Las tablas del mástil son las del violín virtual del sitio');
const html = lee(SITIO, 'violin.html');
const tabla = nombre => { const m = html.match(new RegExp('const ' + nombre + '\\s*=\\s*(\\{[^;]*\\});')); return m ? vm.runInNewContext('(' + m[1] + ')') : null; };
/* en el sitio cada lugar es [dedo, nombre, octava] (o solo el dedo); aquí, el dedo, y el nombre y la octava salen de la
   tabla de los libros: tienen que decir lo mismo */
for (const [mia, suya] of [['DEDOS_AIRE', 'CUERDAS_AIRE'], ['DEDOS_DO', 'DEDOS_DO'], ['DEDOS_TERCERA', 'DEDOS_TERCERA'], ['SUAVES_PRIMERA', 'SUAVES_PRIMERA']]) {
  const t = tabla(suya), dedos = t && Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  ok(!!t && igual(V[mia], dedos), mia + ' = ' + suya + ' de violin.html (' + Object.keys(V[mia]).length + ' lugares, los mismos dedos)', t ? Object.keys(t).length : 'no encontrada');
  const distintos = t ? Object.entries(t).filter(([k, v]) => { const [c, n] = k.split('-'); return Array.isArray(v) && (v[1] !== V.nombreLugar(c, Number(n)) || (v[2] != null && v[2] !== V.OCTAVA_V(midiDe(k)))); }) : [];
  if (t && Object.values(t).some(Array.isArray)) ok(!distintos.length, mia + ': los mismos nombres y octavas que el sitio', distintos);
}
/* la escala de Do de la lección 1.5: 8 notas seguidas, de Do central a Do agudo */
const escalaDo = Object.keys(V.DEDOS_DO).map(midiDe).sort((a, b) => a - b);
ok(escalaDo.join() === '60,62,64,65,67,69,71,72', 'la lección 1.5 tiene las 8 notas de la escala de Do', escalaDo);
ok(Object.keys(V.DEDOS_TERCERA).every(k => [0, 2, 4, 5, 7, 9, 11].includes(midiDe(k) % 12)), 'la tercera posición solo pide notas naturales');
ok(new Set(Object.keys(V.DEDOS_TERCERA).map(midiDe)).size === 16, 'en tercera posición cada nota tiene un solo lugar');

console.log('\n2) Cada lección de cada libro tiene su actividad y su hoja');
const MODOS = ['cuerdas', 'dedos', 'notas', 'arpegios', 'tercera'];
for (const ins of ['piano', 'violin']) {
  const plan = Plan[ins];
  const raras = plan.filter(g => !/^(ritmo|notas|oido|armaduras|circulo|acordes|modos|violin)(:|$)/.test(g.app));
  ok(!raras.length, ins + ': las ' + plan.length + ' lecciones tienen una actividad conocida', raras.map(g => g.semana + ' ' + g.app));
  const delViolin = plan.filter(g => /^violin/.test(g.app) && g.app !== 'violin:postura');   // la postura (26-dic-2026) no es del mástil: se toca en la acuarela
  ok(ins === 'piano' ? !delViolin.length : delViolin.every(g => MODOS.includes(g.app.split(':')[1])), ins === 'piano' ? 'piano: ninguna lección pide el mástil' : 'violín: ' + delViolin.length + ' lecciones se practican en el mástil (' + delViolin.map(g => g.semana).join(', ') + ')', delViolin.map(g => g.app));
  const sinHoja = plan.filter(g => !g.sinHoja && !(g.propia ? H.propia(ins, g.etapa + '-' + g.leccion) : H.tieneHoja(Math.floor(g.semana))));
  ok(!sinHoja.length, ins + ': cada lección tiene su hoja (las propias, la suya)', sinHoja.map(g => g.semana));
  if (ins === 'violin') ok(!plan.some(g => /teclado|piano/i.test(g.tema + ' ' + (g.objetivo || ''))), 'violín: ningún tema habla de teclado o piano', plan.filter(g => /teclado|piano/i.test(g.tema + ' ' + (g.objetivo || ''))).map(g => g.tema));
}

console.log('\n3) Lo que se pide tocar está en lugares que el alumno ya conoce');
const lugaresDe = s => Object.keys(V.dedosHasta(s)).map(midiDe);
for (const s of [36, 37]) {
  const esp = L.ESPECIAL.violin[s], sabe = lugaresDe(s);
  const malas = esp.escalas.filter(c => V.serieDe(c).notas.some(n => !sabe.includes(n.midi)));
  ok(esp.acordes && esp.escalas.length >= 6 && !malas.length, 'lección ' + s + ': los ' + esp.escalas.length + ' acordes se pueden tocar', malas);
  ok(esp.escalas.every(c => V.serieDe(c).notas.length === 3), 'lección ' + s + ': cada acorde tiene 3 notas');
}
ok(/inversión|fundamental/.test(V.serieDe('acMayor1:Do4').texto) && V.serieDe('grado4:Sol3').texto === 'Grado IV de Sol mayor', 'los pedidos se leen bien («' + V.serieDe('acMayor1:Do4').texto + '», «' + V.serieDe('grado4:Sol3').texto + '»)');
for (const s of [30, 31, 43, 44]) {
  const esp = L.ESPECIAL.violin[s], sabe = lugaresDe(s), unicas = [...new Set(esp.escalas)];
  const malas = unicas.filter(c => V.serieDe(c).notas.some(n => !sabe.includes(n.midi)));
  ok(esp.tipo === 'escala' && !esp.acordes && unicas.length >= 2 && !malas.length, 'lección ' + s + ': sus ' + unicas.length + ' escalas se pueden tocar (' + unicas.map(c => V.serieDe(c).texto).join(', ') + ')', malas);
}
for (const [s, tipos] of [[34, ['mayor', 'menor']], [35, ['aumentada', 'disminuida', 'mayor', 'menor']]]) {
  const { posibles } = H.arpegiosPosibles(tipos, s), sabe = lugaresDe(s);
  ok(posibles.length >= 3 && posibles.every(x => x.c.length === 4 && x.c.every(p => sabe.includes(p.midi)) && x.c[3].midi - x.c[0].midi === 12),
    'lección ' + s + ': ' + posibles.length + ' arpegios de 4 notas (' + posibles.slice(0, 4).map(x => x.titulo).join(', ') + '…)');
  ok(tipos.every(t => posibles.some(x => x.tipo === t)), 'lección ' + s + ': hay arpegios de cada tipo (' + tipos.join(', ') + ')', tipos.filter(t => !posibles.some(x => x.tipo === t)));
}
/* «Toca en el violín» (desde el libro 2) y las notas de la 27.5: lugares de la primera posición ya enseñados */
const vio = Plan.violin;
ok(vio.filter(g => g.semana >= 7).every(g => Object.keys(V.dedosHasta(Math.floor(g.semana))).length >= 10), 'desde la lección 7, «Toca en el violín» tiene al menos 10 lugares para pedir');
const de27 = [...new Set(lugaresDe(27))].sort((a, b) => a - b);
ok(de27.length === 20 && de27[0] === 55 && de27[19] === 83 && [66, 73, 78].every(m => de27.includes(m)), 'lección 27.5 (el vibrato): 20 notas de Sol grave a Si agudo, con Fa♯ y Do♯', de27);

console.log('\n4) Nada de sostenidos ni bemoles antes de su lección');
const alterados = s => H.NOTAS_VIOLIN.filter(n => n[4] <= s && /[♯♭]/.test(n[3])).map(n => n[3]);
ok(!alterados(24).length && alterados(25).length > 0, 'hasta la lección 24 no hay ♯ ni ♭ en el mástil; aparecen en la 25', alterados(24));
ok(vio.filter(g => g.semana < 25).every(g => (L.notasViolin(Math.floor(g.semana)) || []).every(k => String(k).indexOf(':') < 0)), 'las notas para leer tampoco llevan alteraciones antes de la 25');
ok(H.NOTAS_VIOLIN.every(n => H.AIRE_MIDI[n[0]] != null && n[1] >= 0 && n[1] <= 7 && n[2] >= 0 && n[2] <= 4), 'cada lugar del mástil es de primera posición (dedos 0 a 4)');

console.log('\n5) Las palabras de música de cada instrumento');
const palabras = ins => PALABRAS_MUSICA.filter(x => !x.i || x.i === ins).map(x => ins === 'violin' && x.v ? Object.assign({}, x, { d: x.v }) : x);
const conTecla = palabras('violin').filter(x => /tecla|clave de fa|pedal/i.test(x.p + ' ' + x.d));
ok(!conTecla.length, 'violín: ninguna palabra habla de teclas ni de la clave de fa', conTecla.map(x => x.p));
ok(palabras('violin').some(x => x.p === 'Vibrato') && palabras('violin').some(x => x.p === 'Tercera posición') && !palabras('piano').some(x => x.p === 'Vibrato'), 'violín tiene «Vibrato» y «Tercera posición»; piano no');
ok(palabras('piano').some(x => x.p === 'Clave de fa') && !palabras('violin').some(x => x.p === 'Clave de fa'), 'piano tiene «Clave de fa»; violín no');

console.log('\n6) Cada lugar del mástil se dice de una sola manera, con las palabras del libro');
const dichos = s => { const m = V.dedosHasta(s), lista = Object.keys(m).map(key => { const [c, k] = key.split('-'); return { key, cuerda: c, k: Number(k), dedo: m[key] }; });
  const modo = V.modoDeDedo(lista); return lista.map(l => { const x = modo(l); return { key: l.key, s: l.dedo ? 'dedo ' + l.dedo + x.como + ' en la cuerda ' + l.cuerda + x.cola : 'cuerda ' + l.cuerda + ' al aire' }; }); };
const repetidos = [], pronto = [];
for (const g of vio) {
  const s = Math.floor(g.semana), d = dichos(s), vistos = {};
  d.forEach(x => { if (vistos[x.s]) repetidos.push(s + ': ' + x.s); vistos[x.s] = 1; });
  if (s < 25 && d.some(x => /bajo|alto|cejilla/.test(x.s))) pronto.push(s);
  if (s < 31 && d.some(x => /dedo 1 bajo/.test(x.s))) pronto.push(s + ' (dedo 1 bajo)');
}
ok(!repetidos.length, 'en ninguna lección dos lugares se dicen igual', repetidos);
ok(!pronto.length, '«bajo», «alto» y «cejilla» no salen antes de la lección 25, ni «dedo 1 bajo» antes de la 31', pronto);
const dice = (s, key) => dichos(s).find(x => x.key === key).s;
ok(dice(24, 're-3') === 'dedo 2 en la cuerda re' && dice(25, 're-3') === 'dedo 2 bajo en la cuerda re' && dice(25, 're-4') === 'dedo 2 alto en la cuerda re',
  'Fa central: «dedo 2» hasta la 24 y «dedo 2 bajo» desde la 25; Fa♯ central, «dedo 2 alto»', [dice(24, 're-3'), dice(25, 're-3'), dice(25, 're-4')]);
ok(dice(25, 'mi-1') === 'dedo 1 en la cuerda mi' && dice(26, 'mi-1') === 'dedo 1 en la cuerda mi, pegado a la cejilla' && dice(26, 'mi-2') === 'dedo 1 en la cuerda mi, separado de la cejilla',
  'Fa y Fa♯ agudos (lección 26): el dedo 1 «pegado a la cejilla» y «separado de la cejilla»', [dice(25, 'mi-1'), dice(26, 'mi-1'), dice(26, 'mi-2')]);
ok(dice(31, 'la-1') === 'dedo 1 bajo en la cuerda la' && dice(31, 'la-2') === 'dedo 1 en la cuerda la' && dice(31, 'mi-1') === 'dedo 1 bajo en la cuerda mi' && dice(33, 'sol-3') === 'dedo 2 bajo en la cuerda sol' && dice(33, 'sol-4') === 'dedo 2 alto en la cuerda sol',
  'desde la 31, Si♭ central es el «dedo 1 bajo»; en la 33, Si♭ grave es el «dedo 2 bajo»', [dice(31, 'la-1'), dice(31, 'la-2'), dice(31, 'mi-1'), dice(33, 'sol-3'), dice(33, 'sol-4')]);

console.log('\n' + (fallos ? fallos + ' FALLOS de ' + pasos : 'Todo bien: ' + pasos + ' comprobaciones') + '\n');
process.exit(fallos ? 1 : 0);
