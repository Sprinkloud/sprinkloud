"""Copia los motores de ejercicios del sitio público (página_Sprinkloud/practica) a js/motores/.

El sitio no deja abrirse en iframes ni avisa los resultados, así que la app trae su propia copia de la lógica:
la hoja de práctica, la lectura hablada, las células de ritmo, el oído y las tablas de cada lección.
Se vuelve a correr cuando cambia el sitio:  python herramientas/copiar_motores.py
"""
import pathlib, re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SITIO = RAIZ.parent / 'página_Sprinkloud' / 'practica'
DESTINO = RAIZ / 'js' / 'motores'
AVISO = '/* GENERADO por herramientas/copiar_motores.py desde página_Sprinkloud/practica/{0}: no editar a mano. */\n'


def lineas(archivo):
    return (SITIO / archivo).read_text(encoding='utf-8').split('\n')


def entre(ls, desde, hasta, incluir_hasta=False):
    """Las líneas desde la primera que empieza con `desde` hasta la que empieza con `hasta`."""
    i = next(k for k, l in enumerate(ls) if l.startswith(desde))
    j = next(k for k, l in enumerate(ls) if k > i and l.startswith(hasta))
    return '\n'.join(ls[i:j + 1 if incluir_hasta else j])


def escribir(nombre, texto):
    (DESTINO / nombre).write_text(texto, encoding='utf-8', newline='\n')
    print('listo', nombre, len(texto), 'caracteres')


DESTINO.mkdir(parents=True, exist_ok=True)

# 1. Hoja de práctica: de la guía hasta tieneHoja (sin la página que la arma e imprime)
h = lineas('hojas.html')
codigo = entre(h, '/* ---------- La guía (semana', 'const tieneHoja', incluir_hasta=True)
# 22-dic-2026 (el violín entra al bosque): las hojas de las lecciones propias de cada libro (PROPIAS: «Aumentados y
# disminuidos» en los dos; el vibrato y la tercera posición en violín), que en el sitio van después, con el código de la página
codigo += '\n' + entre(h, 'function aumentadosDisminuidos', 'const insRutaHoja')
# el dibujo del mástil: en el sitio está en /images; aquí, con lo demás del violín (assets/violin)
assert codigo.count("'/images/violin-mastil-h.webp'") == 1
codigo = codigo.replace("'/images/violin-mastil-h.webp'", "'assets/violin/mastil-h.webp'")
# 15-dic-2026 (la dueña: «lo anterior sigue sonando y se mezcla todo»): el 🔊 de «Lee la melodía» tiene su propio audio. En
# la app, empezar la melodía calla lo demás (Sonido.callar), y Sonido.callar (otra pregunta, otra actividad, salir) la
# apaga con un fundido corto: cada melodía va por su propio volumen (sesionHoja), que se baja a 0 en 30 ms.
for a, b in [
    # el sitio ya usa sonido-comun.js (SprinkloudSonido), que el bosque no carga: aquí va por Sonido.callar
    ("  if (window.SprinkloudSonido) SprinkloudSonido.callarTodo(); else sonidosHoja.forEach(o => { try { o.stop(); } catch (e) {} });\n  sonidosHoja = [];\n",
     "  if (window.Sonido) { Sonido.alCallar(callarHoja); Sonido.callar(); } else callarHoja();\n"
     "  botonHoja = boton || null; sesionHoja = audioHoja.createGain(); sesionHoja.connect(audioHoja.destination);\n"),
    ("      g.connect(salidaHoja(ac));\n", "      g.connect(sesionHoja);\n"),
    ("let audioHoja = null, sonidosHoja = [], finHoja = 0;\n",
     "let audioHoja = null, sonidosHoja = [], finHoja = 0, sesionHoja = null, botonHoja = null;\n"
     "function callarHoja() {\n"
     "  if (sesionHoja) { const s = sesionHoja, t = audioHoja.currentTime; s.gain.setValueAtTime(1, t); s.gain.linearRampToValueAtTime(0, t + 0.03); setTimeout(() => s.disconnect(), 80); sesionHoja = null; }\n"
     "  sonidosHoja = []; clearTimeout(finHoja); if (botonHoja) botonHoja.classList.remove('sonando');\n"
     "}\n"),
    # 25-dic-2026 (la dueña: «en los intervalos usa bemoles y sostenidos también, tanto en piano y violín»): en «Nombra el
    # intervalo» y «Escribe la nota de arriba», la nota de abajo puede ser Do♯, Re♭, Mi♭, Fa♯, Sol♯, La♭ o Si♭ (casi la mitad de
    # las veces). La de arriba sigue saliendo por letras y semitonos (arriba()), y nunca con doble alteración.
    ("const simple = ns => ns.every(n => Math.abs(n.a) <= 1);\n",
     "const simple = ns => ns.every(n => Math.abs(n.a) <= 1);\n"
     "const ALTERADAS = [[0, 1], [1, -1], [2, -1], [3, 1], [4, 1], [5, -1], [6, -1]];   // Do♯ Re♭ Mi♭ Fa♯ Sol♯ La♭ Si♭\n"
     "const notaBase = o => { if (azar() < .45) { const [l, a] = uno(ALTERADAS); return nota(l, a, o); } return nota(Math.floor(azar() * 7), 0, o); };\n"),
    ("let a, b, iv; do { iv = uno(lista); a = nota(Math.floor(azar() * 7), 0, 4); b = arriba(a, iv.p, iv.st); } while (!simple([b]));",
     "let a, b, iv; do { iv = uno(lista); a = notaBase(4); b = arriba(a, iv.p, iv.st); } while (!simple([b]));"),
    ("let a, iv, b; do { iv = uno(lista); a = nota(Math.floor(azar() * 7)); b = arriba(a, iv.p, iv.st); } while (!simple([b]));",
     "let a, iv, b; do { iv = uno(lista); a = notaBase(); b = arriba(a, iv.p, iv.st); } while (!simple([b]));"),
    # 26-dic-2026 (la dueña, lección 5: «empieza en mi, se queda, sube y baja; puse mi mi fa mi y me dijo que era sol… si el
    # ejercicio dice que sube, lo coherente es que la siguiente nota es fa»): de mi a sol no es «sube» (eso sería mi-fa) sino
    # un salto. Con solo sol y mi, la melodía dice «salta arriba» y «salta abajo».
    ("T.melodiaDescrita({ notas: [nota(2), nota(4)], movs: [['sube', 1], ['baja', -1], ['se queda igual', 0]] })",
     "T.melodiaDescrita({ notas: [nota(2), nota(4)], movs: [['salta arriba', 1], ['salta abajo', -1], ['se queda igual', 0]] })"),
]:
    assert codigo.count(a) == 1, a[:60]
    codigo = codigo.replace(a, b)
