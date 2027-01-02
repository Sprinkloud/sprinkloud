/* La casita 3D, las medidas y el guardado (2-ene-2027). Lo usan js/casita3d.js (la maqueta) y js/app.js (la tienda, compartir y el
   dibujo quieto de respaldo).
   Unidades: la casa mide 9 × 8; x va hacia la puerta, z hacia la sala, y hacia arriba. Atrás: dormitorio (x < XB) y cocina; adelante: sala.
   CÓMO SE GUARDA una calcomanía: igual que siempre, {x, y, s, z, f}, que es lo que el servidor acepta. x, y (0 a 100) es dónde cae en
   el dibujo quieto de la casa (una vista fija desde la esquina); z = 10000 × (1 + hacia dónde mira) + plano × 100 + orden. Con el plano (una pared o
   el piso) ese punto se vuelve a convertir en un lugar de la maqueta, sin perder nada. Lo pegado antes del 2-ene-2027 tiene z < 10000: se
   convierte solo al abrir (deViejo), sin tocar lo guardado hasta que el alumno mueva algo. */
window.CasaMapa = (function () {
  const X = 4.5, Z = 4, H = 2.1, HP = 1.45, ZA = -.3, XB = -.1, GP = .08, G = .24, PISO = .02, JARDIN = 6.45;
  const PUERTAS = [[-2.95, -1.75], [1.45, 2.65]];   // los pasos de la pared de la sala (en x)
  const K1 = 3.818, K2 = 2.623, K3 = 3.926, CX = 50.5, CY = 58;   // la vista quieta
  const A = X + G + .02, B = Z + G + .02;
  /* las paredes: eje fijo, su valor, hacia dónde mira, de dónde a dónde va y su alto. `muro`: la que se baja cuando queda delante (-1, nunca) */
  const PAREDES = {
    2: { eje: 'x', v: -X, n: 1, de: -Z, a: Z, alto: H, muro: 0 }, 3: { eje: 'z', v: -Z, n: 1, de: -X, a: X, alto: H, muro: 1 },
    4: { eje: 'x', v: X, n: -1, de: -Z, a: Z, alto: H, muro: 2 }, 5: { eje: 'z', v: Z, n: -1, de: -X, a: X, alto: H, muro: 3 },
    6: { eje: 'z', v: ZA + GP, n: 1, de: -X, a: X, alto: HP, muro: -1, pasos: true }, 7: { eje: 'z', v: ZA - GP, n: -1, de: -X, a: X, alto: HP, muro: -1, pasos: true },
    8: { eje: 'x', v: XB - GP, n: -1, de: -Z, a: ZA - GP, alto: HP, muro: -1 }, 9: { eje: 'x', v: XB + GP, n: 1, de: -Z, a: ZA - GP, alto: HP, muro: -1 }
  };
  const SUELO = 20;   // plano 20: el piso
  /* 2-ene-2027 (la dueña: «no tiene sentido que las demás cosas roten, deben quedarse en su sitio como si estuvieran pegadas al suelo»):
     todo lo del piso va acostado, como los cuadros en la pared. El dibujo se estira un poco (LARGO) para que, mirado desde arriba, se vea
     con su forma. Cada una guarda hacia qué lado mira: g, de 0 a 3 cuartos de vuelta */
  const LARGO = 1.32;
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));
  const lista = s => new Set(s.split(' '));
  /* qué va siempre en la pared y qué es mueble (nunca en la pared). Lo demás va donde uno quiera */
  const PARED = lista('cuadro-osito reloj-cuco guirnalda cortinas calcetines lago-salvavidas lago-libelulas lago-red-pesca picnic-cometa picnic-mariposas picnic-raquetas picnic-ukelele ' +
    'trofeo-perfecta trofeo-perfectas10 trofeo-perfectas25 trofeo-perfectas50 trofeo-racha200 trofeo-racha30 trofeo-racha365 trofeo-racha50 trofeo-dias200 trofeo-mapa1 trofeo-lunes trofeo-racha100 trofeo-regalos10 ' +
    'trofeo-tsanvalentin trofeo-aciertos50 trofeo-aciertos1000 trofeo-aciertos10000 trofeo-aciertos5000 trofeo-mejora1');
  const MUEBLE = lista('alfombra-redonda alfombra-hojas picnic-manta-picnic lago-toalla-sombrero sillon cojines piano-madera atril-violin metronomo mesa-comedor olla-chocolate tazas pastel-miel tarro-miel frascos-mermelada cama-parches cama-hojas lampara libros banca columpio flores-jardin calabazas ' +
    'palitos-malvavisco lago-tienda-campana lago-puente-arco lago-hamaca lago-canoa lago-velero lago-bote-cisne lago-balsa-troncos lago-fogatita-olla lago-farol-muelle lago-juncos picnic-sombrilla picnic-columpio-rama picnic-banderines ' +
    'picnic-bicicleta picnic-caballete picnic-carrito-helados picnic-farolillos-papel picnic-mesita-picnic huerto-carretilla huerto-espantapajaros huerto-girasoles huerto-maiz huerto-tomates huerto-invernadero huerto-pozo huerto-tendedero ' +
    'huerto-manzano huerto-cerca-flores huerto-veleta huerto-colmena huerto-barril-lluvia huerto-letreritos huerto-casita-pajaros trofeo-dias20 trofeo-tnavidad trofeo-dias30 trofeo-dias50 trofeo-racha14 trofeo-racha3 trofeo-tmusica trofeo-aciertos2500');
  const tipo = id => PARED.has(id) ? 'pared' : MUEBLE.has(id) || /^(amigo|navidad|invierno)-/.test(id) ? 'piso' : 'libre';
  /* lo que se pone encima de estos se mueve con ellos */
  const ALFOMBRA = /alfombra|manta|toalla/;   // siempre debajo de lo demás
  const MESA = lista('mesa-comedor tazas pastel-miel lampara libros olla-chocolate picnic-mesita-picnic piano-madera tarro-miel frascos-mermelada cojines sillon cama-parches cama-hojas banca alfombra-redonda alfombra-hojas picnic-manta-picnic lago-toalla-sombrero');
  /* cuánto piso ocupa: [x0, x1, z0, z1] alrededor de su centro (js/casita-huellas.js), según hacia dónde mira y si está volteada */
  function huella(id, w, g, f) { let [a, b, c, d] = (window.CASITA_HUELLAS || {})[id.replace(/^trofeo-/, '')] || [-.45, .45, -.45, .45]; if (f) [a, b, c, d] = [c, d, a, b]; for (let i = 0; i < (g || 0); i++) [a, b, c, d] = [c, d, -b, -a]; return [a * w, b * w, c * w, d * w]; }

  const proyecta = p => ({ x: CX + K1 * (p.x - p.z), y: CY + K2 * (p.x + p.z) - K3 * p.y });
  function desde(pl, x, y) {   // del dibujo quieto a la maqueta, sabiendo el plano
    const a = (x - CX) / K1, w = PAREDES[pl];
    if (!w) { const b = (y - CY) / K2; return { pl: SUELO, x: (a + b) / 2, y: 0, z: (b - a) / 2 }; }
    const px = w.eje === 'x' ? w.v : a + w.v, pz = w.eje === 'x' ? w.v - a : w.v;
    return { pl, x: px, y: (CY + K2 * (px + pz) - y) / K3, z: pz };
  }
  const lee = c => Object.assign(desde(Math.floor(c.z / 100) % 100, c.x, c.y), { g: Math.floor(c.z / 10000) - 1 });
  const orden = c => c.z >= 10000 ? c.z % 100 : c.z;
  function escribe(c, p, ord) {
    const q = proyecta(p); c.x = entre(Math.round(q.x * 10) / 10, 0, 100); c.y = entre(Math.round(q.y * 10) / 10, 0, 100);
    c.z = 10000 * (1 + (p.g || 0)) + p.pl * 100 + entre(Math.round(ord), 0, 99); return c;
  }
  const esPared = pl => !!PAREDES[pl];
  const cuartos = [['sala', -X, X, ZA + GP, Z], ['dorm', -X, XB - GP, -Z, ZA - GP], ['cocina', XB + GP, X, -Z, ZA - GP]];
  const cuartoDe = (x, z) => x <= -X || x >= X || z <= -Z || z >= Z ? 'jardin' : z > ZA ? 'sala' : x < XB ? 'dorm' : 'cocina';
  /* que nada quede metido en una pared. w: su ancho; f: volteada */
  function acomoda(p, id, w, f, en) {   // en: el cuarto donde tiene que quedar (si no, donde está su centro)
    const d = PAREDES[p.pl];
    if (d) {
      const k = d.eje === 'x' ? 'z' : 'x', m = Math.min(w * .42, (d.a - d.de) / 2 - .05); p[k] = entre(p[k], d.de + m, d.a - m); p.y = entre(p.y, Math.min(.2, w * .4), d.alto - Math.min(.16, w * .3));
      if (d.pasos) PUERTAS.forEach(([a, b]) => { const c = (a + b) / 2; if (p.x > a - m * .7 && p.x < b + m * .7) p.x = p.x < c ? a - m * .7 : b + m * .7; }); return p;
    }
    const q = en || cuartoDe(p.x, p.z), [a, b, c, e] = huella(id, w, p.g, f);
    if (q === 'jardin') {
      p.x = entre(p.x, -JARDIN, JARDIN); p.z = entre(p.z, -JARDIN, JARDIN);
      const s = [[A - (p.x + a), 1, 0], [p.x + b + A, -1, 0], [B - (p.z + c), 0, 1], [p.z + e + B, 0, -1]];   // cuánto le falta para salir de la casa por cada lado
      if (s.every(v => v[0] > 0)) { const m = s.sort((u, v) => u[0] - v[0])[0]; p.x += m[1] * m[0]; p.z += m[2] * m[0]; } return p;
    }
    const [, x0, x1, z0, z1] = cuartos.find(k => k[0] === q), pon = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : entre(v, lo, hi);
    p.x = pon(p.x, x0 - a + .04, x1 - b - .04); p.z = pon(p.z, z0 - c + .04, z1 - e - .04); return p;
  }
  /* lo que se pegó en la casa dibujada de antes (otra escala): x, y era el centro del dibujo. Lo de pared busca la pared que se veía ahí;
     lo demás se acuesta en el piso, donde estaba */
  function deViejo(id, x, y, mundo, f) {
    const a = (x - 50.5) / 4.313, t = tipo(id);
    if (t === 'pared') {
      for (const pl of [6, 9, 2, 3]) {
        const w = PAREDES[pl], px = w.eje === 'x' ? w.v : a + w.v, pz = w.eje === 'x' ? w.v - a : w.v, py = (58 + 2.963 * (px + pz) - y) / 6.6, k = w.eje === 'x' ? pz : px;
        if (k > w.de + .1 && k < w.a - .1 && py > .1 && py < w.alto + (pl < 6 ? .5 : -.1)) return acomoda({ pl, x: px, y: py, z: pz, g: 0 }, id, mundo, f);
      }
    }
    const b = (y - 58) / 2.963, p = { pl: SUELO, x: (a + b) / 2, y: 0, z: (b - a) / 2, g: 0 };
    /* caía sobre una pared del fondo (no en el jardín de atrás): se queda adentro, al pie de esa pared */
    if (p.x < -X && p.z > -Z - 2.4 && p.z < Z) p.x = -X + .01; if (p.z < -Z && p.x > -X - 2.4 && p.x < X) p.z = -Z + .01; if (p.x <= -X && p.x > -X - 2.4 && p.z <= -Z + .01) p.x = -X + .01;
    /* el cuarto lo dice su pie: un piano contra una pared tenía el centro dibujado más allá de ella */
    const k = (y + mundo * 2.55 - 58) / 2.963, pie = cuartoDe(entre((a + k) / 2, -X + .01, X + 9), entre((k - a) / 2, -Z + .01, Z + 9));
    return acomoda(p, id, mundo, f, pie !== 'jardin' ? pie : null);
  }
  return { X, Z, H, HP, ZA, XB, GP, G, PISO, JARDIN, PUERTAS, PAREDES, SUELO, LARGO, MESA, ALFOMBRA, tipo, huella, proyecta, lee, orden, escribe, esPared, cuartoDe, acomoda, deViejo, MUNDO: 5.4 };
})();
