---
name: El bosque de Sprinkloud
description: La práctica diaria de música como un cuento ilustrado en acuarela: un osito, un camino por el bosque, una fogata y una casita de madera.
colors:
  moss: "#647745"
  moss-deep: "#48592F"
  moss-soft: "#E1E6CF"
  ochre: "#C4923A"
  ochre-deep: "#9C6F22"
  ochre-soft: "#F1E0BC"
  rose: "#B0685A"
  rose-deep: "#8E4D41"
  sky: "#7895A6"
  paper: "#E8EED8"
  paper-deep: "#DCE5C8"
  surface: "#F3F6EA"
  cream: "#FFFDF8"
  ink: "#3A3128"
  ink-soft: "#6D6152"
  wood: "#8A5A35"
  wood-deep: "#5E3B22"
  fire: "#E8742A"
  night-paper: "#232A25"
  night-surface: "#2C3530"
  night-ink: "#EDE6D6"
  ochre-ink: "#2E2010"
  ochre-strong: "#8A6420"
  label-ochre: "#7E5A1A"
  sky-strong: "#567285"
  sky-strong-deep: "#3E5563"
  rose-strong: "#A15A4D"
  rose-strong-deep: "#7E4338"
  fire-text: "#A64B17"
  night-ok-text: "#B5CB93"
  night-mal-text: "#E2A699"
  medalla-luz: "#FFF6DA"
  hoja-tinta: "#2B241C"
  hoja-tinta-suave: "#5A4E40"
  hoja-ocre: "#8F6A2A"
  hoja-linea: "#CDBF9F"
  hoja-mal: "#9A5245"
  hoja-mal-fondo: "#F3DED8"
  hoja-marca: "#F1E0BC"
  lomo-modos: "#6E5A7E"
typography:
  display: "Fraunces (SOFT 100), 600–700"
  body: "Nunito Sans 400/700/800"
  hand: "Caveat 600, para lo que dice el osito"
motion:
  ease-out: "cubic-bezier(0.23, 1, 0.32, 1)"
  ease-in-out: "cubic-bezier(0.77, 0, 0.175, 1)"
  ease-drawer: "cubic-bezier(0.32, 0.72, 0, 1)"
---

# El bosque de Sprinkloud: sistema de diseño

## La idea
El alumno entra a un libro de cuentos. Todo parece pintado sobre papel de acuarela: el osito de la dueña, pinos, un sendero de tierra, la fogata con humo y una casita de madera. Nada plano, saturado ni de plástico. La única excepción son los botones, acolchados como cojines, para que den ganas de tocarlos.

## Reglas
- **El papel es verde musgo claro** (23-dic-2026, la dueña: «la base del color más verdosa, porque la temática es un bosque»). `paper` #E8EED8, `paper-deep` #DCE5C8, `surface` #F3F6EA y `line` #C9D5B2; antes era crema (#F6F0E2). La luz de arriba a la izquierda es de sol suave (no ocre) y la mancha de abajo, de musgo. Contraste: `ink` 10,7:1, `ink-soft` 5,1:1, `label-ochre` 5,3:1 y `fire-text` 4,9:1 sobre `paper`; sobre `paper-deep` (rellenos de barras y círculos), `ink-soft` 4,6:1. `ochre-strong` y `sky-strong` no se usan como letra sobre el papel. El libro, la hoja y el pentagrama siguen en `papel-claro`.
- **El cuento manda.** Las imágenes son de la dueña (osito, casita, amigos) o de Gemini en su mismo estilo. Los emojis son solo provisorios hasta que llegue el dibujo.
- **Nada de emojis del sistema en la pantalla (30-dic-2026).** Cada celular los pinta distinto y no son del cuento. Los reemplaza el juego propio de `js/iconos.js`: 40 × 40, trazo café `#3B2716` de 2,3, los colores de los íconos de la barra. Los signos (flechas, cerrar, visto) van del color de la letra. Quedan como emoji solo el confeti y unas pocas chispitas de los stickers.
- **El acabado va en `css/acabado.css`** (30-dic-2026), después de `app.css`:
  - la nieve de Navidad cae detrás de lo que se lee;
  - las respuestas nunca dejan una sola abajo (7 van 4 + 3, 5 van 3 + 2, 4 van 2 + 2);
  - al responder, la buena queda a todo color y las demás se apagan;
  - lo que se toca (escuchar, tambor, teclado) es grande y va en medio del espacio libre;
  - en la tienda, el botón lleva el precio;
  - los rótulos van en minúscula, sin letras espaciadas;
  - en computadora (desde 1000 px) la tienda y el vestidor usan hasta 1120 px y el mapa hasta 900 px; lo demás sigue en 760 px.
