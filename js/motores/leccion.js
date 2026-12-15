/* GENERADO por herramientas/copiar_motores.py desde página_Sprinkloud/practica/leccion.js: no editar a mano. */
window.Leccion = (function () {
'use strict';
  /* [tema, meta] de cada semana */
  var GUIA = [null,
    ['El pulso', 'Explicar qué es el pulso, reconocer un pulso parejo y saber qué marca el número del metrónomo.'],
    ['Largo y corto: ta y ti-ti', 'Decir cuántos sonidos y cuántos pulsos tiene un ritmo con ta y ti-ti.'],
    ['El silencio', 'Encontrar el silencio en un ritmo y contar sus sonidos y sus pulsos.'],
    ['Agudo y grave', 'Distinguir agudo y grave y decir si una melodía sube o baja.'],
    ['Sol-mi: primeras notas cantadas', 'Reconocer sol y mi, decir cuál es más aguda y escribir melodías con ellas.'],
    ['Ostinato y conjunto', 'Reconocer un ostinato, decir cuánto dura y continuarlo.'],
    ['El pentagrama', 'Nombrar las líneas y los espacios del pentagrama y decir qué nota está más arriba.'],
    ['Clave de sol: sol, mi, la', 'Nombrar sol, mi y la en clave de sol y decir dónde van.'],
    ['Do-re-mi', 'Ubicar do, re y mi en el pentagrama y distinguir pasos y saltos.'],
    ['La escala de Do', 'Escribir la escala de Do subiendo y bajando y decir qué nota sigue.'],   // 7-nov-2026: también en el violín (do fijo; antes, la escala de Re)
    ['Figuras: redonda, blanca, negra, corchea', 'Decir cuánto dura cada figura y sumar sus pulsos.'],
    ['Compás: 2/4, 3/4 y 4/4', 'Leer los dos números del compás, decir qué tiempo es fuerte y completar compases de 2/4, 3/4 y 4/4.'],
    ['Primera lectura de 4 compases', 'Leer el ritmo y las notas de una melodía de 4 compases.'],
    ['Dictado rítmico', 'Pasar un ritmo de sílabas a figuras y comprobar que llene el compás.'],
    ['El puntillo', 'Calcular cuánto dura una figura con puntillo y completar compases con ella.'],
    ['Semicorcheas: ta-ka-di-mi', 'Decir cuántas semicorcheas caben en cada figura y contar los sonidos de un ritmo.'],
    ['Combinaciones: ta-di-mi y ta-ka-di', 'Nombrar ta di-mi y ta-ka di y comprobar que cada pulso esté completo.'],
    ['Ligadura y síncopa', 'Sumar notas ligadas y distinguir una síncopa de un contratiempo.'],
    ['Coordinación: pulso y ritmo a la vez', 'Explicar la diferencia entre pulso y ritmo y decir en qué pulso empieza cada sonido.'],   // 7-dic-2026: el «Lo logré» del libro (antes, marcar con la mano y decir con la voz: la app no lo puede comprobar)
    ['Clave de fa: líneas / Cuerda Sol', 'Nombrar las 5 líneas de la clave de fa. / Leer las 4 notas de la cuerda Sol en el pentagrama.'],
    ['Clave de fa: espacios / Cuerda Mi', 'Nombrar los 4 espacios de la clave de fa. / Leer las 4 notas de la cuerda Mi en el pentagrama.'],
    ['Líneas adicionales: clave de sol / Líneas adicionales abajo', 'Leer las notas con líneas adicionales en clave de sol. / Leer las notas con líneas adicionales de abajo.'],
    ['Líneas adicionales: clave de fa / Líneas adicionales arriba', 'Leer las notas con líneas adicionales en clave de fa. / Leer las notas con líneas adicionales de arriba.'],
    ['Lectura con todas las notas', 'Leer el ritmo y las notas de una melodía de 8 compases.'],
    ['Las 12 notas: sostenidos, bemoles y becuadro', 'Nombrar las 12 notas con sus dos nombres y saber hasta dónde vale una alteración accidental.'],
    ['Tono y semitono', 'Distinguir tono y semitono y contar los semitonos entre dos notas.'],
    ['Intervalos 1: segundas y terceras', 'Nombrar segundas y terceras, mayores y menores, contando notas y semitonos.'],
    ['Intervalos 2: cuarta, quinta, tritono y octava', 'Nombrar la cuarta, la quinta, el tritono y la octava, y reconocerlos de oído.'],
    ['Intervalos 3: sextas, séptimas, aumentados y disminuidos', 'Nombrar los 12 intervalos, invertirlos y reconocer intervalos aumentados y disminuidos.'],
    ['La escala mayor: fórmula e intervalos', 'Construir una escala mayor con T-T-S-T-T-T-S y medir sus intervalos.'],
    ['Escalas de Sol y Fa mayor y su armadura', 'Escribir las escalas de Sol y Fa mayor y explicar qué dice la armadura.'],
    ['Orden de los sostenidos: ¿en qué tonalidad estoy?', 'Decir el orden de los sostenidos y descubrir la tonalidad mayor de una armadura.'],
    ['Orden de los bemoles', 'Decir el orden de los bemoles y descubrir la tonalidad mayor de una armadura con bemoles.'],
    ['Triadas mayor y menor', 'Armar triadas mayores (4 + 3) y menores (3 + 4) y distinguirlas, también de oído.'],
    ['Triadas aumentada y disminuida', 'Construir las 4 triadas y decir de qué tipo es un acorde.'],
    ['Inversiones de acordes', 'Reconocer un acorde invertido, decir su nombre y qué nota tiene en el bajo.'],
    ['Armonizar la escala mayor', 'Nombrar los 7 acordes de una escala mayor y decir cuáles son mayores, menores y disminuido.'],
    ['Centro tonal y reposo', 'Encontrar la tónica y la dominante, decir dónde hay reposo y nombrar las cadencias, y reconocer el reposo de oído.'],
    ['Progresiones mayores: I, IV, V y vi', 'Escribir progresiones con I, IV, V y vi en Do y en Sol mayor.'],
    ['Las escalas menores: natural, armónica y melódica', 'Escribir las escalas menores natural, armónica y melódica, encontrar la relativa menor y la sensible, y distinguir mayor y menor de oído.'],
    ['Progresiones menores', 'Escribir la progresión i – iv – V – i de una tonalidad menor y decir si una canción está en mayor o en menor.'],   // 15-dic-2026: el «Lo logré» nuevo del libro (la menor armónica es de la 40)
    ['Círculo de quintas: mayores, menores y sus acordes', 'Usar el círculo para ubicar una tonalidad, su armadura, su relativa menor y sus acordes.'],
    ['Escala pentatónica', 'Construir la pentatónica mayor y la menor quitando 2 notas de su escala.'],
    ['Improvisar con la pentatónica', 'Reconocer una pregunta y una respuesta y saber qué notas usar y dónde terminar.'],   // 7-dic-2026: el «Lo logré» del libro
    ['Compás de 6/8', 'Explicar el 6/8, contar sus corcheas, completar compases y reconocer el tresillo.'],
    ['Dictado melódico', 'Escribir una melodía corta a partir de sus pasos y saltos, también de oído.'],
    ['Dinámicas (pp a ff), articulaciones y ligaduras', 'Leer las dinámicas de pp a ff, las articulaciones y los dos tipos de ligadura.'],
    ['Tempo y términos', 'Ordenar los términos de tempo y relacionarlos con el metrónomo.'],
    ['La forma y las repeticiones (AB, ABA, casillas y calderón)', 'Escribir la forma de una canción con letras y seguir repeticiones, casillas, calderón, D.C., D.S., Fine y Coda.'],
    ['Lectura a primera vista y anacrusa', 'Antes de leer una partitura nueva, encontrar su armadura, su compás, sus notas y si tiene anacrusa.'],
    ['Acorde de séptima de dominante', 'Construir el V7 de una tonalidad y decir adónde resuelve.'],
    ['Proyecto: mi primera composición', 'Elegir I, IV o V para acompañar cada compás y revisar que la melodía termine en casa.'],   // 7-dic-2026: el «Lo logré» del libro
    ['¿Qué es un modo?', 'Explicar qué es un modo y escribir el modo jónico desde cualquier nota.'],   // 15-dic-2026: la lección 1 es el jónico desde distintas notas
    ['El modo eólico: la menor natural', 'Escribir el modo eólico y explicar en qué se diferencia del jónico.'],
    ['El modo mixolidio', 'Escribir el modo mixolidio y decir su nota característica.'],
    ['El modo dórico', 'Escribir el modo dórico y decir su nota característica.'],
    ['El modo lidio', 'Escribir el modo lidio y decir su nota característica.'],
    ['El modo frigio', 'Escribir el modo frigio y decir su nota característica.'],
    ['El modo locrio', 'Escribir el modo locrio y explicar por qué suena inestable.'],
    ['Los 7 modos, del más brillante al más oscuro', 'Ordenar los 7 modos por su brillo y decir qué modo es una escala.']
  ];

  /* ---------- Notas del juego (piano y violín): solo las que ya se vieron ---------- */
  var NOMBRE = { c: 'Do', d: 'Re', e: 'Mi', f: 'Fa', g: 'Sol', a: 'La', b: 'Si' };
  function notasPiano(s) {
    var sol = function (ks) { return ks.map(function (k) { return [k, 'treble']; }); };
    var fa = function (ks) { return ks.map(function (k) { return [k, 'bass']; }); };
    if (s <= 7) return sol(['e/4', 'g/4']);
    if (s === 8) return sol(['e/4', 'g/4', 'a/4']);
    if (s === 9) return sol(['c/4', 'd/4', 'e/4', 'g/4', 'a/4']);
    if (s <= 19) return sol(['c/4', 'd/4', 'e/4', 'f/4', 'g/4', 'a/4', 'b/4', 'c/5']);
    /* 20 a 23: solo las notas nuevas de cada lección, para aprenderlas de a poco (pedido de la dueña, 29-oct) */
    if (s === 20) return fa(['g/2', 'b/2', 'd/3', 'f/3', 'a/3']);                                 // clave de fa: líneas
    if (s === 21) return fa(['g/2', 'a/2', 'b/2', 'c/3', 'd/3', 'e/3', 'f/3', 'g/3', 'a/3']);       // + los espacios
    if (s === 22) return sol(['a/3', 'b/3', 'c/4', 'a/5', 'b/5']);                                // clave de sol: líneas adicionales
    if (s === 23) return fa(['f/2', 'b/3', 'c/4', 'd/4', 'e/4']);                                 // clave de fa: líneas adicionales
    /* 25 (Las 12 notas): las teclas negras con sus dos nombres y las blancas de la octava central (7-nov-2026) */
    if (s === 25) return [['c/4'], ['c/4', '#'], ['d/4', 'b'], ['d/4'], ['d/4', '#'], ['e/4', 'b'], ['e/4'], ['f/4'], ['f/4', '#'], ['g/4', 'b'], ['g/4'],
      ['g/4', '#'], ['a/4', 'b'], ['a/4'], ['a/4', '#'], ['b/4', 'b'], ['b/4']].map(function (n) { return [n[0], 'treble', n[1]]; });
    return null;   // desde la semana 24: todas (el modo normal de la app)
  }
  function notasViolin(s) {
    if (s <= 7) return ['e/4', 'g/4'];
    if (s === 8) return ['e/4', 'g/4', 'a/4'];
    if (s === 9) return ['c/4', 'd/4', 'e/4', 'g/4', 'a/4'];   // 7-nov-2026: do fijo, como el piano (Do es el dedo 3 de la cuerda Sol)
    if (s <= 19) return ['c/4', 'd/4', 'e/4', 'f/4', 'g/4', 'a/4', 'b/4', 'c/5'];   // la escala de Do (7-nov-2026: el libro pasó a do fijo; antes, la de Re con Fa♯ y Do♯)
    if (s === 20) return ['g/3', 'a/3', 'b/3', 'c/4'];                 // cuerda Sol
    if (s === 21) return ['e/5', 'g/5', 'a/5'];                        // cuerda Mi (sin Fa♯: el juego usa naturales)
    if (s === 22) return ['g/3', 'a/3', 'b/3', 'c/4', 'd/4', 'e/4'];   // líneas adicionales abajo, con las vecinas
    if (s === 23) return ['e/5', 'f/5', 'g/5', 'a/5', 'b/5'];          // líneas adicionales arriba
    /* 25 (Las 12 notas): primera posición, con sostenidos y bemoles («dedos bajos y altos») */
    if (s === 25) return ['d/4', 'd/4:#', 'e/4:b', 'e/4', 'f/4', 'f/4:#', 'g/4:b', 'g/4', 'g/4:#', 'a/4:b', 'a/4', 'a/4:#', 'b/4:b', 'b/4', 'c/5', 'c/5:#', 'd/5:b', 'd/5', 'd/5:#', 'e/5:b', 'e/5'];
    return null;
  }

  /* ---------- Intervalos en el piano (29-oct): las lecciones de intervalos se practican en el teclado ---------- */
  var INTERVALOS = { 26: [1, 2], 27: [1, 2, 3, 4], 28: [5, 6, 7, 12], 29: [8, 9, 10, 11] };   // 26: tono y semitono (7-nov)

  /* ---------- Lecciones del piano y del violín que no son «lee esta nota» (7-nov-2026) ----------
     Antes todas abrían el juego de leer notas, y desde la lección 24 con todas las notas: la de la pentatónica decía
     «toca la pentatónica» y pedía una nota suelta (reporte de la dueña). Ahora cada una abre su ejercicio:
     escala: tocar la escala nota por nota (practica/escalas.js); lineaEspacio: ¿línea o espacio?; tono: tono o semitono
     (en el piano es el juego de intervalos con 1 y 2 semitonos); lectura: la lectura hablada (decir las notas en ritmo,
     sin parar), que es lo que piden las lecciones de lectura de melodías. */
  var ESPECIAL = {
    piano: {
      7: { tipo: 'lineaEspacio' },
      13: { tipo: 'lectura' }, 24: { tipo: 'lectura' }, 50: { tipo: 'lectura' },
      30: { tipo: 'escala', escalas: ['mayor:Sol4', 'mayor:Sol4', 'mayor:Re4', 'mayor:Do4', 'mayor:Mi4'] },
      31: { tipo: 'escala', escalas: ['mayor:Sol4', 'mayor:Fa4'] },
      43: { tipo: 'escala', escalas: ['pentaMayor:Do4', 'pentaMayor:Fa♯4', 'pentaMayor:Sol4', 'pentaMenor:La4', 'pentaMenor:Mi4'] },
      /* 7-dic-2026 (revisión de los libros con las fuentes): improvisar con la pentatónica abría el juego de leer una nota
         cualquiera; ahora toca las pentatónicas de la lección (Do mayor y La menor), las notas con las que se improvisa */
      44: { tipo: 'escala', escalas: ['pentaMayor:Do4', 'pentaMenor:La4', 'pentaMayor:Do4'] }
    },
    violin: {
      7: { tipo: 'lineaEspacio' }, 26: { tipo: 'tono' },
      13: { tipo: 'lectura' }, 24: { tipo: 'lectura' }, 50: { tipo: 'lectura' },
      30: { tipo: 'escala', escalas: ['mayor:Sol3', 'mayor:Sol3', 'mayor:Re4', 'mayor:La4', 'mayor:Do4'] },
      31: { tipo: 'escala', escalas: ['mayor:Sol3', 'mayor:Fa4'] },
      43: { tipo: 'escala', escalas: ['pentaMayor:Re4', 'pentaMenor:La4', 'pentaMayor:Sol3', 'pentaMenor:Mi4'] },
      44: { tipo: 'escala', escalas: ['pentaMenor:La4', 'pentaMayor:Re4', 'pentaMenor:La4'] }   // 7-dic-2026: como en piano; La menor es la de «En el violín»
    }
  };
  /* modos: el ejercicio que pide el libro en cada lección (etapa 7) */
  var MODOS_LECCION = { 53: 'falta', 54: 'oido', 55: 'caracteristica', 56: 'oido', 57: 'oido', 58: 'caracteristica', 59: 'oido', 60: 'oido' };

  /* ---------- Ritmo: compás, tarjetas permitidas y un ritmo de ejemplo ---------- */
  var R = {
    1: { compas: '4/4', celdas: ['pan'], ejemplo: ['pan', 'pan', 'pan', 'pan', 'pan', 'pan', 'pan', 'pan'], tempo: 80, repetir: true },
    2: { compas: '4/4', celdas: ['pan', 'luna'], ejemplo: ['pan', 'luna', 'pan', 'pan', 'luna', 'luna', 'pan', 'pan'], tempo: 70 },
    3: { compas: '4/4', celdas: ['pan', 'luna', 's4'], ejemplo: ['pan', 'luna', 's4', 'pan', 'luna', 'pan', 's4', 'pan'], tempo: 70 },
    6: { compas: '4/4', celdas: ['pan', 'luna', 's4'], ejemplo: ['pan', 'luna', 'pan', 's4', 'pan', 'luna', 'pan', 's4'], tempo: 70, repetir: true },
    11: { compas: '4/4', celdas: ['pan', 'luna', 's4', 'bla2', 'red'], ejemplo: ['red', 'bla2', 'bla2', 'pan', 'pan', 'pan', 'pan', 'luna', 'luna', 'luna', 'luna'], tempo: 70 },
    12: { compas: '3/4', celdas: ['pan', 'luna', 's4', 'bla2'], ejemplo: ['pan', 'pan', 'pan', 'bla2', 'pan', 'pan', 'luna', 'pan', 'bla2', 's4'], tempo: 80 },
    14: { compas: '4/4', celdas: ['pan', 'luna', 's4', 'bla2'], ejemplo: [], tempo: 70 },
    15: { compas: '3/4', celdas: ['pan', 'luna', 's4', 'bla2', 'bla3', 'lee', 'y'], ejemplo: ['lee', 'y', 'pan', 'pan', 'luna', 'luna', 'bla3'], tempo: 70 },
    16: { compas: '4/4', celdas: ['pan', 'luna', 'choco', 's4', 'bla2'], ejemplo: ['luna', 'choco', 'luna', 'pan', 'choco', 'luna', 'choco', 'pan'], tempo: 60 },
    17: { compas: '4/4', celdas: ['pan', 'luna', 'choco', 'gran', 'cama', 's4', 'bla2'], ejemplo: ['pan', 'gran', 'cama', 'pan', 'cama', 'gran', 'bla2'], tempo: 60 },
    18: { latino: 'Cumbia', tempo: 90, repetir: true },
    19: { compas: '4/4', celdas: ['pan', 'luna', 'choco', 'gran', 'cama', 's4', 'bla2'], ejemplo: ['pan', 'luna', 'gran', 'bla2', 'cama', 'pan', 's4', 'pan'], tempo: 60 },
    44: { compas: '4/4', ejemplo: ['pan', 'pan', 'pan', 'pan', 'pan', 'pan', 'pan', 'pan'], tempo: 80, repetir: true },
    /* 7-nov-2026: dinámicas, tempo y forma tienen su propio ritmo de ejemplo y sus pasos */
    47: { compas: '4/4', ejemplo: ['pan', 'pan', 'luna', 'pan', 'pan', 'luna', 'pan', 'bla2'], tempo: 70, repetir: true },
    48: { compas: '4/4', ejemplo: ['pan', 'pan', 'pan', 'pan', 'pan', 'pan', 'pan', 'pan'], tempo: 60, repetir: true },
    49: { compas: '4/4', ejemplo: ['pan', 'luna', 'pan', 'pan', 'luna', 'luna', 'bla2', 'bla2', 'pan', 'pan', 'luna', 'pan', 'bla2', 'pan', 'luna', 'pan', 'pan', 'luna', 'luna', 'bla2'], tempo: 80 },
    45: { compas: '6/8', ejemplo: ['negp6', 'negp6', 'tres8', 'negp6', 'neg8', 'neg8', 'blap6'], tempo: 50 }
  };
  [4, 5, 7, 8, 9, 10].forEach(function (s) { R[s] = R[3]; });
  R[13] = R[11];
  /* desde la semana 20 (salvo las de arriba): todas las tarjetas, con el ejemplo de corcheas y semicorcheas */
  function ritmoDe(s) { return R[s] || { compas: '4/4', ejemplo: ['luna', 'choco', 'luna', 'pan', 'choco', 'luna', 'choco', 'pan'], tempo: 70 }; }
  return { GUIA, notasPiano, notasViolin, ritmoDe, NOMBRE };
})();
