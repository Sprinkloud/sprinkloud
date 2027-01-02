/* La casita 3D, las medidas y el guardado (2-ene-2027). Lo usan js/casita3d.js (la maqueta) y js/app.js (la tienda, compartir y el
   dibujo quieto de respaldo).
   Unidades: la casa mide 9 × 8; x va hacia la puerta, z hacia la sala, y hacia arriba. Atrás: dormitorio (x < XB) y cocina; adelante: sala.
   CÓMO SE GUARDA una calcomanía: igual que siempre, {x, y, s, z, f}, que es lo que el servidor acepta. x, y (0 a 100) es dónde cae en
   el dibujo quieto de la casa (una vista fija desde la esquina); z = 10000 + plano × 100 + orden. Con el plano (una pared, o el piso a cierta
   altura) ese punto se vuelve a convertir en un lugar de la maqueta, sin perder nada. Lo pegado antes del 2-ene-2027 tiene z < 10000: se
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
  const SUELO = 20, ALTURAS = 30;   // plano 20: el piso; 20 + k: a k × 0,1 de alto (encima de una mesa)
  const entre = (v, a, b) => Math.max(a, Math.min(b, v));
  const lista = s => new Set(s.split(' '));
  /* qué va en la pared, qué se acuesta en el piso y qué es mueble (nunca en la pared). Lo demás va donde uno quiera */
  const PARED = lista('cuadro-osito reloj-cuco guirnalda cortinas calcetines lago-salvavidas lago-libelulas lago-red-pesca picnic-cometa picnic-mariposas picnic-raquetas picnic-ukelele ' +
    'trofeo-perfecta trofeo-perfectas10 trofeo-perfectas25 trofeo-perfectas50 trofeo-racha200 trofeo-racha30 trofeo-racha365 trofeo-racha50 trofeo-dias200 trofeo-mapa1 trofeo-lunes trofeo-racha100 trofeo-regalos10 ' +
    'trofeo-tsanvalentin trofeo-aciertos50 trofeo-aciertos1000 trofeo-aciertos10000 trofeo-aciertos5000 trofeo-mejora1');
  const ACOSTADO = lista('alfombra-redonda alfombra-hojas picnic-manta-picnic lago-toalla-sombrero');
  const MUEBLE = lista('sillon cojines piano-madera atril-violin metronomo mesa-comedor olla-chocolate tazas pastel-miel tarro-miel frascos-mermelada cama-parches cama-hojas lampara libros banca columpio flores-jardin calabazas ' +
    'palitos-malvavisco lago-tienda-campana lago-puente-arco lago-hamaca lago-canoa lago-velero lago-bote-cisne lago-balsa-troncos lago-fogatita-olla lago-farol-muelle lago-juncos picnic-sombrilla picnic-columpio-rama picnic-banderines ' +
    'picnic-bicicleta picnic-caballete picnic-carrito-helados picnic-farolillos-papel picnic-mesita-picnic huerto-carretilla huerto-espantapajaros huerto-girasoles huerto-maiz huerto-tomates huerto-invernadero huerto-pozo huerto-tendedero ' +
    'huerto-manzano huerto-cerca-flores huerto-veleta huerto-colmena huerto-barril-lluvia huerto-letreritos huerto-casita-pajaros trofeo-dias20 trofeo-tnavidad trofeo-dias30 trofeo-dias50 trofeo-racha14 trofeo-racha3 trofeo-tmusica trofeo-aciertos2500');
  const tipo = id => ACOSTADO.has(id) ? 'acostado' : PARED.has(id) ? 'pared' : MUEBLE.has(id) || /^(amigo|navidad|invierno)-/.test(id) ? 'piso' : 'libre';
  /* cuánto piso ocupa (radio, en partes de su ancho) */
  const FONDO = { 'mesa-comedor': .36, 'cama-parches': .36, 'cama-hojas': .36, 'flores-jardin': .4, calabazas: .38, sillon: .3, tazas: .3, 'pastel-miel': .3, 'olla-chocolate': .27, libros: .3, lampara: .24, 'piano-madera': .27, 'tarro-miel': .2,
    'frascos-mermelada': .2, banca: .32, columpio: .25, metronomo: .24, cojines: .28, 'picnic-mesita-picnic': .26, 'huerto-invernadero': .3, 'huerto-pozo': .26, 'lago-tienda-campana': .3, 'trofeo-aciertos2500': .28 };
  const fondo = id => FONDO[id] || (/^amigo-/.test(id) ? .13 : .16);
  /* dónde se puede apoyar algo encima: centro (x, y desde arriba) y medio ancho y medio alto de esa superficie, en partes del dibujo */
  const APOYO = { 'mesa-comedor': [.5, .33, .33, .17], tazas: [.5, .36, .33, .14], 'pastel-miel': [.5, .38, .36, .14], lampara: [.5, .56, .2, .09], libros: [.47, .17, .22, .11], 'olla-chocolate': [.52, .48, .26, .1], 'picnic-mesita-picnic': [.5, .4, .34, .1],
    'piano-madera': [.5, .17, .26, .12], 'tarro-miel': [.52, .16, .24, .1], 'frascos-mermelada': [.52, .16, .24, .1], cojines: [.48, .22, .32, .15], sillon: [.45, .6, .2, .1], 'cama-parches': [.45, .52, .26, .14], 'cama-hojas': [.45, .5, .26, .14], banca: [.45, .58, .24, .1], 'trofeo-aciertos2500': [.45, .3, .2, .08] };

  const proyecta = p => ({ x: CX + K1 * (p.x - p.z), y: CY + K2 * (p.x + p.z) - K3 * p.y });
  function desde(pl, x, y) {   // del dibujo quieto a la maqueta, sabiendo el plano
    const a = (x - CX) / K1, w = PAREDES[pl];
    if (!w) { const h = (pl - SUELO) / 10, b = (y - CY + K3 * h) / K2; return { pl, x: (a + b) / 2, y: h, z: (b - a) / 2 }; }
    const px = w.eje === 'x' ? w.v : a + w.v, pz = w.eje === 'x' ? w.v - a : w.v;
    return { pl, x: px, y: (CY + K2 * (px + pz) - y) / K3, z: pz };
  }
  const lee = c => desde(Math.floor((c.z - 10000) / 100), c.x, c.y);
  const orden = c => c.z >= 10000 ? c.z % 100 : c.z;
  function escribe(c, p, ord) {
    const q = proyecta(p); c.x = entre(Math.round(q.x * 10) / 10, 0, 100); c.y = entre(Math.round(q.y * 10) / 10, 0, 100);
    c.z = 10000 + p.pl * 100 + entre(Math.round(ord), 0, 99); return c;
  }
  const esPared = pl => !!PAREDES[pl];
  const cuartos = [['sala', -X, X, ZA + GP, Z], ['dorm', -X, XB - GP, -Z, ZA - GP], ['cocina', XB + GP, X, -Z, ZA - GP]];
  const cuartoDe = (x, z) => x <= -X || x >= X || z <= -Z || z >= Z ? 'jardin' : z > ZA ? 'sala' : x < XB ? 'dorm' : 'cocina';
  /* que nada quede metido en una pared: r es lo que ocupa a su alrededor */
  function acomoda(p, r, w) {
    const d = PAREDES[p.pl];
    if (d) {
      const k = d.eje === 'x' ? 'z' : 'x', m = Math.min(w * .42, (d.a - d.de) / 2 - .05); p[k] = entre(p[k], d.de + m, d.a - m); p.y = entre(p.y, Math.min(.2, w * .4), d.alto - Math.min(.16, w * .3));
      if (d.pasos) PUERTAS.forEach(([a, b]) => { const c = (a + b) / 2; if (p.x > a - m * .7 && p.x < b + m * .7) p.x = p.x < c ? a - m * .7 : b + m * .7; }); return p;
    }
    const q = cuartoDe(p.x, p.z);
    if (q === 'jardin') {
      p.x = entre(p.x, -JARDIN, JARDIN); p.z = entre(p.z, -JARDIN, JARDIN); const m = Math.min(r, .5);
      if (Math.abs(p.x) < A + m && Math.abs(p.z) < B + m) { const ex = A + m - Math.abs(p.x), ez = B + m - Math.abs(p.z); if (ex < ez) p.x += Math.sign(p.x || 1) * ex; else p.z += Math.sign(p.z || 1) * ez; }
      return p;
    }
    const [, x0, x1, z0, z1] = cuartos.find(c => c[0] === q), mx = Math.min(r, (x1 - x0) / 2 - .05), mz = Math.min(r, (z1 - z0) / 2 - .05);
    p.x = entre(p.x, x0 + mx, x1 - mx); p.z = entre(p.z, z0 + mz, z1 - mz); return p;
  }
  /* lo que se pegó en la casa dibujada de antes (otra escala): x, y era el centro del dibujo. Lo de pared busca la pared que se veía ahí;
     lo demás se para en el piso, donde tocaba su pie. ancho: lo que mide la calcomanía, en % de aquella página */
  function deViejo(id, x, y, ancho, mundo) {
    const a = (x - 50.5) / 4.313, t = tipo(id), r = mundo * (t === 'acostado' ? .46 : fondo(id));
    if (t === 'pared') {
      for (const pl of [6, 9, 2, 3]) {
        const w = PAREDES[pl], px = w.eje === 'x' ? w.v : a + w.v, pz = w.eje === 'x' ? w.v - a : w.v, py = (58 + 2.963 * (px + pz) - y) / 6.6, k = w.eje === 'x' ? pz : px;
        if (k > w.de + .1 && k < w.a - .1 && py > .1 && py < w.alto + (pl < 6 ? .5 : -.1)) return acomoda({ pl, x: px, y: py, z: pz }, r, mundo);
      }
    }
    const b = (y + ancho * (t === 'acostado' ? 0 : .34) - 58) / 2.963, p = { pl: SUELO, x: (a + b) / 2, y: 0, z: (b - a) / 2 };
    /* caía sobre una pared del fondo (no en el jardín de atrás): se queda adentro, al pie de esa pared */
    if (p.x < -X && p.z > -Z - 2.4 && p.z < Z) p.x = -X + .01; if (p.z < -Z && p.x > -X - 2.4 && p.x < X) p.z = -Z + .01; if (p.x <= -X && p.x > -X - 2.4 && p.z <= -Z + .01) p.x = -X + .01;
    return acomoda(p, r, mundo);
  }
  return { X, Z, H, HP, ZA, XB, GP, G, PISO, JARDIN, PUERTAS, PAREDES, SUELO, ALTURAS, APOYO, tipo, fondo, proyecta, lee, orden, escribe, esPared, cuartoDe, acomoda, deViejo, MUNDO: 5.4 };
})();
