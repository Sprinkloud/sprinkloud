# CLAUDE.md: App_Bosque («El bosque de Sprinkloud»)

La app nueva de Sprinkloud (desde el 28 de octubre de 2026). Reemplaza a la app vieja de violín (App_Sprinkloud), que se descartó: se hizo desde cero.

Es la **práctica diaria como juego**, con forma de cuento en acuarela:
- un camino por el bosque, un tapiz de pinos hacia el horizonte (4 botones por lección desde el 26-dic-2026; el cuarto es la práctica de ritmo);
- la práctica de hoy (3 o 4 actividades de la lección);
- la **fogata** es la racha de días;
- los **malvaviscos** son las monedas;
- la **casita del osito** se decora con lo que se compra en la tienda;
- hay insignias y amigos del bosque que llegan con los días de práctica;
- se comparten logros por WhatsApp o Instagram.

## Decisiones de la dueña
- **Entrar:** el alumno entra con su **enlace secreto**, que el maestro manda por WhatsApp (`?k=<clave>`). La clave queda guardada en el celular y se borra de la barra de direcciones.
- **Una sola app por lección:** todo lo de la lección vive aquí: lectura de notas, ritmo, oído, la hoja de práctica (ya no se imprime) y la lectura en voz alta.
- **Sin apuro:** el alumno entra cuando quiera. Mientras el maestro no pase a la siguiente lección (botones Anterior/Siguiente de su panel), la app sigue con la misma lección, con ejercicios nuevos cada día.
- **Sílabas de ritmo:** las de los libros. Hasta la lección 15 (Kodály): ta, ti-ti, sh, ta-a, ta-a-a, ta-i ti. Desde la 16 (Takadimi, libro 3: «ti-ti = ta-di»): ta-ka-di-mi, ta di-mi, ta-ka di, ta di di (síncopa) y sh di (contratiempo). En 6/8: ta-ki-da, ta da.
- **Lo que ve el maestro:** solo la racha 🔥 de cada alumno. El mensaje de tareas lleva solo el enlace al bosque.
- **Publicación:** **publicada el 29-oct-2026**, en GitHub Pages (`Sprinkloud/sprinkloud`, rama `main`, https://sprinkloud.github.io/sprinkloud/). Eso es lo que usa `URL_BOSQUE` en el servidor.
  - Esta carpeta es el clon del repo: basta con `git push` y Pages se actualiza en 1 o 2 minutos.
  - La app vieja de violín se borró el 26-dic-2026 (la etiqueta `app-vieja` también); su código solo queda en la historia de git.
  - **No se publica sin su «upload».**

## Stack
- Estático, sin build: `index.html`, `css/app.css` y scripts clásicos en `js/`.
- Librerías desde jsDelivr con SRI: VexFlow 4.2.2, Howler 2.2.4 y canvas-confetti 1.9.4. La CSP está en un `<meta>`, porque GitHub Pages no deja poner encabezados.
- **Backend:** la web app de `Registro_Sprinkloud/maestros/`, sección 9 de su `Código.js`. Guarda en la hoja del sistema (hojas «Juego» y «Práctica diaria», y la clave `Tipo: Alumno` en «Enlaces»).
  - Todo lo que vale algo se calcula en el servidor: racha, leña, malvaviscos (con tope de 250 por día; 150 hasta el 30-nov-2026), precios, insignias y amigos.
  - Las pruebas están en `Registro_Sprinkloud/pruebas/juego_test.js`.

## Comandos
```bash
node servidor-local.js                        # http://localhost:8020/?demo=1
python herramientas/copiar_motores.py         # vuelve a copiar los ejercicios del sitio (página_Sprinkloud/practica)
```
**Modo de prueba `?demo=1`:** las mismas reglas del servidor, guardadas en el navegador, sin tocar datos reales. Se combina con `&semana=9&ins=piano&dia=2026-11-03` para elegir la lección, el instrumento y el día.

## Archivos
| Archivo | Qué hace |
|---|---|
| `js/config.js` | URL de la API (el despliegue de maestros), la música de fondo y el jingle |
| `js/api.js` | GET `?api=juego&k=` y POST `text/plain` (`practicaJuego`, `comprarJuego`, `guardarCasa`), más el modo de prueba |
| `js/actividades.js` | Las actividades y el plan del día (ver abajo) |
| `js/app.js` | Pantallas: entrada, camino, práctica, fin, casita, tienda y logros, más el cajón de premios |
| `js/compartir.js` | Tarjeta de 1080×1920 en canvas → `navigator.share({files})`; si no se puede, descarga + `wa.me` |
| `js/sonido.js` | Sonidos sintetizados (toque, acierto que sube de tono con la racha, error suave, moneda, fuego, página) y la música |
| `js/iconos.js` | Los dibujitos que reemplazan a los emojis en toda la app (un observador cambia el emoji por su SVG antes de pintar). Los textos se siguen escribiendo con el emoji |
| `js/relieve.js` | El mapa del camino en relieve, con los animalitos que respiran y saludan (31-dic-2026). Módulo aparte: si no carga, queda el dibujo quieto |
| `css/acabado.css` | El acabado visual del 30-dic-2026, después de `app.css`. Sin su `<link>`, se ve como antes |
| `js/arte.js` | Lista de los dibujos de `assets/arte/` que ya existen (los demás se ven como emoji) |
| `js/motores/*.js` | **GENERADOS** por `herramientas/copiar_motores.py` desde el sitio: `hoja.js`, `lectura.js`, `ritmo.js`, `oido.js` y `leccion.js`. No se editan a mano |
| `manifest.json`, `assets/icono-*.png` | Instalable en la pantalla de inicio. **Desde el 31-dic-2026 es el osito de la app con su bufanda (ver «Ícono nuevo»).** Del 29 al 31-dic fue el osito leyendo la partitura (`Descargas/sticker-osito-leyendo.jpg`, recortado al cuadro 102,150 – 922,970 y llevado a 512 y 192 px; la dueña: «cambia el ícono de la app por el que acabo de descargar»). La app de Google Play toma este mismo `icono-512.png` al armarse (`App_Bosque_Play/twa-manifest.json`): para que cambie en Play hay que publicar el bosque, volver a armar el paquete y subirlo |
| `assets/vista-previa-osito.jpg` | Imagen del enlace en WhatsApp, Facebook e Instagram (Open Graph, 1200×630): **el osito original del bosque** (`Libro_Sprinkloud/img/personajes/bear-recorte.jpg`), con los costados del color del papel. Cambiada el 3-nov a pedido de la dueña: el oso de Gemini con la palabra Sprinkloud no se parecía al personaje. El nombre cambió para que WhatsApp no muestre la vieja; en los enlaces ya mandados puede tardar en cambiar |

## La casita en 3D (2-ene-2027, publicado)
**No gira** (la dueña, 2-ene: «dejamos la casita 3D sin rotar por ahora con el ángulo correcto para que los stickers calcen bien… las paredes delimitan las cosas y es más fácil acomodarlas»). Los muebles están dibujados en isométrico (líneas a 30 grados, medido): la cámara va de esquina, a `AL` (35,3 grados) y casi sin perspectiva (`FOV` 7). No cambiar ese ángulo: es el que hace calzar los dibujos. Un dedo corre la casita, dos acercan. Tabiques bajitos (`HP` .95) para que no tapen el dormitorio ni la cocina. Lo colgado en las paredes 4, 5, 7 y 8 (ya no se ven) pasa a la de enfrente. Antes se probó girar entera, balancearse a los lados, y hacer todas las cosas como modelos 3D con un jardín que gira: esto último **no le gustó**, no volver a proponerlo así.
Pedido: «revises la escena de la casa y me armes un 3D para que se pueda poner los stickers por toda la casa y se mire cuando se gire la vista… no me gusta el exterior, no tiene mucho sentido, prefiero que no se aleje tanto la vista». **Reemplaza a la casa dibujada** (`casa-bosque*.webp` ya no se usan; los mapas siguen planos).
- **`js/casita3d.js`** (three.js, el mismo del mapa; se baja solo al usarse): sala, dormitorio y cocina; la pared que queda delante se baja (`paredes`, como el «cutaway» de Los Sims) y lo pegado en ella se esconde; afuera, el mapa del bosque. `vista()` pone los límites: lo más lejos es la casa justa en pantalla. Solo dibuja cuando algo cambia.
- **Calcomanías:** de pie, mirando siempre a la cámara; en la pared, pegadas; las alfombras, acostadas y debajo de lo demás. **Se probó acostar todo en el piso y se descartó** (la dueña: «fue mala idea pegar las cosas al suelo, hazlas que roten, quedó mucho mejor»): no volver a proponerlo. Listas `PARED`, `ACOSTADO`, `MUEBLE`, `FONDO` (cuánto piso ocupa) y `APOYO` (dónde se apoya algo encima) en **`js/casita-mapa.js`**. Un sticker nuevo sin lista va en el piso o en la pared, donde lo suelten.
- **El suelo de afuera es el mapa del bosque** (la dueña: «puedes poner la casita 3d encima del mapa para que se vea más natural»; reemplaza al pasto liso y a los árboles sueltos). `assets/casita3d/mapa-{primavera,invierno}.webp`, el mismo mapa del camino con sus árboles. `ponerMapa()` lo acerca y lo corre con la cámara. `AQUI_ESTA` y `MIDE`: en qué punto del mapa está parada y a qué escala. En Navidad, el mapa nevado y ventanas con nieve.
- **Guardado:** los mismos campos de siempre. `x, y` = su punto en la vista quieta; `z = 10000 + plano × 100 + orden` (planos 2 a 9: paredes; 20 + k: piso a k × 0,1 de alto). Lo de antes (`z < 10000`) se convierte al abrir (`deViejo`) y no se reescribe hasta que el alumno mueve algo. Si el servidor rechazara ese `z` (en `Código.js` no se pudo revisar; la copia de `js/api.js` solo pide un entero), `guardarCasa` guarda con `z` chico y recuerda el lugar en el celular.
- **En `casita()`** (`d3()`): cada calcomanía sigue teniendo su botón (toque, teclado, gestos) pero invisible; `seguir()` lo pone encima de su dibujo y `gestos()` copia la animación a la maqueta. Un dedo corre, dos acercan y corren, doble toque acerca.
- **Respaldo sin WebGL** (o `?casa3d=0`): `casita-quieta*.webp`, una foto de la misma maqueta (`herramientas/relieve/casita_quieta.js`), también en la tienda y las miniaturas. Si se cambia la casa, volver a generarla. Materiales: `herramientas/relieve/casita3d_texturas.py`.
- **`probar_album.js`** falla en 12 puntos desde antes: pide 70 % y 3 botones, reglas que ya cambiaron (65 % y 4).

## Las expresiones del osito (2-ene-2027, publicado)
Idea de la dueña: «normalmente está con la sonrisa 1, a veces sonríe más, también puede estar más sin sonreír, por ejemplo
mientras se está respondiendo una pregunta».
- `assets/vestidor/base.webp` NO se toca (es el osito de siempre, cara seria). Encima va solo la boca:
  `assets/muneco/osito-boca-{seria,suave,grande}.webp`, en 285,280–420,370 del lienzo de 700 × 1051.
- `js/muneco.js`: la suave va pintada en el cuerpo; seria y grande son dos capas que aparecen con opacity (`css/muneco.css`).
  Grande: saluda, celebra y de vez en cuando. Seria: `m.piensa()` (la ponen `Companero` y «montar» de actividades.js) y `escucha`.
  En el ejemplo y al equivocarse (`animo`): suave, para no regañar. Los gestos mandan sobre `piensa`.
- `js/relieve.js` (mapa): uniforms `seria` y `rie`; cambia solo cada tantos segundos. Ropero: `img.boca` en `.osito-vestido`.
- Sticker e ícono: con la sonrisa suave. Generadores en `herramientas/relieve/`: `sonrisa.py` → `bocas.py` → `caras.py` (sticker) e `icono.py`.

## Los amigos del bosque ORIGINALES (1-ene-2027, publicado)
La dueña mandó sus dibujos: «Estos son los amigos del bosque originales, quiero que los subas a la app reemplazando los otros» y, del osito, «quiero que esté feliz el osito, no serio». Sus archivos (`amigos.png`, la lámina con los siete, y `sticker-osito-saludando.jpg`) son suyos y NO están en este repo, que es público.
- **El osito NO cambió:** se probó el de `sticker-osito-saludando`, deformado para calzar en la silueta del vestidor, y se publicó unas horas el 1-ene. La dueña, 2-ene: «el osito quedó deforme, así que deja los amigos pero el osito regrésale al anterior». Volvieron su dibujo, su bufanda, su sticker y el ícono (del commit cefcb7e). **No volver a estirar un dibujo suyo para que le quede la ropa.** Los intentos quedaron en `herramientas/relieve/oso1.py` y `oso2.py`: no usarlos.
- **Los otros siete** (ciervo, conejo, ardilla, zorro, erizo, ratón y búho): `lamina1.py` los amplía y `amigos2.py` saca el sticker (`assets/arte/amigo-*.webp`), el muñeco (`assets/muneco/`: cuerpo, `-cabeza` y `-brazo`) y el relieve (`assets/relieve/`); después `vestir.py` escribe `animales.json` y `js/muneco-datos.js`. `arte.py --amigos` quedó bloqueado por lo mismo.
- **Gestos:** el conejo, el erizo, el ratón y el búho ya tienen la mano o el ala en alto y la agitan (`.saludando`, `agita`); el zorro y el osito la levantan; la ardilla y el ciervo no tienen brazo suelto (`.sin-brazo`): asienten y dan un brinquito.
- **El búho (10 días de amistad) y el ciervo (25) son nuevos** y el servidor todavía no los conoce: `VECINOS`, `todosLosAmigos()` y `misAmigos()` en `js/app.js` los suman solo para mostrarlos (mapa, chimenea, biblioteca, compañeros de práctica). **No se pegan en la casita ni reciben regalos:** el servidor rechazaría el guardado. PENDIENTE: agregarlos a los personajes del servidor (`Registro_Sprinkloud`) y a `PERSONAJES` de `js/api.js`, con los mismos días; entonces `VECINOS` se puede quitar.
- **En el mapa,** si el osito se para a la izquierda del botón, el zorro se va al prado (`ZORRO_LEJOS` en `js/relieve.js`), para que no lo tape.
- **Ícono:** el del 31-dic, con el osito de siempre. Los stickers de Navidad y de invierno siguen siendo los de antes.

## El mapa en relieve (31-dic-2026, publicado)
La dueña: «pensaba en el mapa principal de la app algo más inmersivo, como con relieve, los animalitos que respiran o hacen gestos». Aprobó la prueba («Quedó perfecto, haz upload»).
- **Archivos:** `js/relieve.js` (módulo, se baja solo cuando hace falta), `js/libs/three.module.min.js` (three.js 0.170, copiado aquí: la CSP no deja cargarlo de otro lado), `assets/relieve/` y el bloque «El mapa en relieve» de `css/acabado.css`. En `js/app.js`: `relievePuede`, `pedirRelieve`, `ponerRelieve` y lo que lleva `rel` dentro de `tapiz()`.
- **No cambia ninguna regla:** los botones del camino son los mismos (HTML); el relieve solo dice dónde caen (`rel.punto`). El dibujo quieto se ve primero y el relieve se funde encima cuando termina de bajar (unos 2,3 MB por estación), desde la portada.
- **Si el celular no puede,** queda el dibujo quieto con el osito de siempre: sin WebGL, ahorro de datos, menos de 3 GB de memoria, movimiento reducido, archivo que no carga, 3D que se corta, o demasiado lento (primero baja la nitidez; si ni así, se apaga y lo recuerda 14 días en `bosque-relieve-lento`). `?relieve=0` lo quita y `?relieve=1` lo deja fijo.
- **Batería:** 60 cuadros por segundo mientras algo se mueve, 30 en reposo y ninguno fuera del camino.
- **El osito** usa los dibujos de `assets/vestidor/`: lleva la ropa puesta y la manga se mueve con el brazo (`piezas()`). **Se para del lado del botón de hoy donde hay más espacio** (1-ene-2027, sin publicar; la dueña: «pon el osito del otro lado del botón donde hay más espacios y así no tapa nada»; del 31-dic al 1-ene iba siempre a la derecha).
  - **Cómo elige:** `pintar()` en `js/app.js` mide los dos lados: cuánto taparía de los botones cercanos (del anterior a tres adelante, con el radio un poco agrandado). Se queda con el que tapa menos, siempre dentro del tapiz (`xDe`).
  - **No salta de un lado a otro:** solo cambia si el otro lado es claramente mejor. El lado queda en `ladoOsito`, y la clase `.osito-izq` va en el tapiz.
  - **Del lado izquierdo se voltea** (`rel.osito(…, espejo)` y `talla()` en `js/relieve.js`), así saluda hacia afuera.
  - **La burbuja del saludo** (`.osito-dice`, en `css/acabado.css`) sale hacia afuera. `acomodarDice()` prueba 4 lugares; si ninguno queda libre, elige el que menos tapa o se sale (`cuanto()`), y si ese se sale por un costado, la corre hacia adentro lo justo (`style.translate`; la prueba en vivo lo encontró a 320 px en la lección 1). Se vuelve a acomodar cuando el relieve termina de asentarse (650 ms) y después de cada cambio de lado.
  - **Prueba:** `node herramientas/probar_osito_lado.js` (con el servidor local en 8020). Revisa 7 tamaños, de 320 a 1920, en las lecciones 1, 9 y 30: ni la burbuja ni el osito sobre un botón, la burbuja dentro de la pantalla, sin scroll lateral y sin errores. Abre un Chrome sin ventana por tamaño, con el 3D por software.
    - **1-ene-2027:** 21 de 21 bien. El osito queda a la izquierda en los celulares y a 1366, y a la derecha a 1024 y a 1920.
    - Comprobado también en el navegador visible a 390 y a 1366.
  - **El brazo que saluda** nace en el hombro, arriba, debajo de la bufanda, corto y grueso (la dueña lo corrigió dos veces: «corta más arriba el brazo»). Una prenda nueva dibujada sobre el mismo lienzo sirve sin tocar nada; si sobresale mucho de la silueta, volver a correr `vestir.py`.
- **Los otros cinco** (zorro, conejo, erizo, ardilla y ratón) están siempre en el mapa, aunque el alumno todavía no los tenga de visita en la casita. Dónde vive cada uno: `VIVEN` (px del mapa cuadrado). Tocarlos los hace saludar y suena su nota (`NOTA_AMIGO`).
- **Cómo se hizo:** `herramientas/relieve/` (`prof.py` profundidad, `sr.py` ampliar, `hacer.py` mapas y animales, `vestir.py` el osito). Los pesos de los modelos no están aquí. **Usar solo Depth Anything V2 «Small»** (Apache 2.0): las otras medidas no permiten uso comercial.
- **Falta:** probarlo en celulares de verdad.

## Acabado profesional (30-dic-2026, publicado el 31-dic-2026)
La dueña: «utiliza los skills para darle una apariencia profesional y una experiencia de usuario de alta calidad». Se revisaron todas las pantallas; las reglas del juego no cambiaron.
- **Archivos:** `js/iconos.js` y `css/acabado.css` (nuevos), `index.html` (sus dos líneas) y `js/app.js` (el precio en el botón de la tienda, la ropa dibujada en las pestañas del vestidor, la cuenta de medallas aparte y la pregunta centrada en la prueba de nivel).
- **Para agregar un ícono:** una línea en `FIGURAS` y su emoji en `DE`. Los libros y la hoja de práctica no se tocan (`NUNCA`).
- **Ojo en las pruebas:** `textContent` ya no trae el emoji. Se ajustaron `probar_toque.js` y `probar_camara.js`.
- **Probado:** 320×640, 360×740, 390×844, 1024×600 y 1366×768, en Navidad y en primavera, piano y violín; `probar_tapiz.js`, `probar_toque.js` y `revisar_cortes.js` sin errores ni hallazgos. Falta: un celular de verdad y el libro abierto (sus datos no están en el repo).

## La postura del violín: QUITADA el 27-dic-2026 (estuvo publicada el 26-dic)
**La dueña, 27-dic: «no me gusta cómo está quedando, quita la postura de todo, por hoy».** Salió del libro de violín (queda guardada como `POSTURA_GUARDADA` en `Libro_Sprinkloud/contenido/violin-lecciones.js`, sin usarse), del plan (`js/plan.js`: violín vuelve a 59 lecciones y empieza en «El pulso») y del sitio (`leccion.js` vuelve a `?vl=1-1` y `1-2`). El código de la práctica (`posturaTocar`, `posturaElegir`, `PUNTOS_POSTURA`, el CSS y `assets/postura/`) queda en la app sin usarse: ninguna lección pide `violin:postura`. `herramientas/probar_postura.js` ya no sirve mientras no vuelva. Lo de abajo es la historia.

### Cómo era (26-dic-2026)
La dueña: «quiero borrar la app de violín antigua completamente… lo que sí quiero rescatar es la postura del violín, esas imágenes y explicaciones están excelentes; quisiera sumarle como lección al libro de violín y como práctica a la app»; eligió la lección 1.
- **En el camino:** el plan de violín (`js/plan.js`, de `Libro_Sprinkloud`) empieza en la semana 0,5, «La postura» (`violin:postura`, propia, sin hoja). Violín tiene 60 lecciones; piano no cambió (61).
- **La práctica** (`js/actividades.js`, `posturaTocar` y `posturaElegir`; datos en `PUNTOS_POSTURA`, las mismas pistas del libro): 
  - ✋ «Toca dónde va»: la acuarela (`assets/postura/`, de la app vieja) y una pregunta («¿Dónde va el pulgar?»); se toca en el dibujo. Vale si el punto más cercano a donde tocó es el pedido (y a menos de 22 % del alto). Sale ✓ en el lugar y, si falló, ✕ donde tocó, con la pista debajo. Ejemplo del osito primero y corrección como las demás.
  - 🎻 «¿Cómo va?» (`rondaElegir`, sin ejemplo): la pregunta con la acuarela chica y 4 respuestas cortas (sin dos parecidas); al responder, el punto se marca.
  - El 4.º botón de la lección es la de ritmo (nivel de la lección 1: negras). El repaso de lecciones posteriores puede sacar la postura.
- **Correcciones de la dueña (27-dic-2026, sin subir):** la hombrera («es elemental usar hombrera»), el pulgar del arco doblado en su nudo y nunca hundido, medio y anular en el ojo del talón, el índice recostado (los demás dedos se recuestan con él), el meñique doblado sobre la vara, nunca estirado, y «talón» en vez de «nuez». Están en `PUNTOS_POSTURA` y en el libro (`diagramas.html`, `violin-lecciones.js`). **La práctica «Toca dónde va» no le sirvió** («dice dónde está el codo y en la imagen le das al codo… no tiene lógica»): se le propusieron otras formas y falta que elija. Además: la acuarela del violinista no muestra hombrera, y la de la mano del arco de cerca (`arco-cerca`) parece estar al revés (el dedo corto queda hacia la punta del arco).
- **Empezar por la postura:** en el servidor, `yaPaso_` ya no da por sabida una lección antes de la 1 si el alumno empieza en la 1; la prueba de nivel que deja en la etapa 1 empieza en la primera lección del libro (`nivelJuego_`), y cambiar de instrumento desde la primera lección de un libro lleva a la primera del otro (`instrumentoJuego_`). Lo mismo en el modo de prueba (`js/api.js`). Quien ya iba más adelante no vuelve atrás.
- **Pruebas:** `node herramientas/correr_revision.js herramientas/probar_postura.js 390x844` (y 320x640): un alumno de violín nuevo empieza en «Lección 1: La postura»; un toque lejos sale ✕ y vuelve en la corrección; tocando bien saca 91 % (un error) y enciende el primer botón; sin desborde. `probar_violin.js` (la postura no es del mástil), `juego_test.js` 200/200.

## 4 botones por lección: la práctica de ritmo, los colores y el 65 % (26-dic-2026, publicado)
La dueña: «habrá 4 botones esponjosos antes de pasar a la siguiente lección. La práctica será de ritmo… con el tap en la pantalla o la barra espaciadora… los ejercicios serán progresivos… cuando ya sepa todas las figuras, ritmos más complejos (el acompañamiento de “Si antes te hubiera conocido”, jazz, blues, ragtime, tiempos partidos, síncopas…), ritmos que se usan para aprender percusión… para las notas largas, decirle que tiene que mantener presionado». Y: «no quiero que aparezca la estrella sino que se mantenga la figurita del botón; con más del 90 % dorado, 75 % plata, 65 % verde (con 65 % pasa de nivel desde ahora) y 100 % morado».
- **Reglas:** `PRACTICAS = 4` y `PARA_PASAR = .65` en `js/api.js`, `PCT_PASAR = 65` en `js/app.js`, `PRACTICAS_PARA_PASAR = 4` y `PARA_PASAR = 0.65` en el servidor (`juego_test.js` comprueba que coincidan). La actividad nueva se llama `toque` (`ACTIVIDADES_JUEGO`).
- **Qué abre cada botón:** `tocar(i)` llama `practicar_(semana, p.k)`. El 4.º (`RITMO_BOTON = 3`, `estado.boton === 3` en `Actividades.plan`) es la práctica de ritmo (`window.Toque.plan`); los otros, la práctica de siempre. Sin botón (el «Practicar» de la barra, «Siguiente lección»), el de hoy. `bosque-hoy` guarda también `boton`.
- **Los colores** (`colorNota` en `js/app.js`; tokens `--logro-*` y `.puff.logro-oro|plata|morado` en `css/app.css`): 100 % morado, 90 % o más dorado (con brillo de metal), 75 % plateado, 65 % verde. Sin nota guardada (lo logrado antes del 26-dic), verde. La figurita se queda: el número de la lección en el 1.º, ♪ en el 2.º y el 3.º, 🥁 en el 4.º (`caraBoton`). La pantalla final pinta los botoncitos igual (`avanceTxt(a, semana)`).
- **La nota de cada botón** (servidor `notaBoton_`/`botonDe_`, y lo mismo en `js/api.js`): `Extras.botones = {"<semana>": [p1, p2, p3, p4]}`, la mejor. La app manda `boton` con cada actividad. Tocar un botón ya encendido de la lección de hoy es un repaso: mejora su nota y no enciende otro. El repaso de una lección pasada (con 65 % o más) también sube su color. El estado trae `juego.botones`; `importarLocal_` las pasa al guardar con Google.
- **La práctica de ritmo** (`js/toque.js`, `window.Toque`): tres actividades `toque`: 👏 calentamiento (2 ejercicios, lo de lecciones anteriores), 🥁 la lección (3) y 🎷 el desafío (2).
  - Cada ejercicio: el osito lo toca («Escucha 👂», cada nota se marca en ocre), la cuenta del metrónomo (desde el 27-dic-2026, un compás entero, como dice la fracción que va al principio del ritmo, `.toque-compas`: 3/4 cuenta 1 2 3, 4/4 1 2 3 4, y los de 2 pulsos —2/4, 2/2, 6/8— 1 2 1 2; la dueña: «que apareciera la fracción en el principio… así ya se sabrá de antemano cuál va a ser el conteo inicial». Del 26 al 27-dic contaba siempre 1, 2, 3, 4. Prueba: `SEMANA=13 node herramientas/correr_revision.js herramientas/probar_compas.js 390x844`, también con 30 y 45) y «¡Ahora tú! 🥁»: un toque por nota con la pantalla, el tambor, el clic o cualquier tecla. Las notas de 2 pulsos o más (blanca, blanca con puntillo, redonda) se **mantienen presionadas**: llevan una barrita que se llena mientras se mantiene, y arriba sale «✋ Las notas largas: mantén presionado». Al final cada nota queda verde o roja.
  - **El tambor del pulso en el repaso (27-dic-2026):** la práctica normal (no la de ritmo) termina con el repaso de una lección anterior al azar. Si salía la lección 1, era el pulso con el tambor; la dueña lo vio en la etapa 4: «innecesario; en la etapa 1 sí está bien». Se le explicó que sale solo de vez en cuando (el repaso es al azar) y respondió: «está bien que aparezca de vez en cuando». No cambió nada.
  - **Calificación:** una nota vale si hubo un toque a menos de `margen` (0,28 s en la lección 1; 0,22 hasta la 10; 0,19 hasta la 18; 0,17 después; nunca más de la mitad de la distancia entre dos notas), contando el retraso del parlante. Una larga soltada antes del 70 % de su duración no vale («Mantén presionado en las notas largas ✋»). Los toques de más restan desde el segundo. Con menos de 65 % se repite una vez (no cuenta). Cuenta el primer intento; hasta 60 por actividad (el tope del servidor). La lección 1 nunca baja del 70 %, como el pulso.
  - **Velocidad:** todos los tempos van ×0,93 (`LENTO`; la dueña: «bajarle solo un poquito la velocidad, pero muy poquito»).
  - **Progresión** (`nivel(s)`, por lección de la guía, igual en piano y violín): 1 negras (cada ejercicio un poco más rápido), 2 + ti-ti, 3 + silencio, 11 + blanca y redonda, 12 a 14 en 2/4, 3/4 y 4/4, 15 + blanca con puntillo y ta-i ti, 16 + semicorcheas, 17 + ta di-mi y ta-ka di, 18 + síncopa (ta di di) y contratiempo (sh di); desde la 19, todas, cada lección un poco más rápido; desde la 45, también el 6/8. Lo nuevo de la lección sale en sus ejercicios.
  - **El desafío desde la 19** (`ESTILOS`, cada uno desde su lección, con más probabilidad los 3 más nuevos): marcha, bolero, rock, bachata, vals criollo, **cumbia como el acompañamiento de «Si antes te hubiera conocido»** (el bajo en el pulso y el acorde a contratiempo, como `acordes:cumbia` de `Partituras_Sprinkloud`), redoble de tambor, contratiempo, habanera, síncopa, charleston, tresillo cubano, reguetón, pasillo, clave 3-2 y 2-3, **swing** y **blues shuffle** (las corcheas largo-corto, 2/3 y 1/3), bossa nova, **tiempo partido** (2/2), sanjuanito, **ragtime**, funk, cinquillo, cumbia rápida y, desde la 45, tresillos, huapango, son jarocho y joropo (6/8). El nombre va en una etiqueta sobre el ritmo.
  - **Figuras propias** (además de las del motor de ritmo): `sinc` (corchea-negra-corchea, «ta di di») y `leey` (negra con puntillo y corchea, «ta-i ti»).
  - Mantener presionado en el celular: la zona no selecciona texto ni abre menú (`.toque-activo`).
- **Lección 5, «Escribe la melodía»** (la dueña: «empieza en mi, se queda, sube y baja; puse mi mi fa mi y me dijo que era sol… si dice que sube, lo coherente es fa»): parche de `copiar_motores.py` en `motores/hoja.js`: con sol y mi, la melodía dice «salta arriba» y «salta abajo». Y en las preguntas sueltas, hasta la lección 9 las fichas de notas que sobran son solo las que ya conoce (`SABE_NOTAS`; en la 5, sol y mi): antes salían fa o la. Desde el 27-dic-2026 el sitio (`hojas.html`) y el libro 1 de piano (`etapa1.js`) también dicen «salta», y el parche de `copiar_motores.py` se quitó (ya viene así del sitio).
- **Pruebas:**
  - `node herramientas/probar_toque_datos.js`: 10 500 ejercicios de las 60 lecciones; cada compás lleno, solo figuras ya enseñadas, el 6/8 desde la 45, los 29 estilos válidos, el swing 2/3 + 1/3.
  - `node herramientas/correr_revision.js herramientas/probar_toque.js 390x844` (`SEMANA=33` swing, `SEMANA=45` 6/8; `SOLO1=1` sin la segunda parte): el camino sin ★ y con 4 botones por lección; un alumno que toca con cada marca saca 100 %, pasa y su 4.º botón queda morado; uno que no toca no pasa; la lección 5 dice «salta».
  - Demo: `?demo=1&semana=12&practicas=3&notas=100,92,80&colores=1` (las notas de esos botones y colores en las lecciones pasadas).
  - Servidor: `juego_test.js` (4 prácticas con 65 %, las notas, el repaso que mejora el color, valores raros), `avisos_test.js`.

## Seguridad (26-dic-2026, revisión antes de la campaña; publicado)
La dueña: «no quiero llevarme sorpresas de que alguien me hackeó y se apropie de la app… blinda completamente la app… en el código fuente, en GitHub, en los repositorios… haz todo lo que esté de nuestro lado». Se revisó todo (app, servidor, Vercel, git y GitHub público). Lo que ya estaba bien: claves de alumno de ~150 bits al azar; el servidor calcula precios, malvaviscos y avance, con topes, y una clave no toca datos de otro; los textos van a la hoja como texto (sin fórmulas); ningún secreto en la historia de git; los 3 scripts del CDN con su huella (SRI); los libros solo salen con la clave.
- **Lo que se arregló:**
  - el servidor limita los pedidos por minuto (`demasiados_`, ver `Registro_Sprinkloud/CLAUDE.md`), para que nadie lo trabe ni gaste la cuota de Google;
  - los avisos solo van a los servicios de avisos de los navegadores;
  - la CSP de `index.html` permite del CDN solo los 3 archivos exactos (antes, todo jsDelivr), suma `form-action 'self'` y `upgrade-insecure-requests`, y a otros sitios solo va el origen, nunca la dirección con la clave (`referrer strict-origin-when-cross-origin`; `no-referrer` puede romper el botón de Google);
  - `js/config.js`: si alguien mete el bosque dentro de otra página (iframe), no se muestra;
  - `.gitignore` cubre `.clasp.json`, `.env*`, `*.keystore`, `*.jks`, `.firma.json` y `Keila y Claude.txt` (también `.env*` y `.vercel/` en el sitio).
- **Lo que tiene que hacer la dueña** (es de su cuenta; Claude no entra a sus cuentas): verificación en dos pasos en GitHub, Google, Vercel y Google Play; proteger la rama `main` (sin force-push ni borrado); activar «Secret scanning» y «Push protection»; revisar colaboradores, claves de despliegue, webhooks y apps de GitHub; borrar la hoja de Google de la app vieja de violín (su servidor ya se apagó el 26-dic-2026); en Vercel, marcar `PLAY_CUENTA`, `AVISOS_SECRETO` y `VAPID_PRIVADA` como «Sensitive».
- **Lo que queda abierto** (decisiones de la dueña y detalles que no se publican, porque este repositorio es público): en `Registro_Sprinkloud/CLAUDE.md`, «Seguridad del bosque: lo que queda abierto».
- **Este repositorio es público** (GitHub Pages gratis lo exige): nunca escribir aquí claves, datos de alumnos ni cómo aprovechar un hueco. `_config.yml` deja fuera de la página publicada `CLAUDE.md`, `DESIGN.md`, `plan-escenarios.md`, `prendas.json`, `herramientas/` y `servidor-local.js` (antes se leían en https://sprinkloud.github.io/sprinkloud/CLAUDE.md); en GitHub siguen a la vista.

## El tapiz del bosque: 3 botones por lección (22 y 23-dic-2026, publicado el 23-dic; 4 desde el 26-dic)
La dueña: «haremos 3 botones esponjosos por lección en lugar de solo 1, así el alumno interiorizará cada lección antes de pasar a la siguiente sin sentir que está estancado… me gustaría que el mapa fuera como un tapiz de bosque de pino con un pequeñito camino hacia el horizonte donde los botones esponjosos van dibujando el caminito… los botones se van deslizando hacia adelante para avanzar a la siguiente, así parecerá que nos movemos en un bosque».
- **Reglas:** cada práctica con 70 % o más enciende un botón; con el tercero se pasa (`PRACTICAS = 3` en `js/api.js`, igual que `PRACTICAS_PARA_PASAR` del servidor). Pueden ser el mismo día. Vale para todos, también la versión libre.
- **El dibujo** (`tapiz()` en `js/app.js`, bloque «El tapiz del bosque» en `css/app.css`): el fondo quieto (cielo del color de la etapa, dos filas de colinas con pinitos, el suelo y el caminito) y encima la cinta de botones, pinos y hongos en perspectiva (`proy(d)`: cada paso más lejos es `R_TAPIZ` = 0,74 más chico). Solo están en el DOM los cercanos. Una trama de hilos y una costura de puntadas le dan el aire de tapiz. En Navidad, pinos con nieve y un gorrito de nieve en cada botón. En pantallas anchas (más de 420 px) hay una segunda fila de pinos.
- **Los dibujos de la dueña (23-dic-2026; ella: «las ilustraciones se ven demasiado sencillas»).** `assets/tapiz/`:
  - `sendero-nieve` (con `NAVIDAD`) y `sendero-sol` (el resto del año), en 960 y 1536 px de ancho;
  - `pino` (240 y 480 px), su pino verde.
  - `ESCENAS_TAPIZ` en `js/app.js`: cada escena trae su tamaño y `camino`, el centro del sendero del dibujo como pares [y %, x %] de abajo hacia el horizonte, trazados a ojo.
  - `medir()`: el dibujo cubre el tapiz (`geo.esc`: lugar, tamaño y `medio`, el medio ancho del sendero) y el horizonte (`geo.hy`) sale del último punto del camino.
  - `proy(d)`: la y es la de siempre (`R_TAPIZ`) y la x sale de `centroCamino`, así los botones siguen el sendero pintado.
  - Al costado van solo sus pinos (`crearPinoPintado`), sin la segunda fila ni los hongos. La trama queda a .28.
  - El nombre de la etapa va en una etiqueta de papel (`.tapiz.con-escena .tapiz-cabeza h2`), más chica a 360 px o menos.
  - **Primavera e invierno (23-dic-2026, tarde;** la dueña: «el tapiz que ahora usamos… no me gusta porque las imágenes no van con nuestro estilo»): `sendero-primavera` (el resto del año) y `sendero-invierno` (con `NAVIDAD`), acuarelas suaves de 864 × 1152 (una sola medida, `anchos: [864]`) con el mismo sendero, así comparten el `camino`. Con ellas, los pinos son `pino-suave` (su pino con la mitad de color y un poco más oscuro, hecho con PIL; `pino` en la escena). Las de la mañana (`nieve`, `sol`) siguen en `ESCENAS_TAPIZ` para compararlas: `?escena=nieve` o `?escena=sol`.
  - **El mapa B (23-dic-2026, noche;** la dueña pidió un tapiz «estilo watercolor, pintado a mano, cozy classic book, super cute» con un mapa vertical como el de un video; de las dos de Gemini eligió el B: «pon el B para no complicarnos»). Ahora es la escena de siempre: `mapa` (`assets/tapiz/mapa-primavera.webp`) y, con `NAVIDAD`, `mapa-invierno` (el mismo B con nieve, editado por Gemini: comparte el sendero). Las dos miden 756 × 1344 y usan `CAMINO_MAPA` (30 puntos trazados a ojo sobre una cuadrícula, del puente al horizonte). Las de antes (senderos de nieve, sol, primavera e invierno, y sus pinos `pino` y `pino-suave`) **se borraron el 28-dic-2026** (la dueña: «bórralo de una vez»), junto con `crearPinoPintado` y `.pino-pintado`: el mapa ya trae sus árboles.
    - **Solo queda el mapa B en primavera (28-dic-2026;** la dueña: «esa es una imagen descartada… borra las otras para que no tengas estas confusiones»): se borraron `sendero-primavera.webp` (y su escena `primavera`), las versiones A y A2 del mapa en `Libro_Sprinkloud` (gemini, recortadas, ligeras, uniformes y descartados) y las capturas viejas de `.playwright-mcp/primavera-*.png`. En `etapa28.txt`, las líneas de A y A2 quedaron comentadas para que la tarea de Gemini no las vuelva a pedir. **La primavera aprobada es `mapa-primavera` (y `mapa-ancho-primavera` en las pantallas anchas).**
    - `sinPinos: true`: el mapa ya trae sus árboles, así que no se ponen pinos al costado.
    - `centro: 0.5`: el dibujo se centra a lo ancho. El dibujo es `img.tapiz-dibujo`.
    - **El mapa cuadrado para pantallas anchas (23-dic-2026, noche;** la dueña: «pide la imagen a Gemini de otro tamaño para que calce bien en computadora y no tengas que hacer esa parte difuminada, porque queda feo»): `mapa-ancho-primavera` y `mapa-ancho-invierno` (1024 × 1024), el mismo mapa B con los costados pintados por Gemini (`@ampliar` en `Libro_Sprinkloud`). Cada escena trae `ancha` (`MAPA_ANCHO`): se usa cuando el tapiz mide W/H > 0,75; si no, el mapa alto. Su `camino` sale de `CAMINO_MAPA` con `caminoAncho` (el mapa alto está en x = 294 de un cuadrado de 1344, comprobado: desfase 0). Si el cuadrado no carga, vuelve al alto (`sinAncha`).
    - `medir()`: el dibujo siempre cubre el tapiz (sin borroso ni máscara; se borraron `.angosta` e `img.tapiz-relleno`). Si el horizonte quedaría debajo de las fichas de arriba, el dibujo baja hasta dejarlo a `arr × 0,85`.
    - En 1920 × 1080 la columna de la app mide 760 px y el tapiz queda más alto que ancho: va el mapa alto. En 1024 × 600, 1280 × 720 y 1366 × 768, el cuadrado.
    - Probado a 320×640, 390×844, 768×1024, 1024×600, 1280×720, 1366×768 y 1920×1080, en primavera y en Navidad: el dibujo cubre el tapiz, ningún botón bajo la barra, sin desborde y sin errores.
  - **Los botones dentro del tapiz (23-dic-2026, noche;** la dueña: «que todos los botones estén dentro del tapiz para que no parezca algo sobrepuesto, sino que todo se vea muy profesional y con buen terminado»):
    - Arriba (`.tapiz-arriba`) van las fichas (racha, malvaviscos, música) y la etapa con ◀ ▶. Abajo (`.tapiz-abajo`) van los 5 botones y «Reportar un error». `camino()` los pasa a `tapiz(saludo, barra, abajo)`.
    - Los dos llevan la clase `.tapiz-hud`: z-index 5, por debajo de la costura. Cada uno tiene un velo de papel (`::before`, con `color-mix` de `--paper`), así la acuarela se funde como en el borde de una lámina.
    - En la computadora, la barra de abajo mide 540 px como máximo. El tapiz llena la pantalla del camino (el padding de `#camino` es de 8 px). El cuadro para fijar la app sigue arriba, fuera del tapiz.
    - `medir()` resta las dos barras: `D`, `by` (el botón de adelante queda sobre la barra de abajo) y, con el mapa, el tope de `k` (el horizonte queda debajo de las fichas). `--abajo` sube el botón del osito que vuelve al de hoy. Arrastrar no empieza sobre un botón de las barras (`.tapiz-hud button`).
    - Probado a 320, 390, 1024, 1280, 1366 y 1920, en primavera y en Navidad: ningún botón del camino queda debajo de la barra, nada se sale ni desborda, no hay errores, y `probar_tapiz.js` pasa.
  - **El osito saluda (23-dic-2026;** la dueña: «el osito puede decir hola…»): al entrar al camino, el osito del tapiz dice el saludo de antes («¡Hola, Lena!», «¡Ya practicaste hoy! 🌙», sin energía, fin de la guía) en una burbujita (`.osito-dice`, `decir()` en `tapiz(saludo)`). Sale en 200 ms y se va a los 4,2 s; con movimiento reducido, solo se desvanece. No sale cuando el bosque da el paso al volver de una práctica.
  - **Sin el cuadro de arriba (23-dic-2026;** la dueña: «quita el cuadro de arriba donde sale el osito, para que el mapa ocupe todo el espacio y así los círculos esponjosos no quedan tan apretados»). Se fueron `.heroe` (la ilustración con la burbuja del saludo y la guirnalda de Navidad), `GUIRNALDA` y las luciérnagas. El tapiz llena el alto.
  - **Separación de los botones:** `geo.R` (en `medir()`) reemplaza al 0,74 fijo con la escena pintada. Es lo que se achica cada paso, elegido para que entre dos botones quede un cuarto de botón libre: (1 − R)·L ≥ 1,25·D·(1 + R)/2, con L = `by − hy`. Va de 0,6 a 0,74 (`R_TAPIZ`, el tope). Sin escena sigue en 0,74.
  - **Pinos altos (23-dic-2026;** la dueña: «del tamaño casi de los del dibujo, altos, para que se vea más natural»): `anchoPino` = D × (2,4 a 3,4), antes 1,35 a 2,1. Los pinos (`solido` en `ubicar`) van en una capa más baja (`zIndex` 1000 − d·100) que los botones y el osito (3000 − d·100), así un pino de adelante nunca tapa un botón.
  - **Si el dibujo no carga** (`sinEscena`), vuelve el tapiz dibujado en SVG (`dibujoFondo()`), con los pinos y hongos de antes.
  - Para cambiar de dibujo: trazar su `camino` de nuevo, mirando los botones encima.
  - **Las pantallas que no se ven quedan con `visibility: hidden`** al terminar su fundido (`.pantalla` en `css/app.css`). Antes solo quedaban transparentes y el navegador seguía pintando el tapiz detrás de la práctica. Con la acuarela, Chrome se cerraba por falta de memoria a la mitad de la segunda práctica de `probar_tapiz.js`: sin los dibujos la prueba pasaba, y con este arreglo pasa con los dibujos.
- **El color de la app es verde musgo claro** (23-dic-2026, la dueña: «más verdoso, porque la temática es un bosque»): `--paper` #E8EED8 y los demás tokens en `css/app.css` y `DESIGN.md`; también `theme-color` (`index.html`), `manifest.json` y el fondo de las tarjetas de `js/compartir.js`.
- **Botones:** `hecho` (★, repaso), `actual` (el de hoy, con el halo que late), `pendiente` (los que faltan de la lección de hoy: al tocarlos se mueven un poquito, sin palabras), `futura` (🔒 y el aviso de siempre) y `premium` (versión libre después de la etapa 3: los planes). El osito camina a la izquierda del de hoy.
- **Moverse:** arrastrar hacia abajo avanza (el tapiz se jala hacia uno) y al soltar se acomoda en un botón (280 ms); también la rueda y las flechas ↑ ↓. ◀ ▶ saltan de etapa. Si el alumno se alejó, aparece la cara del osito abajo a la derecha para volver a su botón.
- **Al volver de lograr una práctica:** la estrella del botón logrado salta (`.recien`) y el bosque da el paso hasta el siguiente (600 ms por botón, `CURVA_PASO`) con el osito caminando. Arrastrar o la rueda lo cortan (`parar()`). Con movimiento reducido, todo de una vez.
- **La pantalla del final** dice cuántas lleva («⭐ ¡100 %! Llevas 2 de 3 prácticas. ¡Una más y pasas!» o «Lección lograda») con los 3 botoncitos (`.botones-avance`).
- **La medalla no tapa la práctica siguiente (23-dic-2026):** la pantalla final muestra la medalla o el amigo nuevo a los 2,2 s; con 3 botones, el alumno vuelve y toca el siguiente enseguida, y el cajón se abría encima del ejercicio (la prueba de violín se quedaba trabada en «¡Ahora tú!»). `premiosLuego` lo guarda en `premiosEnEspera` si ya está en la práctica, y `ir()` lo muestra al salir de ella (la pantalla final lo junta con los suyos).
- **Prueba:** `?demo=1&semana=5&practicas=1` empieza la lección con 1 botón logrado (0 a 2). `node herramientas/correr_revision.js herramientas/probar_tapiz.js 390x844` hace dos prácticas perfectas y revisa el camino (`INS=violin`, `PRACTICAS=2 VUELTAS=1` para el paso a la lección siguiente).
- Probado en el navegador a 320×640, 390×844, 1024×600, 1280×720, 1366×768 y 1920×1080, sin desbordes ni errores; `revisar_cortes.js` piano y violín a 320×640 sin hallazgos.

## Intervalos con 4 opciones y el título que abre el libro (25-dic-2026, publicado)
- **Intervalos de oído** (la dueña, en la etapa 4: «me aparecen todos los intervalos de opciones… solo necesitamos algunas opciones más aparte de la correcta»): en `oido()` de `js/actividades.js`, cuando un ejercicio trae más de 4 opciones (la lección 29, «todos»: 12) quedan la correcta y 3 más al azar (con `o.rnd`, la misma semilla del día), en su orden. Vale para el ejemplo y las preguntas. El motor del sitio (`js/motores/oido.js`) no cambió.
- **El título de la etapa en el camino es un botón** (`.tapiz-titulo` en `tapiz()`; la dueña: «cuando el usuario presione ahí abra directo el libro y la lección»): abre el libro de esa etapa en la lección que se está mirando en el camino (`abrirLibro(b, null, semana, alCerrar)`: `semana` elige la primera hoja de esa lección; `alCerrar` vuelve al camino). Si el libro está cerrado, hace lo mismo que el lomo de la biblioteca (Amazon, guardar el progreso o «Se abre cuando llegues…»). Se ve igual que antes y se hunde al tocarlo.
- **Prueba:** `node herramientas/correr_revision.js herramientas/probar_titulo_y_opciones.js 390x844`: la etapa 4 abre el libro 4 en «Intervalos 3» (lección 2, hoja 5 de 26), al cerrar vuelve al camino, y la lección 29 de violín muestra 4 opciones en cada pregunta. Sin errores.

## Violín en el bosque (22 y 23-dic-2026, publicado el 23-dic)
La dueña: «ya que tenemos los libros de violín listos y terminados crea la app de violín en el bosque, para que los alumnos de violín entren al bosque con instrumento violín».
- Cada alumno entra con su instrumento: su libro, su camino (`window.Plan.violin`, 59 lecciones; piano 61) y sus prácticas (las de violín, en el mástil, con sonido de violín). Ver `herramientas/probar_violin.js`.
- **La versión libre pregunta primero «¿Qué instrumento tocas?»** (`elegirInstrumento`, dos cartas con el piano y el atril con el violín) y después va a la prueba de nivel. En la Biblioteca, «Mi instrumento» deja cambiarlo (el camino empieza de nuevo en la misma lección del otro libro). Un alumno del club tiene siempre el de sus clases.
- **Textos que siguen al instrumento** (`insActual`, `conN`): las lecciones del plan completo (61 o 59), 🎹 o 🎻 en «Clases en vivo», y en violín no se ofrecen los libros de Amazon (allí está solo la serie de piano): el libro dice «con el plan completo».

## El camino
**Tocar una piedra lleva directo a la lección** (pedido de la dueña, 29-oct; antes solo mostraba el nombre y había que buscar «Practicar»):
- la de hoy abre la práctica;
- una pasada abre una práctica de repaso de esa lección (`practicar_(semana)`);
- las futuras muestran el candado.
- **Sin recuadro de foco al tocar:** el navegador dibujaba un cuadro grande alrededor de la piedra, el osito y el halo. Ahora `.parada:focus` no lleva outline, y con teclado (`:focus-visible`) se ve un aro dorado solo en la piedra.

## Intervalos de la hoja con sostenidos y bemoles, y 4 fichas por casilla (25-dic-2026, publicado)
La dueña: «en los intervalos usa bemoles y sostenidos también, tanto en piano y violín». Mandó la captura de «Nombra el intervalo», con 17 fichas a la vez.
- **Sostenidos y bemoles** (parche de `copiar_motores.py` en `motores/hoja.js`; el sitio no cambió):
  - En «Nombra el intervalo» y «Escribe la nota de arriba», la nota de abajo puede ser Do♯, Re♭, Mi♭, Fa♯, Sol♯, La♭ o Si♭ (`notaBase`, 45 %).
  - La nota de arriba sigue saliendo de `arriba()` (letras y semitonos), y se descarta si necesitaría doble alteración. Por eso, en «Nombra el intervalo», la nota de abajo queda alterada en un 14 % de las preguntas.
- **Menos fichas** (`js/actividades.js`, la hoja en preguntas sueltas):
  - En una pregunta con casillas de distinto tipo (cuántas notas, cuántos semitonos, el nombre), salen solo las 4 opciones de la casilla que toca. Al llenarla, salen las de la siguiente, y ↩ vuelve a la anterior (`porCasilla`, `q.opsPaso`).
  - Una lista larga (los 12 intervalos) deja la buena y 3 más (`opcionesDe` con `rnd`).
  - Las series (completar una escala) siguen con su montón de fichas.
- **Pruebas:** `herramientas/probar_intervalos_hoja.js`, con 40 hojas de las lecciones 27 a 29, en piano y en violín:
  - las casillas de «Nombra el intervalo» son coherentes con el nombre (0 incoherentes);
  - las notas de arriba coinciden con un cálculo aparte (0 mal);
  - hay notas de abajo alteradas;
  - en la práctica, cada casilla muestra 4 fichas como máximo.

## El oído del osito con Whisper y las notas de la lectura por lección (25-dic-2026, publicado)
La dueña: «la lectura de voz de la app definitivamente no sirve… usemos whisper»; «lo que suena es sílabas sin sentido… se debería separar de dos en dos las letras y si tiene un mínimo de parecido a la original pasa»; «casi siempre me sale la clave de sol y no tiene líneas adicionales, tampoco me aparece la clave de fa… en coherencia de lo que se ha enseñado por lecciones… en las lecciones de violín no hay clave de fa».
- **Whisper reemplaza a Vosk** (`js/voz.js`, misma cara de SpeechRecognition: `window.BosqueReconocedor`, y misma API `Voz.preparar/soportado/listo`):
  - Es Whisper «tiny» con transformers.js 3.5.1 y ONNX Runtime Web. Los archivos están en `assets/voz/whisper/`, unos 85 MB (ver `assets/voz/LEEME.txt`). Se borraron `vosk.js` y el modelo de Vosk.
  - **El codificador va completo** (`encoder_model.onnx`, fp32). Con el comprimido, Whisper entendía «¿Vale?» o «solo solo solo…».
  - **El cargador de ONNX va como `.js`**, no como `.mjs`: un servidor que no conoce `.mjs` lo entrega mal y el navegador no lo importa. Por eso `wasmPaths` lleva `{mjs, wasm}`.
  - **Cómo escucha:** graba sin filtros mientras el alumno lee y, al parar, Whisper oye la grabación entera (`language: 'spanish'`) y avisa una vez con el texto.
  - **Juntar los pedazos con voz** quitando los silencios se probó y empeoraba el resultado: se dejó la grabación tal cual.
- **La calificación** (parches de `copiar_motores.py` en `motores/lectura.js`; el sitio no cambió):
  - `silabas()` ya partía lo oído en sílabas.
  - `parecido()` ahora da por buena una sílaba si se parece a la nota (la vocal o la consonante, `puntaje`) y no se parece más a otra nota. «so» o «lo» valen por Do; «la» por Fa no, ni «si» por Sol.
  - Re ya no tiene la l en su grupo: Whisper escribe «le» por «la».
  - `evaluar` espera hasta 35 s a Whisper; antes eran 2,5 s.
- **Qué notas salen** (`poolLectura` en `js/actividades.js`, acumulado por lección). Antes, desde la 24 el piano usaba la lista general y ganaba siempre la clave de sol, sin líneas adicionales.

  | Lección | Piano | Violín (solo clave de sol) |
  |---|---|---|
  | 8 | Mi, Sol y La | Mi, Sol y La |
  | 9 | Do, Re, Mi, Sol y La | Do, Re, Mi, Sol y La |
  | 10 a 19 | la escala de Do | la escala de Do |
  | 20 | clave de fa, sus líneas | más la cuerda Sol |
  | 21 | clave de fa entera | más la cuerda Mi (hasta La5) |
  | 22 | clave de sol con líneas adicionales, de La3 a Si5 | igual que la 21 |
  | 23 | clave de fa con líneas adicionales, de Fa2 a Mi4 | más Si5 |
  | 24 en adelante | cada lectura en clave de sol o de fa al azar, con todo lo anterior | toda la primera posición, de Sol3 a Si5 |
- **Pruebas:**
  - `herramientas/probar_lectura_whisper.js` (con `correr_revision.js`): las claves y notas por lección, y la calificación de frases como las de Whisper.
  - `node herramientas/probar_oido_whisper.js <wav>`: el oído de punta a punta con el micrófono falso. «Sol, mi, le, do, re, fa, si, sol.» dio 8 de 8 con la regla nueva. Prepararse tomó 1,9 s y escuchar 1,8 s en la computadora.
  - `node herramientas/probar_lectura_app.js <wav> 24 piano`: la lectura dentro de una práctica. Escuchó y dio «N de 8 · otra vez», sin errores.
  - Las notas extremas (Fa2 y Mi4 en clave de fa; La3 y Si5 en clave de sol) se dibujan con sus líneas adicionales, sin cortarse.
- **Falta:** probarlo con la voz real de la dueña y ver cuánto tarda Whisper en un celular.

## El oído del osito: lectura en voz alta con Vosk (`js/voz.js`, 29-oct; reemplazado por Whisper el 25-dic-2026)
- **Por qué:** el reconocimiento de voz del navegador está hecho para frases y se pierde con sílabas sueltas. Con un audio de prueba entendió 4 de 9; Vosk entendió 9 de 9.
- **Qué se usa:**
  - vosk-browser 0.0.8 (Apache-2.0, `assets/voz/vosk.js`);
  - el modelo vosk-model-small-es-0.42 (Apache-2.0, `assets/voz/modelo-es.tar.gz`, 40 MB);
  - una lista cerrada de palabras: do, re, mi, fa, sol, la, si.
- **Cómo carga:**
  - `Voz.preparar(progreso)` baja el modelo contando el avance, con una barra «Preparando el oído del osito…». Así queda en la caché del navegador, y luego `Vosk.createModel(URL)` lo abre.
  - Empieza a bajarse en cuanto arranca una práctica que tiene lectura en voz alta.
  - Tiene límites de tiempo: si no se prepara, la actividad se salta con un mensaje amable y la práctica sigue.
- **Cómo escucha:** `window.BosqueReconocedor` imita a SpeechRecognition, y `motores/lectura.js` lo usa primero (`copiar_motores.py` lo parcha).
- **Ojo con la CSP:** necesita `'wasm-unsafe-eval'` y `'unsafe-eval'` en `script-src`, porque el worker de Vosk usa `new Function`. Sin `'unsafe-eval'` se quedaba colgado sin avisar. También necesita `blob:` en `connect-src` y en `worker-src`.
- **Lo probado:**
  - el modelo dentro de la app, con un audio de la voz de Windows (`prueba-voz.wav`, fuera de git): 9 de 9;
  - **falta probarlo con el micrófono real** (lo prueba la dueña).
- **Las notas cortas no valían (24-dic-2026, la dueña: «cuando sostenía con mi voz la nota me tomaba como correcta, y cuando la decía corta la toma como equivocada»):**
  - **Hipótesis:** el clic fuerte del metrónomo cae justo en el comienzo de cada nota. El cancelador de eco y el supresor de ruido del celular tapan ese pedacito, que es la consonante. Una nota sostenida sigue sonando después del clic y se entiende.
  - **`js/voz.js`:** `getUserMedia` con `echoCancellation: false` y `noiseSuppression: false`. `autoGainControl` sigue en `true`, por las voces bajitas.
  - **`copiar_motores.py`:** dos parches en `lectura.js`.
    - `click(t, fuerte, suave)`: con `suave`, un tic de 2400 Hz, 25 ms, volumen .09 (.14 en el tiempo fuerte).
    - Las 8 notas se tocan con `est.mic && i >= 4`. Los 4 clics de la cuenta no cambian, y el sitio tampoco.
  - **Probado con audios de la voz de Windows** (Sabina, Chrome con micrófono falso y el `Reconocedor` real; el arnés quedó en el scratchpad de la sesión):

    | Audio | Resultado |
    |---|---|
    | Notas de 0,13 s con el clic de antes | 3, 2 y 1 de 8 |
    | Notas de 0,13 s con el tic suave | 4, 4 y 2 de 8 |
    | Tic suave y sin los filtros | 5 de 8 |
    | Notas limpias de 0,22 s | 8 de 8 |

    `[unk]` en la gramática no era la causa. El micrófono falso no tiene el eco del parlante, así que esto es solo una señal: **falta la prueba con el micrófono de la dueña.**

## Tamaño en cada pantalla (29-oct)
- **Cada pantalla puede bajar con scroll** (`.pantalla { overflow-y: auto }`) cuando la ventana es más baja que su contenido; antes, en la computadora, la barra de tareas tapaba botones que no se podían alcanzar.
- **Altura mínima** del mapa: 190 px; de la zona de ejercicios: 380 px.
- Probado en 1280×560 y con el celular acostado (740×360): todos los botones se alcanzan.

## Avisos en el celular y el cuadro para fijar la app (16-dic-2026, publicado en 645a443 y configurado)
La dueña: «crea notificaciones para la app… y un cuadro con las explicaciones de forma muy corta y clara de cómo fijar la app en la pantalla de inicio». Hora elegida: 17:00 en el país de cada alumno.
- **`js/avisos.js`** (`window.Avisos`):
  - `iniciar()` (al abrir la página): registra `sw.js` y, si ya dio permiso, deja su suscripción al día en el servidor (`Api.avisar`; se reenvía si cambia el celular o la zona, o cada 7 días). Guarda `bosque-aviso` en el celular.
  - `cajaFijar()` (en `camino()`, arriba del tapiz; hasta el 23-dic-2026, bajo la ilustración): «📌 Tenlo en tu pantalla». No sale con la app fijada (`display-mode: standalone`), después de 7 días desde la primera vez (`bosque-fijar-desde`) ni el día que tocó ✕ (`bosque-fijar-cerrado`). Con `beforeinstallprompt` (Chrome), un botón «📲 Instalar»; iPhone, 3 pasos; otro Android, 2; computadora sin ese botón, nada. Mientras está, el mapa baja a 110 px de alto mínimo; en pantallas de 700 px o menos, más apretado.
  - `pregunta()` (en `fin()`, no en «Practicar más»): «¿Te aviso para no perder tu fogata?». Solo si el permiso está sin decidir; en el iPhone, solo con la app fijada; «Ahora no» la calla 7 días (`bosque-avisos-no`). El permiso se pide dentro del toque (lo exige el iPhone).
  - La llave pública VAPID va escrita en el archivo; la privada solo está en Vercel y en `Registro_Sprinkloud/.claves-avisos.json` (fuera de git).
  - Prueba: `?demo=1&fijar=boton|iphone|android` muestra el cuadro y `&avisos=1` la pregunta (en la prueba no se manda nada al servidor).
- **`sw.js`** (raíz, alcance `./`): solo `push` (muestra el aviso con `assets/icono-192.png`) y `notificationclick` (trae al frente el bosque o lo abre; la clave está guardada en el celular). **Sin `fetch` ni caché**, a propósito: una versión nueva de la app nunca queda atrapada.
- `index.html`: `worker-src 'self' blob:` en la CSP (sin eso el navegador bloquea `sw.js`) y `<script src="js/avisos.js">`. `js/api.js`: `Api.avisar(sub, zona)` (acción `avisoSuscribir`).
- **Quién recibe qué** lo decide el servidor (`Registro_Sprinkloud/maestros`, sección 9g) y lo manda la función de Vercel del sitio (`página_Sprinkloud/api/avisos.js`). Ver esos `CLAUDE.md`.
- **La tarea de los stickers** corre `herramientas/subir-stickers/avisar_stickers.js` cuando publica algo para comprar (paso 7b de `INSTRUCCIONES.md`): esa tarde llega «🧺 ¡Llegaron stickers nuevos!».
- **Probado:** el cuadro a 320×640, 320×568, 360×740, 390×844, 1024×600, 1366×768 y 1920×1080 (sin scroll lateral, el ✕ no tapa nada, los botones de abajo a la vista); la pregunta a 320, 390 y 1366 (botones de 46 a 48 px), «Ahora no» y ✕ guardan el día; un aviso real por el servidor de Google llegó al service worker y se mostró.

## Íconos de la barra del camino (16-dic-2026, pedido de la dueña)
- Los 5 botones de abajo (casita, vestidor, practicar, tienda, biblioteca) ya no son emojis: son dibujos SVG propios (`ICONOS` e `icono()` en `js/app.js`, junto a `SVG_FOGATA`), planos, con el mismo trazo café oscuro (`T_`) para que se lean sobre madera, cielo, rosa, ocre y el rojo de Navidad: cabaña con techo rojo y ventana encendida, chompa roja en su gancho, canasta de picnic con mantel a cuadros, tres libros de colores; el botón grande lleva ▶ crema, ⚡ sin energía o ⭐ con la práctica hecha.
- Tamaño en `css/app.css` (`.nav .ico svg`): 40 px (46 el grande); a 360 px o menos, 34 (40). Sin animación propia (se usan decenas de veces al día).
- Probado a 320×640, 390×844 y 1366×768: sin scroll lateral, la barra a la vista, sin errores.

## Marcar el pulso (tambor)
- **El golpe cuenta al presionar** (`pointerdown`), no al soltar, así que responde al instante.
- **Margen flexible:** un golpe vale si cae a ±220 ms del clic, descontando lo que tarda el sonido en salir del parlante (`S.retraso()` = `outputLatency`), porque se toca cuando se oye (pedido de la dueña, 29-oct).
- **Valen todas las formas de golpear:** tocar el tambor, hacer clic o tocar en cualquier parte del ejercicio, o apretar cualquier tecla. Enter sigue sirviendo para «¡Ahora tú!».
- Al salir con ✕ deja de escuchar el teclado.
- **Lección 1: el tambor no frena (16-dic-2026, publicado en ef38d7b).** La dueña: «para la gran mayoría se le hace súper difícil llevar el ritmo, y se frustra porque es su primera lección y se queda estancado». Con `o.semana === 1` (también cuando sale de repaso), `pulso` va más lento (66 y 72 en vez de 72 y 88), con más margen (±300 ms en vez de ±220), sin «¡Otra vez!», con «¡Sigue así! 🥁» en vez de «X de 8 a tiempo» y el resultado nunca baja de 12 de 16 (70 %). Las luces verdes y rojas se siguen viendo. El pulso solo sale en la lección 1 (la única con una sola figura), así que en la práctica siempre es este modo. Probado en `?demo=1&semana=1` tocando 3 veces por ronda: sin repeticiones, +12 malvaviscos, sigue a la hoja, sin errores.

## La práctica de hoy (`Actividades.plan`)
- **Semilla:** `hash(alumno | fecha del servidor | semana)`, así cambia a medianoche y es la misma todo el día. «Practicar más» usa otra vuelta de la semilla y da la mitad de malvaviscos.
- **Las actividades, en orden:**
  1. **La de la lección**, según la columna «App para practicar» de la guía:
     - `notas`: 10 notas, solo las aprendidas (`notasPiano`/`notasViolin`). Se responde con botones Do…Si.
     - `ritmo`: 5 dictados de un compás con 3 opciones dibujadas con sus sílabas. Si la lección tiene una sola figura (lección 1), se usa **marcar el pulso** con el tambor (2 rondas de 8).
     - `oido:modo[:nivel]`: 6 preguntas.
  2. **La hoja de práctica**, con las preguntas de `ejerciciosDe`. Para no adivinar (pedido de la dueña, 29-oct):
     - cada ejercicio trae su **primer ítem resuelto** («Ejemplo ✓»), que no cuenta;
     - los de ritmo (sílabas y «¿cuántos pulsos faltan?») traen antes el cuadro **«Las figuras de esta hoja»**, con cada figura, su sílaba y sus pulsos (`leyenda` en `hoja.js`, armado por `copiar_motores.py`).
     Se revisa con «✓ Revisar» y muestra las soluciones. No la tienen las lecciones 1, 38, 40, 43, 45 y 48.
  3. **Lectura en voz alta** (`lectura.js`, con micrófono): desde la semana 8 y solo si el navegador reconoce voz.
     - **El micrófono se pide al abrir y queda encendido** (`microfono: true`, sin botón), para que el ejercicio se haga bien (pedido de la dueña, 29-oct).
     - Si se cierra sin resultado, se salta.
  4. **Repaso:** la actividad de una lección anterior al azar.
- **Corregir los errores** (pedido de la dueña, 29-oct):
  - **Notas, ritmo, oído y las preguntas sueltas de la hoja** (`conCorreccion`): al final de la ronda aparece «¡Corrijamos! ✏️» y vuelven solo las preguntas falladas, con **2 vueltas como máximo** (`VUELTAS_CORRECCION`; la dueña, 23-dic-2026: «solo se corrige dos veces y si se vuelve a equivocar se sigue adelante»; antes, 3).
  - **Hoja:** al revisar, lo bueno queda fijo (`Hoja.fijarBien`) y se corrige lo rojo. La segunda vez aparecen las soluciones y la tercera deja seguir.
  - **Pulso:** si una ronda sale con menos de 6 golpes a tiempo, se repite (hasta 2 veces). Desde el 16-dic-2026 no se repite en la lección 1 (ver «Marcar el pulso»).
  - Los aciertos que se mandan al servidor son los del **primer intento**.
- **Ejemplo:** cada actividad empieza con uno (etiqueta «Mira 👀»): el osito responde una pregunta y aparece «¡Ahora tú!».
- **Al guardar:** cada actividad se manda al servidor al terminar. La última va con `terminada: true`, que aviva la fogata.
- **Si sale a la mitad:** el avance del día se guarda en `localStorage['bosque-hoy']`, para seguir donde quedó.

## Diseño
- `DESIGN.md` manda: tokens de acuarela heredados de la app vieja, botones esponjosos, día y noche según la hora real, y movimiento de Emil Kowalski.
- Cuando se cambie algo visual, correr `/impeccable audit`. Para cualquier animación, usar la skill `review-animations`.

## La casita: casa de muñecas vista desde arriba (idea de la dueña, 29-oct)
- **La casa:** `assets/ilustraciones/casa-vacia.webp`, generada con Gemini (`etapa8.txt`). Es una cabaña de troncos vacía, sin techo, vista desde arriba en diagonal. Tiene sala (el cuarto grande), cocina (piso de baldosas), dormitorio (el cuarto del fondo) y jardín con la fogata afuera.
- **15 lugares** (`LUGARES_CASA` en el servidor; `POS` en `js/app.js` con [x, y, tamaño] en % de la imagen):
  - **sala:** pared, sillón, alfombra, música, mesa;
  - **cocina:** estufa, ventana, mesa, repisa;
  - **dormitorio:** cama, mesita, pared;
  - **jardín:** banca, flores, fogata.
- **Pestañas «Toda la casa · Sala · Cocina · Dormitorio · Jardín»:** la capa (la imagen y los lugares) hace zoom al cuarto (`CUARTOS`: centro y zoom; `encuadre()` no deja que se salga de la casa). Usa 520 ms con ease-in-out y, con movimiento reducido, va sin animación.
  - En «Toda la casa» se ven solo las cosas puestas; tocar una lleva a su cuarto.
  - En un cuarto aparecen los círculos ✨ de ese cuarto.
- **La tienda filtra por cuarto.** Tiene 30 cosas (`TIENDA`): 2 o 3 por lugar.
- La tarjeta para compartir la casita dibuja la misma casa cuadrada.

## Calcomanías (idea de la dueña, 29-oct)
- **Cómo se pegan:** cada compra (una por cosa) queda en la bandeja «Mis calcomanías». Al tocarla, se pega en el cuarto que se está viendo.
  - Se arrastra con el dedo o el mouse: `pointer` con captura, y la posición se calcula sobre la capa ya con zoom.
  - Al tocar una pegada aparecen sus herramientas: −, +, ⇆ (voltear), ▲ (encima), ▼ (debajo) y ↩ (volver a la bandeja).
- **Datos:** `casa = {id: {x, y, s, z, f}}` (posición en %, tamaño, capa, volteada). Se guarda 0,7 s después del último cambio (`guardarCasa_` lo valida en el servidor).
  - El tamaño base sale del lugar de la cosa en `POS` × 1,35.
- **El recorte:** con rembg (IA libre de GitHub, modelo `isnet-general-use`, en `herramientas/arte.py`). Cada dibujo queda con todos sus colores, opaco. El borde blanco de calcomanía lo pone el CSS con `drop-shadow`.

## Ejemplos que suenan en los libros (29-oct, pedido de la dueña; publicado el 29-oct)
- En la biblioteca, debajo del dibujo («Míralo») de cada lección aparece **«Escúchalo»** con botones 🔊 que tocan lo mismo que muestra el dibujo: el pulso, los ritmos (con tambor), las notas, los intervalos, los acordes y sus inversiones, las progresiones, los modos… y el dibujo brilla mientras suena (`ponerEjemplos` en `app.js`).
- Los ejemplos están en `js/ejemplos.js` (`Ejemplos.de(semana, instrumento)` y `Ejemplos.tocar(partitura, Sonido)`), copiados a mano de `Libro_Sprinkloud/plantilla/diagramas.html`: si cambia un dibujo, cambiar también su ejemplo. Escritura: `c4 e4 g4` notas, `c4+e4+g4` acorde, `:2` duración en pulsos, `r` silencio, `x`/`X` clic del pulso, `o` tambor, `@80` tempo, `!p`/`!mf`/`!f` volumen y `&` otra voz a la vez. Las 60 lecciones tienen ejemplos (piano y violín).
- `Sonido.notaEn(t, midi, dur, gain)`: una nota en un momento exacto del reloj de audio.

## Por ahora, el bosque es de piano para todos (29-oct, decisión de la dueña; publicado el 29-oct)
- El bosque usa **el libro y la guía de piano para todos los alumnos**, también los de violín (`BOSQUE_INSTRUMENTO = 'Piano'` en `Registro_Sprinkloud/maestros/Código.js`; en la prueba, `instrumento: 'piano'` y los libros `demo-libros/piano-N.json`). Pronto habrá un bosque de violín: entonces se vuelve a usar el instrumento de cada alumno.
- Biblioteca: cada lomo lleva su número y **una sola palabra** (`PALABRA_LIBRO`: Pulso, Lectura, Ritmo, Acordes, Tonalidad, Expresión, Modos); el nombre completo va en `aria-label` y al abrir el libro.

## Estante de libros de verdad (16-dic-2026, publicado)
- Se probaron libros 3D con su portada y la dueña los rechazó: «me gustaban más cuando estaban todos de lomo, pero los colores y la forma eran tan lineales… cero realismo… parecía dibujado en Paint». Quedaron de lomo, pero como libros de tapa dura (todo en CSS, sección «Biblioteca» de `css/app.css`):
  - **mueble:** fondo de madera oscura con veta, sombra del techo y de los costados, marco claro y una repisa gruesa con canto de luz; los libros dejan sombra en el fondo;
  - **cada lomo:** redondo (luz a un tercio, sombra en los bordes), tela con grano (ruido SVG en data URI, la CSP permite `data:`), manchas de acuarela, cabezada y dos filetes dorados arriba y abajo, el número en una medallita de papel con borde dorado, la palabra estampada en dorado (Fraunces) y un adorno dorado abajo; el borde de las hojas asoma arriba (`::before`);
  - cada libro con su grosor y su alto (`--ancho`, `--alto` por `nth-child`); a 360 px o menos, 86 % de alto;
  - **cerrados:** el mismo libro desteñido (`grayscale`, opacidad .58) con 🔒 en la medalla; **versión libre** (`amazon`): a color con 🔒; el de su etapa lleva la cinta de fuego colgando delante de la repisa.
- Medido: a 390 px de 38 a 45 px de ancho y 146 a 164 de alto; a 320, de 29 a 34; en 1366 el estante mide 460 px como máximo. Sin scroll lateral; tocar un lomo abre el lector.

## 60 lecciones, 7 etapas y actividades nuevas (29-oct, revisión de la dueña; publicado el 29-oct)
- La guía tiene 60 lecciones en 7 etapas (la 7, los modos griegos: zona lila en el camino y un 7.º libro en la biblioteca, lomo `plum`). `api.js`: `LARGO = [6, 8, 13, 10, 9, 6, 8]`, `APPS` copiado de la columna «App para practicar» de `Guia.js` (se parte también en `armaduras`), hasta 53 en la prueba. `porInstrumento` deja solo la parte del instrumento en los temas «piano / violín» y objetivos «Piano: … Violín: …» (el servidor ya lo hace; esto cubre el modo de prueba). Los motores se volvieron a copiar del sitio.
- **Intervalos en el teclado** (actividad `teclado` en `actividades.js`, 🎹): en piano, las lecciones de intervalos (27, 28 y 29) empiezan con un teclado de Do4 a Sol5: se marca una tecla, pide un intervalo y al tocar cuenta los semitonos con puntitos numerados (verde si acierta, rojo si no). Ejemplo primero y vueltas de corrección como las demás. Siempre claro, como la hoja.
- **Armaduras** (actividad `armadura`, ♯, para `armaduras:sostenidos|bemoles|relativas`): ejemplo animado del orden y después 6 preguntas de varias maneras: ordenar las alteraciones, ¿qué tonalidad?, ¿cuántas? y (en el círculo) la relativa menor, con la regla debajo. Datos copiados del sitio (`js/motores/armaduras.js`).
- **Rondas de elegir** (`rondaElegir` en `actividades.js`): ejemplo resuelto, botones esponjosos, la regla debajo y vuelta de corrección. Las usan:
  - **círculo** (🧭, lección 42): el V, el IV, la relativa, las alteraciones y «¿qué acorde NO es?», con un círculo chiquito marcado;
  - **acordes** (🎶, lección 36): inversión, nombre y barra, con el acorde en el pentagrama y su sonido;
  - **modos** (🌈, lecciones 53 a 60, `modos:N`): ¿qué modo es?, nota característica y de oído, solo con los aprendidos;
  - **palabras** (📖): un día sí y otro no desde la lección 7, con las palabras hasta la etapa del alumno.
  Los datos vienen del sitio (`js/motores/circulo.js`, `acordes.js`, `modos.js` y `palabras.js`, copiados por `copiar_motores.py`).
- **Repaso con más temas complejos:** en el repaso diario, las lecciones de intervalos, armaduras, mayor o menor y triadas valen 3 veces (pedido de la dueña: se repasan bastante y de varias maneras).
- **Los 4 botones del camino son solo dibujos** (🏡 ▶ 🧺 📚, pedido de la dueña): el nombre queda en `aria-label` y `title`.

## Biblioteca (antes «Logros», pedido de la dueña, 29-oct)
- **El estante:** un libro por etapa (6), con lomos de colores sobre una repisa de madera. Se abren los de las etapas a las que el alumno ya llegó; los demás se ven vacíos con 🔒 y avisan «Se abre cuando llegues a la Etapa N». La cinta naranja marca el libro de la etapa en la que va.
- **Cada libro viene COMPLETO** (portada con «Este libro es de <nombre>», apertura de la etapa, todas las lecciones, «¡Lo lograste!» con el certificado y las palabras de música), para que pueda volver a cualquier lección si algo no entiende. Cada lección son dos páginas (la explicación y la práctica), como en el papel. Sin enlaces ni botones a la página: todo se practica en la app. Si la etapa ya está terminada, el certificado lleva su nombre.
- **Los libros NO están en este repo:** se venden en Amazon. Salen del sistema con la clave del alumno (`?api=libro&k=&etapa=N`, `apiLibro_` en `Registro_Sprinkloud/maestros`), solo de las etapas a las que llegó, con sus imágenes en WebP base64url (500 a 900 KB por libro). `Api.libro(n)` los guarda en memoria durante la visita.
- **El lector** (`abrirLibro` en `app.js`): una hoja a la vez sobre papel claro (también de noche), ◀ ▶, flechas del teclado, deslizar con el dedo, ☰ índice (hoja que sube) y Escape para cerrar (el foco vuelve al lomo). Recuerda la página donde quedó (`localStorage` `bosque-libro-<ins>-<etapa>`). La hoja entra girando un poco desde el lomo (300 ms, `--ease-out`; con movimiento reducido, solo aparece).
- El CSS del libro (`LIBRO_CSS`) se encierra en `.libro-hoja` al cargarlo (`estiloLibro`). `.pasos` de la app (la barra de la práctica) chocaba con `ol.pasos` del libro: se corrige con `.libro-hoja ol.pasos`.
- **Para probar sin servidor:** `node herramientas/libros_demo.js` arma `demo-libros/<ins>-<etapa>.json` (en `.gitignore`, **nunca se sube**) y `?demo=1&semana=9` los abre. Antes hay que correr `Libro_Sprinkloud/herramientas/lecciones_maestros.js` si cambió algo del libro.

## Música y ambiente por escena (`ESCENAS` en `js/sonido.js`)
| Escena | Qué suena |
|---|---|
| Mapa | Un amanecer feliz de primavera (pedido de la dueña, 29-oct): `amanecer-1.mp3` (Good Morning, de Cakeflaps, CC0), en bucle. Bright Eyes y Flute & Strings se probaron y se quitaron porque sonaban mal. De día suenan los pájaros; la fogata crepita siempre (más de noche) |
| Tienda | Bossa nova. Al entrar suena la campanita de la puerta, y al comprar la caja registradora con monedas |
| Casita | Guitarra suave y la chimenea que crepita. Al pegar una calcomanía suena un «pop» |
| Biblioteca | Piano tranquilo (dos piezas de Holizna, CC0, una tras otra). Cada hoja del libro suena al pasar (`Sonido.hojaLibro`: el papel roza y la hoja cae) |
| Práctica | Silencio, porque los ejercicios de oído y ritmo necesitan escuchar |
| Fin | El jingle |

- Las canciones cambian con un fundido (`Sonido.escena`, que llama `ir()` en `app.js`).
- El botón 🎵 apaga la música y el ambiente.
- **Todas las canciones están niveladas a −24 dB de volumen medio** (ffmpeg `volumedetect` + `volume` + `alimiter`, 96 kbps). Las de la biblioteca estaban 10 dB más fuertes y tapaban los ejemplos. Al agregar una canción, nivelarla igual.

## Sonidos que no se mezclan (pedido de la dueña, 29-oct)
- **`Sonido.callar()`** corta de golpe todo lo que suena o está programado (notas, clics, tambor, el jingle): cambia el `bus` de los efectos por uno nuevo y apaga el viejo en 30 ms. La música de la escena no se toca.
- Se llama al cambiar de pantalla (`ir`), al empezar cada actividad de la práctica, al pasar o cerrar una hoja del libro, y antes de tocar algo nuevo (`Sonido.tocar`, `tocarCompas` del ritmo y `Ejemplos.tocar`).
- **`Sonido.luego(ms, fn)`** es como `setTimeout`, pero no hace nada si antes se llamó a `callar`. Se usa para las notas que se tocan con un poco de espera.
- **Ejemplos del libro:** `Sonido.musica.silenciar(ms)` apaga la música mientras suena el ejemplo y la devuelve despacio. El volumen de los ejemplos subió de .26 a .42.
- **El toque de los botones es un «tic» corto sin nota** (4-nov, pedido de la dueña): la nota aguda de piano del 3-nov se mezclaba con las notas de los ejercicios. Es un clic de ruido en 3800 Hz más un golpecito de 1500 a 700 Hz, de unos 40 ms (`Sonido.toque`). También suena así al contar los semitonos y al armar las armaduras.
- **La voz de piano tiene armónicos fuertes** (filtro en 5200 Hz), porque los parlantes del celular casi no dan los graves y la nota se reconoce por sus armónicos. El tambor lleva, además, el golpe del parche (ruido corto), que es lo que se oye en el celular.

## Fijar la app en la pantalla (29-oct)
- `manifest.json` **no tiene `start_url`** a propósito, y `api.js` deja la clave en la dirección (`?k=`). Así el ícono fijado abre la dirección con la clave. En el iPhone, la app fijada no comparte lo guardado con Safari, y sin la clave en la dirección pediría el enlace otra vez.
- Las instrucciones para el alumno (iPhone, Android y computadora) van en el mensaje de bienvenida del panel del maestro (`Registro_Sprinkloud/maestros/Maestro.html`, `mensajeTareas`).

## Revisión de animaciones (`/review-animations`, 29-oct)
Se corrigieron estos puntos:
- **Respiración del botón:** pasó al botón de afuera, porque pisaba el `:active` y los botones principales no se hundían.
- **Arrastre de calcomanías:** con `transform` mientras se arrastra; `left/top` se fijan al soltar.
- **Hover:** `:hover:not(:active)`, para que la presión le gane al hover con mouse.
- **Tiempos:**
  - festejo: 360 ms, con escalones de 70 ms;
  - cambio de pantalla: 260 ms;
  - zoom de la casita: 420 ms.
- **`.btn-icono`:** tiene transición al hundirse (60 ms) y al soltarse (140 ms).
- **Movimiento reducido:** el cajón y el aviso solo se desvanecen.
- **Limpieza:** se borraron las reglas `.lugar`, que no se usaban.
- **Pruebas automáticas:** a los botones que respiran hay que hacerles clic con `{ force: true }` en Playwright, porque nunca están quietos.

## Auditoría `/impeccable audit` (29-oct): 15/20 → corregida
- **Contraste AA:**
  - el ocre lleva letra café (`--ochre-ink`);
  - rosa y cielo usan los tonos `-strong`;
  - la etiqueta de etapa y la racha de día usan `--label-ochre` y `--fire-text`.
- **Teclado:** el cajón lleva el foco adentro, Escape lo cierra y devuelve el foco. Las paradas del camino se abren con Enter o con la barra espaciadora.
- **Calcomanías:**
  - el borde blanco va dibujado en la imagen (`con_borde` en `arte.py`), con una sola sombra de CSS;
  - en «Toda la casa», tocar una acerca la cámara a su cuarto.
- **Pestañas:** de 44 px.
- **Colores:** todos en tokens de `:root`, y la hoja usa `--hoja-*`.
- **Detector:** las excepciones están en `.impeccable/config.json` (papel crema, luces de las luciérnagas). Después de los cambios da 0 antipatrones.

## Segunda auditoría (29-oct): 18/20; se corrigieron los pendientes
- **Calcomanías con teclado:** al enfocarlas se eligen. Las flechas las mueven (Mayús + flecha, 5 %), `+` y `−` cambian el tamaño, y Supr las devuelve a la bandeja. En «Toda la casa», Enter acerca la cámara a su cuarto.
- **«Toda la casa»:** las calcomanías tienen una zona de toque invisible de 14 px extra (`::after`).
- **Arrastre con el dedo:** probado con toques reales de Chrome (CDP `Input.dispatchTouchEvent`). Mueve y guarda, y no corre la página. **Falta probarlo en un iPhone y un Android de verdad.**
- **La página no se corre:** `html, body { overflow: hidden }`, y el mapa centra la parada de hoy moviendo solo su propio scroll (antes `scrollIntoView` corría la página 14 px).

## Revisión de animaciones `/review-animations` (29-oct)
- **Giro de hoja del libro:** `pasar(d, porTeclado)` en `js/app.js` solo anima (`entra-sig`/`entra-ant`) al tocar o deslizar. Con las flechas del teclado o con vueltas a menos de 250 ms (`ultimaVuelta`), la hoja aparece sin giro. La transición dura 240 ms (transform) y 200 ms (opacity), ambas con `--ease-out`.
- **Brillo del dibujo que suena:** va en `.diagrama::after` y solo anima `opacity` (`brilla-dibujo`). El `.diagrama` ya no tiene `box-shadow` ni transición propia.
- **Presión asimétrica:** `.ejemplo-sonido:active` baja en 40 ms y sube en 120; `.tecla-j:active` baja al instante y sube en 90.
- El movimiento reducido sigue apagando el giro y el pulso del brillo.

## Versión libre (30-oct, pedido de la dueña; publicado el 30-oct)
Quien entra **sin el enlace del maestro** (sin `?k=`) juega gratis. Es la muestra del club para atraer alumnos a los planes y vender los libros de Amazon. Se prueba con `?demo=1&libre=1`.
- **Guardado:** en el celular (`localStorage` `bosque-libre`), con el mismo motor del modo de prueba (`demo` en `js/api.js`, con `LIBRE`/`LOCAL`). Pendiente: el botón «Guardar mi progreso con Google» (fase 2, ver abajo).
- **Energía ⚡:** 20 al día, se recarga a medianoche. Cada actividad gasta 2 y cada error 2 más (`gasto` en `js/api.js`). Una práctica del día trae de 18 a 30 preguntas en 4 actividades: sin errores gasta 8 y alcanza. Primero se pensó en 1 por respuesta, pero así no alcanzaba ni sin errores. En la práctica, el rayo baja mientras se juega (se cuentan `S.acierto` y `S.error` fuera del ejemplo). Si llega a 0, se guarda lo respondido y se abre el espacio del club (`club('energia')`). El motor rechaza con `SIN_ENERGIA`, y el servidor debe usar el mismo texto.
- **Avance:** si una práctica termina con el 70 % o más de aciertos (`PARA_PASAR` en `js/api.js`; 80 % hasta el 17-nov-2026, la dueña lo bajó), la lección siguiente se abre en ese momento (desde el 2-dic-2026; antes, al día siguiente; `j.libre.paso`, `demo.avanzar`). Cuenta también «Practicar más». **Llega hasta la lección 17, la 3.ª de la etapa 3** (desde el 27-dic-2026; antes, hasta la 27, el final de la etapa 3). La dueña: «puede llegar a la lección 1 de la etapa 3, porque siente que ya empezó algo y no lo puede dejar así»; le ofrecimos unas lecciones más y eligió esa opción (la 17, «Combinaciones», en piano y violín). Las lecciones siguientes se ven con 🔒 (`premium`) y llevan al club.
  - **Quien ya iba más adelante se queda donde está** (la dueña lo eligió): su tope es su lección de ahora, nunca más allá del final del libro 3 (piano 27, violín 27.5). Al pasarla, termina la versión libre.
  - `ultimaLibre(plan, lb)` en `js/api.js` (`LIBRE_ETAPA`, `LIBRE_LECCION`; `ETAPAS_LIBRES` es el tope de antes) es igual a `ultimaLibre_(guia, lb)` del servidor: se cambian juntos.
  - Los textos dicen «La versión libre llega hasta la lección 3 de la etapa 3» y, al terminarla, «Ya empezaste la etapa 3. ¡No la dejes a medias!».
  - Prueba: `node herramientas/correr_revision.js herramientas/probar_limite_libre.js 390x844`. Revisa avances guardados en 16, 17, 20, 27 y 60 (piano) y en 4 y 25 (violín), que pasar la 17 termina la versión libre y que la prueba de nivel no pasa de la 17. En el servidor, `juego_test.js` (201).
- **Biblioteca:** los 7 libros con candado (`amazon: true`), que llevan al club con el botón de Amazon. **Excepción (2-nov-2026):** el ex alumno conserva abierto el libro de su nivel, el que recibió con la prueba de nivel. Lo decide el servidor (`abierto: true`, `Registro_Sprinkloud/maestros`, sección 9e); la app no cambia.
- **El club** (`club(motivo)` en `js/app.js`, la estrella ⭐ de la barra): las 60 lecciones y energía sin límite, los 7 libros en la app y clases en vivo. Botones «Quiero un plan» (WhatsApp del club) y «Libros en Amazon» (`BOSQUE_CLUB` en `js/config.js`; Amazon es la página de la serie, `B0HQ1SMLFN`, desde el 16-dic-2026).
- **Alumnos del club:** con su enlace no cambia nada (sin energía ni candados).
- **Fase 2, pendiente:** inicio de sesión con Google (Google Identity Services). Hace falta que la dueña cree el ID de cliente OAuth en Google Cloud (origen `https://sprinkloud.github.io`). El servidor verifica el token con `UrlFetchApp` (tokeninfo); esto agrega un permiso a la web app de maestros y la dueña tiene que volver a autorizarla. Se guarda en la hoja «Juego» con `AlumnoID` `G-<sub>` y una clave tipo `Público` en «Enlaces», más una hoja «Público» con el nombre y el correo. Al entrar, el progreso del celular pasa a la cuenta. Después viene Google Play (paquete TWA, `assetlinks.json` en el repo `Sprinkloud/sprinkloud.github.io`, página de privacidad y prueba cerrada de 12 personas por 14 días).

## El alumno avanza solo, prueba de nivel, Gmail y reportes (30-oct, pedido de la dueña)
- **Avance:** los alumnos del club pasan de lección con 70 % o más en 2 prácticas (80 % hasta el 17-nov-2026; lo decide el servidor, ver `Registro_Sprinkloud/CLAUDE.md`).
  - **Desde el 2-dic-2026** (la dueña: «si un alumno quiere avanzar lo puede hacer el mismo día») la segunda puede ser el mismo día con «Practicar más», y la lección siguiente se abre en ese momento.
  - Cada práctica manda `terminada` en su última actividad, también la extra (si la última se saltó, la cierra `cierre`). Cada actividad lleva `semana`: el repaso de una lección pasada no cuenta.
  - Al pasar, la pantalla final muestra «🌟 Siguiente lección», que abre la práctica de la lección nueva. El saludo del camino ya no dice «Vuelve mañana». Los mensajes de la app toman el número de `PCT_PASAR` (`js/app.js`): si cambia, se cambia en el servidor, en `js/api.js` y ahí. Al terminar la práctica, `avanceTxt` dice cuántas lleva («Llevas 1 de 2 prácticas con 70 %. ¡Una más y pasas!»). La versión libre sigue con 1 práctica.
- **Prueba de nivel** (`js/encuesta.js` y `encuesta(repetir)` en `js/app.js`). Más justa desde el 4-nov (pedido de la dueña: tocó mal la primera pregunta y la mandó al principio):
  - **Preguntas:** 18, tres por etapa de la 1 a la 6, de lo fácil a lo difícil (una con sonido y otra con la nota en el pentagrama). Las opciones salen en otro orden en cada intento (`mezclar`).
  - **Una etapa se aprueba con 2 de 3.** La prueba sigue hasta que una etapa ya no se puede aprobar (2 fallas en ella) o hasta 3 fallas en total (`evaluar`). Empieza en la primera lección de la primera etapa sin aprobar (`INICIO`); si aprueba todo, en la etapa 7. «No lo sé todavía» cuenta como falla.
  - **Contra los toques sin querer:** cada pregunta espera 600 ms antes de aceptar un toque (`PAUSA_ENCUESTA`, botones a media opacidad con `.espera`) y solo acepta una respuesta.
  - **Al final** dice «Contestaste bien N de M» y dónde empieza. También queda «Empezar desde la lección 1».
  - **Repetirla desde la biblioteca** (botón «Subir de nivel», `pruebaNivel()`; antes de los 7 días queda gris, `.puff.plomo`, sin frases, y al tocarlo solo avisa «⏳ Desde el dd/mm»): una vez cada 7 días y **solo sube**. Si le va peor, «¡Buen intento!» y sigue en su lección. Si todavía no se puede, dice desde qué día. Lo decide el servidor (`estado.prueba` = {puede, desde, dias}, `pruebaNivel_` en `maestros/Código.js`).
  - **Para probar:** `?demo=1&encuesta` (sin libre), `?demo=1&libre=1` y `&dia=2026-11-12` para simular que pasó la semana; `&prueba=no` la muestra bloqueada.
  - De noche, el pentagrama de la prueba queda sobre papel claro (antes, la tinta oscura no se veía).
- **Gmail:** `estado.cuenta === false` muestra «🔐 Guardar mi progreso» (al terminar la práctica, en la biblioteca y en el espacio del club), también a los alumnos.
- **Reportes:** «💬 Reportar un error o reclamo» abajo del camino y «💬 ¿Algo está mal en este ejercicio?» en la práctica (`reportar()`), con tipo (Error en un ejercicio, La app no funciona, Reclamo, Idea), mensaje y el contexto (lección, actividad, pantalla y dispositivo). Llega a la hoja «Reportes». En `?demo=1` no se manda.

## Textos sueltos y modo nocturno (30-oct, la dueña vio «null» y una insignia que no se veía de noche)
- **Causa del «null»:** `replaceChildren`/`append` del navegador escriben «null» si reciben un hijo opcional vacío (`cond ? el(...) : null`). Pasó en la entrada (la frase de la versión libre). Ahora todas las pantallas de `js/app.js` se llenan con `llenar(nodo, ...hijos)`, que descarta null y false; `el()` de `actividades.js` y `hoja.js` ya lo hacía. `aviso()` nunca muestra «undefined».
- **Revisión automática:** `herramientas/revisar_textos.js` (se pega en Playwright con el servidor local): recorre la entrada, la prueba de nivel, prácticas de varias lecciones, la casita, la tienda, la biblioteca y un libro, y busca «null», «undefined», «NaN» o texto suelto. Después del arreglo: sin hallazgos ni errores de JavaScript.
- **Modo nocturno:** de noche las medallas quedan de metal claro (las bloqueadas, grises al 62 %), y los retratos (amigos, premios, prueba de nivel) van sobre papel claro: con `mix-blend-mode: multiply` sobre el fondo oscuro se veían casi negros.

## La app sola, apps vencidas y ex alumnos (30-oct, pedido de la dueña)
- Quien compra la app sola (5,99 USD al mes o 49,99 USD al año desde el 30-dic-2026; antes 9,99 y 79,99, y hasta el 18-dic 4,99 y 39,99; la registra servicio al cliente, ver `Registro_Sprinkloud/CLAUDE.md`) entra con su enlace como un alumno: sin energía ni candados, con los libros de sus etapas y «Llevas N de 2 prácticas» al terminar.
- Si su app vence o un alumno queda inactivo, el mismo enlace abre la versión de prueba con su avance guardado. El servidor manda `estado.libre.motivo` (`vencida` o `exalumno`). Al entrar se abre una vez el espacio del club («Tu app venció ⏳» o «¡Te extrañamos en el club! 🌲»), con el botón «Renovar mi app» (desde el 27-dic-2026, la suscripción en `BOSQUE_CLUB.suscribir`) o «Volver al club» (`BOSQUE_CLUB.volver` en `js/config.js`, WhatsApp del club). Para probarlo: `?demo=1&libre=1&motivo=vencida`.
- El espacio del club también ofrece «📱 O solo la app completa: 5,99 USD al mes o 49,99 USD al año» (cambiado el 30-dic-2026, publicado).

## La racha perdona 2 días (21-dic-2026, publicado)
- Regla de la dueña: hasta 2 días seguidos sin practicar no cortan la racha; el tercero gasta una leña; sin leña, se pierde. La leña se gana con 7 días seguidos de verdad (`extras.seguidos`). Detalle en `Registro_Sprinkloud/CLAUDE.md`.
- `js/api.js`: `GRACIA_RACHA`, `DIAS_LENA` y `lenaQueGasta`, iguales a los del servidor (demo y versión libre). «Días seguidos» pasó a «días de racha» (`app.js`, `compartir.js`, insignias).
- El niño lo ve en la fogata, sin textos: brasas los días que falta, apagada cuando se pierde. Probado en vivo a 390 px con `?dia=`.

## La chimenea del osito y la leña (19-dic-2026; con el arte de Gemini y publicada el 21-dic)
- **La dueña:** tocar la racha abre el interior de la casita con la chimenea y el leñero, «como un cuento clásico, súper cozy y tierno»; la leña se compra en la tienda (desde el 21-dic, 12 como máximo). Eligió: la leña comprada salva la racha, 50 malvaviscos.
- **Entrar:** la ficha de la racha del camino es un botón (`.ficha-boton`, en `fichas()`; las demás cabeceras siguen usando `fichas().children[1]`). Sección `#chimenea` en `index.html`, `ESCENA.chimenea` y en `js/sonido.js` `ESCENAS.chimenea` (la canción de la casita y el fuego a .75).
- **`chimenea()` en `js/app.js`** (bloque antes de «Biblioteca»): todo por porcentajes del dibujo (832 × 1120). `CHIMENEA`: fuego, repisas y osito son [x del centro, y de abajo, ancho]; el amigo es [x, y, ALTO] × su tamaño de `BOSQUE_AMIGOS` (por el ancho, la cola de la ardilla la dejaba enana).
  - **Fondo:** `assets/ilustraciones/chimenea.webp`. La dueña eligió el 21-dic «el escenario de borde a borde» (`chimenea-escena`), no la viñeta (`chimenea-cuento`). Si no carga, `FONDO_CHIMENEA` (SVG).
  - El fuego según `juego.fogata` (`data-estado`): `chimenea-fuego`, `chimenea-brasas` o, apagada, el hogar vacío y la escena más oscura.
  - **El leñero: 2 estantes de 6 troncos, 12 como máximo** (la dueña, 21-dic; antes, sin límite y con un número en la esquina). El tercer estante del dibujo queda libre. `LENA_MAX` está en `app.js`, `api.js` y el servidor. Lleno: ni se compra ni se gana más, el botón queda gris (`plomo`) y al tocarlo el leñero se sacude; en la tienda dice «12 / 12».
  - **El fuego cabe en el hogar** (abertura: 51 a 70 % de ancho, 60 a 77 % de alto), también cuando crece al avivarlo (×1,13).
  - Tocar el osito (`osito-echa-lena` o `amigo-osito`): se inclina y aviva el fuego (chispitas `.chispa`, `S.fuego()`); apagada, solo un meneo. Tocar el fuego lo aviva. El amigo del día (`visitas[día % n]`, tamaño con `BOSQUE_AMIGOS`) toma su café (`<id>-cafe` o `amigo-<id>`) y suelta corazones.
  - Comprar en la escena (`.chimenea-comprar`) y en la tienda, pestaña «🪵 Leña» (`tarjetaLena()`), con `porDetras` (sin esperas).
  - CSS: sección «La chimenea» de `css/app.css`; la escena mide `min(100%, 640px, (100dvh − 190px) × .743)`; en Navidad no nieva en esta pantalla.
- **Modo de prueba:** `?lena=N` (0 a 12, solo en la demo). Ejemplo: `?demo=1&malvaviscos=400&amistad=14&lena=12`.
- **Arte (21-dic, los 12 dibujos de la etapa 27):** `py -3.12 herramientas/chimenea.py` (ese Python tiene rembg) corta el fondo y pasa las 10 piezas a `assets/arte/` sin borde de calcomanía, y las suma a `js/arte.js` sin correr `arte.py`. El vapor y el humo van traslúcidos (`VAPOR`: su zona en cada dibujo). La subida automática de stickers no las publica (`INSTRUCCIONES.md`): van con su código.
- **Probado el 21-dic** (Playwright): los 6 amigos en el sillón; grande, brasas y apagada; 9 compras seguidas desde 6 leñas (se queda en 12 y no cobra de más); chispas y corazones; movimiento reducido sin animaciones; 320×640, 390×844, 1024×600, 1280×720, 1366×768 y 1920×1080 sin scroll ni errores.

## La racha con el día del celular (19-dic-2026, publicado en 6ca8007)
- `js/api.js`: `get()` y `post()` mandan `dia` (`diaCelular()`, el día del celular en `yyyy-MM-dd`). El servidor lo usa para la racha y la práctica del día, en vez del día de Ecuador (ver `Registro_Sprinkloud/CLAUDE.md`, «La racha cuenta el día del país del alumno»). Arregla las rachas que volvían a 1 en Guatemala, México y otros países.
- Comprobado en el navegador: el pedido sale con `&dia=2026-12-19`.

## Comprar en Google Play (18-dic-2026, publicado el mismo día; la dueña: «crea el botón»)
- **En la web (iPhone, computadora; 18-dic-2026, publicado en `d7bb7e3`):** la dueña decidió vender también fuera de Play, **al mismo precio**. El cajón del club (`club()` en `js/app.js`, solo fuera de Android) suma «📱 Comprar solo la app» (rosa) que abre WhatsApp con `BOSQUE_CLUB.app` (`js/config.js`); no sale cuando la app venció (ya está «🌲 Renovar mi app»). Servicio al cliente la registra con `venderApp`.
- **Con tarjeta en el sitio (27-dic-2026, publicado):** «📱 Comprar solo la app» y «🌲 Renovar mi app» ya no abren WhatsApp: abren `BOSQUE_CLUB.suscribir` (`https://sprinkloud.vercel.app/app`, la suscripción con Paddle) con `#pase=<32 hex>`. El pase lo pide `Api.pase(nombre)` (`js/api.js`, acción `webPase`) **al abrir el cajón**, así el toque abre la pestaña al instante (sin esperas); si no llegó o falló, la página abre igual sin pase. Con el pase, la suscripción queda en esta misma cuenta (la app vencida, la cuenta de Google o lo jugado en el celular). En `?demo=1` no hay pase. `BOSQUE_CLUB.app` y `renovar` (WhatsApp) se quitaron de `js/config.js`. Nunca en Android (`club()` sale antes con `Api.play`). El servidor y la página: `Registro_Sprinkloud/CLAUDE.md` y `página_Sprinkloud/CLAUDE.md`. Probado en Chrome con `?demo=1&libre=1&motivo=vencida`: «Renovar mi app» abre `/app` y «Comprar solo la app» no sale.
- **Cuándo se ve:** solo en Android y cuando ya no es gratis (`Api.compra.posible()`: `BOSQUE_PLAY`, `BOSQUE_PLAY_GRATIS` en `false`, Digital Goods API y PaymentRequest). Los ex alumnos siguen viendo «¡Te extrañamos!» (vuelven al club, no compran). En la web nada cambia.
- **El cajón** (`compraPlay` en `js/app.js`, desde el ⭐, la energía, una lección o un libro cerrado, o la app vencida): «La app completa 🌲», las 60 lecciones y los 7 libros, «🎁 14 días gratis la primera vez» (si Google trae `freeTrialPeriod`), el anual con «ahorras N %» y el mensual con el precio que da Google en ese país (`Intl.NumberFormat('es')`), «Se renueva sola. Cancélala cuando quieras en Google Play.», «Ya la compré» y «Ahora no». Comprar y «Ya la compré» pasan por el filtro de adultos. Cerrar la ventana de Google no dice nada.
- **`Api.compra`** (`js/api.js`): `planes()`, `comprar(sku, nombre)` (PaymentRequest → `BOSQUE_PLAY_API` → `complete`), `restaurar(forzar, tieneApp)` (`listPurchases`; entra a la clave de una compra vigente que no es la de ahora) y `entrar(clave)`. Al vender manda el avance del celular (`local`) para no perderlo. Una vez al día (`bosque-play-revisado`) revisa las compras al entrar, si es versión libre, tiene `estado.plan` o una app vencida.
- **Servidor:** `página_Sprinkloud/api/play.js` (Vercel) y `Registro_Sprinkloud/maestros` 9i (`playActivar`). La CSP de `index.html` permite `https://sprinkloud.vercel.app/api/play`.
- **Para probarlo:** `?play=1&gratis=0` (se recuerda en esa ventana; `?gratis=1` lo quita). En Playwright, con un `getDigitalGoodsService` y un `PaymentRequest` falsos y la dirección de Vercel interceptada: comprar el anual, entrar con la clave nueva y «Ya la compré» en otro celular, a 390, 320 y 1366 px, sin desbordes.

## Arte pendiente (Gemini)
- Hoy, los muebles y las insignias se ven como emoji.
- Las imágenes van en `assets/arte/<id>.webp`, con fondo transparente, y se agregan a `js/arte.js`.
- Ids de los muebles: los de `TIENDA` en el servidor. Ids de las insignias: los de `INSIGNIAS`.
- Los pedidos están en `Libro_Sprinkloud/herramientas/ilustraciones/etapa9.txt` (antes `etapa7.txt`; la etapa 7 ahora es el libro de los modos), y se generan con `.\ilustraciones.ps1 9`.
- `herramientas/arte.py` vuelve transparente el papel (`sin_papel`, como «color a alfa», con más cuerpo), recorta cada dibujo al objeto y actualiza `js/arte.js`.
- **29-oct:** 8 de 42 listas (cuadro, guirnalda, reloj, cortinas, maceta, farolito, tetera y calcetines). La tarea diaria de la sesión (10:41) sigue con el resto. Los muebles de piso se piden en vista desde arriba en diagonal, como la casa.
- **29-oct (tarde):** 16 de 42 listas (más olla de chocolate, atril con violín, metrónomo, tazas, pastel de miel e insignias primera, racha3 y racha7). **Faltan 26.** Se borraron 8 que Gemini dibujó con el osito encima (sillón, piano, 2 alfombras, cojines, lámpara, libros y tarro de miel); se repiten. Causa: el estilo común de `ilustraciones.ps1` describía al osito; ahora la etapa 7 usa `$estiloObjeto` («solo el objeto, sin el osito ni ningún personaje»). `arte.py` ya no convierte `bosque-enlace` (es la vista previa del enlace).
- **30-oct:** 26 de 42 listas (más sillón, piano de madera, alfombra redonda, cojines, alfombra de hojas, lámpara, libros, tarro de miel e insignias racha14 y racha30, ya sin el osito). **Faltan 16.** Se probaron en la casita (Sala y Toda la casa) y quedan bien; el sillón se movió a `sala-sillon: [30, 53, 13]` porque tapaba la pared. Cuando estén las 42, se sube (la dueña lo autorizó el 30-oct).
- **3-nov: las 42 listas** (llegaron calabazas y malvaviscos en palitos). `arte.py` hace el recorte normal si el fino (alpha matting) se queda sin memoria, como pasó con los palitos. Se subieron las 42.
- **2-nov:** 40 de 42 listas (más perfecta, aciertos100, aciertos500, dias10, dias30, compra, casa5, mesa del comedor, frascos de mermelada, cama de parches, cama de hojas, banca, columpio y flores del jardín). **Faltan 2: calabazas y palitos de malvavisco.** Se movieron `sala-mesa` a [44, 55] (quedaba sobre la pared delantera) y `cocina-repisa` a [75, 44] (quedaba sobre la pared del dormitorio).

## El osito que espera mientras carga (3-nov-2026, pedido de la dueña)
- `esperando(frase)` en `js/app.js`: el osito empuja una carretilla de flores (`assets/osito-cargando.webp`, de Gemini: `bosque-osito-carretilla` en `Libro_Sprinkloud/herramientas/ilustraciones/etapa10.txt`, recortada con rembg), con frases que cambian cada 1,8 s («Juntando malvaviscos…», «Avivando la fogata…»).
- Aparece al entrar al bosque (debajo del botón), al buscar la lección después de la prueba de nivel y al abrir un libro. La pantalla de entrada ya empieza con él (`index.html`). Con movimiento reducido, queda quieto.
- La misma imagen la usan los paneles del sistema (`Registro_Sprinkloud`), que la cargan desde GitHub Pages.

## La casita más de cerca (4-nov-2026, pedido de la dueña: más grande para decorar mejor)
- `CUARTOS` en `js/app.js`: «Toda la casa» con zoom 1,3 (antes 1; el dibujo tenía mucho margen de árboles y pasto), sala 2,4 (antes 2), cocina y dormitorio 3,1 (antes 2,7).
- Jardín: 1,6 (antes 1,7), centrado en 48 × 68 (más abajo se ve el papel blanco del borde del dibujo), porque más cerca quedaban afuera el huerto (x 19) o la fogata (x 76).
- Con zoom 1,3, todos los lugares de `POS` siguen dentro de «Toda la casa».

## Siempre de día (4-nov-2026, pedido de la dueña)
- La app ya no cambia a modo noche según la hora: `js/app.js` pone siempre `data-hora="dia"`. De noche quedaba casi negra y costaba jugar, practicar y ver la tienda y la biblioteca.
- Los estilos de `:root[data-hora="noche"]` siguen en `css/app.css`, pero no se usan. Las luciérnagas y los pájaros dependían de la hora: ahora siempre suenan los pájaros del día.
- Lo que dicen otras secciones sobre «día y noche según la hora real» quedó viejo.

## La pantalla final en el celular (4-nov-2026, la dueña vio la racha y los malvaviscos encima de las letras)
- **La causa:** el texto del avance («Llevas 1 de 2 días con 80 %…») llevaba la clase `paso` cuando se sacaba 80 % o más. Esa clase es la del circulito de 30 px de la barra de la práctica, así que el texto quedaba metido en un círculo chiquito, de una palabra por línea, y se desbordaba sobre la racha y los botones. Ahora la clase es `bien` (`avanceTxt` en `js/app.js`).
- **Además:** en `.fin` nada se aprieta (`.fin > * { flex-shrink: 0 }`). Si no cabe, la pantalla baja con scroll desde arriba (`justify-content: safe center`). De noche, el verde del avance usa `--ok-text`, porque el musgo oscuro no se leía.
- Probado en 360×780 y 320×568: sin elementos encimados.

## Lectura en voz alta: se puede repetir (7-nov-2026, comentario de una alumna)
- **El problema:** si se equivocaba al nombrar las notas, el cuadro se cerraba solo a los 1,8 s y la práctica seguía. No había cómo repetir: la alumna tuvo que salir y volver a entrar.
- **Ahora** (`voz` en `js/actividades.js`): con errores, el cuadro queda abierto con las notas rojas y el aviso «N de 8. Mira las rojas y toca ▶ Empezar para leerlas otra vez (2 de 3)». «▶ Empezar» repite las mismas notas.
  - Son hasta 3 intentos. Con 8 de 8, o al tercer intento, sigue la práctica.
  - Cuenta el primer intento, como en las vueltas de corrección.
  - Si se cierra con «Cerrar» después de un intento, vale ese primer resultado. Si se cierra sin ningún intento, la actividad se salta.
- **10-dic-2026: dentro de la práctica, no como ventana** (la dueña vio a una alumna: «se vio como una ventana emergente y cuando terminó no supo si seguir haciendo una nueva o poner cerrar… debería ser como un ejercicio más que al finalizar continúe al siguiente»):
  - `SprinkloudLectura.abrir({ en: contenedor, … })` arma el cuadro como un `div.lh.lh-linea` dentro de la práctica, sin `showModal`; `SprinkloudLectura.cerrar()` apaga el micrófono (lo llama la actividad al terminar y el ✕ de la práctica). Son parches de `copiar_motores.py`: el sitio sigue con su ventana.
  - Solo se ven el pentagrama, la cuenta y «▶ Empezar» (CSS `.lh-linea`): sin título, instrucciones, velocidad, «Ver nombres», «Otra lectura» ni «Cerrar».
  - **Pulido con impeccable (10-dic):** se ve como las demás actividades. El pentagrama va en su tarjeta de papel (como `.pentagrama`), sin caja alrededor; la cuenta usa la letra del osito (`.mensaje`, verde/rojo); el botón es el `puff ocre grande respira` de siempre (el del motor va escondido: el nuestro lo toca y copia su texto con un `MutationObserver`). La línea técnica «Escucho: …» solo se ve si trae un aviso (micrófono bloqueado). Los mensajes largos del motor se acortan («No te escuché 👂 Habla más cerca»). Al terminar, el botón se esconde (sin saltos).
  - En laptops el pentagrama se dibuja a 440 px como máximo y el SVG se agranda (parche de `copiar_motores.py`); su alto queda en `36dvh` como máximo. Probado sin scroll en 1920×1080, 1366×768, 1280×720, 1024×600, 390×844 y 320×640, también con el resultado debajo.
  - Con errores: «5 de 8 · otra vez (2 de 3)» y el botón dice «▶ Otra vez» (las mismas notas). Con 8 de 8 o al tercer intento: el resultado 2,6 s y **sigue sola**.
  - Si no llega nada por el micrófono (bloqueado, sin sonido), a los 19 s de tocar Empezar aparece «Seguir →».
  - El motor escribe su propio mensaje justo después de `alTerminar`: el de la actividad va con `setTimeout(…, 0)` para quedar encima.
  - Probado en Playwright con un reconocedor falso (`addInitScript` que reemplaza `BosqueReconocedor` y `Voz`): error → otra vez → 8 de 8 → sigue; sin sonido → «Seguir →»; 320 y 390 px.
- **Las lecciones de clave de fa** (por ejemplo, la 21) rompían esta actividad: pedía solo notas de clave de sol, recibía una lista vacía, VexFlow fallaba y quedaba trabada. Ahora usa la clave que tiene más notas, y si no hay notas se salta.
- **El cuadro en un celular de 320 px:** se salía de la pantalla y cortaba el título y las instrucciones, porque el pentagrama medía como mínimo 300 px. Ahora mide como mínimo 220 px: el parche está en `copiar_motores.py` y en `motores/lectura.js`. Además, en `app.css`, `dialog.lh` tiene `max-width` y sus hijos `min-width: 0`.
- **La zona del ejercicio** (`.escenario`) ahora tiene `flex: 1 0 auto` (antes era `1 1 0`). Con contenido alto, por ejemplo armaduras en 320×640, se desbordaba y quedaba encima del enlace «¿Algo está mal en este ejercicio?». Ahora crece y la pantalla baja con scroll.
- **Ordenar sostenidos o bemoles no se corta al primer error** (pedido de la dueña, 7-nov):
  - el alumno pone las 7 en el orden que cree, en 7 lugares (`.ranuras-orden`), y con ↩ quita la última;
  - al final, cada lugar queda verde o rojo, con la correcta debajo, y aparece el mensaje «N de 7 en su lugar»;
  - el pentagrama muestra la armadura completa.
  - Para la misma idea en las apps del sitio (formar escalas), se le pasó el pedido al agente que revisa las apps.
  - Prueba: `herramientas/probar_orden.js` (320×640).
- **Revisión de textos cortados:** `herramientas/revisar_cortes.js`. Se corre con Chrome propio, sin el MCP: `node herramientas/correr_revision.js herramientas/revisar_cortes.js 360x780 <lecciones>`, una lección por proceso. Si no se le pasan lecciones, revisa la prueba de nivel. Busca texto que se sale de la pantalla, que tapa un contenedor o que es más ancho que su caja.

## Logros: 65 medallas por grupo (26-nov-2026, pedido de la dueña; publicado el 26-nov, commit ead7934)
- **Las reglas** viven en el servidor (`Registro_Sprinkloud/CLAUDE.md`, «Logros del bosque»). `js/api.js` lleva una copia exacta para la versión de prueba y la libre (marcas `LOGROS:INICIO/FIN`, `copiar_logros.py`).
- **La biblioteca** muestra «Tienes N de 65 medallas» y las medallas por grupo (Constancia, Racha, Aciertos, Rondas perfectas, Etapas, Tienda y casita, Amigos y regalos, Momentos y Temporadas), cada grupo con su cuenta (`.grupos-medallas`).
- **Solo 6 a la vista** (la dueña, 26-nov: «no quiero que se vean todas, deja solo 6 visibles y lo demás se scrolea»): van en un recuadro (`.medallas-scroll`, 330 px de alto, 3 columnas fijas). Se ven el título del primer grupo y 2 filas de 3; la fila siguiente se asoma desvanecida, y el resto se desliza adentro. Comprobado a 390 px: 6 completas de 65.
- **Varias medallas a la vez** (por ejemplo, un alumno que ya practicaba mucho): si son más de dos, sale un solo festejo con todas («¡Ganaste N medallas!»). Los amigos siguen saliendo de a uno (`mostrarPremios`).
- **Mejorar, preparar y regalar** también festejan las medallas que dan (`festejar`).
- **Mientras falten los dibujos** (Gemini, etapa 22), cada medalla nueva tiene su emoji en `EMOJI`.

## Saludo corto y tarjeta de la racha con nombre (26-nov-2026, pedido de la dueña; publicado el 26-nov, commit 1367488)
- **Saludo:** la burbuja del camino dice solo «¡Hola, Lena!» (`primerNombre` en `js/app.js`). Con «Hoy toca: <tema>» crecía y tapaba al osito. Los otros mensajes de la burbuja (ya practicaste, sin energía…) no cambiaron.
- **La tarjeta de la racha** (`Compartir.dia(estado, ganados, nombre, d)`): los alumnos la comparten y la dueña la sube a las redes. **Limpia, como la pantalla final** (la dueña rechazó una primera versión con círculo, frase explicativa, «¡Terminé mi práctica de hoy!», malvaviscos, lección y el álbum de cerca: «tiene mil cosas que no se entiende nada… solo una imagen limpia y pocas letras»). Lleva solo:
  - papel liso (sin manchas ni encabezado);
  - **una imagen grande, sin marco** (`destacado(r, antes)` en `js/app.js`), y solo si tiene su dibujo (`assets/arte/`): la medalla que ganó con esta práctica (comparada con las que tenía al empezar, `antes` en `practicar_`), el amigo que llegó de visita (`amigo-<id>`) o el último sticker que compró (sin el álbum alrededor). Si no, **la fogata** de la pantalla final (`SVG_FOGATA` como imagen);
  - **«¡Increíble, Lena!»**: el nombre, sin apellido (el servidor ya manda solo el primero; `primerNombre` lo asegura en la versión libre), con una palabra de ánimo que cambia con la racha (Increíble, Genial, Bravo, Imparable, Excelente); la letra se achica si el nombre es largo;
  - **Proporciones** (revisión con la skill impeccable, 26-nov; el detector no lee un canvas, así que se revisó mirando las tarjetas): todo va como un solo grupo centrado en la **zona segura de las historias de Instagram** (250 px libres arriba y abajo, donde van el perfil y la barra de «Enviar mensaje»; antes el botón verde caía ahí). Las separaciones son fijas (80 px imagen-frase-botones, 48 entre botones). El dibujo se recorta a su contorno (`recortado`: los stickers traen mucho aire transparente y se veían chicos) y llena una caja de 820×640, del mismo ancho que los botones.
  - **dos botones esponjosos del mismo ancho (820 px)** como los de la pantalla final (`puffBoton`, copia del `.puff` de `app.css`; la dueña: «me gustan… se ven esponjosos, déjalos en la captura»): el rosa con «🔥 N», solo el fuego y el número («se entiende que es una racha sin explicación»), y el verde con «🌲 El bosque de Sprinkloud», que reemplaza al logo.
- `Compartir.casa` usa ahora el tamaño de cada calcomanía en su página (`tamBase(id, pg.id)`): en los mapas la tarjeta las dibujaba más chicas que en la app.
- Probado en `?demo=1&dia=…&semana=9` con `bosque-hoy` en `hechas: 99` (salta directo al final): saludo «¡Hola, Amiga!» y la tarjeta con el último sticker; la fogata, la medalla y el amigo, dibujados a mano con `Compartir.dia`.

## El picnic y el huerto en la tienda (26-nov-2026, publicado)
- Los dos mapas con sus 30 stickers y sus mejoras, iguales en el servidor y en `js/api.js` (los mete `vestidor_test.js` en la comprobación). Las acciones y los regalos nuevos están en `plan-escenarios.md`. El arte lo hizo `herramientas/arte.py` (`MAPAS` con `picnic` y `huerto`).
- Probado en la demo: comprar los dos mapas, 14 stickers con acción nueva, mejorarlos, pegarlos y tocarlos (todos actúan, sin errores), y los regalos en la bandeja.

## El vestidor del osito (26-nov-2026, pedido de la dueña; publicado el 26-nov con 4 prendas)
- **Osito más tierno (26-nov-2026, noche; la dueña: «el osito de Navidad es mucho más tierno que el que ahora está en el vestidor»):** la base ya no sale del personaje limpio de los stickers (alto, patas largas, sonrisa chiquita), sino de SU osito de Navidad (`Libro_Sprinkloud/img/referencias/osito-tierno.jpg`), redibujado de pie y sin nada. **Cuando ella lo apruebe**, se copia a `Libro_Sprinkloud/img/vestidor/base-aprobada.jpg` y recién entonces Gemini hace la ropa sobre él (sin aprobar, la tarea diaria salta las prendas sin gastar cupo). Las prendas del osito viejo pasaron a `img/gemini/descartados/*-osito-viejo-*`; se rehacen todas, la bufanda también (ya no sale del dibujo original). La app publicada sigue con el osito viejo hasta subir el juego nuevo completo.
- **30-nov-2026, la dueña: «sigamos con el que está ahora».** Se vuelve al osito de la app y el osito tierno queda DESCARTADO (`Libro_Sprinkloud/img/gemini/descartados/vestidor-base-tierno-2026-11-27.jpg`).
  - La base aprobada (`img/vestidor/base-aprobada.jpg`) es el osito de la app sin bufanda (`vestidor-base.jpg`, sacado de `osito-original.jpg`).
  - Volvieron sus 3 prendas (gorra roja, chompa verde y deportivos azules).
  - La bufanda vuelve a salir del dibujo original (`bufanda_original`). En `prendas.json` lleva `"gemini": false`, así no se le pide a Gemini.
  - Las 30 prendas que faltan se piden sobre esta base.
  - **Después, el mismo 30-nov:** la base pasó a ser el osito sin el mechón de pelo del cuello y el pecho (aprobado en el segundo intento).
    - Las 6 prendas del cuello y el pecho se rehacen.
    - Los gorros, la boina, el sombrero y los deportivos se recortan con la base anterior (`CON_PELO` en `vestidor.py`).
- **Crear ropa nueva:** skill `/prendas-osito` (`.claude/skills/prendas-osito/`). La única lista es `prendas.json`; `herramientas/prendas.py` la copia a `ROPA` del servidor y de `js/api.js` y a los pedidos de Gemini (`etapa24.txt`). La primera tanda (34 prendas) quedó pedida a la tarea diaria.
- **La bufanda** sale del dibujo original del osito (`bufanda_original` en `Libro_Sprinkloud/herramientas/vestidor.py`), no de Gemini: es exactamente la suya.
- **Servidor:** `comprarRopa_` y `vestirJuego_` (Registro_Sprinkloud), con las mismas reglas que la prueba. Pruebas: `Registro_Sprinkloud/pruebas/vestidor_test.js` (19).
- **La idea:** como Pou o Talking Tom: ropa que se compra con malvaviscos y se le pone al osito (gorras, chompas, camisetas, buzos, chaquetas, pantalones, shorts, medias, zapatos, deportivos, reloj…). Investigado el 26-nov: lo que más funciona es **probarse antes de comprar**, una prenda por ranura, un toque pone y otro quita, el personaje reacciona, nada de sorteos ni ropa que se vence. No hace falta ninguna librería (capas de `<img>` apiladas) ni skill nueva.
- **Decisiones de la dueña:** la bufanda de cuadritos es **una prenda que se puede quitar** (gratis y puesta desde el inicio); se entra con un **quinto botón 👕** en la barra del camino (🏡 👕 ▶ 🧺 📚; `.nav` con 5 columnas: a 320 px cada botón mide 50 px o más).
- **La pantalla** (`vestidor()` en `js/app.js`, sección `#vestidor`, música de la tienda): el osito grande (`ositoVestido(puesto)`: la base y una `<img>` por prenda, en el orden de `RANURAS`), abajo una pestaña redonda por ranura (solo el dibujo: 🧢 🧣 👕 🧥 👖 🧦 👟 ⌚) y la ropa de esa ranura.
  - Prenda suya: un toque la pone (el osito da un saltito) y otro la quita. Se guarda 0,7 s después del último toque (`Api.vestir`), un solo pedido.
  - Prenda que no es suya: se la **prueba** (se ve puesta, con un aro) y aparece el botón esponjoso con su precio; tocarla otra vez o salir la quita. Al comprar: caja, confeti y queda puesta (`Api.comprarRopa`).
  - Tocar al osito: se mueve un poquito. Sin textos ni instrucciones.
- **Datos** (`js/api.js`, motor de la prueba; **el servidor todavía no lo tiene**): `ROPA` ({id, nombre, ranura, precio}), `RANURAS` (de abajo hacia arriba: medias, piernas, pies, torso, abrigo, cuello, muñeca, cabeza), `j.extras.ropa` (lo comprado; la bufanda siempre es suya) y `j.extras.puesto` ({ranura: prenda}; si no hay, `{cuello: 'bufanda'}`). El estado trae `juego.ropa`, `juego.puesto`, `catalogo.ropa` y `catalogo.ranuras`. Solo se venden las prendas con dibujo (`js/ropa.js`).
- **Arte:** `Libro_Sprinkloud/herramientas/vestidor.py` (Gemini EDITA al osito y se recorta solo la prenda; ver su `CLAUDE.md`, etapa 24) → `python herramientas/vestidor_app.py` → `assets/vestidor/base.webp`, `<id>.webp` (lienzo entero, se apilan sin acomodar) y `<id>-mini.webp` (el botón), más `js/ropa.js`.
- **Al cierre del 30-nov hay 24 prendas** sobre el osito sin el pelo del cuello, en la prueba y sin subir. Faltan 10: shorts rojo, las 3 medias, deportivos rojos, zapatos café, botas de lluvia, sandalias y los 2 relojes.
  - Con 6 a 8 ranuras, las pestañas van en dos filas parejas en el celular (`.ranuras:has(...)` en `css/app.css`).
  - Gemini pinta los pantalones bajos en la cadera: con una camiseta se ve una franja de pancita entre las dos. Lo decide la dueña.
- **Antes, en la mañana del 30-nov, había 12 prendas,** todas revisadas: calzan y tienen el color pedido.
  - Desde el 26-nov: la base, la bufanda (gratis), gorra roja (120), chompa verde (250) y deportivos azules (300).
  - Nuevas del 30-nov: gorro de lana, sombrero de paja, boina, bufanda roja, corbatín, pañuelo, camiseta amarilla y camiseta de rayas.
  - Gemini no pintó la camiseta con la nota musical: sprinkloud@gmail.com no la entregó dos veces seguidas, así que se pide otra vez.
- **Probado** en `?demo=1&malvaviscos=400` a 390×844 y 320×640: probar, comprar (descuenta), cambiar de ranura, poner, quitar y guardar.
- **Falta:** las 33 prendas de la primera tanda (llegan con la tarea diaria; se revisan y se suben con `/prendas-osito`) y, si la dueña quiere, el osito vestido en la tarjeta de la racha.
- **8-dic-2026: 33 prendas en la app, sin publicar.** Entraron 9: shorts rojo, las 3 medias, deportivos rojos, zapatos café, botas de lluvia, sandalias y el reloj deportivo. Ya estaban en `ROPA` con su precio, así que el servidor no cambia. Ahora hay 8 ranuras (se suman medias y muñeca): las pestañas quedan en dos filas de 4, también a 320 px.
  - **Falta el reloj dorado:** el dibujo de Gemini está bien, pero `vestidor.py` lo borró al recortar (el dorado se confunde con el pelaje). `vestidor_app.py` ahora salta las prendas vacías («OJO: prenda vacía»), para no vender una prenda invisible.
  - Probado en la demo (`?demo=1&malvaviscos=2500`, 390 y 320 px): las 9 se prueban y se ven puestas, comprar descuenta (reloj, medias y sandalias: 560) y quedan puestas juntas; 0 errores.

## Temporadas en la rama `temporadas` (sin subir, pedido de la dueña del 26-nov)
- San Valentín, Día del Niño, de la Madre, del Padre y de la Música están **solo en la rama local `temporadas`** (commit 580e74a), para no subirlas por error. La dueña aprueba primero sus dibujos y su música.
- **Para seguir con ellas:** `git checkout temporadas` (y `git merge main` para traer lo nuevo). **Nunca** `git push` de esa rama sin su «upload».
- **Música:** las candidatas de cada temporada están en `BITACORA.md` (26-nov); ella las va aprobando.

## Modo Navidad (25-nov-2026, pedido de la dueña; publicado el 25-nov, commit 150fd92)
- **Cuándo:** `BOSQUE_NAVIDAD` en `js/config.js` (del 25-nov-2026 al 6-ene-2027, con la fecha del celular). `config.js` pone `data-temporada="navidad"` en `<html>`. Para verlo en otra fecha: `?navidad=1`; para apagarlo: `?navidad=0`.
- **El dibujo de la dueña:** `assets/ilustraciones/osito navidad.jpeg` (el osito con gorro, chocolate, árbol y regalos). `herramientas/navidad.py` arma:
  - `osito-navidad.webp` (113 KB): la entrada y la ilustración de arriba del camino (`OSITO_ESCENA` en `js/app.js`);
  - `osito-navidad-cara.webp` (8 KB): el circulito de la lección de hoy en el mapa.
- **Lo que cambia en la pantalla** (`js/app.js` y el final de `css/app.css`):
  - **Nieve que cae:** dos capas fijas (`body::after` y `#app::after`), 7 y 10 copos al azar por cada cuadro de 240 px, a 16 s y 26 s por vuelta. Solo se mueven con `transform`. No caen en la práctica (`data-pantalla`, que pone `ir()`) y quedan quietas con movimiento reducido. No se pueden tocar.
  - **Guirnalda de 11 foquitos** sobre la ilustración del camino (`GUIRNALDA`). Titilan solo con opacidad.
  - **El mapa:** el fondo nevado, nieve en las piedras (`NIEVE_PIEDRA`) y en las puntas de los pinos, esferas en los pinos y regalos en lugar de hongos.
  - **Botones:** los ocres (practicar, comprar, mejorar, «¡Ahora tú!») pasan a rojo de Navidad, con letra blanca (5,9:1).
  - **Otros cambios:** «🎄 Entrar al bosque» y confeti de ❄️ ⭐ 🎄 🎁.
- **Sonidos** (`js/sonido.js`, `navidad()`). Sin el «golpe» ni el «viento» (ruido) que no le gustan a la dueña:
  - el toque de los botones es un «tilín» de cascabel (`cascabeles`: campanitas agudas y desafinadas entre sí, que no forman nota);
  - la calcomanía, una campanita;
  - la hoja del libro, un cascabel muy suave;
  - la caja de la tienda, cascabeles, el «¡ding!» y las monedas;
  - el festejo final, «Jingle Bells» en campanitas (melodía tradicional, sintetizada, unos 2,8 s).
- **Música:**
  - `BOSQUE_NAVIDAD.musica` reemplaza las pistas del mapa, la tienda, la casita y la biblioteca. En Navidad no hay pájaros en el mapa; la fogata sigue.
  - **Las 13 pistas** (CC0, OpenGameArt, niveladas a −24 dB a 96 kbps; la dueña las eligió todas): una por escena (`navidad-tienda.mp3`, `navidad-casita.mp3` y `navidad-biblioteca.mp3`) y 10 que van cambiando en el mapa, una tras otra (`navidad-mapa-1` a `-10`). Unos 19 MB en total; se bajan de a una, cuando suenan. Autores en `CREDITOS.md`.
  - **Buscador** de música CC0 de Navidad: [OpenGameArt](https://opengameart.org/art-search-advanced?keys=christmas&field_art_type_tid%5B%5D=12&field_art_licenses_tid%5B%5D=4&sort_by=count&sort_order=DESC).
  - **Al agregar una pista:** nivelarla igual y anotarla en `CREDITOS.md` antes del «upload».
- **La práctica no cambia** (la dueña: los ejercicios y los ejemplos tienen que oírse fuertes, claros y limpios). `navidad()` en `js/sonido.js` da falso en la pantalla de práctica, así que ahí suenan los sonidos de siempre, sin música ni nieve. Los ejemplos de los libros callan todo (`callar`) y apagan la música antes de sonar, como siempre.
- **Para la próxima Navidad:** cambiar las fechas en `config.js`.
- **Stickers de Navidad en la tienda (9-dic-2026, pedido de la dueña):** pestaña «🎄 Navidad», la primera, solo con `NAVIDAD` (en `tienda()`). Arriba va la escena `assets/ilustraciones/navidad-amigos.webp` (cuadrada, `.navidad-vista`); abajo, 11 stickers con `lugar: 'navidad'` y sin mapa, en `TIENDA` del servidor y de `js/api.js`: `navidad-<amigo>` (7, con el búho, a 90) e `invierno-<amigo>` (4, a 70; sin el osito, ver abajo), con `tam`. Fuera de Navidad no se ven en la tienda (tampoco en «Casita»), pero lo comprado queda en la bandeja. El arte lo hace `arte.py` (`TEMPORADA`) desde `Libro_Sprinkloud/img/stickers/sticker-temporada-*.png` y `gemini/temporada-grupo-navidad.jpg`.
  - **Retirado el 21-dic-2026 (publicado):** `invierno-osito`, «Osito con chocolate» (la dueña: «totalmente fuera de nuestro estilo, amarillento… sácalo»). `RETIRADOS` (`{id: precio}`, igual en `js/api.js` y en el servidor) lo quita de la bandeja y del álbum de quien lo compró y le devuelve los malvaviscos, sin avisos. Para retirar otro sticker: sacarlo de `TIENDA` en los dos, sumarlo a `RETIRADOS` en los dos y borrar su arte (también de `js/arte.js` y de la lista de `arte.py`).
  - **Ojo con `arte.py`:** rehace todo lo que sea más viejo que el propio script. Después de editarlo, `touch -d "<fecha vieja>" herramientas/arte.py` antes de correrlo, para que haga solo lo nuevo.

## Retratos de los amigos (9-dic-2026)
- `RETRATO(id)` (en `app.js` y `compartir.js`) es el sticker del amigo, `assets/arte/amigo-<id>.webp`, el mismo del álbum. Antes eran los dibujos viejos de cuento (`assets/ilustraciones/<amigo>.webp`), que se borraron junto con `osito-casa.webp` (sin uso).
- En los círculos (biblioteca, premio, encuesta) se acerca a la cara: `object-fit: contain; transform: scale(1.7); transform-origin: 50% 12%`. La tarjeta para compartir un amigo lo dibuja entero dentro del círculo.
- `osito-bosque.webp` sigue: es la escena del camino y el osito de las actividades.

## Prueba de nivel más exigente (25-nov-2026, publicado)

- Caso: una alumna repitió la prueba y subió de la etapa 3 a la 5 sin saber esos temas. Con 3 preguntas por etapa, de 2 o 3 opciones, aprobadas con 2, adivinando se pasaba una etapa entre 1 de cada 4 y 1 de cada 2 veces.
- `js/encuesta.js`: `BANCO` con 6 preguntas por etapa (1 a 6), casi todas de 4 opciones (la primera es la correcta; en pantalla se mezclan). `armar(soloEtapa)` saca 4 al azar por etapa; `evaluar(preguntas, respuestas)` aprueba la etapa con 3 bien y la cierra con 2 fallas (salta lo que sobra de una etapa aprobada). Simulado: adivinando se pasa una etapa 5 de cada 100 veces y dos seguidas, menos de 1 de cada 300.
- «Subir de nivel» (`encuesta(true)` en `js/app.js`) pregunta solo por la etapa de su lección actual; si la aprueba, va al comienzo de la siguiente. En la etapa 7 el botón no aparece. El servidor (`topeSubida_`) y el modo libre de `js/api.js` tampoco dejan subir más de una etapa.
- Probado en `?demo=1&encuesta` a 390 px: sabiendo las etapas 1 y 2, salen 3 preguntas de la 1, 3 de la 2 y 2 de la 3, y empieza en la Etapa 3 · Lección 1.

## Sonidos más claros (3-nov-2026, pedido de la dueña)
- **Toque de botón** (`Sonido.toque`): el 3-nov fue una nota aguda de piano, que se mezclaba con las notas de los ejercicios. Desde el 4-nov es un «tic» corto sin nota (ver «Sonidos que no se mezclan»).
- **Cambio de pantalla** (`Sonido.pagina`): ya no suena. El soplido también se oía como «posh» en cada botón.
- **Pulso del ritmo** (`Sonido.tambor`, en las actividades y los ejemplos): una campana clara y corta (`campana(t, 88, .34, .4)`). El tambor sonaba muy grave y casi no se oía en el celular.

## Motores copiados del sitio, 7-nov-2026 (revisión de enlaces de los libros)
- Se volvió a correr `herramientas/copiar_motores.py`:
  - `oido.js` trae 3 ejercicios nuevos (`progresiones`, `reposoMenor` y `dictado`), que la guía v9 usa en las lecciones 39, 41 y 46. Sin ellos, el bosque habría caído en «¿sube o baja?»;
  - `leccion.js` y `hoja.js` traen los temas 10, 22 y 23 corregidos y la hoja 10 del violín con la escala de Re;
  - `lectura.js` trae el ancho mínimo de 220 px.
- `copiar_motores.py` se salta el parche de 220 px si el sitio ya lo trae.
- `actividades.js`, en `poolNotas`: el sitio suma notas con alteración (`'f/4:#'`, `[tecla, clave, '#']`) en las lecciones 10 a 19 del violín y en la 25. El juego del bosque responde con nombres naturales, así que las deja fuera. Prueba: `Registro_Sprinkloud/pruebas/juego_test.js` 117/117.

## Hojas con todos los ejercicios de los libros nuevos (7-nov-2026)
- Se volvió a correr `herramientas/copiar_motores.py`. `hoja.js` trae los ~45 tipos de ejercicio nuevos de `página_Sprinkloud/practica/hojas.html` (ver su `CLAUDE.md`, sección del 7-nov): ritmo, pulso y metrónomo, ostinato, escalera, melodías por pasos y saltos, leer una melodía, ligaduras y síncopa, enarmónicos y becuadro, nota de arriba, menor armónica y V en menor, progresiones, pentatónica, ordenar dinámicas y tempos, forma y repeticiones, anacrusa, acompañar con I-IV-V y modos desde cualquier nota. `leccion.js` trae los temas de la guía v9 y el violín 9 a 19 en Do (do fijo). `palabras.js` trae 108 palabras. El parche de `lectura.js` (`Math.max(220, …)`) sigue vivo.
- **Las 60 lecciones tienen hoja** (`SIN_HOJA` vacío): ahora también la 1, 44, 46, 49 y 52. La actividad de hoja (`hoja` en `js/actividades.js`) no cambió: arma cualquier tipo, pone el primer ítem como «Ejemplo ✓», marca verde o rojo y a la segunda vuelta muestra las respuestas. `leerMelodia` devuelve dos ejercicios (la melodía y las preguntas sobre ella): `ejerciciosDe` ya los entrega aplanados.
- `css/app.css`: `.hoja-papel .solucion` ocupa su propia línea; y para la biblioteca, las clases nuevas de `Libro_Sprinkloud/plantilla/libro.css` dentro de `.libro-hoja`: `.ejercicio`, `.num-ej`, `.items` (`.it`), `.sol` y `.sol-leccion`.
- `herramientas/revisar_cortes.js`: con `INS=piano,violin` recorre los dos instrumentos, y ahora también junta los errores de la consola (no solo los de JavaScript).
- **Arreglos de 320 px que salieron en el recorrido:** la barra de pasos de la práctica (hasta 6 actividades) empujaba los malvaviscos fuera de la pantalla: bajo 380 px los circulitos miden 26 px y van con 4 px de separación. «Aumentada» y «Disminuida» no cabían en los botones del oído: bajo 380 px la letra de `.respuestas-juego .puff .cara` es de 1rem.
- **Recorrido (`revisar_cortes.js`, piano y violín, la práctica entera respondiendo sola):** las 60 lecciones a 320×640 y a 360×780 dieron 0 textos cortados y 0 errores de consola, con los arreglos de arriba. Se corre una lección por proceso, con 4 procesos como máximo y un tiempo límite por proceso: con 10 Chrome a la vez, Vosk se quedó sin memoria («Array buffer allocation failed») y algunos lotes se trabaron.

## Revisión del libro 1 de piano (10-nov-2026)
- **Lectura de notas** (`notas` en `js/actividades.js`): con 3 notas o menos puede repetir la misma, pero nunca 3 veces seguidas. Antes, sol y mi salían siempre alternadas.
- **Sonido** (`js/sonido.js`): `latencyHint: 'interactive'`, el audio se despierta con el primer toque en cualquier parte, y `nota()` suena al instante (antes, +20 ms).
- **Motores:** se volvieron a copiar con `copiar_motores.py`. La hoja de la lección 1 ya no tiene el metrónomo.

## Libro de la biblioteca y botón del ejemplo (11-nov-2026, revisión del libro 1 con la dueña)
- **Libro de la app** (`hojasDe` en `js/app.js`): como el libro es solo teoría, la segunda hoja de varias lecciones quedaba vacía, y en el celular «Míralo» se cortaba abajo de la primera. Ahora «Míralo» (el h3 y sus `.diagrama`) pasa al comienzo de la segunda hoja, igual que en el PDF, y una hoja sin texto ni imagen no se muestra. `ponerEjemplos` pone los botones «Escúchalo» en la hoja que tiene el dibujo.
  - (14-nov) Desde «Míralo» se mueve **todo** lo que sigue, también los párrafos que van entre dos dibujos (libro 3, lección 4: ligadura → explicación de la síncopa → síncopa), y «Escúchalo» va debajo del último dibujo.
- **Botón del ejemplo** (`ejemplo` en `js/actividades.js`): está desde el principio y dice «Ejemplo 👀», apagado y gris (`.plomo`), mientras el osito muestra. Al terminar cambia a «¡Ahora tú! ✨». La dueña empezó a tocar el tambor durante el ejemplo y se le reiniciaba. En el pulso, el tambor y las teclas no cuentan mientras dura el ejemplo.
- `herramientas/libros_demo.js` corta las lecciones igual que `apiLibro_`, desde «Ejercicios» (solo teoría). Antes la demo seguía mostrando los ejercicios.
- **Para revisar un libro de la app:** con el servidor local en 8020, `node Libro_Sprinkloud/herramientas/capturar_libro_app.js N` guarda las capturas en `Libro_Sprinkloud/revision-app/`.

## Rapidez (12-nov-2026; la dueña: «se demora una eternidad en cargar cada cosa»)
- **El servidor:** cada pedido tardaba de 5 a 9 s porque la web app llevaba los libros dentro del código. Ahora los libros están en una hoja de cálculo aparte (ver `Registro_Sprinkloud/CLAUDE.md`, «Rapidez»).
- **La práctica no espera al servidor** (`practicar_` en `js/app.js`): cada actividad se guarda por detrás, en orden (`cola`), y el alumno pasa enseguida a la siguiente. Los malvaviscos se suman cuando llega la respuesta, sin sonido, porque puede estar en un ejercicio de oído. Solo al final se espera lo que falta, con el osito «Avivando la fogata…». Con energía (versión libre) se sigue esperando cada actividad, porque la energía decide si puede seguir. Prueba con un servidor simulado de 4 s por guardado: el alumno pasó de actividad sin esperar y llegó al final con sus malvaviscos.
- **Entrar:** el estado se pide apenas se abre la página (`entrada`), mientras el alumno mira la portada. Si ese pedido falló, se repite al tocar «Entrar».
- **Biblioteca:** el libro de su etapa se empieza a bajar al abrir la biblioteca, antes de tocar el lomo (`Api.libro` guarda la promesa).
- `herramientas/libros_demo.js` lee los libros de `Libro_Sprinkloud/datos-app`.

## La casita animada: se intentó y se descartó (12-nov-2026)
- **Lo que se probó, en ese orden:**
  1. el osito como títere por piezas, caminando sobre el dibujo de la casita con fronteras invisibles y usando los muebles;
  2. una casa armada por código;
  3. una casita nueva en un mapa con cuadrícula, con arte de Gemini y después con los stickers de la tienda.
- **La dueña:** «no me gustó como quedó». Se fue por la **opción 2**: escenarios con stickers. **Se borró todo** (el código, el arte de prueba y las piezas del títere), y la app quedó igual que la publicada.
- **Lo que se aprendió:**
  - a los alumnos les gusta pegar stickers sobre un fondo;
  - el juego no explica reglas (memoria `sprinkloud-juego-sin-reglas`);
  - la casa nunca debe competir con los muebles;
  - nada de dibujos pálidos ni verdosos apagados.

## El álbum: mapas, amigos como stickers, mejoras y regalos (16-nov-2026, PUBLICADO el 16-nov)

Las decisiones, los precios y la tabla de stickers y mejoras de cada mapa están en **`plan-escenarios.md`**. La dueña lo vio en vivo y dijo «upload» el mismo 16-nov; lo que siga (los stickers que va pintando Gemini) se revisa y se sube los viernes en la noche.

- **Páginas del álbum** (`paginas()` y `casita()` en `js/app.js`): la casita y cada mapa de la tienda (`tipo: 'mapa'`). Arriba del lienzo hay una pastilla por página. La que todavía no se compró se ve gris, con 🔒 y su precio, y lleva a la tienda en la pestaña de ese mapa.
  - Cada calcomanía pegada guarda `e`, la página donde está (sin `e`, la casita). Lo que ya estaba pegado sigue igual.
  - **Cámara libre** (pedido de la dueña, 16-nov tarde: «en lugar de las etiquetas de las habitaciones, que se pueda hacer zoom y deslizarse por el escenario»): ya no hay pestañas de cuartos en ninguna página. Dos dedos o la rueda acercan (hasta 4 veces), un dedo desliza, y hay dos botones de lupa. `camaras` recuerda la cámara de cada página; la casita empieza en 1,3 y un mapa se ve entero.
    - Sin acercar no hay nada que deslizar: ahí el lienzo deja que el dedo baje la pantalla (`touch-action: pan-y`).
    - `CUARTOS` sigue existiendo solo para ordenar la tienda.
  - Cualquier calcomanía se pega en cualquier página que el alumno tenga. `tamBase(id, pagina)` da su ancho: los stickers de mapa traen `tam`; en un mapa todo se ve un poco más grande que en la casita.
  - Se quitó la frase «Toca una calcomanía y arrástrala»: sin instrucciones, y así la pantalla cabe en un celular sin bajar.
- **Los amigos son calcomanías** (`amigo-<id>`): los que están de visita (`estado.juego.personajes`) aparecen en la bandeja. Su tamaño sale de `BOSQUE_AMIGOS` (`js/arte.js`): del osito (1) al ratón (0,35).
  - `estado.juego.amistad` = `{puntos, siguiente: {id, faltan}}`. La tienda («Amigos») y la biblioteca dicen cuántos días faltan para el siguiente. El juego no avisa cuando uno se va.
- **Jugar o lápiz** (pedido de la dueña, 16-nov tarde: «con el botón de lápiz se puede mover los stickers, para que al tocar las cosas hagan su acción sin seleccionar el sticker; lo que sí se puede mover son los personajes»):
  - **Jugar** (así se abre): tocar una cosa la hace actuar (`tocar`), sin elegirla. Las cosas no se mueven: el dedo que cae sobre ellas desliza la cámara. **Los amigos sí se arrastran siempre.**
  - **Lápiz ✏️** (`editar`): las calcomanías se eligen, se arrastran y tienen sus herramientas (achicar, agrandar, voltear, encima, debajo, volver a la bandeja). Con el lápiz, tocar no hace la acción.
  - Pegar una cosa desde la bandeja enciende el lápiz y la deja elegida, porque hay que acomodarla. Pegar un amigo no.
  - Menos de 5 px no cuenta como arrastrar ni como deslizar: sigue siendo un toque.
- **Mejoras** (`t.mejora` en el catálogo, `estado.juego.mejoras`). Lo que pasa al tocar una cosa en el modo de jugar:
  - **Ya mejorada:** actúa (`actuar` → `jugar`).
  - **Mejorada y prepara un regalo** (estufa → galletas, olla → cacao, caña → pescado): lo prepara al toque (`preparar`). Se ve salir lo que costó («−10») y el regalo queda en la bandeja con su cuenta (hasta 9; llena, la ficha del regalo salta y no cobra).
  - **Se puede mejorar y todavía no:** sale una estrella con su precio y nada más (la dueña: «con una estrella está bien»; el cajón al tocar interrumpía). Se mejora con el lápiz o en la tienda; ahí sí se abre el cajón con el dibujo, lo que va a hacer y el precio (`ofrecerMejora`), y al mejorarla muestra sola su acción.
  - **Sin mejora posible:** nada.
  - También se mejora con el lápiz (la estrella con el precio, junto a las herramientas) y desde la tienda (botón en la tarjeta y pestaña «⭐ Mejoras»).
- **Dar un regalo** (`dar`), en cualquier orden: tocar al amigo y después el regalo de la bandeja, o tocar el regalo (queda listo, con un aro) y después al amigo. El amigo salta con corazones y el regalo desaparece. Un amigo que se toca sin regalo saluda con un saltito.
- **Sin esperas** (la dueña, 16-nov: «la carga y el tiempo de espera tienen que estar nulos o mínimos»). Cada pedido al servidor tarda de 2 a 3 s, así que nada del álbum ni de la tienda lo espera:
  - `porDetras(cambio, pedido, alLlegar)` en `js/app.js`: aplica el cambio en `estado.juego` con la misma regla del servidor (cobrar, sumar al inventario, a las mejoras o a la despensa), repinta al instante y manda el pedido por detrás, en una sola cola y en orden (`colaJuego`). Lo usan comprar, mejorar, preparar un regalo, darlo y guardar el álbum.
  - Mientras haya pedidos en camino (`pendientes`), las respuestas viejas no pisan lo que se ve. Con la última, el estado del servidor reemplaza al de la app.
  - Si el servidor rechaza algo: aviso, se vuelve a pedir el estado y se repinta la pantalla.
  - Guardar el álbum: `estado.juego.casa` se pone al día en el momento, así salir y volver a entrar muestra lo mismo aunque el envío siga en camino (va 0,7 s después del último cambio).
  - Dos toques pegados (menos de 0,6 s) en la estufa no cobran dos veces.
  - **Dibujos:** `precargarAlbum()` baja, mientras el alumno mira el camino, los fondos de sus páginas y los dibujos de sus calcomanías y amigos. El selector de páginas usa miniaturas de 120 px (`…-mini.webp`, 3 a 4 KB, las hace `arte.py`): no baja el paisaje entero de un mapa que todavía no tiene.
  - Probado con un servidor que tarda 2,5 s por pedido (`probar_camara.js`): la estufa responde en menos de 150 ms y lo guardado al final es igual a lo que se ve.
  - **Contra la app publicada:** `BOSQUE=https://sprinkloud.github.io/sprinkloud/ node herramientas/probar_camara.js` (16-nov, después de subir: 96 de 96).
- **Movimiento** (skill `animate`, de Emil Kowalski): `MOVIMIENTOS` en `js/app.js`, con la API de animaciones del navegador sobre `.calco-arte` (el botón ya usa `transform` para su lugar). Solo `transform` y `opacity`, con las curvas de `app.css`. Las chispitas (`chispa`) son notas, gotas, corazones o el dibujo del regalo. La lámpara es un estado (`.encendida`, transición de 200 ms). Con movimiento reducido el dibujo solo parpadea y las chispitas no viajan.
  - El pez es la única caída con una curva que acelera: sube frenando y cae acelerando, como cualquier cosa que salta.
- **Sonido:** `Sonido.juguete(tipo)` en `js/sonido.js`, todo sintetizado. Devuelve cuánto dura. La música de la escena se calla mientras suena una canción.
- **Tienda** (`tienda(filtro)`): Casita · Sala · Cocina · Dormitorio · Jardín · un filtro por mapa · ⭐ Mejoras · Amigos.
  - La tarjeta del mapa muestra el paisaje, el precio y una barra con lo ahorrado.
  - Los stickers de un mapa que no se tiene se ven grises con 🔒.
  - El sello redondo sobre un dibujo dice qué hará al mejorarlo.
- **Compartir:** la tarjeta dibuja la página que se está viendo (`Compartir.casa(…, pagina)`).
- **Modo de prueba** (`js/api.js`): las mismas reglas del servidor (`TIENDA`, `MEJORAS`, `amistad`, `mejorar`, `usar`, `dar` y `casa` con amigos y `e`). Lo nuevo va en `j.extras` (`mejoras`, `amistad`, `despensa`), igual que la columna Extras del servidor.
  - **Para probar sin practicar semanas:** `?demo=1&malvaviscos=2500&amistad=14` (solo en la prueba, nunca en la versión libre; se aplica una vez por dirección).
  - `node herramientas/probar_album.js`: 34 comprobaciones, las mismas del servidor (`Registro_Sprinkloud/pruebas/album_test.js`). Hay que correrla cada vez que cambien las reglas en cualquiera de los dos.
- **Arte** (`herramientas/arte.py`): `MAPAS` (los 30 stickers de cada mapa), `REGALOS` y `AMIGOS`. Genera `assets/ilustraciones/escenario-<mapa>.webp`, `assets/arte/<mapa>-<nombre>.webp`, `regalo-<id>.webp` y `amigo-<id>.webp`.
- **Probado en vivo** (Playwright, 16-nov) a 320×640, 390×844, 768×1024 y 1280×720: comprar el mapa, sus stickers, pegar, mejorar, las acciones, preparar y dar regalos. Nada se sale de la pantalla y no hubo errores de JavaScript.
  - **`node herramientas/probar_camara.js`** (96 comprobaciones, con el servidor local en 8020): la cámara (con su goma y su inercia), el modo de jugar, el lápiz, los arreglos de la revisión de animaciones y que nada espere al servidor, en esos cuatro tamaños. Abre su propio Chrome sin ventana, así no molesta en el navegador que la dueña está mirando.
- **Auditoría antes de subir** (`/impeccable audit`, 16-nov): el detector no encontró antipatrones en lo nuevo (solo avisos de colores sueltos; la luz de la lámpara pasó a ser el token `--luz-calida`). Botones de 44 px o más con su nombre para lectores de pantalla, movimiento reducido cubierto, gestos probados con toques sintetizados. **Pendiente menor:** con teclado se puede acercar (lupas) pero no deslizar la cámara.
- **Revisión de animaciones** (`/review-animations`, la corrió la dueña el 16-nov; Claude no puede lanzarla): salió «bloqueo» por tres cosas y cuatro de pulido. Las siete quedaron arregladas y publicadas el mismo día:
  - **Otro toque no reinicia al sticker que ya está actuando** (`jugar` marca su animación con `id = 'accion'`): antes la canoa a mitad de viaje saltaba a su lugar.
  - **La sombra va en `.calco-arte`,** que es lo que se mueve, y no en el botón: con la sombra en el padre, cada cuadro volvía a pintar el sticker.
  - **El pez** sube y cae con curvas simétricas (`SUBE` y `CAE`, las «Quad» de easings.net).
  - **`--zoom`** se escribe solo cuando cambia y con el gesto en reposo (`fijarZoom`); lo demás que depende del zoom, solo al cambiar (`fijar`).
  - **Péndulos** (`pendulo`): el metrónomo y el atril van de extremo a extremo y pasan por el centro sin detenerse; el metrónomo cruza el centro justo en cada clic.
  - **El reloj cucú** se sacude con cada «cu-cú» (0 y 0,7 s).
  - **Cámara con goma e inercia:** pasado el borde la página cede cada vez menos (`goma`) y vuelve al soltar; soltar con impulso la deja andando un poco (`.deriva`, 480 ms); un dedo que cae la detiene donde va (`detener`). Con movimiento reducido, nada de esto anima.
  - **Ojo:** antes de pedir una transición de la cámara hay que hacer que el navegador vea dónde está (`getComputedStyle(capa).transform` en `camara`). Si el último movimiento del dedo y el soltar llegan en el mismo cuadro, sin eso anima también ese tramo y la página «rebota» hacia atrás.
- **El lago completo (20-nov-2026, PUBLICADO):** el mapa tiene sus 30 stickers en la tienda.
  - 24 stickers nuevos y 19 mejoras, iguales en el servidor y en `js/api.js` (la tabla está en `plan-escenarios.md`).
  - **6 acciones nuevas** (`MOVIMIENTOS` en `js/app.js`, `Sonido.juguete` en `js/sonido.js` y su dibujito en `ACCION_ICO`): `revolotear`, `esconder`, `aletear`, `viento` (como `mecer`, pero gira desde abajo: los juncos están plantados), `roer` y `campana`.
  - **Regalo nuevo:** `sopa` (la fogatita con olla, 8 malvaviscos). `sopa` y `pescado` se ven como emoji hasta que tengan su dibujo `regalo-<id>.webp`.
  - **Probado:** `album_test.js` 39 de 39, `probar_album.js` 39 de 39, `probar_camara.js` 96 de 96, y en el navegador los 30 pegados en el lago y tocados uno por uno: cada uno hace lo suyo y no hay errores.
- **Falta:** probarlo en un iPhone y un Android de verdad (pellizco y sonidos), y los dibujos de los regalos `pescado` y `sopa`.

## Ordenar sostenidos o bemoles: se anota y se compara (21-nov-2026, pedido de la dueña; publicado)
- En la actividad de armaduras (`armadura` en `js/actividades.js`), la pregunta de ordenar ya no pide siempre las 7: pide una cantidad al azar, de 2 a 7 («Toca los 4 primeros sostenidos en orden»), con los 7 botones a la vista.
- Cada toque se anota en la hilera «Tu orden» (con ↩ se quita la última). Al terminar aparece debajo la hilera «El orden» correcto, y las casillas de «Tu orden» quedan en verde o rojo. El pentagrama muestra la armadura con esa cantidad.
- Se quitaron la frase «N de 7 en su lugar. Mira las rojas» y la línea con el orden: la comparación lo dice sola. Solo dice «¡Perfecto!» cuando todo está bien. Si hay errores, la comparación se queda 4,2 s antes de seguir.
- CSS: `.ranuras-orden` contiene dos `.hilera-orden` (`--n` = cuántas casillas). Con 7 casillas cabe en 320 px.
- Es lo mismo que hace `página_Sprinkloud/practica/armaduras.html`. `herramientas/probar_orden.js` es de la versión anterior (espera 7 lugares y el mensaje viejo): hay que ponerlo al día antes de volver a usarlo.

## Intervalos en dos pasos y hojas con poco texto (27-nov-2026)
- **El juego del teclado** (`teclado()` en `js/actividades.js`, lecciones 27 a 29 de piano): el ejemplo animado dice primero «1 · Do, Re, Mi = 3 notas → 3ª» y después cuenta los semitonos. Al acertar dice «¡Sí! 3 notas · 4 semitonos». La consigna es «Cuenta notas y semitonos». Es el mismo método de los libros: se cuentan las notas para el número y los semitonos para el nombre.
- **La hoja** (`js/motores/hoja.js`, copiada de `página_Sprinkloud/practica/hojas.html` con `herramientas/copiar_motores.py`):
  - trae el ejemplo de los dos pasos en las lecciones 27 a 29, con sus estilos `dp-*` al final de la sección de la hoja en `css/app.css` (los nombres llevan `dp-` porque la app ya usaba `.paso` y `.n`);
  - tiene títulos cortos y casi sin consignas;
  - las prácticas de los libros 1 y 2 piden solo lo que el libro ya enseñó.
- **`copiar_motores.py` busca el comentario `/* [tema, meta] de cada semana */` en `leccion.js` del sitio:** no hay que cambiarlo.

## Subida de stickers de los lunes y jueves (8-dic-2026, pedido de la dueña)
- La tarea de Windows «Sprinkloud subir stickers» corre un agente de Claude los lunes y jueves a las 15:00 (`herramientas/subir-stickers/`: `correr-oculto.vbs` → `correr.ps1` → `claude -p` con `INSTRUCCIONES.md`). Reemplaza la idea de «se sube los viernes en la noche» de `plan-escenarios.md`.
- Publica **solo arte** ya revisado: ropa, medallas, stickers y dibujos de regalos de los mapas que ya están en la tienda. Los mapas nuevos, las temporadas (rama `temporadas`), los personajes por temporada y el búho no entran solos.
- Publica desde copias limpias (`git worktree`), así no se suben cambios a medio hacer de otras sesiones; el servidor (`clasp push`) también.
- Si la tarea de Gemini (14:30) sigue corriendo, espera hasta 3 horas. Lo que hizo queda en `herramientas/subir-stickers/registro.md` y `tarea.log` (este no va a git).
- **`arte.py` ya no rehace los amigos** que están en la app: la tarea diaria vuelve a recortar los personajes limpios cada día y el recorte cambia un píxel, y eso rehacía `amigo-*.webp` y sus tamaños sin dibujo nuevo. Con `--amigos` los rehace todos; un amigo nuevo (el búho) entra solo.
- **Lo publicado:**
  - 10-dic-2026: nada (esperó a la tarea de Gemini y no dejó registro).
  - 14-dic-2026: 24 medallas de la etapa 22 (commit 8d5b934). Quedan 52 de 53 con dibujo; falta `mapa1`, que se apartó por las letras de la brújula.
  - 17-dic-2026: nada (Gemini no entregó dibujos nuevos desde el 14-dic).
  - 21-dic-2026: nada. Llegó solo `bosque-mapa1` y se apartó otra vez por las letras de la brújula.
  - 24-dic-2026: nada para la app. Se revisaron 61 dibujos del 22 y 23-dic: se apartaron `bosque-mapa1` (letras otra vez) y 9 de temporada (bufanda del osito verde y azul, un zorro con dos colas, un ratón café).
  - 28-dic-2026: la medalla `mapa1`, ya sin letras (commit 4f7fe7a): las 53 medallas de la etapa 22 tienen dibujo. Se apartaron 8 de temporada (la bufanda del osito verde y azul, un ratón café).

## Libro 5 sin desfase (15-dic-2026, publicado)
Revisión de las lecciones 38 a 46 (ver `página_Sprinkloud/CLAUDE.md`, misma sección).
- `herramientas/copiar_motores.py` corrido: `hoja.js` (las hojas 39 a 43 nuevas), `leccion.js` (la 41 «Progresiones menores») y `oido.js` (`reposo.crear(o)` con la lección).
- `js/actividades.js`, `oido()`: `opts` lleva `semana: o.semana`, así «¿Tensión o reposo?» de la 38 (y su repaso) toca solo I, IV y V; el vi desde la 39 y el V7 desde la 51.
- `js/actividades.js`, `circulo()`: pregunta nueva `iivi` («¿Cuál es el ii de ii – V – I en Sol mayor?», la regla dice que el ii es la relativa del IV), que el libro enseña en la 42.
- Comprobado: sintaxis, en la demo (`?demo=1&semana=42`) las piezas de la hoja 42 traen los 3 tipos nuevos, y 200 preguntas de reposo con la lección 38 sin vi. `Registro_Sprinkloud/pruebas/juego_test.js` 126/126.
- **Lo que faltaba (mismo día):** `copiar_motores.py` trajo «¿Punto final o coma?» (38), «Las notas de cada acorde» (39) y «Las vecinas» (42). En `sueltas()` (`js/actividades.js`) los ítems ahora se reparten por turnos entre los ejercicios (hasta 3 por ejercicio y 10 en total, en el orden de la hoja): antes se tomaban 3 del primero, 3 del segundo… y en la 38 y la 42 lo último de la hoja (cadencias, punto final o coma, los 6 acordes, ii – V – I, la vecina) nunca salía. Probado con Chrome propio (sin el navegador de la dueña) a 320 y 390 px: los 3 aparecen, con 2 a 5 opciones y sin dos buenas; 0 errores; la 9 sigue igual. `juego_test.js` 126/126.

## Lección 53: «¿qué nota falta?» en el jónico (15-dic-2026, publicado en b0144f0)
- `modos()` en `js/actividades.js`: con `modos:1` (la lección 53), la única pregunta es el jónico desde distintas notas, con `Mo.jonicoFalta(rnd)` (texto, opciones ♭ / natural / ♯, la regla T-T-S-T-T-T-S y el sonido). No lleva pentagrama, porque `pentagramaNotas` no dibuja alteraciones. «¿Qué modo es?» usa solo los modos ya aprendidos.
- `herramientas/copiar_motores.py` exporta también `jonicoFalta` en `js/motores/modos.js`; se volvieron a copiar `modos.js`, `hoja.js` y `leccion.js`.
- Probado en vivo (`?demo=1&semana=53&ins=piano`, 390 px): el ejemplo del osito y las respuestas funcionan, sin desborde ni errores.
- **Después, el mismo día (publicado):** en `modos()`, «¿qué modo es?» (`ver`) ofrece solo los modos aprendidos (antes los 7), y la pista de oído nombra la nota característica desde la lección 55. `hoja.js` copiado de nuevo.

## Hojas al día con la revisión de los libros (7-dic-2026)
- Se corrió `herramientas/copiar_motores.py` después de cambiar el sitio. Solo cambiaron `js/motores/hoja.js` y `js/motores/leccion.js`.
- **`hoja.js`:** tiene ejercicios nuevos en las hojas 27 («¿2ª o 3ª?»), 41 («¿En mayor o en menor?») y 45 («¿El pulso se parte en 2 o en 3?»), y la hoja 48 ya no pide dividir con el metrónomo.
- **`leccion.js`:** la lección 44 toca las pentatónicas, y las metas 19, 44, 52 y 53 son las del «Lo logré» del libro.
- El detalle está en `página_Sprinkloud/CLAUDE.md` y en `Libro_Sprinkloud/revision-fuentes-2026-12-07.md`. Falta subirlo («upload»).

## Temas nuevos de los libros y oído de 47 y 49 (8-dic-2026)
- Se corrió `herramientas/copiar_motores.py` después de los cambios del sitio (`página_Sprinkloud/CLAUDE.md`, 8-dic):
  - **`hoja.js`:** trae los ejercicios de los temas nuevos (tiempo fuerte, síncopa o contratiempo, invertir intervalos, cadencias, sensible, tresillo y «Sigue los signos») y el 🔊 de «Lee la melodía»;
  - **`leccion.js`:** las 60 metas son el «Lo logré» del libro;
  - **`oido.js`:** dos ejercicios nuevos, `dinamicas` y `forma`, ya con la semilla del bosque.
- **`js/sonido.js`:** `Sonido.tocar` acepta `[notas, duración, volumen, cuánto suena]`, como el entrenador de oído del sitio. Lo usan las dinámicas y el staccato.
- **`css/app.css`:** estilo del 🔊 dentro de `.hoja-papel`.
- **Ojo:** el bosque elige la actividad de cada lección con `APPS` (`js/api.js`, copiado de la columna «App para practicar» de `Registro_Sprinkloud/Guia.js`). `Guia.js` no se tocó, así que en el bosque las lecciones 47, 49 y 52 siguen con su actividad de antes. Para usar `oido:dinamicas` y `oido:forma`, la dueña tiene que aprobar el cambio en la guía.
- Comprobado: `Registro_Sprinkloud/pruebas/juego_test.js` 125/125, y 200 preguntas de cada ejercicio nuevo con la semilla del bosque. Falta subirlo («upload»).

## Revisión de detalles con impeccable (8-dic-2026, pedido de la dueña: «para que la app se vea más profesional»; publicada en 6da3766)
Se recorrieron todas las pantallas a 390 × 844 y a 320 × 640, midiendo botones chicos, desbordes, scroll, letra chica y botones disparejos; también el detector de impeccable. Lo que se cambió, todo en `css/app.css` salvo lo de «Compartir»:
- **Barras de desplazamiento:** las grises con flechas de Windows (tienda, vestidor, biblioteca, se ven al compartir pantalla) ahora son finas y color madera (`scrollbar-color`). También la selección de texto, el cursor de escribir y las barras deslizables (`accent-color` musgo).
- **Tiras de lado** (`.pestanas`, `.paginas-album`, `.bandeja-fila`): se desvanecen en el borde derecho (máscara de 28 px, con 28 px de espacio al final para que la última quede limpia).
- **«Tienda del bosque»** se partía en dos líneas a 390 px: el título de las cabeceras va con `clamp(1.2rem, 5.4vw, 1.5rem)` y `text-wrap: balance`.
- **Casita:** los botones «Tienda» y «Compartir» bajan al fondo (`margin-top: auto`), como «Ver mi casita» en la tienda; antes quedaba un hueco abajo.
- **«Compartir»** (casita, premio y pantalla final): el 📸 se iba solo a otra línea y el botón quedaba más alto que su vecino. Va pegado con un espacio que no se corta (U+00A0, en `js/app.js`), y en la casita también lleva `white-space: nowrap`.
- **Celulares bajitos (`max-height: 660px`):** la práctica bajaba 39 px y la casita 25 px a 320 × 640; ahora cabe todo. Cede el pentagrama (`max-height: 21dvh`) y se acortan los espacios, nunca los botones.
- **La lectura hablada** (`dialog.lh`, motor copiado del sitio) se veía con botones planos y la barra azul del navegador. Ahora, vestida desde `app.css` (no en `js/motores/lectura.js`): botones de papel con relieve de madera, el principal en musgo y el fondo velado.
- **Portada:** «de Sprinkloud» pasó a `label-ochre`, porque `ochre-deep` daba 3,8:1.
- **Quedó igual a propósito:** el fondo crema, que el detector marca pero es el papel de acuarela de DESIGN.md; el botón de música de 40 px en la barra a menos de 380 px, que cumple AA (24 px) y deja caber las 5 fichas; y el «Practicar» más grande en la barra de abajo.

## La casita y los mapas de cerca (8-dic-2026, pedido de la dueña; publicado en 6da3766)
«Que la casita y los diferentes mapas usen la mayor cantidad posible de pantalla… que todo se vea cerca todo el tiempo y, si el alumno quiere una vista alejada, lo scrolea». Y después: «la pantalla primera tiene que verse con los mapas en zoom, y al compartir se comparte el mapa en el tamaño en el que está… porque al compartir de lejos no se aprecia».
- **El lienzo llena el alto libre** (`.casa-marco`, `flex: 1 1 0`, mínimo 240 px; antes era un cuadrado de `min(100%, 52dvh)`). Mide del 52 % (320 × 640) al 68 % (768 × 1024) de la pantalla, sin scroll.
- **La página cuadrada cubre el lienzo:** `medir()` le da a `.casa-capa` el lado más largo del lienzo (`lado`) y la centra. `z = 1` es «cubre»; `zMin = lado corto / lado largo` es la página entera (con papel a los lados). `topes()` da el tope de cada eje por separado (`(z − W/lado) × 50`, en % de la página) y `goma(v, tope)` lo usa. Todo lo que antes dividía por el ancho del lienzo divide ahora por `lado`. Un `ResizeObserver` vuelve a medir si cambia el alto (celular girado). **Ojo:** la variable no puede llamarse `S`, que es el módulo de sonidos (`window.Sonido`).
- **Se abre acercado** (`inicial` en `casita()`): los mapas en 1,4; la casita en 1,3 en un lienzo alto (celular) y 1,15 en uno ancho (computadora). `camaras` ya no trae la casita: sigue recordando dónde quedó cada página mientras la app está abierta.
- **El lápiz, las lupas y las herramientas flotan sobre el dibujo** (`.controles-album` abajo y `.herramientas-calco` arriba, dentro de `.casa-marco`, con `pointer-events` solo en los botones). Así, elegir una calcomanía no achica el lienzo. La lupa deshabilitada queda en `opacity: .55` (sobre el dibujo, .4 casi no se veía).
- **Compartir lo que se ve:** `vistaActual()` calcula el pedazo de la página que está en pantalla (`{x0, y0, x1, y1}` de 0 a 1) y `Compartir.casa(…, pagina, vista)` lo dibuja en la tarjeta con la forma de la pantalla (hasta 960 × 1000), con las calcomanías a esa escala. También dice «1 día» y «1 insignia» en singular.
- **La tarjeta de compartir como portada de juego** (la dueña, 8-dic, después de publicar: «que la imagen llenara la tarjeta, las letras… sobre la imagen… que dé ganas de jugar, como las portadas épicas de los juegos… no una imagen pequeñísima en una tarjeta»). `Compartir.casa` ya no usa `lienzo()` (papel con el dibujo enmarcado):
  - el dibujo cubre los 1080 × 1920. La ventana de la página (forma 9:16) se centra en lo que se ve y queda a medio camino (media geométrica) entre recortar los lados de la vista y alejarse para que entre su ancho; nunca sale de la página;
  - las calcomanías llevan la misma sombra suave que en la app;
  - **franjas difuminadas** (la dueña: «feísima esa tipografía. Puedes poner un fondo difuminado para poner las letras encima y no se pierda el estilo… mira Candy Crush, Westland Survival… mantienen la esencia»): arriba (150 a 720 px) y abajo (1300 a 1800 px), el mismo dibujo borroso y aclarado como papel (`rgba(255, 251, 240, .62)`), fundido con la imagen en sus bordes. El borroso se hace achicando el dibujo 18 veces y agrandándolo (sirve también donde el canvas no tiene `filter`, como Safari);
  - **las letras como en la portada de la app**, sin bordes ni brillos: «El bosque de» en Caveat ocre (`#7E5A1A`) y «Sprinkloud» en Fraunces 600 musgo (`#48592F`), con un halo de papel. Abajo, el lugar en Fraunces tinta y la racha y las insignias en una pastilla de papel. Todo dentro de la zona segura de las historias (250 px arriba y abajo). Ya no lleva el logo (salía como un cuadro blanco);
  - **descartado:** letras de «logo de juego» con borde grueso de madera, relleno dorado y velos oscuros (primera versión, a la dueña no le gustó).
- **Pruebas:** `node herramientas/probar_camara.js` 104/104 en los 4 tamaños. Se actualizó a la cámara nueva (tope por eje, la lupa multiplica por 1,5, el lago se abre en 1,4) y suma dos comprobaciones: que «Compartir» reciba un pedazo menor que la página y que el dibujo ocupe al menos el 45 % del alto. La de las miniaturas fallaba desde antes (esperaba solo 2 páginas; ya hay 4).

## La hoja en preguntas sueltas (8-dic-2026, idea de la dueña; en todas las lecciones, publicada el 8-dic en b2cd8c4)
- **La idea** (la dueña, viendo Duolingo): «una sola cosa a la vez, la pregunta un amigo, no el osito, la pantalla limpia con una imagen bonita», en vez de la hoja completa. La jugó en la lección 9: «quedó perfecto, me encantó».
- **Botones de opciones del mismo tamaño** (la dueña, 8-dic: «unos más pequeños y otros más grandes dependiendo del contenido… se ve mal»): en todo `.respuestas-juego` (preguntas sueltas, rondas de elegir, palabras…) las filas van con `grid-auto-rows: 1fr`, las columnas con `minmax(0, 1fr)` y cada `.cara` llena su botón; el texto largo se parte (`overflow-wrap: anywhere`). Medido en la demo: en cada pregunta, un solo tamaño de botón.
- **Va en todas las lecciones.** `?sueltas=0` muestra la hoja de antes (`hoja` en `js/actividades.js`, que también se usa si una lección no tiene ninguna pregunta que sirva). Para saltar a la hoja en la demo: `bosque-hoy` en `hechas: 1`.
- **Tocar el pentagrama** («Toca donde va la nota», lecciones 7, 8 y 20 a 23): sin botones; se toca y se corrige al momento (marco verde o rojo). Si falló, la nota buena aparece en verde a la izquierda de la tocada. Para eso la hoja del sitio (`página_Sprinkloud/practica/hojas.html`, `dibujar`) suma a ese campo `limpiar()` y `mostrar()`. El mástil del violín («Toca en el violín y escribe el dedo») todavía no entra (el bosque es de piano; además, en el bosque falta la imagen `images/violin-mastil-h.webp`, que da 404).
- **Muchas fichas** (escalas de 7 notas): 3 columnas. El globo dice «¿Qué nota falta?» o «¿Qué notas faltan?».
- **Recorrido automático** de las 60 lecciones de piano (respondiendo al azar, a velocidad rápida): todas terminan, sin errores, sin pantallas vacías, sin opciones repetidas ni preguntas con una sola opción.
- **De dónde salen las preguntas:** `Hoja.piezas(semana, ins, semilla)` (nuevo en `copiar_motores.py` y `js/motores/hoja.js`): las mismas preguntas de la hoja, sin armarla, con los campos de cada ítem. `Hoja.dibujarCelda(div, celda)` dibuja una figura de ritmo.
- **Cómo es** (`sueltas` en `js/actividades.js`, estilos `.suelta*`, `.hueco` y `.sueltas-avance` al final de `css/app.css`):
  - una pregunta por pantalla: arriba la barra de avance, un amigo (conejo, ardilla, zorro, erizo o ratón, otro en cada pregunta; los chicos, más chicos) con la pregunta en una burbuja, la tarjeta con el pentagrama, el ritmo o el texto, y 4 botones grandes. Nada para escribir;
  - **una casilla:** se corrige al momento (verde la buena, rojo la elegida) y el amigo salta si acierta;
  - **una casilla dentro de una serie** («Do · Re · ☐»): la serie queda a la vista con un hueco marcado, que se llena al responder (verde o rojo, con la buena debajo). Antes se escondía la serie entera y la dueña vio un cuadro vacío. El globo dice «¿Qué nota falta?» (el título de la hoja, «Completa: do, re, mi», casi daba la respuesta);
  - **varias casillas** (completar una serie): se llenan con fichas en orden (↩ quita la última) y se corrigen al final, cada casilla verde o roja con la buena debajo (la regla de los ejercicios de secuencia);
  - las opciones son la buena y hasta 3 que el motor de la hoja da por malas (`opcionesDe`: respuestas de la misma hoja, notas vecinas, números cercanos), así nunca hay dos buenas;
  - **las sílabas (23-dic-2026,** la dueña: «las 4 opciones no tenían las sílabas correspondientes»):
    - el montón de fichas es por tipo de casilla, clase y nombre (`claveCampo`). Antes, en las lecciones 19 y 49 entraban respuestas de números («1, 2 y 4»), porque también eran casillas `largo`;
    - cada opción es un ritmo entero con las figuras de la hoja y los mismos pulsos (`opcionesSilabas`, `partirRitmo`). Antes se cambiaban pedazos y salían «ti-ti di» o «ta ta-a» en 4/4;
    - cada grupo de sílabas queda junto en su línea (`.grupo-silabas`).
    - Comprobado en las 61 lecciones de piano y violín: 4 opciones, una sola buena y ningún número;
  - «¿Qué sílabas son?» lleva las opciones en palabras. Se probó con las figuras dibujadas en cada opción y la dueña lo descartó: «se vuelve muy fácil» (se comparan dibujos);
  - **sin ejemplo** (la dueña, 8-dic: «para este tipo de preguntas no necesitamos el ejemplo, es muy intuitivo»). Hasta 3 preguntas por ejercicio y 10 por día; lo fallado vuelve al final (`conCorreccion`); cuentan los aciertos del primer intento;
  - los ejercicios de tocar el pentagrama («Toca donde va la nota») se dejan fuera.
- **«Palabras de música» sin la respuesta en la pregunta (23-dic-2026;** la dueña vio «Si–Fa es una quinta disminuida» en la de Disminuido): `taparPalabra` tapa con «…» las palabras de la respuesta y las de su familia (raíz sin las 2 últimas letras; las de 5 letras o menos, enteras). Pasaba en 25 de las 118.
- **«Palabras de música» con figuras** (la dueña, 8-dic: «en lugar de la palabra, mejor las figuras»; esto NO depende de `?sueltas=1`): si la pregunta es una figura («Figura que dura 2 pulsos…»), las opciones son las figuras dibujadas que ya conoce (`FIGURA_DUR`, `Hoja.dibujarCelda`; `dibujarOp` en `rondaElegir`, clase `.con-dibujos`). El nombre sale al responder. Las palabras van también **sin ejemplo** (`rondaElegir(…, sinEjemplo)`).
- **Probado** en la lección 9 de piano a 390×844 y 320×640: el recorrido entero, con la corrección, sin errores de consola. A 320×640 solo queda abajo, con scroll, el enlace «¿Algo está mal?».

## Frases con la voz de la dueña (8-dic-2026)
- **Pedido:** «quisiera grabar unas frases con mi voz para animar el bosque: oh my goodness!, me encanta, qué risa, nooo me muero, interesante…».
- **Grabadora:** `herramientas/grabar-frases/`.
  - `node herramientas/grabar-frases/servidor.js` → http://localhost:8021/. En localhost el navegador deja usar el micrófono.
  - Toca el botón, habla, vuelve a tocar: se guarda y se escucha enseguida.
  - La lista está en `frases.json`: id, texto, cuándo sonaría y `idea` para las sugeridas. Desde la página se agregan frases.
- **Proceso:**
  - lo crudo (webm) va a `crudas/` (fuera de git);
  - ffmpeg corta un paso alto en 80 Hz, quita el silencio del inicio y del final, empareja el volumen (loudnorm −16 LUFS) y deja mono a 96 kbps en `assets/frases/<id>.mp3`.
- **En la app (8-dic-2026; la dueña: «no quiero que salgan siempre, solo de vez en nunca, así es todo un evento cuando suenan»):** `Sonido.frase(momento, ms)` en `js/sonido.js`.
  - **Una al día como máximo y nunca dos días seguidos** (`localStorage` `bosque-frase`, con el día en número). Desde la noche del 8-dic; la dueña: «no quiero que suene mi voz demasiado seguido».
  - **Momentos grandes** (`insignia`, `amigo`, `mapa`, `mejora`, `nivel` = pasó la prueba de nivel, `animo` = no la pasó): suena 1 de cada 3 veces.
  - **Comunes:** 1 de cada 10.
    - `fin` de la práctica, `entrada` (la primera vez que va al camino), `ropa`, `compra` y `decorar` (al cerrar el lápiz);
    - `falta` (no le alcanzan los malvaviscos), `tienda` y `biblioteca`;
    - `juguete:<accion>` (galletas o cacao → «qué rico», cama → «shhh», piano → «me encanta»; las demás → «qué risa»).
  - 18 frases grabadas, revisadas con Whisper. Las que están en inglés: «What's up, buddy?», «Good job, buddy!», «Come on, we can do it!», «Mmm… I don't know», «Wow!» y «Oh my goodness!».
  - Nunca la misma dos veces seguidas. Suena por el bus de efectos (`callar` la corta), la música baja mientras habla, y se respeta el botón de sonido.
  - Qué frases van en cada momento: `FRASES` en `js/sonido.js`. Solo van las grabadas; las ideas de `frases.json` se agregan cuando ella las graba.
  - `?frases=1` las hace sonar siempre, para probarlas.
  - Se llama desde `ir()` (tienda, logros = biblioteca, el primer camino), `mostrarPremios`, la pantalla final, la prueba de nivel, la mejora de un sticker, las compras, la ropa, el lápiz de la casita, los avisos de «faltan malvaviscos» y la acción de un sticker (después de su sonido).
  - Se revisó con Whisper que cada audio dice su frase.

## Lo nuevo apaga lo anterior (15-dic-2026, publicado)
La dueña: «a veces suena algo y cuando se vuelve a poner play o empieza a sonar otra cosa, lo anterior sigue sonando y se mezcla todo». Regla para todo: lo que empieza apaga lo que sonaba o estaba programado, con un fundido corto (30–60 ms, sin clic). Los efectos cortos (acierto, toque) sí pueden sonar sobre la música. Un acorde suena junto a propósito.
- **Causas encontradas:** el jingle de la pantalla final y el de la medalla (2,2 s después) sonaban a la vez; al salir con ✕ a mitad de una actividad, sus esperas seguían (el pulso seguía programando clics, tics del ejemplo y notas); `Sonido.nota` dejaba sonar la nota anterior; la música de una pantalla se mezclaba 600 ms con la siguiente (y en el iPhone, donde el volumen de html5 no se puede cambiar, sonaban las dos enteras); `silenciar` no callaba en el iPhone; el 🔊 de la hoja sonaba fuera de `Sonido.callar`.
- **`js/sonido.js`:**
  - `nota(midi, dur, junto)` usa una línea (`enLinea`): cada nota nueva apaga la anterior en 40 ms; si llega a menos de 50 ms de la otra, o con `junto`, es parte del mismo acorde.
  - El festejo y el jingle van por su propio canal (`nuevaFiesta`): un festejo nuevo apaga el anterior (el jingle se funde en 50 ms y se descarga).
  - `callar()` también funde el jingle y llama lo registrado con `Sonido.alCallar(fn)` (para sonidos que no pasan por el bus, como el 🔊 de la hoja).
  - Música: sin fundido cruzado. La canción vieja se funde en 330 ms y se descarga; la nueva entra después (`SOLTAR`). `silenciar` hace pausa de verdad al terminar su fundido (funciona en el iPhone) y la devuelve solo si la escena sigue sonando.
- **`js/actividades.js`:** `Actividades.cortar()` (la llama `ir()` de `app.js` al salir de la práctica): las esperas de la actividad dejan de resolverse, así nada sigue programando sonidos. En el pulso, los tiempos van con `S.luego`. Los acordes arpegiados usan `junto`.
- **`herramientas/copiar_motores.py`:** parcha `tocarMelodia` de la hoja: sus notas van por un nodo propio que `Sonido.callar()` apaga en 30 ms, y al empezar calla todo lo demás. (`hojas.html` del sitio no se tocó: lo estaba editando otra sesión.)
- **Prueba:** `node herramientas/probar_sonidos.js` (con el servidor en 8020; `BOSQUE=<url>` para otra dirección). Usa el contador de `página_Sprinkloud/pruebas/contar_sonidos.js`, que cuenta las fuentes de audio que todavía llegan a los parlantes. Revisa 8 casos: nota sobre nota, acorde junto, oído dos veces, ejemplo sobre ejemplo, festejo sobre festejo, jingle sobre jingle, ✕ a mitad del pulso (0 sonidos nuevos en 4 s) y música (como mucho 1 canción a la vez). Local: 8/8. La app publicada: falla en 4 (nota, festejo, salir del pulso, dos canciones a la vez).
- **Al terminar la revisión del libro 5** se volvió a correr `copiar_motores.py` con todo terminado. El sitio ya usa `sonido-comun.js` en `tocarMelodia`, y el parche busca las líneas nuevas (`SprinkloudSonido.callarTodo` y `salidaHoja(ac)`).

## La app de Android (17-dic-2026, decisiones de la dueña; publicado el 17-dic)
La app de Google Play (`App_Bosque_Play`, TWA) abre `?play=1`. La dueña eligió «solo la compra en Play» (nada de WhatsApp ni Amazon en Android, por la política de pagos) y, mientras no haya cobro en Play: «deja la app libre a todo el mundo, incluso nos conozcan».
- **Detectar Android** (`window.BOSQUE_PLAY` en `js/config.js`): `?play=1` o el referrer `android-app://com.sprinkloud.bosque`; se recuerda en `sessionStorage` `bosque-play` (por ventana). `?play=0` lo borra. Pone `data-play="1"` en `<html>`.
- **Gratis en Android** (`BOSQUE_PLAY_GRATIS = true` en `config.js` y `PLAY_GRATIS` en el servidor; los dos se pasan a `false` cuando funcione Google Play Billing): la versión libre en Android tiene las 60 lecciones, sin energía ni ⭐ ni candados (`GRATIS` en `js/api.js`, `TOPE` 60). Los libros se abren al guardar el progreso con Google (`guardar` en la biblioteca); sin cuenta, el lomo lleva a «Guardar mi progreso». En el servidor, `gratisPlay_` da la app completa a las cuentas Público y a las apps vencidas cuando el pedido trae `play` (los ex alumnos no cambian).
- **Club en Android** (`clubPlay` en `js/app.js`): sin «Quiero un plan» ni Amazon; solo «Guardar mi progreso» y «Seguir». En la pantalla final no aparece «⭐ Seguir con el club».
- **Puerta para adultos** (`adulto(seguir, siempre)` en `js/app.js`, política de Familias de Google Play): «Solo para adultos 🔑», una multiplicación (11–19 × 3–9) con su casilla (`.adulto-campo`). Va antes de compartir (las 4 llamadas a `Compartir`), reportar, guardar con Google y borrar la cuenta. Solo en Android, salvo borrar, que la pide siempre.
- **Borrar mi cuenta** (al final de la biblioteca, `estado.borrar`; `TEXTOS_BORRAR`, `borrarCuenta()` y `Api.borrar`): puerta de adultos → confirmación rosa → se borra al instante en el servidor (`borrarCuentaJuego_`, ver `Registro_Sprinkloud/CLAUDE.md`, 9h). Tipos: `local` («Borrar mi avance», solo el celular), `google` (alumno del club con Google: quita la cuenta de Google y los avisos) y `cuenta` (cuentas G- y A-: todo). La página de privacidad (`#borrar`) lo explica.
- **Probado** en `?demo=1&libre=1&play=1` a 390×844 y 320×640: 60 lecciones sin energía ni ⭐, biblioteca con «Borrar mi avance», la puerta (error → otra pregunta; bien → sigue), borrar deja el celular limpio y sigue en modo Android; sin `?play` la web queda igual (WhatsApp, Amazon y energía). `Registro_Sprinkloud/pruebas/juego_test.js` 144/144.
- **Ojo:** la TWA comparte lo guardado con Chrome: un usuario gratis de Android que pase la lección 17 (antes, la 27) y abra la web verá candados. Aceptado.

## El bosque pintado (31-dic-2026, publicado el 31-dic)
Pedidos: «no me gustan los íconos… parecen iconos de oficina», «no se entiende la imagen de malvaviscos», botones en juego con el estilo, ropa «mal cortada, con agujeros», «arregla ese librero horrible», chimenea y lecciones con los personajes actuales y con movimiento, liviano, y los animalitos del mapa «que vayan apareciendo».
- **`css/bosque.css`** (va último): botones con textura de papel y contorno de tinta, barra de abajo de papel, compañero de la lección, final, chimenea y biblioteca.
- **Íconos** en `assets/iconos/*.webp` (130 px; el tambor, 340): recortes del arte de la app, o las figuras de `js/iconos.js` pintadas con acuarela. Se hacen con `herramientas/iconos/pinta.js` y `arma.py`. El malvavisco sale de `palitos-malvavisco` (`herramientas/relieve/mv.py`).
- **Personajes con movimiento** (`js/muneco.js`, `js/muneco-datos.js` generado, `css/muneco.css`, `assets/muneco/`): 3 o 4 dibujos por personaje, solo transform y opacity, ~40 KB cada uno. `js/relieve.js` usa `Muneco.piezas`: muneco.js va ANTES que app.js.
  - En la práctica acompañan el osito vestido y los amigos ya ganados, por turnos (`window.Companero` en app.js); celebran o dan ánimo con cada respuesta (`animarCompanero`).
- **Mapa en relieve:** `rel.amigos(ids, nuevos)`: solo los amigos ganados; el nuevo salta y saluda (`localStorage` `bosque-amigos-vistos`).
- **Biblioteca:** pestañas Libros · Medallas · Amigos; tapas pintadas en `assets/biblioteca` (`herramientas/relieve/biblio.py`). Medallas: las suyas, las 6 que siguen y «Ver las 65».
- **Ropa:** las 33 prendas de `assets/vestidor` se repararon con `herramientas/relieve/ropa.py` (agujeros, restos de pelo, contorno). Si se vuelven a generar desde `prendas/` hay que correrlo otra vez.
- **Dentro de la casita** (`css/casita.css`, mismo día; la dueña: «en lugar del color de fondo verde, quiero tablas de madera, como si estuviéramos dentro de la casita del oso»): todas las pantallas menos entrada, camino y chimenea llevan `html.en-casa` (lo pone `ir()`), con la pared `assets/tablas.webp` (54 KB, `herramientas/relieve/tablas.py` y `tablas2.py`: la veta pintada de la chimenea). El mapa queda con el bosque verde difuminado alrededor (`data-pantalla="camino"`).
  - Regla de lectura: lo que se lee va sobre papel crema; lo suelto sobre la madera, en crema con sombra (4.5:1 o más). Un texto nuevo suelto se agrega a esa lista del CSS.
  - La hoja de la práctica va sujeta con cinta de cuadros y tiene ramitos en las esquinas; en el hueco más grande sale una repisa con cositas (`ponerRepisa` en app.js, `assets/casita/repisa-[abcd].webp`, `repisas.py`). Si no cabe, no sale.
- **Fogata:** se probó pintada y quieta; la dueña prefirió la de siempre, la que se mueve sola (`SVG_FOGATA`). No cambiarla.
- **Entrada: «el bosque vivo»** (la dueña: «escoge la que más te gusta y queda con el estilo»): `escenaEntrada` en app.js. El mismo mapa del camino a pantalla llena; el osito de `js/muneco.js` sale al instante y el relieve lo reemplaza cuando carga. Al tocar «Entrar» la cámara avanza (`rel.volar`) y el camino sigue con el mismo lienzo. El botón dice «Entrar» («al bosque» queda para el lector de pantalla y las pruebas). Las otras dos opciones (el claro, el libro) están en el artefacto «Entrada del bosque: tres opciones».

## La casita por lugares, la tienda y la vitrina (31-dic-2026, propuesta aprobada por la dueña; publicado el mismo día)
Pedido: «la casita… se puede pensar algo mejor para que los usuarios interactúen; la organización de los mapas y la tienda es como todo muy mezclado; las imágenes de los trofeos también se pueden colocar en la casita, en los mapas». Cambia decisiones del 16-nov (bandeja única; lo no mejorado no hacía nada) y del 26-nov (medallas en un recuadro). Estilos: `css/lugares.css`.
- **Casita** (`casita(colocar)`): el nombre del lugar abre los cuatro lugares (en computadora van a la izquierda); cajones Cosas · Trofeos · Amigos · Regalos; TODO responde al tocarlo (`gesto`, `brillar` o su acción). El lápiz dice «Listo» mientras se acomoda y se apaga al cambiar de lugar. Compartir es la cámara del dibujo.
- **Tienda** (`tienda(lugar, desde)`): por lugar; la casita por cuartos y los mapas en «Cobran vida» y «Para decorar». Tocar una cosa abre su ficha (`vistaEnLugar`): se ve puesta, qué hace (`HACE`), y ahí se compra, se mejora y se coloca. La leña va al final de la casita; la pestaña de Navidad sale solo en temporada.
- **Las escenas llenan la pantalla, nítidas y a todo color** (la dueña: «que en lugar de que cada escena se vea algo aparte o montado se quedara en toda la pantalla como el mapa del bosque»; se probó un fondo difuminado y lo corrigió: «los escenarios están perfectos, que cubran toda la pantalla, pero no los difumines»). Debajo de la página cuadrada (`escenaDe(id)`) va el mismo dibujo con más paisaje alrededor (`<lugar>-ancho.webp`, `anchaDe(id)`, `SOBRA(id)` dice cuánto), de `herramientas/relieve/escenas.py`. La casita va parada en el bosque (`casa-bosque.webp`; `casa-vacia.webp` queda para la tienda y las miniaturas). `zMin()` no deja alejarse más de lo que ese paisaje cubre: en el celular la casita se ve entera; los mapas se recorren con el dedo. Las coordenadas de lo colocado NO cambiaron.
- **La chimenea también**: `chimenea-alta.webp` (20 % más de techo y de piso) y `chimenea-ancha.webp` (computadora: otra ventana y más repisas a los lados), de `chimenea_alta.py`. `.chimenea-escena` mide lo mismo que el dibujo original (832 × 1120), así los % de `CHIMENEA` siguen valiendo; el fondo se sale de ella.
- **La madera de las demás páginas es la difuminada** (`assets/tablas-suaves.webp`, avellana; `tablas_suaves.py`): «que difumines y busques un buen color es el de la madera que pusimos de fondo permanente cuando no hay un escenario específico, como en el de las prácticas».
- **Ícono nuevo (31-dic-2026)**: el osito de la app con su bufanda, en el bosque del mapa («cambia también el ícono de la app… para que todo vaya a juego con el osito»). `herramientas/relieve/icono.py` hace `assets/icono-osito-*.png` (192 y 512 con esquinas redondas para PC; `mascara` para Android; 180 para iPhone; 48 para la pestaña) y los mismos `icono-192/512.png` de siempre, que usa la app de Google Play: ahí cambia recién al volver a armar el paquete y subirlo.
- **Vitrina** (biblioteca, Medallas): las ganadas en repisas; tocar una abre su ficha con Compartir y Colocar (`fichaTrofeo`). «Las que siguen» muestran cuánto falta.
- **Trofeos colocados** («trofeo-<insignia>», `TROFEO_TAM`, `TROFEO_HACE`): se guardan SOLO en el celular (`localStorage` `bosque-trofeos-<alumno>-<instrumento>`), porque el servidor rechaza todo el guardado si ve un id que no conoce. **Pendiente en `Registro_Sprinkloud`:** aceptar `trofeo-<id>` solo si la insignia es suya, subir el tope de calcomanías (hoy tienda + amigos) y no contar trofeos en casa5/10/20; después, mandar los trofeos con `Api.guardarCasa` y copiar la regla en `js/api.js` (`demo.casa`).
- Pruebas: `herramientas/probar_camara.js` está al día con estas pantallas (`PLAYWRIGHT=<ruta>` si no está Libro_Sprinkloud).

## Revisión de la app, fondo crema y encuadre (31-dic-2026, tarde; publicado el 31-dic con su «upload»)
Pedido: «no me gusta el cuadro de cargando de la entrada… verifica que el background sea homogéneo, proporcional y coherente en todo».
- **Fondo de las páginas «en casa»: CREMA CLARO** (`css/casita.css`, arriba). **Reemplaza a la madera difuminada.** La dueña: «hay muchas cosas cafés que se pierden en el fondo… necesito un background con nuestro estilo pero que no sea invasivo». Probó en vivo papel, pino claro, verde (dos tonos de pino) y vino tenue: «el verde hace todo muy frío, poco amigable, y el rojo se mira muy rosado; crema es la mejor opción, o blanco un poquito crema» → «ese».
  - Fondo `#F8F3E8` con un brillo blanco arriba y `--papel-textura` en soft-light. Las hojas van en `--hoja-blanca` (casi blanco). Las sombras son suaves y cafés.
  - El texto suelto va en tinta café (`--sobre-madera: var(--ink)`, con halo crema). «Bien» va en `--moss-deep` y «mal» en `--rose-deep`. La pastilla «Ejemplo» ya se lee.
  - `assets/tablas-suaves.webp` ya no se usa. `tablas.webp` sigue solo en el lector de libros.
  - No volver a la madera ni a fondos de color sin que ella lo pida.
- **Entrada:** se quitó el cuadro crema con el osito de la carretilla mientras carga. Ahora solo queda una frase escrita a mano bajo el botón, «Despertando a los amigos del bosque…», que no repite el «Abriendo…» del botón (`.entrada-espera` en `bosque.css`; el de `index.html` dice «Abriendo el cuento…»).
- **Bolitas de la práctica** (`.paso`, `acabado.css`): sin la rayita que las unía (la dueña: «no me gustan y no quedan bien»).
- **Globito del osito en el mapa en relieve** (`acomodarDice` en `app.js`, `.osito-dice.otro-lado/.abajo` en `acabado.css`): si choca con un botón de lección o se sale, prueba al otro lado y más abajo. **Pendiente:** a 320 y 360 px todavía choca (1 o 2 botones); a 390 y 412 px, no.
- Revisado a 390 × 844 y 1366 × 768, piano y violín (práctica, mástil, vestidor, tienda, biblioteca, casita): fondo `rgb(248, 243, 232)` en todas, sin desborde ni errores.
- **El encuadre del mapa en todas las pantallas** (la dueña: «me gusta cómo el mapa tiene ese bonito encuadre, ponlas las demás así»; `css/casita.css`, «El encuadre del mapa»): práctica, fin, casita, tienda, vestidor y biblioteca son una lámina crema a 8 px del borde, con esquinas redondas, `--sombra-papel` y la costura de puntadas del tapiz (un `outline` punteado hacia adentro, que no se mueve con el scroll; en la casita, que no baja, un `::after` sobre el dibujo). Alrededor, el mismo bosque difuminado del mapa y la entrada. La chimenea sigue de borde a borde. **Se quitaron las repisas de los costados en computadora** (afuera ya es el bosque, no la pared).
- **Sin el número suelto de la cuenta** (la dueña: «quita el numerito suelto»): en el pulso (`actividades.js`) y en la práctica de ritmo (`toque.js`), la cuenta previa ya no escribe 1, 2, 3, 4 debajo del tambor; solo suenan los clics (el primero del compás más fuerte) y la fracción la dice antes. `probar_compas.js` ahora comprueba que no salga ningún número.
- **Error arreglado** (lo encontró la batería de pruebas): si el dibujo del mapa no cargaba con el relieve puesto, `medir()` fallaba (`geo.esc` vacío) y el camino quedaba sin botones. Ahora el relieve se quita y queda el tapiz dibujado (`img.addEventListener('error')` en `tapiz()` y `if (rel && geo.esc)`). Probado con los mapas bloqueados: 10 botones, sin errores.
- **Pruebas (31-dic):** los navegadores de prueba van con `--disable-gpu` (`correr_revision.js`, `probar_camara.js`; `GPU=1` como antes): con el relieve, la GPU se quedaba sin memoria y la página se caía. Las de ritmo y cámara se corren con `GPU=1` (sin GPU, el dibujo por software atrasa los toques). Pasan: `probar_toque` (100 %, colores), `probar_compas` (0 mal), `probar_violin` 43/43, `probar_tapiz` piano y violín, `probar_titulo_y_opciones`, `probar_intervalos_hoja`, `probar_limite_libre`, `probar_orden`, `probar_sonidos`, `probar_toque_datos` y los 26 de `Registro_Sprinkloud/pruebas`. **Viejas, sin arreglar:** `probar_album.js` (49/61, falla igual con el código de antes: espera 3 botones y 70 %) y `probar_postura.js` (la postura se quitó el 27-dic).
