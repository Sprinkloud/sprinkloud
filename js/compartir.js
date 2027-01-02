/* Compartir logros y la casita: una tarjeta de 1080×1920 (tamaño historia de Instagram) dibujada en canvas.
   Sale por el menú de compartir del celular (WhatsApp, Instagram...). Si el navegador no puede, se descarga la imagen
   y se ofrece el texto para WhatsApp. Las historias de Instagram no se abren directo desde una web: se sube la imagen. */
window.Compartir = (function () {
  'use strict';
  const W = 1080, H = 1920;
  const cargar = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

  async function lienzo(dibujar) {
    await document.fonts.ready;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    // papel de acuarela con manchas suaves
    g.fillStyle = '#E8EED8'; g.fillRect(0, 0, W, H);
    [[200, 260, 520, '#C4923A', .12], [900, 1500, 620, '#647745', .14], [540, 1000, 700, '#B0685A', .06]].forEach(([x, y, r, col, a]) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, hexA(col, a)); gr.addColorStop(1, hexA(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    });
    g.textAlign = 'center'; g.fillStyle = '#3A3128';
    g.font = '600 64px Caveat, cursive'; g.fillStyle = '#9C6F22'; g.fillText('El bosque de', W / 2, 150);
    g.font = '700 92px Fraunces, Georgia, serif'; g.fillStyle = '#48592F'; g.fillText('Sprinkloud', W / 2, 250);
    await dibujar(g);
    const logo = await cargar('assets/logo-sprinkloud.png');
    if (logo) { const h = 120, w = logo.width * h / logo.height; g.drawImage(logo, W / 2 - w / 2, H - 200, w, h); }
    return c;
  }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  /* un círculo de papel con su doble aro; pintar(g) dibuja adentro (ya recortado al círculo) */
  function marco(g, x, y, r, pintar) {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.closePath(); g.fillStyle = '#FFFDF8'; g.fill(); g.clip();
    pintar(g);
    g.restore();
    g.lineWidth = 16; g.strokeStyle = '#FFFDF8'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 6; g.strokeStyle = '#C4923A'; g.beginPath(); g.arc(x, y, r + 11, 0, Math.PI * 2); g.stroke();
  }
  /* un botón esponjoso como los de la app (.puff en app.css, a escala de la tarjeta): el borde oscuro abajo y la cara
     acolchada encima, con su brillo arriba a la izquierda y su sombra abajo a la derecha. x es el centro; y, el borde de arriba */
  function puffBoton(g, x, y, w, h, color, borde, texto, fuente) {
    const r = 64, alto = 18, x0 = x - w / 2;
    g.save(); g.shadowColor = 'rgba(58, 40, 20, .45)'; g.shadowBlur = 36; g.shadowOffsetY = 26;
    roundRect(g, x0, y + alto, w, h, r); g.fillStyle = borde; g.fill(); g.restore();
    g.save(); roundRect(g, x0, y, w, h, r); g.clip();
    g.fillStyle = color; g.fillRect(x0, y, w, h);
    const brillo = g.createRadialGradient(x0 + w * .3, y + h * .15, 0, x0 + w * .3, y + h * .15, w * .6);
    brillo.addColorStop(0, 'rgba(255, 255, 255, .42)'); brillo.addColorStop(.55, 'rgba(255, 255, 255, 0)');
    g.fillStyle = brillo; g.fillRect(x0, y, w, h);
    const hondo = g.createRadialGradient(x0 + w * .7, y + h * 1.1, 0, x0 + w * .7, y + h * 1.1, w * .7);
    hondo.addColorStop(0, 'rgba(0, 0, 0, .14)'); hondo.addColorStop(.6, 'rgba(0, 0, 0, 0)');
    g.fillStyle = hondo; g.fillRect(x0, y, w, h);
    g.fillStyle = 'rgba(0, 0, 0, .10)'; g.fillRect(x0, y + h - 8, w, 8);
    g.fillStyle = 'rgba(255, 255, 255, .45)'; g.fillRect(x0, y, w, 5);
    g.restore();
    g.font = fuente; g.fillStyle = '#FFFDF5'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texto, x, y + h / 2 + 4, w - 80); g.textBaseline = 'alphabetic';
  }
  /* el dibujo sin su margen transparente (los stickers traen mucho aire alrededor y se veían chiquitos en la tarjeta) */
  function recortado(img) {
    if (!img) return null;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const h = c.getContext('2d'); h.drawImage(img, 0, 0);
    let px; try { px = h.getImageData(0, 0, c.width, c.height).data; } catch (e) { return img; }
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] > 12) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) return img;
    const r = document.createElement('canvas'); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1;
    r.getContext('2d').drawImage(c, x0, y0, r.width, r.height, 0, 0, r.width, r.height);
    return r;
  }
  function redondo(g, img, x, y, r, enfoque) {
    marco(g, x, y, r, g => { if (img) { const k = Math.max(2 * r / img.width, 2 * r / img.height) * 1.15; g.drawImage(img, x - img.width * k / 2, y - img.height * k * (enfoque || .4), img.width * k, img.height * k); } });
  }
  function textos(g, titulo, sub, y) {
    g.textAlign = 'center';
    g.font = '700 84px Fraunces, Georgia, serif'; g.fillStyle = '#3A3128';
    partir(g, titulo, 900).forEach((l, i) => g.fillText(l, W / 2, y + i * 96));
    if (sub) { g.font = '600 70px Caveat, cursive'; g.fillStyle = '#E8742A'; g.fillText(sub, W / 2, y + partir(g, titulo, 900).length * 96 + 40); }
  }
  function partir(g, t, max) {
    const ps = t.split(' '), out = []; let l = '';
    ps.forEach(p => { const x = l ? l + ' ' + p : p; if (g.measureText(x).width > max && l) { out.push(l); l = p; } else l = x; });
    out.push(l); return out;
  }
  async function enviar(canvas, texto, nombre) {
    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', .9));
    const archivo = new File([blob], nombre + '.jpg', { type: 'image/jpeg' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], text: texto }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    // sin menú de compartir: se descarga la imagen y se abre WhatsApp con el texto
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre + '.jpg'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener'), 600);
  }

  const RETRATO = id => 'assets/arte/amigo-' + id + '.webp';   // el sticker del amigo, el mismo del álbum (9-dic-2026)
  return {
    /* la tarjeta de la racha (26-nov-2026, la dueña: «visualmente limpio, sin explicaciones, sin más objetos, solo una
       imagen limpia y pocas letras», como la pantalla final): papel liso, UNA imagen grande (d.img: lo que logró hoy; o
       d.svg: la fogata), «¡Increíble, Lena!» y dos botones esponjosos.
       Revisión de proporciones (skill impeccable, 26-nov): todo va como UN grupo centrado en la zona segura de las historias
       de Instagram (250 px libres arriba y abajo: ahí van el perfil y la barra de «Enviar mensaje»), con las mismas
       separaciones sea cual sea la forma del dibujo; la imagen llena su caja (860×640) aunque sea ancha. */
    async dia(estado, ganados, nombre, d) {
      await document.fonts.ready;
      const j = estado.juego, c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'), X = W / 2;
      g.fillStyle = '#E8EED8'; g.fillRect(0, 0, W, H);
      const src = d && d.img ? d.img : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(((d && d.svg) || '').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" '));
      const img = recortado(await cargar(src));
      const k = img ? Math.min(820 / img.width, 640 / img.height) : 0, iw = img ? img.width * k : 0, ih = img ? img.height * k : 0;
      /* «¡Increíble, Lena!» (la dueña, 26-nov); la palabra cambia con los días para que cada tarjeta se vea nueva */
      const palabra = ['¡Increíble', '¡Genial', '¡Bravo', '¡Imparable', '¡Excelente'][j.racha % 5];
      const frase = nombre ? palabra + ', ' + nombre + '!' : palabra + '!';
      let t = 124; g.font = '700 ' + t + 'px Fraunces, Georgia, serif';
      while (g.measureText(frase).width > 900 && t > 70) { t -= 4; g.font = '700 ' + t + 'px Fraunces, Georgia, serif'; }
      /* el grupo: imagen · 80 · frase (alto de su letra) · 80 · botón · 48 · botón (cada botón: 160 + su borde de 18) */
      const BOTON = 160, BORDE = 18, ANCHO = 820, SEP = 80, ENTRE = 48;
      const alto = ih + (ih ? SEP : 0) + t + SEP + (BOTON + BORDE) * 2 + ENTRE;
      let y = 250 + Math.max(0, (H - 500 - alto) / 2);
      if (img) { g.drawImage(img, X - iw / 2, y, iw, ih); y += ih + SEP; }
      g.textAlign = 'center'; g.fillStyle = '#3A3128'; g.fillText(frase, X, y + t * .8); y += t + SEP;
      /* los botones esponjosos de la pantalla final (la dueña: «me gustan… déjalos en la captura»), los dos del mismo ancho
         («que nada se vea desproporcionado»): el rosa con el fuego y el número de la racha («se entiende que es una racha
         sin explicación») y el verde con el nombre del bosque */
      puffBoton(g, X, y, ANCHO, BOTON, '#A15A4D', '#7E4338', '🔥 ' + j.racha, '800 88px "Nunito Sans", system-ui, sans-serif'); y += BOTON + BORDE + ENTRE;
      puffBoton(g, X, y, ANCHO, BOTON, '#647745', '#48592F', '🌲 El bosque de Sprinkloud', '800 62px "Nunito Sans", system-ui, sans-serif');
      enviar(c, '🔥 ' + j.racha + (j.racha === 1 ? ' día' : ' días') + ' de racha practicando música en el bosque de Sprinkloud 🎶', 'mi-racha');
    },
    async insignia(estado, id, nombre) {
      const c = await lienzo(async g => {
        g.save(); g.translate(W / 2, 720);
        const gr = g.createRadialGradient(-80, -90, 20, 0, 0, 330); gr.addColorStop(0, '#FFF6DA'); gr.addColorStop(.55, '#F1E0BC'); gr.addColorStop(1, '#C4923A');
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 300, 0, Math.PI * 2); g.fill();
        g.lineWidth = 18; g.strokeStyle = '#FFFDF8'; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#C4923A'; g.beginPath(); g.arc(0, 0, 322, 0, Math.PI * 2); g.stroke();
        g.font = '260px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(({ primera: '🌱', racha3: '🔥', racha7: '🪵', racha14: '🌟', racha30: '👑', perfecta: '💯', aciertos100: '🎯', aciertos500: '🏆', dias10: '🍄', dias30: '🌳', compra: '🛍️', casa5: '🏡' })[id] || '⭐', 0, 10);
        g.restore(); g.textBaseline = 'alphabetic';
        textos(g, '¡Gané una insignia!', nombre, 1200);
      });
      enviar(c, '¡Gané la insignia «' + nombre + '» en el bosque de Sprinkloud! 🏅🎶', 'mi-insignia');
    },
    async amigo(estado, id, nombre) {
      const img = await cargar(RETRATO(id));
      /* el amigo entero dentro del círculo (es un sticker de cuerpo entero, sin fondo) */
      const c = await lienzo(async g => { marco(g, W / 2, 720, 330, g => { if (img) { const k = Math.min(660 / img.width, 660 / img.height) * .92; g.drawImage(img, W / 2 - img.width * k / 2, 720 - img.height * k / 2, img.width * k, img.height * k); } }); textos(g, '¡Llegó un amigo a mi bosque!', nombre, 1200); });
      enviar(c, '¡' + nombre + ' llegó a mi bosque de Sprinkloud por practicar música! 🌲🎶', 'mi-amigo');
    },
    /* pagina: la página del álbum que se comparte ({id, nombre, img}); sin ella, la casita.
       vista: el pedazo de la página que se ve en la pantalla, {x0, y0, x1, y1} de 0 a 1 (8-dic, la dueña: «se comparte
       el mapa en el tamaño en el que está… porque al compartir de lejos no se aprecia»). Sin ella, la página entera.
       Como la portada de un juego (8-dic, la dueña: «que la imagen llene la tarjeta… las letras sobre la imagen… que dé
       ganas de jugar»): el dibujo cubre los 1080 × 1920 sin marco, el nombre del bosque arriba y el lugar abajo, cada uno
       sobre una franja del mismo dibujo difuminada (como las portadas de Candy Crush o Westland Survival: el estilo del
       juego se mantiene). Primero probé letras con borde de madera y relleno dorado: «feísima esa tipografía». Los
       textos quedan dentro de la zona segura de las historias de Instagram (250 px arriba y abajo) */
    async casa(estado, POS, EMOJI, IMAGENES, tamBase, pagina, vista) {
      const pg = pagina || { id: 'casa', img: 'assets/ilustraciones/casita-quieta.webp' };
      const v = vista || { x0: 0, y0: 0, x1: 1, y1: 1 }, vw = v.x1 - v.x0, vh = v.y1 - v.y0;
      /* la ventana de la página que va en la tarjeta (forma 9:16): a medio camino entre recortar los lados de lo que se ve
         y alejarse para que entre todo su ancho, centrada en lo que se ve y sin salirse de la página */
      const A = W / H;
      let ah = Math.min(1, Math.max(vh, Math.sqrt(vh * vw / A))), aw = ah * A;
      if (aw > 1) { aw = 1; ah = aw / A; }
      const cx0 = (v.x0 + v.x1) / 2, cy0 = (v.y0 + v.y1) / 2;
      const wx = Math.min(Math.max(cx0 - aw / 2, 0), 1 - aw), wy = Math.min(Math.max(cy0 - ah / 2, 0), 1 - ah);
      const lado = W / aw;   // el lado de la página entera, a la escala de la tarjeta
      const [fondo] = await Promise.all([cargar(pg.img), document.fonts.ready]);
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.fillStyle = '#E8EED8'; g.fillRect(0, 0, W, H);
      if (pg.foto) g.drawImage(pg.foto, 0, 0, W, H);   // la casita 3D: una foto de lo que se ve, con sus calcomanías (2-ene-2027)
      else if (fondo) g.drawImage(fondo, -wx * lado, -wy * lado, lado, lado);
      /* las calcomanías, con la misma sombra suave que en la app */
      const casa = estado.juego.casa;
      for (const id of pg.foto ? [] : Object.keys(casa).filter(id => (casa[id].e || 'casa') === pg.id).sort((a, b) => casa[a].z - casa[b].z)) {
        const k = casa[id], s = lado * tamBase(id, pg.id) * k.s / 100, cx = lado * (k.x / 100 - wx), cy = lado * (k.y / 100 - wy);
        if (cx + s < 0 || cx - s > W || cy + s < 0 || cy - s > H) continue;
        g.save(); g.translate(cx, cy); if (k.f) g.scale(-1, 1);
        g.shadowColor = 'rgba(58, 40, 20, .35)'; g.shadowBlur = s * .05; g.shadowOffsetY = s * .03;
        const dib = id.replace(/^trofeo-/, ''), im = IMAGENES.has(dib) ? await cargar('assets/arte/' + dib + '.webp') : null;   // los trofeos colocados (31-dic-2026)
        if (im) g.drawImage(im, -s / 2, -s / 2, s, s);
        else { g.font = (s * .8) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(EMOJI[id] || '✨', 0, 0); }
        g.restore();
      }
      /* franjas difuminadas (la dueña, 8-dic: «un fondo difuminado para poner las letras encima y no se pierda el
         estilo»): el mismo dibujo, borroso y aclarado como papel, que se funde con la imagen en sus bordes. El borroso se
         hace achicando y agrandando (funciona en todos los navegadores, también donde el canvas no tiene filter) */
      const borroso = document.createElement('canvas'); borroso.width = W; borroso.height = H;
      const bg = borroso.getContext('2d'), chico = document.createElement('canvas');
      chico.width = Math.round(W / 18); chico.height = Math.round(H / 18);
      const cg = chico.getContext('2d'); cg.imageSmoothingQuality = 'high'; cg.drawImage(c, 0, 0, chico.width, chico.height);
      bg.imageSmoothingQuality = 'high'; bg.drawImage(chico, -8, -8, W + 16, H + 16);
      bg.fillStyle = 'rgba(255, 251, 240, .62)'; bg.fillRect(0, 0, W, H);
      const franja = (y0, y1, pluma) => {
        const f = document.createElement('canvas'); f.width = W; f.height = H;
        const fg = f.getContext('2d'); fg.drawImage(borroso, 0, 0);
        fg.globalCompositeOperation = 'destination-in';
        const gr = fg.createLinearGradient(0, y0, 0, y1), p = pluma / (y1 - y0);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(p, 'rgba(0,0,0,1)'); gr.addColorStop(1 - p, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        fg.fillStyle = gr; fg.fillRect(0, y0, W, y1 - y0);
        g.drawImage(f, 0, 0);
      };
      franja(150, 720, 170); franja(1300, 1800, 150);
      /* las letras como en la portada de la app: «El bosque de» a mano en ocre y «Sprinkloud» en Fraunces musgo, sin
         bordes ni brillos; solo un halo de papel que las despega del fondo */
      const linea = (texto, y, fuente, color, max) => {
        g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        const ancho = g.measureText(texto).width, k = ancho > max ? max / ancho : 1;
        g.save(); g.translate(W / 2, y); g.scale(k, k);
        g.shadowColor = 'rgba(255, 251, 240, .9)'; g.shadowBlur = 18; g.fillStyle = color; g.fillText(texto, 0, 0);
        g.restore();
      };
      linea('El bosque de', 380, '600 96px Caveat, cursive', '#7E5A1A', 900);
      linea('Sprinkloud', 560, '600 200px Fraunces, Georgia, serif', '#48592F', 960);
      const lugar = pg.id === 'casa' ? 'La casita de mi osito' : pg.nombre + ' de mi bosque';
      linea(lugar, 1490, '600 96px Fraunces, Georgia, serif', '#3A3128', 960);
      /* la racha y las insignias, en una pastilla de papel como las fichas de la app */
      const jg = estado.juego, n = jg.insignias.length;
      const dato = '🔥 ' + jg.racha + (jg.racha === 1 ? ' día' : ' días') + '   🏅 ' + n + (n === 1 ? ' insignia' : ' insignias');
      g.font = '800 50px "Nunito Sans", system-ui, sans-serif';
      const pw = g.measureText(dato).width + 96, ph = 96, px = (W - pw) / 2, py = 1550;
      g.save(); g.shadowColor = 'rgba(58, 40, 20, .25)'; g.shadowBlur = 20; g.shadowOffsetY = 8;
      roundRect(g, px, py, pw, ph, ph / 2); g.fillStyle = '#FFFDF5'; g.fill(); g.restore();
      g.fillStyle = '#3A3128'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(dato, W / 2, py + ph / 2 + 3); g.textBaseline = 'alphabetic';
      enviar(c, '¡Mira ' + (pg.id === 'casa' ? 'la casita que decoré' : pg.nombre.toLowerCase() + ' que decoré') + ' en el bosque de Sprinkloud practicando música! 🏡🎶', 'mi-casita');
    }
  };
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
})();
