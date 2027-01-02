/* Los personajes del bosque CON MOVIMIENTO, sin 3D (31-dic-2026, pedido de la dueña: «en las lecciones, en lugar de que solo
   aparezcan las imágenes, pueden aparecer los nuevos con los movimientos… en un formato liviano para que no se trabe»).
   Cada uno son 3 o 4 dibujos pegados (torso, cabeza, brazo que saluda y, en el osito, lo del cuello) que se mueven solo con
   transform y opacity: los mueve la tarjeta gráfica, sin calcular nada cuadro a cuadro. Pesan de 40 a 70 KB cada uno.
   Los movimientos están en css/muneco.css. Con movimiento reducido quedan quietos.
     const m = Muneco.crear('zorro');  m.haz('saluda');   // 'saluda' · 'celebra' · 'asiente' · 'animo' · 'escucha'
   El osito tiene tres caras (2-ene-2027, idea de la dueña): sonríe suave; sonríe grande al saludar, al celebrar y de vez en
   cuando; y se pone atento, sin sonreír, mientras el alumno responde (m.piensa(true)). Solo cambia la boca.
   El osito lleva la ropa del vestidor: Muneco.crear('osito', { capas: [{ ranura, src }] }). */
window.Muneco = (function () {
  const D = window.BOSQUE_MUNECOS, LW = 700, LH = 1051;
  const el = (t, c, p) => { const n = document.createElement(t); if (c) n.className = c; if (p) p.append(n); return n; };
  const hoja = () => { const c = document.createElement('canvas'); c.width = LW; c.height = LH; return c; };
  const memoria = new Map();
  const dibujo = src => { if (!memoria.has(src)) memoria.set(src, new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => { memoria.delete(src); no(Error(src)); }; i.src = src; })); return memoria.get(src); };
  /* la boca: un pedacito encima del dibujo de siempre (herramientas/relieve/bocas.py). La suave va pintada en el cuerpo. */
  const BOCA = [285, 280, 420, 370], boca = n => 'assets/muneco/osito-boca-' + n + '.webp';
  const trazo = (x, P) => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };

  /* El osito vestido, repartido en piezas: el cuerpo sin el brazo que saluda, ese brazo con su manga, y lo del cuello, que va
     por encima. Las prendas están dibujadas sobre el mismo lienzo (700 × 1051). La usa también js/relieve.js. */
  async function piezas(d, capas, funde) {
    const [base, suave] = await Promise.all([dibujo('assets/vestidor/base.webp'), dibujo(boca('suave')).catch(() => null)]), ims = (await Promise.all(capas.map(c => dibujo(c.src).then(i => ({ i, r: c.ranura })).catch(() => null)))).filter(Boolean);
    const [hx, hy] = d.hombro, [ex, ey] = d.eje, todo = hoja(), x = todo.getContext('2d'), sin = hoja(), y = sin.getContext('2d', { willReadFrequently: true }), cuello = hoja(), z = cuello.getContext('2d');
    [x, y].forEach(c => { c.drawImage(base, 0, 0); if (suave) c.drawImage(suave, BOCA[0], BOCA[1]); });
    ims.forEach(({ i, r }) => { x.drawImage(i, 0, 0, LW, LH); (r === 'cuello' ? z : y).drawImage(i, 0, 0, LW, LH); });
    /* lo de adelante del hombro (hacia la mano) o lo de atrás, como un rectángulo grande girado con el brazo */
    const medio = (c, desde, hasta) => { c.save(); c.translate(hx, hy); c.rotate(Math.atan2(ey, ex)); c.beginPath(); c.rect(desde, -700, hasta - desde, 1400); c.restore(); };
    const mb = hoja(), m = mb.getContext('2d'); m.save(); medio(m, -6, 900); m.clip(); trazo(m, d.pb); m.fill(); m.restore(); m.beginPath(); m.arc(hx, hy, d.R, 0, 7); m.fill();
    const brazo = hoja(), b = brazo.getContext('2d'); b.drawImage(sin, 0, 0);
    /* la raíz del brazo se pinta con el color de esa manga: al levantarlo no asoman el cuello ni el contorno viejo */
    const q = y.getImageData(hx - 2, hy - 8, 16, 16).data; let R = 0, G = 0, B = 0, n = 0; for (let i = 0; i < q.length; i += 4) if (q[i] + q[i + 1] + q[i + 2] > 200) { R += q[i]; G += q[i + 1]; B += q[i + 2]; n++; }
    if (n) { const col = [R, G, B].map(v => Math.round(v / n)).join(','), gr = b.createLinearGradient(hx + ex * 2, hy + ey * 2, hx + ex * 24, hy + ey * 24); gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(1, `rgba(${col},0)`); b.globalCompositeOperation = 'source-atop'; b.fillStyle = gr; b.save(); medio(b, -60, 24); b.fill(); b.restore(); }
    b.globalCompositeOperation = 'destination-in'; b.drawImage(mb, 0, 0);
    b.globalCompositeOperation = 'source-atop'; b.strokeStyle = 'rgb(66,42,30)'; b.lineWidth = 6.5; b.lineJoin = 'round'; b.beginPath(); d.pb.slice(6, 14).forEach(([a, c], i) => i ? b.lineTo(a, c) : b.moveTo(a, c)); const an = Math.atan2(ey, ex) + Math.PI / 2; b.arc(hx, hy, d.R, an, an + .8); b.stroke();
    if (funde) { const f = b.createLinearGradient(hx - ex * d.R * .95, hy - ey * d.R * .95, hx - ex * d.R * .4, hy - ey * d.R * .4); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); b.globalCompositeOperation = 'destination-in'; b.fillStyle = f; b.fillRect(0, 0, LW, LH); }
    /* el cuerpo: sin ese brazo, con tinta en el costado nuevo (en reposo la tapa el brazo) */
    const mc = hoja(), k = mc.getContext('2d'); k.save(); medio(k, 0, 900); k.clip(); trazo(k, d.pc); k.fill(); k.restore(); k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(hx, hy, d.rc, 0, 7); k.fill();
    const cuerpo = hoja(), c = cuerpo.getContext('2d'); c.drawImage(todo, 0, 0); c.globalCompositeOperation = 'destination-out'; c.drawImage(mc, 0, 0);
    c.globalCompositeOperation = 'source-atop'; c.strokeStyle = 'rgb(58,38,28)'; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); d.pc.slice(6).filter(([a, e]) => Math.hypot(a - hx, e - hy) > d.rc).forEach(([a, e], i) => i ? c.lineTo(a, e) : c.moveTo(a, e)); c.stroke();
    c.save(); medio(c, 0, 900); c.clip(); trazo(c, d.pc); c.clip(); c.beginPath(); c.arc(hx, hy, d.rc, 0, 7); c.stroke(); c.restore();
    return [cuerpo, brazo, cuello].map((l, i) => { const [x0, y0, x1, y1] = [d.cuerpo, d.brazo, d.cuellera][i], o = document.createElement('canvas'); o.width = x1 - x0; o.height = y1 - y0; o.getContext('2d').drawImage(l, -x0, -y0); return o; });
  }

  function crear(id, op) {
    op = op || {};
    const d = D[id]; if (!d) return null;
    const [X0, Y0, X1, Y1] = d.cuerpo, W = X1 - X0, H = Y1 - Y0, pct = (v, t) => (v / t * 100).toFixed(2) + '%';
    const m = el('span', 'muneco muneco-' + id + (d.brazo ? d.arriba ? ' saludando' : '' : ' sin-brazo') + (d.cabeza ? ' con-cabeza' : '') + (op.clase ? ' ' + op.clase : '')); m.setAttribute('aria-hidden', 'true');
    m.style.aspectRatio = W + ' / ' + H;
    m.style.setProperty('--cuello', pct(d.cuello[1] - Y0, H)); m.style.setProperty('--cx', pct(d.cuello[0] - X0, W)); m.style.setProperty('--fase', (-Math.random() * 6).toFixed(2) + 's');
    const cuerpo = el('span', 'mu-cuerpo', m), poner = (n, [x0, y0, x1, y1]) => { n.style.left = pct(x0 - X0, W); n.style.top = pct(y0 - Y0, H); n.style.width = pct(x1 - x0, W); n.style.height = pct(y1 - y0, H); return n; };
    /* la ardilla abraza su bellota y el ciervo anda en cuatro patas: esos no tienen brazo suelto */
    const brazo = el('span', 'mu-brazo' + (d.delante ? '' : ' atras'));
    if (d.brazo) { const [bx0, by0, bx1, by1] = d.brazo; poner(brazo, d.brazo); brazo.style.transformOrigin = pct(d.hombro[0] - bx0, bx1 - bx0) + ' ' + pct(d.hombro[1] - by0, by1 - by0); }
    const torso = el('span', 'mu-torso'), cabeza = el('span', 'mu-cabeza');
    if (!d.brazo) cuerpo.append(torso); else if (d.delante) cuerpo.append(torso, brazo); else cuerpo.append(brazo, torso);
    let cuello = null; if (d.viste) cuello = poner(el('span', 'mu-lazo', cuerpo), d.cuellera);
    cuerpo.append(cabeza);
    /* los ojos: un párpado del color de su piel y la rayita de abajo (parpadeo) o de arriba (feliz) */
    d.ojos.forEach(([ex, ey], i) => {
      const o = poner(el('span', 'mu-ojo', cabeza), [ex - d.r[0] * 1.5, ey - d.r[1] * 1.45, ex + d.r[0] * 1.5, ey + d.r[1] * 1.45]);
      o.innerHTML = '<svg viewBox="0 0 30 30"><ellipse cx="15" cy="15" rx="10.8" ry="11.4" fill="' + d.piel[i] + '"/><path class="cierra" d="M5 17Q15 23 25 17"/><path class="rie" d="M5 18Q15 8 25 18"/></svg>';
    });
    if (d.viste) ['seria', 'grande'].forEach(n => { const i = poner(el('img', 'mu-boca ' + n, cabeza), BOCA); i.alt = ''; i.draggable = false; i.src = boca(n); });
    if (d.viste && cuello) cuerpo.append(cuello);
    /* el osito se arma en lienzos grandes; para verlo chiquito se achican por pasos (si no, los pelitos de la orilla quedan como
       puntitos). Se rehace solo cuando cambia de tamaño: p. ej., al abrir la pestaña donde estaba escondido. */
    let enteras = null, hecha = 0;
    const achica = (c, f) => { let q = c; for (let k = 1; k > f;) { k = Math.max(f, k / 2); const o = hojita(c.width * k, c.height * k), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(q, 0, 0, o.width, o.height); q = o; } return q; };
    const hojita = (w, h) => { const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(w)); o.height = Math.max(1, Math.round(h)); return o; };
    const pinta = () => {
      if (!enteras) return;
      const alto = m.offsetHeight * (window.devicePixelRatio || 1) * 1.25, f = alto > 20 && alto / H < .7 ? alto / H : 1;
      if (hecha && Math.abs(f / hecha - 1) < .25) return;
      hecha = f; const p = enteras.map(c => f < 1 ? achica(c, f) : c), copia = hojita(p[0].width, p[0].height); copia.getContext('2d').drawImage(p[0], 0, 0);
      [torso, cabeza].forEach((n, i) => { const c = i ? copia : p[0], v = n.querySelector('canvas'); v ? v.replaceWith(c) : n.prepend(c); });
      brazo.replaceChildren(p[1]); cuello.replaceChildren(p[2]); m.classList.add('listo');
    };
    m.vestir = async capas => { enteras = await piezas(d, capas || [], true); hecha = 0; pinta(); };
    if (d.viste && window.ResizeObserver) new ResizeObserver(pinta).observe(m);
    if (d.viste) m.listo = m.vestir(op.capas || []).catch(e => console.warn('[muneco]', e && e.message));
    else { const im = f => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.draggable = false; i.src = 'assets/muneco/' + f + '.webp'; return i; }; torso.append(im(id)); const c = im(id + '-cabeza'); poner(c, d.cabeza); c.style.position = 'absolute'; cabeza.prepend(c); if (d.brazo) brazo.append(im(id + '-brazo')); m.listo = Promise.resolve(); m.classList.add('listo'); }
    /* un gesto y vuelve solo a respirar */
    let reloj = 0; const DURA = { saluda: 2300, celebra: 1500, asiente: 900, animo: 1300, escucha: 0 };
    m.haz = g => { clearTimeout(reloj); Object.keys(DURA).forEach(k => m.classList.remove(k)); if (!g) return m; void m.offsetWidth; m.classList.add(g); if (DURA[g]) reloj = setTimeout(() => m.classList.remove(g), DURA[g]); return m; };
    /* mientras el alumno responde: el osito, atento (los gestos mandan sobre esta cara) */
    m.piensa = v => { m.classList.toggle('piensa', v !== false); return m; };
    return m;
  }
  /* las caras seria y grande, lado a lado, para el osito del mapa (js/relieve.js) */
  async function bocas() { const c = document.createElement('canvas'), w = BOCA[2] - BOCA[0], h = BOCA[3] - BOCA[1]; c.width = w * 2; c.height = h; const x = c.getContext('2d'); (await Promise.all(['seria', 'grande'].map(n => dibujo(boca(n))))).forEach((i, k) => x.drawImage(i, k * w, 0)); return { dibujo: c, caja: BOCA }; }
  return { crear, piezas, bocas, boca, tiene: id => !!D[id] };
})();
