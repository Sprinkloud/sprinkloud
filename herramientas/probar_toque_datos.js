/* Prueba de los ritmos de la práctica del 4.º botón (js/toque.js), sin navegador:
   node herramientas/probar_toque_datos.js
   - cada ejercicio de cada lección (1 a 60) llena sus compases justo;
   - cada lección usa solo las figuras que ya se enseñaron (los estilos del desafío desde la 19);
   - los ritmos de los estilos existen y llenan sus compases;
   - el 6/8 y el tresillo, solo desde la 45; las notas largas (2 pulsos o más) se marcan para mantener. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..');
const ctx = { window: {}, console, Math, location: { search: '' }, document: {} };
ctx.window.Sonido = {};
vm.createContext(ctx);
for (const f of ['js/motores/ritmo.js', 'js/actividades.js', 'js/toque.js']) {
  let src = fs.readFileSync(path.join(raiz, f), 'utf8');
  if (f === 'js/actividades.js') src = 'window.Leccion = {}; window.Ritmo = window.Ritmo;\n' + src;
  vm.runInContext(src.replace(/^window\./gm, 'window.'), ctx, { filename: f });
}
const T = ctx.window.Toque, A = ctx.window.Actividades, R = ctx.window.Ritmo;
let fallas = 0;
const mal = (m) => { fallas++; console.log('FALLA', m); };
/* lo que se enseña en cada lección (la guía) */
const APRENDE = { 1: ['pan'], 2: ['luna'], 3: ['s4'], 11: ['bla2', 'red'], 15: ['bla3', 'leey'], 16: ['choco'], 17: ['gran', 'cama'], 18: ['sinc', 'ct'],
  45: ['tres8', 'negp6', 'neg8', 'och4', 'blap6', 'musi'] };
const sabe = s => Object.keys(APRENDE).filter(k => k <= s).flatMap(k => APRENDE[k]);
const ESTILO_EXTRA = ['lee', 'y', 's2', 'blan', 'vali'];   // las de los ritmos de verdad (desde la 19: ya conoce el puntillo y las semicorcheas)
let cuenta = 0, conLargas = 0, estilosVistos = new Set();
for (let s = 1; s <= 60; s++) {
  for (let semilla = 1; semilla <= 25; semilla++) {
    const rnd = A.azarCon(semilla * 977 + s);
    const vistos = new Set();
    for (const [cual, n] of [['calentar', 2], ['leccion', 3], ['desafio', 2]]) {
      for (let i = 0; i < n; i++) {
        const e = T._ejercicio(rnd, s, cual, i, vistos);
        if (!e) { mal(s + ' ' + cual + ' sin ejercicio'); continue; }
        cuenta++;
        if (e.nombre) estilosVistos.add(e.nombre);
        const cm = T.COMPAS[e.compas];
        const total = e.ids.reduce((a, id) => a + T._dur(id), 0);
        if (Math.abs(total / cm.bar - Math.round(total / cm.bar)) > 1e-3) mal(s + ' ' + cual + ' no llena el compás ' + e.compas + ' ' + e.ids.join(' '));
        const permitidas = sabe(s).concat(s >= 19 && e.nombre ? ESTILO_EXTRA : []);
        e.ids.forEach(id => { if (!permitidas.includes(id)) mal('lección ' + s + ' ' + cual + ' usa ' + id + ' (todavía no se enseña) ' + (e.nombre || '')); });
        if (e.compas === '6/8' && s < 45) mal(s + ' 6/8 antes de la 45');
        if (s < 12 && e.compas !== '4/4') mal(s + ' compás ' + e.compas + ' antes de la 12');
        const { notas } = T._notasDe(e);
        if (!notas.length) mal(s + ' sin notas');
        if (notas.length > 40) mal(s + ' demasiadas notas ' + notas.length);
        if (notas.some(n => n.larga)) conLargas++;
        notas.forEach(n => { if (n.larga !== (n.d >= 2 - 1e-9) && !e.swing) mal('larga mal marcada ' + e.ids.join(' ')); });
        if (!(e.tempo >= 40 && e.tempo <= 130)) mal(s + ' tempo ' + e.tempo);
      }
    }
  }
}
T._ESTILOS.forEach(e => {
  e.ids.forEach(id => { if (!(R.byId(id) || ['sinc', 'leey'].includes(id))) mal('estilo ' + e.nombre + ': no existe ' + id); });
  const total = e.ids.reduce((a, id) => a + T._dur(id), 0), bar = T.COMPAS[e.compas].bar;
  if (Math.abs(total / bar - Math.round(total / bar)) > 1e-3) mal('estilo ' + e.nombre + ' no llena: ' + total + ' en ' + e.compas);
});
// el swing: las corcheas de a pares quedan largo-corto (2/3 y 1/3)
const sw = T._notasDe({ compas: '4/4', ids: ['luna', 'pan'], swing: true }).notas;
if (!(Math.abs(sw[0].d - 2 / 3) < 1e-6 && Math.abs(sw[1].t - 2 / 3) < 1e-6 && Math.abs(sw[1].d - 1 / 3) < 1e-6)) mal('swing ' + JSON.stringify(sw));
console.log(cuenta + ' ejercicios, ' + conLargas + ' con notas largas, ' + estilosVistos.size + ' de ' + T._ESTILOS.length + ' estilos aparecieron.');
console.log(fallas ? fallas + ' fallas' : 'Todo bien');
process.exit(fallas ? 1 : 0);