escribir('hoja.js', AVISO.format('hojas.html') + """window.Hoja = (function () {
'use strict';
""" + codigo + """

/* Las secciones de ritmo recuerdan sus figuras, para mostrar antes cómo se llama cada una y cuánto dura */
const _silabas = T.silabas, _completar = T.completar;
T.silabas = function (o) { const x = _silabas.call(T, o); x._celdas = o.celdas; x._compas = o.compas; return x; };
T.completar = function (o) { const x = _completar.call(T, o); x._celdas = o.celdas; x._compas = (o.compases || ['4/4'])[0]; return x; };
function leyenda(celdas, compas) {
  const caja = el('div', { class: 'leyenda' }, el('p', { class: 'leyenda-titulo', text: 'Las figuras de esta hoja' + (compas === '6/8' ? ' (en 6/8 el pulso es la negra con puntillo)' : '') }));
  celdas.forEach(c => {
    const d = el('div', { class: 'figura-dibujo' }); ritmoEn(d, c.f, null, 46 + 30 * c.f.length);
    caja.append(el('div', { class: 'figura' }, d, el('b', { text: c.s }), el('span', { text: String(c.p).replace('.', ',') + (c.p === 1 ? ' pulso' : ' pulsos') })));
  });
  return caja;
}
/* La hoja de una lección dentro de la app: las mismas preguntas, con la semilla del día. Para no adivinar (pedido de la
   dueña), cada ejercicio trae su primer ítem resuelto como ejemplo, y los de ritmo, las figuras con su nombre y sus pulsos. */
/* 22-dic-2026: `clave` ('4-3' = etapa y lección en su libro) pide la hoja de una lección propia del libro de ese instrumento
   (PROPIAS), que no está en la guía común; sin clave, la de la semana. */
const propia = (ins, clave) => !!(clave && PROPIAS[ins] && PROPIAS[ins][clave]);
function seccionesDe(s, ins, clave) {
  const p = propia(ins, clave) ? PROPIAS[ins][clave] : null;
  LISTA_OCTAVAS = ['grave', 'central', 'agudo'].concat(p && p.sobreagudo ? ['sobreagudo'] : []);
  if (!p) return ejerciciosDe(s, ins);
  OCTAVAS = ins === 'violin'; UNA_LINEA = false;
  return p.ejercicios();
}
function armar(contenedor, s, ins, semillaDelDia, clave) {
  campos = []; idCampo = 0; semilla = semillaDelDia;
  const secciones = seccionesDe(s, ins, clave);
  contenedor.replaceChildren(...secciones);
  secciones.forEach(sec => {
    if (sec._celdas) sec.insertBefore(leyenda(sec._celdas, sec._compas), sec.querySelector('.items'));
    const items = sec.querySelectorAll('.items > .item');
    if (items.length < 2) return;
    const primero = items[0], suyos = campos.filter(c => primero.contains(c.el));
    if (!suyos.length || suyos.some(c => c.dibujo)) return;
    suyos.forEach(c => { c.el.value = c.solucion; c.el.disabled = true; c.el.classList.add('ok'); });
    campos = campos.filter(c => suyos.indexOf(c) < 0);   // el ejemplo no cuenta
    primero.classList.add('ejemplo-hoja');
    primero.prepend(el('span', { class: 'etiqueta-ejemplo', text: 'Ejemplo ✓' }));
  });
  return campos.length;
}
/* Marca cada respuesta bien o mal; las vacías cuentan como no logradas */
function revisar() {
  let bien = 0, total = 0;
  campos.forEach(c => {
    const v = c.dibujo ? null : c.el.value;
    total++;
    if (!c.dibujo && v === '') { c.el.classList.remove('ok'); c.el.classList.add('mal'); return; }
    const ok = c.ok(v);
    if (ok) bien++;
    c.el.classList.toggle('ok', ok); c.el.classList.toggle('mal', !ok);
  });
  return { bien, total };
}
/* Lo que ya está bien queda fijo: al corregir solo se cambia lo que salió en rojo */
function fijarBien() {
  campos.forEach(c => { if (c.el.classList.contains('ok')) { if (c.dibujo) c.el.style.pointerEvents = 'none'; else c.el.disabled = true; } });
}
function soluciones() {
  document.querySelectorAll('.solucion').forEach(x => x.remove());
  campos.forEach(c => { if (!c.el.classList.contains('ok')) c.el.closest('.respuestas, .item').append(el('div', { class: 'solucion', text: c.solucion })); });
}
/* 8-dic-2026 (las preguntas sueltas del bosque, idea de la dueña): las mismas preguntas de la hoja, sin armarla. Cada
   ejercicio con su título, su consigna, sus figuras (ritmo) y sus ítems; cada ítem con su nodo y sus campos. */
function piezas(s, ins, semillaDelDia, clave) {
  campos = []; idCampo = 0; semilla = semillaDelDia;
  const secciones = seccionesDe(s, ins, clave), todos = campos.slice();
  return secciones.map(sec => {
    const h3 = sec.querySelector('h3'), p = sec.querySelector('p.consigna');
    return { titulo: h3 ? String(h3.childNodes[0] ? h3.childNodes[0].textContent : h3.textContent).trim() : '', consigna: p ? p.textContent : '',
      celdas: sec._celdas || null, items: [...sec.querySelectorAll('.items > .item')].map(it => ({ nodo: it, campos: todos.filter(c => it.contains(c.el)) })) };
  });
}
/* y el dibujo de una figura (o grupo) de ritmo, como en el cuadro «Las figuras de esta hoja» */
const dibujarCelda = (div, c) => ritmoEn(div, c.f, null, 46 + 30 * c.f.length);
/* y lo del violín, para la actividad del mástil (js/actividades.js): dónde está cada nota y el dibujo que se toca */
return { GUIA, armar, revisar, fijarBien, soluciones, tieneHoja, SIN_HOJA, piezas, dibujarCelda, propia,
  NOTAS_VIOLIN, AIRE_MIDI, CUERDA_NOMBRE, mastilTocable, arpegiosPosibles };
})();
""")