- **Sin textos largos.** Cada pantalla tiene una frase corta en la letra del osito (Caveat). Las explicaciones se reemplazan por un ejemplo: «Mira 👀», el osito lo hace y aparece «¡Ahora tú!».
- **Botones esponjosos.**
  - Tienen dos capas: un borde de madera y una cara acolchada, con brillo arriba a la izquierda y sombra suave abajo.
  - La cara está 6 px arriba (8 px en los grandes) y al tocarla baja a 1 px en 60 ms, para que el toque se sienta.
  - Colores: musgo (lo principal), ocre (lo que invita, como «Practicar» y «¡Ahora tú!»), rosa (tienda y compartir), cielo (logros y escuchar), madera (casita) y papel (respuestas).
- **Contraste AA (auditoría del 29-oct).** El texto sobre color siempre llega a 4,5:1:
  - **Ocre:** el botón queda dorado, con letra café `ochre-ink` (5,7:1). La pestaña elegida y la etiqueta «Mira» usan `ochre-strong` (5,3:1).
  - **Rosa y cielo:** sus caras de botón usan los tonos `-strong` (5,0:1).
  - **De día:** la etiqueta de etapa es `label-ochre` y la racha, `fire-text`. De noche vuelven al ocre y al fuego, que ya contrastan.
  - **Los colores claros** (`ochre`, `rose`, `sky`) quedan para rellenos sin texto: medallas, zonas del camino y fogata.
- **Lo que dibuja el navegador también va con el cuento** (revisión del 8-dic-2026):
  - barras de desplazamiento finas color `wood-soft`;
  - la selección de texto en `ochre-soft`;
  - el cursor de escribir en `wood`;
  - las barras deslizables (velocidad) en musgo.
  - Las tiras que se deslizan de lado (pestañas de la tienda, páginas del álbum, calcomanías) se desvanecen en el borde derecho, en vez de cortarse en seco.
- **Botones parejos:** los botones que van lado a lado miden lo mismo. Un emoji nunca baja solo a otra línea: va pegado a su palabra con un espacio que no se corta.
- **Todo color es un token** de `:root`. La hoja de práctica tiene su propia tinta de imprenta (`--hoja-*`). El pentagrama y la hoja son papel: siempre claros (`--papel-claro`), también de noche, sin filtros, porque invertidos no se leían bien (pedido de la dueña, 29-oct).
- **Un protagonista por pantalla:** el camino, la pregunta, la fogata del final o la casita.
- **Sin scroll en las pantallas principales.**
  - Todo se mide con `dvh`.
  - Solo se desplazan la hoja de práctica, la tienda y los logros. El camino no hace scroll: es un tapiz en perspectiva que se arrastra y se acomoda en un botón (22-dic-2026).
- **Celulares desde 320 px:**
  - botones de 44 px como mínimo;
  - sin scroll horizontal;
  - en computadora, 760 px para leer y responder; la tienda, el vestidor y el mapa, más anchos (ver `css/acabado.css`);
  - en pantallas bajas (menos de 640 px de alto), la ilustración de arriba se achica.
- **Día y noche, por la hora real.**
  - De 19:00 a 6:00 el papel se oscurece, aparecen luciérnagas y la fogata ilumina desde abajo. El pentagrama y la hoja de práctica siguen claros.
  - Los colores de noche están en `:root[data-hora="noche"]`.
- **La casita y los mapas se ven de cerca** (la dueña, 8-dic): el dibujo llena todo el alto libre de la pantalla y se abre ya acercado; para verlo entero se aleja con la lupa o con dos dedos. El lápiz, las lupas y las herramientas flotan sobre el dibujo. «Compartir» manda lo que se ve, no la página entera de lejos, como la portada de un juego: el dibujo llena la tarjeta y encima van «El bosque de Sprinkloud» (como en la portada de la app: a mano en ocre y Fraunces musgo) y el nombre del lugar, cada uno sobre una franja del mismo dibujo difuminada y aclarada. Nada de letras con borde grueso ni brillos dorados.
- **La casita es un lienzo de calcomanías:**
  - cada dibujo con todos sus colores (recorte con rembg) y un borde blanco de pegatina dibujado en la imagen (`herramientas/arte.py`, 7 px) más una sola sombra suave de CSS; antes eran 5 `drop-shadow`, que pesaban en cada zoom;
  - en «Toda la casa» tocar una calcomanía acerca la cámara a su cuarto; ahí se arrastra;
  - una se puede pegar encima de otra;
  - el zoom por cuarto dura 420 ms, con ease-in-out.
