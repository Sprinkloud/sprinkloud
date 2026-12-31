/* Los dibujitos del bosque (30-dic-2026). Antes, los botones y los avisos llevaban emojis del sistema: cada celular los pinta
   distinto (Windows, Samsung, iPhone) y no son del estilo del cuento. Aquí está el juego propio, con el mismo trazo café y los
   mismos colores que los íconos de la barra del camino (ICONOS en app.js).

   Cómo funciona: los textos de la app se siguen escribiendo igual («🔊 Escuchar»). Un observador cambia cada emoji conocido por
   su dibujo antes de que se pinte la pantalla. Si este archivo no carga, quedan los emojis y nada se rompe.
   - FIGURAS: dibujos de color. Van en toda la app, menos en los libros y en la hoja de práctica (ahí manda el texto del libro).
   - SIGNOS: flechas, cerrar, visto… del color de la letra. Solo dentro de los botones y los avisos.
   Los dibujos van con aria-hidden: el lector de pantalla lee la palabra del botón, no «altavoz con tres ondas».
   Para agregar uno: una línea en FIGURAS (lienzo de 40 × 40) y su emoji en DE. */
(function () {
  'use strict';
  const T = 'stroke="#3B2716" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"';
  const L = (d, color, ancho) => '<path d="' + d + '" fill="none" stroke="' + (color || '#3B2716') + '" stroke-width="' + (ancho || 2.3) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const P = (d, color, mas) => '<path d="' + d + '" fill="' + color + '" ' + T + ' ' + (mas || '') + '/>';
  const ROJO = '#D2553E', CREMA = '#FFF3DC', PAJA = '#F3DFB8', SOL = '#FFD36B', MUSGO = '#7E9A56', MADERA = '#C08A55', CIELO = '#9CB8C6', ROSA = '#E9A596', PIEL = '#EBB98C';
  const ESTRELLA = 'M20 4.5l4.6 9.6 10.4 1.3-7.7 7.2 2 10.4L20 27.9l-9.3 5.1 2-10.4L5 15.4l10.4-1.3Z';

  const FIGURAS = {
    altavoz: P('M5 15.5h6.5L21 7.5v25l-9.5-8H5Z', CREMA) + L('M26 14.5c2.8 3 2.8 8 0 11', 'currentColor', 2.8) + L('M31 10c5 5.600 5 14.400 0 20', 'currentColor', 2.8),
    musica: L('M14 29V9.500l17-3.500v19') + '<path d="M14 9.500l17-3.500v5l-17 3.500Z" fill="#3B2716"/>' +
      '<ellipse cx="10.200" cy="29.500" rx="5" ry="4" fill="' + MUSGO + '" ' + T + '/><ellipse cx="27.200" cy="25.500" rx="5" ry="4" fill="' + MUSGO + '" ' + T + '/>',
    silencio: '<g opacity=".5">' + L('M14 29V9.500l17-3.500v19') + '<path d="M14 9.500l17-3.500v5l-17 3.500Z" fill="#3B2716"/>' +
      '<ellipse cx="10.200" cy="29.500" rx="5" ry="4" fill="#C9C3B8" ' + T + '/><ellipse cx="27.200" cy="25.500" rx="5" ry="4" fill="#C9C3B8" ' + T + '/></g>' + L('M6 6l28 28', '#A83F33', 3.4),
    ojos: '<ellipse cx="12.500" cy="20" rx="7.500" ry="10" fill="#FFFDF8" ' + T + '/><ellipse cx="27.500" cy="20" rx="7.500" ry="10" fill="#FFFDF8" ' + T + '/>' +
      '<circle cx="14.500" cy="22" r="3.800" fill="#3B2716"/><circle cx="29.500" cy="22" r="3.800" fill="#3B2716"/><circle cx="15.800" cy="20.500" r="1.200" fill="#fff"/><circle cx="30.800" cy="20.500" r="1.200" fill="#fff"/>',
    chispas: P('M16 6c1.500 8 3.500 10.500 11 12-7.500 1.500-9.500 4-11 12-1.500-8-3.500-10.500-11-12 7.500-1.500 9.500-4 11-12Z', SOL) + P('M30.500 4c.7 3.500 1.600 4.600 5 5.300-3.400.7-4.300 1.800-5 5.300-.7-3.500-1.600-4.600-5-5.300 3.400-.7 4.300-1.800 5-5.300Z', CREMA) +
      P('M30 25c.7 3.500 1.600 4.600 5 5.300-3.400.7-4.300 1.800-5 5.300-.7-3.500-1.600-4.600-5-5.300 3.400-.7 4.300-1.800 5-5.300Z', CREMA),
    lapiz: P('M7 33l2-9L26.500 6.500a3 3 0 0 1 4.300 0l2.700 2.700a3 3 0 0 1 0 4.300L16 31Z', SOL) + P('M7 33l2-9 7 7Z', PAJA) + P('M24 9l7 7 2.500-2.500a3 3 0 0 0 0-4.300l-2.700-2.700a3 3 0 0 0-4.300 0Z', ROSA) + '<path d="M7 33l1-4 3 3Z" fill="#3B2716"/>',
    tambor: L('M5 7l10 8M35 7l-10 8', '#3B2716', 5) + L('M5 7l10 8M35 7l-10 8', PAJA, 2) + P('M6 17v12c0 3.300 6.300 6 14 6s14-2.700 14-6V17Z', ROJO) + '<ellipse cx="20" cy="17" rx="14" ry="6" fill="' + CREMA + '" ' + T + '/>' +
      L('M8 24.500l5 8 4-7.500 5 9 3-9 4 7 3-7.500', SOL, 1.800),
    microfono: '<rect x="13.500" y="4" width="13" height="20" rx="6.500" fill="' + CIELO + '" ' + T + '/>' + L('M17.500 10h5M17.500 14.500h5', '#5B7889', 1.800) + L('M8.500 18.500c0 15 23 15 23 0M20 30v5.500M13.500 35.500h13'),
    oido: P('M11 18C10 9 15 4.500 21 4.500c7 0 11 5 11 11 0 7-6 9-7.500 13.500C23.300 33 21.500 35.500 18 35.500c-3.200 0-5.500-2-5.800-5', PIEL) + L('M16.500 17c-.5-5 2-7.500 5-7.500 3.500 0 5.300 2.500 5.300 5.500 0 4-4.500 4.500-4.800 8.500'),
    mano: P('M10.500 22V12.500a2.300 2.300 0 0 1 4.600 0V8a2.300 2.300 0 0 1 4.700 0V6.800a2.300 2.300 0 0 1 4.700 0V9.500a2.300 2.300 0 0 1 4.700 0V22l2.300-2.600a2.500 2.500 0 0 1 4 3l-5.300 8.300c-2 3.200-5 4.800-8.700 4.800-6.500 0-11-4.500-11-11Z', PIEL) + L('M15.100 12.500v7M19.800 8v11M24.500 9.500v9.500', '#3B2716', 1.700),
    aplauso: L('M9 9L6 6M15 6l-1-4M5 15l-4-1', '#C4923A', 2.6) + P('M10.500 24V15a2.200 2.200 0 0 1 4.400 0v-4.500a2.200 2.200 0 0 1 4.500 0V9.300a2.200 2.200 0 0 1 4.500 0V12a2.200 2.200 0 0 1 4.500 0v10.500l2.300-2.500a2.400 2.400 0 0 1 3.800 2.900l-5 7.600c-2 3-4.700 4.500-8.300 4.500-6.200 0-10.700-4.300-10.700-10.500Z', PIEL) + L('M14.900 15v6M19.400 10.500v9.500M23.900 12v8', '#3B2716', 1.700),
    saxo: L('M9 6.500l5 1.500 5.500 18.500c1.500 6 9.500 5.500 10-1l.8-8.500', '#3B2716', 9.500) + L('M9 6.500l5 1.500 5.500 18.500c1.500 6 9.500 5.500 10-1l.8-8.500', '#E9B24A', 5) + '<ellipse cx="30.500" cy="15.500" rx="6" ry="3" fill="#B97F22" ' + T + ' transform="rotate(-8 30.500 15.500)"/>' + L('M16.200 13.500l.3 1M17.800 18.700l.3 1M19.300 23.800l.3 1', '#3B2716', 2.400),
    partitura: P('M7 6h26v28H7Z', '#FFFDF8') + L('M10 13h20M10 17h20M10 21h20M10 25h20', '#B8A98C', 1.300) + L('M17 25V12.500l9-2V23', '#3B2716', 2) + '<ellipse cx="14.800" cy="25.500" rx="3" ry="2.400" fill="#3B2716"/><ellipse cx="23.800" cy="23.500" rx="3" ry="2.400" fill="#3B2716"/>',
    hoja: P('M7 5h20v30H7Z', '#FFFDF8') + L('M11.500 12h11M11.500 17.500h11M11.500 23h6', '#B8A98C', 2) + P('M18 32.500l1.500-6L31 14.500a2.200 2.200 0 0 1 3.200 0l.8.8a2.200 2.200 0 0 1 0 3.200L23.500 31Z', SOL),
    libro: P('M20 11C16 7.500 10 7 4 8v22c6-1 12-.5 16 3 4-3.500 10-4 16-3V8c-6-1-12-.5-16 3Z', '#FFFDF8') + L('M20 11v22') + L('M8 14c3-.3 6 0 8.500 1.300M8 19.500c3-.3 6 0 8.500 1.300M32 14c-3-.3-6 0-8.500 1.300M32 19.500c-3-.3-6 0-8.500 1.300', '#B8A98C', 1.700),
    libros: '<rect x="6" y="11" width="8" height="23" rx="1.500" fill="' + MUSGO + '" ' + T + '/><rect x="14" y="7" width="8" height="27" rx="1.500" fill="' + ROJO + '" ' + T + '/><rect x="24" y="11" width="8" height="23" rx="1.500" fill="#F2B84B" transform="rotate(12 28 34)" ' + T + '/>',
    bellota: P('M9 18c0 9 5.500 13.500 11 17.500C25.500 31.500 31 27 31 18Z', '#C98B4E') + P('M6 18.500C6 11.500 12 8.500 20 8.500s14 3 14 10c-4.500 1.600-23.500 1.600-28 0Z', '#8A5A35') + L('M20 8.500c0-2.500 1-4 3-5') + L('M14 23c.5 3 1.700 5.200 3.300 7', '#E9BE8A', 2),
    brujula: '<circle cx="20" cy="20" r="15.500" fill="' + CREMA + '" ' + T + '/>' + P('M20 8.500l4 11.500h-8Z', ROJO) + P('M20 31.500l4-11.500h-8Z', CIELO),
    acorde: L('M14.500 24V7c1 4.500 6 5 5.500 10.500M31.500 31V14c1 4.500 6 5 5 10.500', '#3B2716', 2.800) + '<ellipse cx="9.700" cy="24.500" rx="5.300" ry="4.200" fill="' + MUSGO + '" ' + T + '/><ellipse cx="26.700" cy="31.500" rx="5.300" ry="4.200" fill="#EDB84E" ' + T + '/>',
    arcoiris: L('M6 30c0-19 28-19 28 0', '#3B2716', 13) + L('M6 30c0-19 28-19 28 0', CREMA, 9) + L('M3.200 30c0-23 33.600-23 33.600 0', ROJO, 3.200) + L('M6 30c0-19 28-19 28 0', SOL, 3.200) + L('M8.900 30c0-15.200 22.200-15.200 22.200 0', MUSGO, 3.200),
    piano: '<rect x="4" y="9" width="32" height="23" rx="2.500" fill="#FFFDF8" ' + T + '/>' + L('M12 9v23M20 9v23M28 9v23', '#3B2716', 1.800) + '<path d="M9.500 9h5v13h-5ZM17.500 9h5v13h-5ZM25.500 9h5v13h-5Z" fill="#3B2716"/>',
    violin: '<g transform="rotate(38 20 20)">' + P('M20 15.500c-3-2-7.500-.5-7.500 3.500 0 2.500 2 3 2 5s-3.500 2.700-3.500 6.500C11 35 15 37.500 20 37.500s9-2.500 9-7c0-3.800-3.500-4.500-3.500-6.500s2-2.500 2-5c0-4-4.500-5.500-7.500-3.500Z', '#C9713C') + L('M20 28V3', '#3B2716', 4.600) + L('M17 3.500h6', '#3B2716', 3) + L('M16.500 31.500h7M15.700 23v3.500M24.300 23v3.500', '#3B2716', 1.800) + '</g>',
    estrella: P(ESTRELLA, SOL) + L('M17.200 12.800 15.800 16', '#FFF6E3', 2),
    candado: L('M12.500 18v-5c0-10 15-10 15 0v5', '#3B2716', 6.200) + L('M12.500 18v-5c0-10 15-10 15 0v5', '#D9D2C2', 2.200) + '<rect x="7.500" y="17" width="25" height="18" rx="4.500" fill="#EDB84E" ' + T + '/><circle cx="20" cy="24.500" r="2.700" fill="#3B2716"/>' + L('M20 25v4', '#3B2716', 2.800),
    llave: L('M17 23L33 7M28 12l4.500 4.500M23.500 16.500l3.500 3.500', '#3B2716', 6) + L('M17 23L33 7M28 12l4.500 4.500M23.500 16.500l3.500 3.500', '#EDB84E', 2) + '<circle cx="13" cy="27" r="8" fill="#EDB84E" ' + T + '/><circle cx="13" cy="27" r="2.800" fill="' + CREMA + '" ' + T + '/>',
    camara: P('M5 12.500h7.500L15.500 8h9l3 4.500H35V32H5Z', CREMA) + '<path d="M5 17.500h30v5H5Z" fill="' + ROJO + '"/>' + P('M5 12.500h7.500L15.500 8h9l3 4.500H35V32H5Z', 'none') + '<circle cx="20" cy="21.500" r="7" fill="' + CIELO + '" ' + T + '/><circle cx="18" cy="19.500" r="1.900" fill="#fff"/>',
    globo: P('M20 6c9 0 15.500 5 15.500 12S29 30 20 30c-1.600 0-3.200-.2-4.600-.5L8 34l1.500-7C6.300 24.800 4.500 21.700 4.500 18 4.500 11 11 6 20 6Z', CREMA) + '<circle cx="13" cy="18.300" r="2" fill="#8A5A35"/><circle cx="20" cy="18.300" r="2" fill="#8A5A35"/><circle cx="27" cy="18.300" r="2" fill="#8A5A35"/>',
    rayo: P('M23 4 9 22.500h9.500L15.500 36 31 16.500h-9.500Z', SOL) + L('M21 9.500 14.500 18', '#FFF6E3', 2),
    fuego: P('M20.500 3.500c5 7.500 11.500 11.500 11.500 20A12 12 0 0 1 8 23.500c0-5 3-8 5-11.500.8 4 2.300 5.700 4 5.700-1.500-5.700.500-10.700 3.500-14.200Z', '#E8742A') + '<path d="M20.500 18c3.500 4.500 6 6.500 6 10.500a6.300 6.300 0 0 1-12.600 0c0-3 2-5 3-7 .8 2.300 1.500 3 2.300 3-.6-2.700.2-4.700 1.300-6.500Z" fill="#FFC75A"/>',
    tronco: '<circle cx="20" cy="20" r="15.500" fill="#B9824F" ' + T + '/><circle cx="20" cy="20" r="10.500" fill="#EFCD9B"/><circle cx="20" cy="20" r="6.300" fill="none" stroke="#C49461" stroke-width="1.800"/><circle cx="20" cy="20" r="2.200" fill="#C49461"/>',
    malvavisco: '<rect x="7" y="8" width="26" height="26" rx="9" fill="#FFF7F0" ' + T + '/><ellipse cx="20" cy="14" rx="9.500" ry="3.600" fill="#E6B98A"/>' + L('M13 24h.1M24 27h.1', '#E6B98A', 3.4),
    casita: '<rect x="25" y="6" width="5" height="9" rx="1" fill="#A4552F" ' + T + '/><rect x="9" y="18" width="22" height="16" rx="1.500" fill="' + PAJA + '" ' + T + '/>' + P('M5 20 20 6.500 35 20Z', ROJO) + '<rect x="12.500" y="23" width="6" height="11" rx="3" fill="#8A5A35" ' + T + '/><rect x="22" y="22.500" width="6" height="5.500" rx="1" fill="' + SOL + '" ' + T + '/>',
    canasta: L('M10.500 19c0-12 19-12 19 0', '#3B2716', 5.800) + L('M10.500 19c0-12 19-12 19 0', '#E8B26A', 2.200) + P('M5.500 19h29l-3.300 15H8.800Z', '#E8B26A') + L('M7 26h26M13 19.500l1 14M20 19.500V34M27 19.500l-1 14', '#9C6A3A', 1.700),
    regalo: '<rect x="6.500" y="17" width="27" height="18" rx="2" fill="' + ROJO + '" ' + T + '/><rect x="4.500" y="11.500" width="31" height="7.500" rx="2" fill="' + ROJO + '" ' + T + '/><path d="M17.500 12.500h5V34h-5Z" fill="' + SOL + '"/>' + L('M20 11.500C15 11.500 11 8.500 13 5.800 15 3.400 19 6.500 20 11.500c1-5 5-8.100 7-5.700 2 2.700-2 5.700-7 5.700Z', '#3B2716', 2.300),
    fiesta: P('M5 35l9-21 12 12Z', SOL) + L('M9.500 25l6 6M12 19l9.500 9.500', ROJO, 2.600) + P('M5 35l9-21 12 12Z', 'none') + L('M20 14c0-4 3-5 2.500-9M26 20c4 0 5-3 9-2.500', MUSGO, 2.800) + '<circle cx="29" cy="10" r="2.300" fill="' + ROJO + '"/><circle cx="14" cy="6.500" r="1.900" fill="' + CIELO + '"/><circle cx="33.500" cy="27" r="1.900" fill="' + ROSA + '"/>',
    huella: '<ellipse cx="8.500" cy="18" rx="3.800" ry="5" fill="#A9713F" ' + T + '/><ellipse cx="15.700" cy="10" rx="3.800" ry="5.200" fill="#A9713F" ' + T + '/><ellipse cx="24.300" cy="10" rx="3.800" ry="5.200" fill="#A9713F" ' + T + '/><ellipse cx="31.500" cy="18" rx="3.800" ry="5" fill="#A9713F" ' + T + '/>' + P('M20 19c5 0 10 6.500 10 11 0 3-2.500 4.500-5 4.500-2 0-3-1-5-1s-3 1-5 1c-2.500 0-5-1.500-5-4.500 0-4.500 5-11 10-11Z', '#A9713F'),
    arena: L('M9 5h22M9 35h22', '#8A5A35', 4.400) + P('M11.500 7h17c0 7-6 9-6 13s6 6 6 13h-17c0-7 6-9 6-13s-6-6-6-13Z', '#F1F7F8') + '<path d="M14.500 11.500h11c-1 3.500-4 5-5.500 7.500-1.500-2.500-4.500-4-5.500-7.500ZM14 32c.8-3.500 4-4 6-6 2 2 5.200 2.500 6 6Z" fill="#E9B24A"/>',
    celular: '<rect x="10.500" y="3.500" width="19" height="33" rx="4" fill="#5B7889" ' + T + '/><path d="M13.500 8h13v22h-13Z" fill="' + CREMA + '"/><circle cx="20" cy="33.200" r="1.500" fill="' + CREMA + '"/>' + P('M20 14.500l5 9h-10Z', MUSGO),
    corazon: P('M20 34C9 26 4.500 20.500 4.500 14.500 4.500 9.500 8 6.500 12 6.500c3.500 0 6.300 2 8 5 1.700-3 4.500-5 8-5 4 0 7.500 3 7.500 8C35.500 20.500 31 26 20 34Z', SOL) + L('M10 13c.3-1.700 1.300-2.600 2.700-2.800', '#FFF6E3', 2.200),
    basura: P('M9 13h22l-2 22H11Z', '#C9C3B8') + L('M5.500 12.500h29M15.500 12V7h9v5M16 18.500l.7 11M24 18.500l-.7 11'),
    luna: P('M27 5.500C18 6 11 12.500 11 20.500 11 29 18 35 26 35c3 0 5.700-.8 8-2.200C25 31.500 20 26 20 19.500c0-5.800 2.700-10.800 7-14Z', SOL),
    brote: L('M20 35V18') + P('M20 20C20 12 14 7.500 5.500 8c0 8 5.500 12.500 14.500 12Z', MUSGO) + P('M20 24c0-7 5-11.500 14-11.500 0 7.500-5 12-14 11.500Z', '#A3BA78'),
    campana: P('M20 5.500c-6.500 0-10 5-10 11.500 0 7-2 9-4 11.500h28c-2-2.500-4-4.500-4-11.500 0-6.500-3.500-11.500-10-11.500Z', '#EDB84E') + P('M16 29c0 5.500 8 5.500 8 0Z', '#A4552F') + L('M15 13.500c.7-2 1.800-3 3.500-3.500', '#FFF6E3', 2.200),
    chinche: L('M20 25v11', '#6D6152', 2.800) + P('M13.500 5h13l-1.800 3.500v7c3.500 1.500 5.800 4.500 5.800 9h-21c0-4.500 2.300-7.500 5.800-9v-7Z', ROJO),
    compartirIos: L('M14 15.500H9.500V35h21V15.500H26M20 25V5M13.500 11 20 4.500 26.500 11', '#3F6E8C', 3),
    carita: '<circle cx="9" cy="10" r="5" fill="#B9763E" ' + T + '/><circle cx="31" cy="10" r="5" fill="#B9763E" ' + T + '/><circle cx="20" cy="21" r="15" fill="#C98B4E" ' + T + '/><ellipse cx="20" cy="26" rx="7.500" ry="6" fill="' + PAJA + '"/><circle cx="14" cy="19" r="2" fill="#3B2716"/><circle cx="26" cy="19" r="2" fill="#3B2716"/><ellipse cx="20" cy="23.500" rx="2.600" ry="1.900" fill="#3B2716"/>' + L('M20 25.500c0 2.500-3 3-4 1.500M20 25.500c0 2.500 3 3 4 1.500', '#3B2716', 1.700),
    pino: '<rect x="17" y="29" width="6" height="7" rx="1" fill="#8A5A35" ' + T + '/>' + P('M20 3.500l7 9h-3.500l6 8H26l7.500 9.500h-27L14 20.500h-3.500l6-8H13Z', MUSGO),
    navidad: '<rect x="17" y="30" width="6" height="6" rx="1" fill="#8A5A35" ' + T + '/>' + P('M20 6l7 8.500h-3.500l6 7H26l7.500 9h-27l7.500-9h-3.500l6-7H13Z', '#6F9150') + '<circle cx="17" cy="19" r="1.900" fill="#F3705A"/><circle cx="23.500" cy="23" r="1.900" fill="' + SOL + '"/><circle cx="14" cy="27" r="1.900" fill="' + SOL + '"/><circle cx="25.500" cy="28" r="1.900" fill="#F3705A"/>' + P('M20 1.500l1.600 3.300 3.600.5-2.600 2.500.6 3.600L20 9.700l-3.200 1.700.6-3.600-2.600-2.500 3.600-.5Z', SOL, 'style="stroke-width:1.500"'),
    /* lo que hacen los stickers mejorados (el sello de la tienda) */
    taza: P('M7 15h21v9c0 6-4.500 10-10.500 10S7 30 7 24Z', CREMA) + L('M28 18c7-1.500 7 9.500-1 9.500') + L('M13 10c-2-2.500 2-3.500 0-6.500M21 10c-2-2.500 2-3.500 0-6.500', '#A9713F', 2.200) + '<path d="M9 16.500h17v3H9Z" fill="#8A5A35"/>',
    galleta: '<circle cx="20" cy="20" r="15" fill="#D9A05F" ' + T + '/><circle cx="14" cy="15" r="2.400" fill="#6E4428"/><circle cx="25" cy="14" r="2.200" fill="#6E4428"/><circle cx="26" cy="24.500" r="2.500" fill="#6E4428"/><circle cx="16" cy="26" r="2.200" fill="#6E4428"/><circle cx="20" cy="20" r="1.700" fill="#6E4428"/>',
    ave: P('M4 14l6-2.500c1-5 5-7.500 9.500-7.500 6 0 9.500 4 9.500 9.500 0 0 5 5 7 12.500-4 0-7-.5-9-2C25 29 21 32 16 31 9.500 29.500 8.500 22 9.500 16Z', CIELO) + '<circle cx="17.500" cy="11.500" r="2" fill="#3B2716"/>' + L('M15.500 19c2 5 7 5.500 10.500 3') + L('M15 31l-1 5M20 30.500l.5 5.500', '#C4923A', 2.300),
    zeta: L('M7 19h12L7 34h12M23 6h10L23 18h10', '#5B7889', 4),
    hojita: P('M6 34C4 18 14 6 34 5.500 35 25 24 35 9 31.500', MUSGO) + L('M6 35c5-10 11-16 19-20.500', '#48592F', 2.300),
    foco: P('M20 4C12.500 4 8 9 8 15.500c0 6 5 8 6.500 13h11C27 23.500 32 21.500 32 15.500 32 9 27.500 4 20 4Z', SOL) + L('M15 32.500h10M17 36h6', '#6D6152', 3) + L('M13.500 14c.5-2.800 2-4.500 4.500-5', '#FFF6E3', 2.200),
    ola: P('M3 31c6-1 7-22 20-22 6 0 10 4 10 8.500-3-2.500-8-2-8 2.500 0 6 6 8 12 11Z', CIELO),
    gota: P('M20 4c5.500 9 11 14 11 20.500a11 11 0 0 1-22 0C9 18 14.500 13 20 4Z', CIELO) + L('M14 24.500c.3 3 2 5 4.500 5.700', '#fff', 2.400),
    mariposa: P('M20 20C14 6 3.500 6 5 15c.8 5 6 6.500 15 5ZM20 20C26 6 36.500 6 35 15c-.8 5-6 6.500-15 5Z', '#F2B84B') + P('M20 20c-9-.5-12 5-10 9.500C12.500 34 19 29 20 20ZM20 20c9-.5 12 5 10 9.500C27.500 34 21 29 20 20Z', ROJO) + L('M20 14v14', '#3B2716', 3.600),
    burbujas: '<circle cx="14" cy="24" r="9.500" fill="#DDEBF0" ' + T + '/><circle cx="28" cy="12" r="6.500" fill="#DDEBF0" ' + T + '/><circle cx="30" cy="30" r="4" fill="#DDEBF0" ' + T + '/>' + L('M9 22c.5-2 1.500-3.300 3.200-4', '#fff', 2.200),
    pez: P('M4 20c5-8 14-10 22-3.500L35 10v20l-9-6.500C18 30 9 28 4 20Z', CIELO) + '<circle cx="12" cy="18.500" r="1.900" fill="#3B2716"/>' + L('M18 16c1.500 2.500 1.500 5.500 0 8')
  };
  /* del color de la letra: botones redondos y avisos */
  const S = (d, ancho) => '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + (ancho || 4) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const SIGNOS = {
    volver: S('M33 20H8M18 9.500 7.500 20 18 30.500'), cerrar: S('M10 10l20 20M30 10 10 30'), visto: S('M7.500 21.500 16 30 33 11', 4.600), indice: S('M8 11h24M8 20h24M8 29h24'),
    anterior: S('M25 8 13 20l12 12', 4.800), siguiente: S('M15 8l12 12-12 12', 4.800), deshacer: S('M14 7 6.500 14.500 14 22M7 14.500h16c12 0 12 17.500 0 17.500h-7'),
    voltear: S('M12 9 5 16l7 7M5.500 16H27M28 17l7 7-7 7M34.500 24H13'), arriba: S('M20 32V9M10 18.500 20 8.500l10 10'), abajo: S('M20 8v23M10 21.500l10 10 10-10'),
    tocar: '<path d="M12.500 8.600c0-2.300 2.500-3.700 4.400-2.500l16 10.600c1.800 1.200 1.800 3.800 0 5L16.900 32.400c-2 1.300-4.400-.2-4.400-2.500Z" fill="currentColor"/>', parar: '<rect x="9" y="9" width="22" height="22" rx="4" fill="currentColor"/>',
    nota: '<path d="M17 29.500V6c1.500 6 9.500 6.500 9 15" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="13" cy="30" rx="5.600" ry="4.400" fill="currentColor" transform="rotate(-18 13 30)"/>'
  };
  const DE = {
    '🔊': 'altavoz', '🎵': 'musica', '🔇': 'silencio', '👀': 'ojos', '✨': 'chispas', '✏': 'lapiz', '🥁': 'tambor', '🎤': 'microfono', '👂': 'oido', '✋': 'mano', '👆': 'mano', '👏': 'aplauso',
    '🎷': 'saxo', '🎼': 'partitura', '📝': 'hoja', '📖': 'libro', '📚': 'libros', '🌰': 'bellota', '🧭': 'brujula', '🎶': 'acorde', '🌈': 'arcoiris', '🎹': 'piano', '🎻': 'violin', '⭐': 'estrella', '🌟': 'estrella',
    '🔒': 'candado', '🔐': 'candado', '🔑': 'llave', '📸': 'camara', '💬': 'globo', '⚡': 'rayo', '🔥': 'fuego', '🪵': 'tronco', '🍡': 'malvavisco', '🏡': 'casita', '🧺': 'canasta', '🎁': 'regalo', '🎉': 'fiesta',
    '💪': 'huella', '⏳': 'arena', '📱': 'celular', '📲': 'celular', '💛': 'corazon', '🗑': 'basura', '🌙': 'luna', '🌱': 'brote', '🔔': 'campana', '📌': 'chinche', '⬆': 'compartirIos', '🙂': 'carita', '🌲': 'pino', '🎄': 'navidad',
    '☕': 'taza', '🍪': 'galleta', '🐦': 'ave', '💤': 'zeta', '🍃': 'hojita', '💡': 'foco', '🌊': 'ola', '💧': 'gota', '💦': 'gota', '🦋': 'mariposa', '🫧': 'burbujas', '🐟': 'pez', '🎣': 'pez'
  };
  const DE_SIGNO = { '←': 'volver', '✕': 'cerrar', '✓': 'visto', '☰': 'indice', '◀': 'anterior', '▶': 'siguiente', '↩': 'deshacer', '⇆': 'voltear', '▲': 'arriba', '▼': 'abajo', '■': 'parar', '♪': 'nota' };
  /* dónde van los signos; «▶ Empezar» (con palabra) es el triángulo de tocar y no la flecha de pasar */
  const CON_SIGNO = '.btn-icono, .puff, .fijar-cerrar, .tuya, .aviso, .ico-signo';
  const NUNCA = 'svg, script, style, textarea, .dib, .libro-hoja, .hoja-papel, .lh-papel, .pentagrama';

  const cuerpo = (dibujo, clase) => { const s = document.createElement('span'); s.className = 'dib ' + clase; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="0 0 40 40" focusable="false">' + dibujo + '</svg>'; return s; };
  /* 31-dic-2026 (la dueña: «no me gustan los íconos… son planas, aburridas, parecen iconos de oficina y no de una app de
     juego»): las figuras ya no son dibujos de línea: son acuarelas, recortes del arte de la app o pintadas igual
     (herramientas/iconos). FIGURAS queda como molde para pintarlas y como lista de las que existen. */
  const pintado = n => { const s = document.createElement('span'); s.className = 'dib fig'; s.setAttribute('aria-hidden', 'true'); const i = new Image(); i.alt = ''; i.draggable = false; i.src = 'assets/iconos/' + n + '.webp'; s.append(i); return s; };
  const RE = new RegExp('(' + Object.keys(DE).concat(Object.keys(DE_SIGNO)).join('|') + ')\\uFE0F?', 'gu');

  function cambiar(texto) {   // un nodo de texto
    const t = texto.nodeValue, padre = texto.parentElement;
    if (!t || !padre) return;
    RE.lastIndex = 0; if (!RE.test(t)) return;
    if (padre.closest(NUNCA)) return;
    const signos = !!padre.closest(CON_SIGNO), partes = document.createDocumentFragment();
    let desde = 0, hubo = false;
    t.replace(RE, (todo, e, en) => {
      let dib;
      if (DE[e]) dib = pintado(DE[e]);
      else if (signos) dib = cuerpo(SIGNOS[e === '▶' && t.trim().length > 2 ? 'tocar' : DE_SIGNO[e]], 'signo');
      else return todo;
      hubo = true;
      if (en > desde) partes.append(t.slice(desde, en));
      partes.append(dib); desde = en + todo.length;
      return todo;
    });
    if (!hubo) return;
    if (desde < t.length) partes.append(t.slice(desde));
    texto.replaceWith(partes);
  }
  function recorrer(nodo) {
    if (nodo.nodeType === 3) { cambiar(nodo); return; }
    if (nodo.nodeType !== 1 || nodo.closest(NUNCA)) return;
    const w = document.createTreeWalker(nodo, 4), lista = [];
    while (w.nextNode()) lista.push(w.currentNode);
    lista.forEach(cambiar);
  }
  new MutationObserver(cambios => cambios.forEach(c => c.type === 'characterData' ? cambiar(c.target) : c.addedNodes.forEach(recorrer)))
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  recorrer(document.body);
  window.Iconos = { FIGURAS, SIGNOS, DE, DE_SIGNO };
})();