# 2. Lectura hablada: el archivo entero, con un aviso al terminar (para sumar los aciertos)
lec = (SITIO / 'lectura.js').read_text(encoding='utf-8')
reemplazos = [
    ("    est.resultado = alinear(esperadas, sils).bien;\n    var ok = est.resultado.filter(Boolean).length;\n",
     "    est.resultado = alinear(esperadas, sils).bien;\n    var ok = est.resultado.filter(Boolean).length;\n"
     "    if (est.alTerminar) est.alTerminar(ok, 8);   /* la app del bosque suma los aciertos */\n"),
    ("      est.clave = o.clave || 'treble'; est.pool = o.notas.slice(); est.nombres = false;\n",
     "      est.clave = o.clave || 'treble'; est.pool = o.notas.slice(); est.nombres = false; est.alTerminar = o.alTerminar || null;\n"),
]
reemplazos.append((
    "  var Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;\n",
    "  /* la app del bosque trae su propio oído (js/voz.js, Whisper dentro del navegador); si no, el del navegador */\n"
    "  var Reconocedor = window.BosqueReconocedor || window.SpeechRecognition || window.webkitSpeechRecognition;\n"))
# 10-dic-2026 (la dueña vio a una alumna: «se vio como una ventana emergente y cuando terminó no supo si seguir haciendo
# una nueva o poner cerrar… debería ser como un ejercicio más que al finalizar continúe al siguiente»): con `en` (un
# contenedor) el cuadro va DENTRO de la práctica, como un div, en vez de una ventana; `cerrar()` apaga el micrófono.
reemplazos.append((
    "  function crear() {\n    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);\n"
    "    dlg = document.createElement('dialog');\n    dlg.className = 'lh';\n",
    "  function crear(en) {\n"
    "    if (!document.getElementById('lh-estilo')) { var s = document.createElement('style'); s.id = 'lh-estilo'; s.textContent = CSS; document.head.appendChild(s); }\n"
    "    dlg = document.createElement(en ? 'div' : 'dialog');\n    dlg.className = en ? 'lh lh-linea' : 'lh';\n"))