- **Confeti solo para festejar**, al final de la práctica, con formas del cuento: 🍂 ⭐ 🎵 🔥. Se respeta el movimiento reducido.
- **Sonido:**
  - un toque de madera en cada botón;
  - una marimba que sube de tono con cada acierto seguido;
  - un error suave, que nunca castiga;
  - chispitas al ganar malvaviscos, la fogata que se aviva y el jingle de festejo;
  - cada pantalla tiene su canción y su ambiente: pájaros y fogata en el mapa, campanita y caja registradora en la tienda, chimenea en la casita;
  - en la práctica hay silencio;
  - la música de fondo se puede apagar.

## La biblioteca (29-oct)
- **El estante:** una tabla de madera (`--wood`) con un libro por etapa. Cada lomo tiene su color (musgo, ocre, rosa, cielo, madera, musgo oscuro y `lomo-modos` para el 7), su número y **una sola palabra** (Pulso, Lectura, Ritmo, Acordes, Tonalidad, Expresión, Modos). La cinta naranja del libro en el que vas cuelga abajo. Los lomos miden 44 px de ancho en los celulares comunes (desde 375 px).
- **El libro abierto:** papel claro siempre (`--papel-claro`), una hoja a la vez, que entra girando un poco desde el lomo (300 ms, `--ease-out`).
- **Escúchalo:** debajo de cada dibujo, botones de papel verde (`--hoja-bien-fondo` con borde `--hoja-bien`) que tocan el ejemplo; el que suena y el dibujo se iluminan en ocre.
- **Lo que va sobre papel claro no cambia de noche:** el pentagrama, la hoja, el círculo chiquito (`--hoja-marca`, `--hoja-linea`, `--hoja-bien`) y los teclados.
- **Accesibilidad:** cada pentagrama dice en palabras lo que muestra (`role="img"` con la armadura, el acorde o la escala).

## Movimiento (Emil Kowalski)
- Solo se animan `transform` y `opacity`. Nunca se parte de `scale(0)`: el mínimo es `.85` con opacidad 0.
- **Cambio de pantalla:** como pasar de página. Opacidad y subida de 14 px en 260 ms, con ease-out fuerte.
- **Botones:** se hunden en 60 ms y se sueltan en 140 ms. La respiración de los principales va en el botón de afuera, para no pisar la presión. Con mouse, `:hover:not(:active)`.
- **Cajón de premios y muebles:** sube desde abajo en 360 ms con la curva de drawer. El fondo se oscurece en 220 ms.
- **Llamas, humo, halo del botón de hoy y luciérnagas:** animaciones CSS constantes y suaves. Con movimiento reducido se apagan.
- **Lo que aparece en el festejo:** 360 ms, escalonado cada 70 ms.
- **Movimiento reducido:** el cajón y el aviso solo se desvanecen.

## Teclado
- **Cajones (premios):** el foco entra al primer botón, Tab da la vuelta adentro, Escape cierra y el foco vuelve a donde estaba.
- **Fondo de las páginas sin escenario (31-dic-2026):** **crema claro** (`#F8F3E8`, casi blanco, con la textura de papel apenas), elegido en vivo por la dueña. Lo probó contra madera, papel beige, verde pino y vino tenue: «el verde hace todo muy frío, el rojo se mira muy rosado». Las hojas van blancas y el texto suelto en tinta café. El mapa y la entrada llevan el bosque difuminado; la chimenea, su escena a pantalla llena.
- **El encuadre (31-dic-2026):** como el mapa, cada pantalla es una lámina (el crema de arriba, o la escena en la casita y sus mapas) a 8 px del borde, con esquinas `--radio`, `--sombra-papel` y la costura punteada del tapiz (2 px, `rgba(138, 90, 53, .42)`, 6 a 8 px hacia adentro), sobre el bosque difuminado. La dueña: «me gusta cómo el mapa tiene ese bonito encuadre, ponlas las demás así». Una pantalla nueva lo hereda sola (`css/casita.css`); solo la chimenea queda de borde a borde.
- **El mapa en relieve (31-dic-2026):** la cámara se mece apenas y lo de adelante se corre más que lo de atrás; los animalitos respiran, parpadean y miran. Es ambiente: nada de eso pide atención ni tapa un botón. Con movimiento reducido no se usa.
- **Botones del camino:** se abren con Enter o con la barra espaciadora; las flechas ↑ ↓ mueven el tapiz un botón (280 ms, `--ease-out`). El paso del bosque al lograr una práctica es el único movimiento largo (600 ms por botón, ease-in-out fuerte), porque explica que se avanzó; arrastrar lo corta. La estrella del botón logrado salta una vez (520 ms).

## Excepciones del detector de impeccable (`.impeccable/config.json`)
El fondo de papel y las luciérnagas que titilan con su brillo son parte del cuento, no adornos por costumbre.
- **Hover:** solo con mouse (`@media (hover: hover) and (pointer: fine)`).