reemplazos.append(("    document.body.appendChild(dlg);\n", "    (en || document.body).appendChild(dlg);\n"))
# en una laptop el papel mide 700 px: dibujado a ese ancho, las notas quedaban chiquitas. Dentro de la práctica se dibuja a
# 440 como máximo y el SVG (con viewBox) se agranda hasta llenar el papel, como el pentagrama de las demás actividades.
reemplazos.append(("    var ancho = Math.max(220, caja.clientWidth - 12)",
                   "    var ancho = Math.max(220, Math.min(dlg.classList.contains('lh-linea') ? 440 : 99999, caja.clientWidth - 12))"))
reemplazos.append(("      if (!dlg) crear();\n", "      if (o.en) crear(o.en); else if (!dlg || dlg.tagName !== 'DIALOG') crear();\n"))
reemplazos.append(("    /* para probar sin micrófono */\n",
    "    cerrar: function () { if (!dlg) return; parar(); oido.activo = false; if (rec) try { rec.abort(); } catch (x) {} },\n"
    "    /* para probar sin micrófono */\n"))
reemplazos.append((
    "      nuevas();\n      dlg.showModal();\n      dibujar();\n",
    "      nuevas();\n      if (!o.en) dlg.showModal();\n      dibujar();\n"
    "      /* la app del bosque: el micrófono se pide al abrir y queda encendido (sin botón), para que el ejercicio se haga bien */\n"
    "      if (o.microfono && Reconocedor) { var bm = dlg.querySelector('.lh-mic'); bm.hidden = true; if (!est.mic) alternarMic(bm); }\n"))
# 24-dic-2026 (la dueña: «cuando sostenía con mi voz la nota me tomaba como correcta, y cuando la decía corta la toma como
# equivocada»): la nota se dice justo sobre el clic, y un clic fuerte tapaba la consonante de una nota corta («do» llegaba
# como «o»); la sostenida sobrevivía porque sigue sonando después. Con el micrófono, durante las 8 notas el clic es un tic
# suave y cortito (25 ms, agudo, lejos de la voz); la cuenta de 4 de antes no cambia.
reemplazos.append((
    "  function click(t, fuerte) {\n    var o = audio.createOscillator(), g = audio.createGain();\n"
    "    o.frequency.value = fuerte ? 1500 : 1000;\n"
    "    g.gain.setValueAtTime(fuerte ? .5 : .3, t); g.gain.exponentialRampToValueAtTime(.001, t + .06);\n"
    "    o.connect(g); g.connect(sesion || audio.destination); o.start(t); o.stop(t + .07);\n  }\n",
    "  function click(t, fuerte, suave) {\n    var o = audio.createOscillator(), g = audio.createGain();\n"
    "    if (suave) {   /* la app del bosque: mientras se dicen las notas, un tic que no tapa la voz */\n"
    "      o.frequency.value = 2400;\n"
    "      g.gain.setValueAtTime(fuerte ? .14 : .09, t); g.gain.exponentialRampToValueAtTime(.001, t + .025);\n"
    "      o.connect(g); g.connect(sesion || audio.destination); o.start(t); o.stop(t + .03);\n      return;\n    }\n"
    "    o.frequency.value = fuerte ? 1500 : 1000;\n"
    "    g.gain.setValueAtTime(fuerte ? .5 : .3, t); g.gain.exponentialRampToValueAtTime(.001, t + .06);\n"
    "    o.connect(g); g.connect(sesion || audio.destination); o.start(t); o.stop(t + .07);\n  }\n"))
reemplazos.append(("        click(t0 + i * pulso, i % 4 === 0);\n",
                   "        click(t0 + i * pulso, i % 4 === 0, est.mic && i >= 4);\n"))
# 25-dic-2026 (la dueña, al pasar a Whisper: «lo que suena es sílabas sin sentido… se debería separar de dos en dos las
# letras y si tiene un mínimo de parecido a la original pasa»): lo oído ya se parte en sílabas (silabas()); ahora una sílaba
# vale por la nota si se le parece (la vocal o la consonante) y no se parece MÁS a otra nota. «so» o «lo» por Do valen;
# «la» por Fa no (es La), «si» por Sol tampoco (es Si). Antes valía solo con la vocal Y la consonante de su grupo.
reemplazos.append((
    "  function parecido(nombre, sil) {\n    var n = SONIDO[nombre];\n    if (n.v.indexOf(sil.v) < 0) return 0;\n"
    "    if (nombre === 'Mi' && sil.v === 'e' && 'mn'.indexOf(sil.c) < 0) return 0;   /* \"e\" vale como mi solo en \"me\" */\n"
    "    return sil.c && n.c.indexOf(sil.c) >= 0 ? 2 : 1;\n  }\n",
    "  function puntaje(nombre, sil) { var n = SONIDO[nombre]; return (n.v.indexOf(sil.v) >= 0 ? 1 : 0) + (sil.c && n.c.indexOf(sil.c) >= 0 ? 1 : 0); }\n"
    "  /* la app del bosque (25-dic-2026): vale con un parecido mínimo, si no se parece más a otra nota */\n"
    "  function parecido(nombre, sil) {\n    var p = puntaje(nombre, sil);\n    if (!p) return 0;\n"
    "    for (var otra in SONIDO) if (otra !== nombre && puntaje(otra, sil) > p) return 1;\n    return 2;\n  }\n"))
# Whisper escribe a veces «le» por «la»: con la l en el grupo de Re, «le» se parecía más a Re y La no valía. Sin la l, «le»
# se parece igual a Re (la vocal) y a La (la consonante), y vale para las dos.
reemplazos.append(("Re: { v: 'e', c: 'rdlt' }", "Re: { v: 'e', c: 'rdt' }"))
# Whisper escucha la grabación entera al terminar: en un celular tarda unos segundos. Sin esto, a los 2,5 s se revisaba
# sin texto («No me llegó nada por el micrófono»).
reemplazos.append(("    setTimeout(evaluar, 2500);   /* por si el navegador nunca avisa que terminó */\n",
                   "    setTimeout(evaluar, window.BosqueReconocedor ? 35000 : 2500);   /* por si el navegador nunca avisa que terminó (Whisper tarda unos segundos en escuchar) */\n"))
# (7-nov: el ancho mínimo de 220, para celulares de 320 px, ya viene del sitio)
for a, b in reemplazos:
    if b in lec and a not in lec:   # el sitio ya trae el arreglo (7-nov: el ancho de 220 se pasó también a página_Sprinkloud)
        continue
    assert a in lec, a[:60]
    lec = lec.replace(a, b, 1)
escribir('lectura.js', AVISO.format('lectura.js') + lec)

# 3. Células de ritmo y su dibujo en SVG (sílabas ta, ti-ti de la guía)
r = lineas('ritmo.html')
codigo = entre(r, 'const CELLS = [', '/* nombre de las figuras')
escribir('ritmo.js', AVISO.format('ritmo.html') + """window.Ritmo = (function () {
'use strict';
""" + codigo + """
return { CELLS, SILABAS, COMPASES, byId, cellDur, noteDur, cellSVG };
})();
""")

# 4. Oído: intervalos, triadas, mayor o menor, tensión o reposo (con azar que se puede sembrar)
o = lineas('oido.html')
codigo = entre(o, 'const INTERVALOS = [', '/* ---------- Teclado que muestra')
codigo = codigo.replace('Math.random() < .5', 'rnd() < .5')
escribir('oido.js', AVISO.format('oido.html') + """window.Oido = (function () {
'use strict';
const NOMBRES = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const nombre = m => NOMBRES[((m % 12) + 12) % 12];
let rnd = Math.random;
const azar = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const uno = arr => arr[Math.floor(rnd() * arr.length)];
""" + codigo + """
return { MODOS, NIVELES_INT, nombre, sembrar(f) { rnd = f; } };
})();
""")

# 5. Lección: tema y meta, notas aprendidas y ritmo de cada semana
le = lineas('leccion.js')
codigo = entre(le, '  /* [tema, meta] de cada semana */', '  function ritmoDe(s)', incluir_hasta=True)
escribir('leccion.js', AVISO.format('leccion.js') + """window.Leccion = (function () {
'use strict';
  var propia = null;   /* en el sitio, la lección propia del libro de violín que se abrió con ?vl=; aquí las notas salen de la semana */
""" + codigo + """
  /* ESPECIAL (22-dic-2026): las lecciones que no son «lee esta nota»; el mástil del bosque toma de aquí los acordes de
     las lecciones 36 y 37 del violín, para pedir los mismos que el violín virtual del sitio */
  return { GUIA, notasPiano, notasViolin, ritmoDe, NOMBRE, ESPECIAL };
})();
""")

# 6. Armaduras: el orden de los sostenidos y los bemoles, las tonalidades y sus relativas (29-oct)
a = lineas('armaduras.html')
codigo = entre(a, 'const SOSTENIDOS = ', '/* ---------- fin de los datos')
escribir('armaduras.js', AVISO.format('armaduras.html') + """window.Armaduras = (function () {
'use strict';
""" + codigo + """
return { SOSTENIDOS, BEMOLES, MAYORES_S, MAYORES_B, MENORES_S, MENORES_B, VF_S, VF_B, reglaDe };
})();
""")

# 7. Círculo de quintas, acordes e inversiones, y modos griegos (29-oct): solo sus datos
def datos(archivo, desde, nombre, exporta):
    codigo = entre(lineas(archivo), desde, '/* ---------- fin de los datos')
    escribir(nombre, AVISO.format(archivo) + 'window.' + exporta[0] + " = (function () {\n'use strict';\n" + codigo +
             '\nreturn { ' + ', '.join(exporta[1]) + ' };\n})();\n')
datos('circulo.html', 'const C_MAYORES = ', 'circulo.js', ('Circulo', ['C_MAYORES', 'C_MENORES', 'C_ALT', 'vecina', 'acordesDe', 'reglaAcordes', 'PREGUNTABLES', 'altTexto']))
datos('acordes.html', 'const LETRAS = ', 'acordes.js', ('Acordes', ['NOTAS_ES', 'ACORDES', 'INVERSIONES', 'nombreAcorde', 'notasDe', 'conBarra', 'clavesDe', 'reglaDe']))
datos('modos.html', 'const MODOS_G = ', 'modos.js', ('Modos', ['MODOS_G', 'BLANCAS_ES', 'escalaBlanca', 'ORDINAL', 'jonicoFalta']))

# 8. Palabras de música: el archivo entero (lo genera Libro_Sprinkloud/herramientas/palabras.js)
escribir('palabras.js', AVISO.format('palabras-datos.js') + (SITIO / 'palabras-datos.js').read_text(encoding='utf-8'))

# 9. Escalas y acordes nota por nota (22-dic-2026): el archivo entero. Lo usa el mástil del violín para los arpegios de
#    las lecciones 36 y 37 (armar, titulo y corregir)
escribir('escalas.js', AVISO.format('escalas.js') + (SITIO / 'escalas.js').read_text(encoding='utf-8'))
