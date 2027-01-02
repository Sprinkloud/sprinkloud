/* La casita en 3D (2-ene-2027). La dueña: «me armes un 3D para que se pueda poner los stickers por toda la casa y se mire cuando se gire la
   vista de la casita… no me gusta el exterior, no tiene mucho sentido, prefiero que no se aleje tanto la vista».
   - Una maqueta con los mismos tres cuartos. La pared que queda delante de la cámara se baja sola (como en Los Sims) y lo pegado en ella se esconde.
   - Cada calcomanía es un cartón de pie que mira siempre a la cámara, o va pegada en su pared, o acostada (las alfombras).
   - El dibujo de la calcomanía lo pinta esta maqueta; encima, js/app.js tiene un botón invisible por cada una (toque, teclado y gestos):
     `alPintar` avisa en cada cuadro para que lo ponga en su lugar.
   - La casa está parada sobre el mapa del bosque (el mismo del camino). La cámara no se aleja más de lo que hace falta para ver la casa.
   Medidas y guardado: js/casita-mapa.js. Materiales: herramientas/relieve/casita3d_texturas.py. */
import * as T from './libs/three.module.min.js';
const M = window.CasaMapa, AQUI = 'assets/casita3d/', FOV = 26, { X, Z, H, HP, ZA, XB, GP, G, PISO } = M;
const entre = (v, a, b) => Math.max(a, Math.min(b, v)), mez = (a, b, t) => a + (b - a) * t, suave = t => { t = entre(t, 0, 1); return t * t * (3 - 2 * t); };
const D = 2.1 / 8, BAJA = D * 2, AZ0 = Math.PI / 4, PI2 = Math.PI * 2;

/* ---------- la casa: un montón de rectángulos, juntados por material ---------- */
const cortes = { value: [H, H, H, H, HP] };   // hasta qué alto se ve cada pared (las cuatro de afuera y los tabiques)
function monton() {
  const P = [], UV = [], C = [], W = [], I = [];
  return {
    /* a, b, c, d: las esquinas en orden; uv: [u0, v0, u1, v1]; tinte; muro: índice de pared (5: no se corta); tapa: el canto, que baja con la pared */
    cara(a, b, c, d, uv, tinte, muro, tapa) { const n = P.length / 3; [a, b, c, d].forEach(p => P.push(...p)); const [u0, v0, u1, v1] = uv; UV.push(u0, v0, u1, v0, u1, v1, u0, v1); for (let i = 0; i < 4; i++) { C.push(...tinte); W.push(muro, tapa ? 1 : 0); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); },
    uv(b, c) { const n = UV.length - 8; UV.splice(n, 8, .5, .5, ...b, ...c, .5, .5); },   // un triángulo de la tapa redonda
    malla(mat, orden) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('tinte', new T.Float32BufferAttribute(C, 3)); g.setAttribute('muro', new T.Float32BufferAttribute(W, 2)); g.setIndex(I); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = orden || 0; return m; }
  };
}
const NIEBLA = { value: new T.Color(0xC9D695) };
const matCasa = (tex, op) => new T.ShaderMaterial(Object.assign({ side: T.DoubleSide, uniforms: { tex: { value: tex }, cortes, niebla: NIEBLA },
  vertexShader: `attribute vec3 tinte;attribute vec2 muro;uniform float cortes[5];varying vec2 u;varying vec3 t;varying float sobra,lejos;
  void main(){u=uv;t=tinte;vec3 p=position;float c=99.;for(int i=0;i<5;i++)if(abs(muro.x-float(i))<.5)c=cortes[i];if(muro.y>.5)p.y=min(p.y,c)+.008;sobra=muro.y>.5?-1.:p.y-c;lejos=length(p.xz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader: `uniform sampler2D tex;uniform vec3 niebla;varying vec2 u;varying vec3 t;varying float sobra,lejos;void main(){if(sobra>.002)discard;vec4 c=texture2D(tex,u);c.rgb*=t;c.rgb=mix(c.rgb,niebla,smoothstep(13.,30.,lejos)*.8);gl_FragColor=c;}` }, op));
/* sombras y luces pintadas: un color con transparencia por esquina */
const matVelo = () => new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { cortes },
  vertexShader: `attribute vec4 color4;attribute float muro;uniform float cortes[5];varying vec4 c;varying float sobra;void main(){c=color4;float k=99.;for(int i=0;i<5;i++)if(abs(muro-float(i))<.5)k=cortes[i];sobra=position.y-k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec4 c;varying float sobra;void main(){if(sobra>.002)discard;float a=c.a;gl_FragColor=vec4(c.rgb,a);}` });

function construir(tx, nevado) {
  const g = new T.Group(), m = {}; Object.keys(tx).forEach(k => { m[k] = monton(); });
  const V = { P: [], C: [], W: [], I: [] }, velo = (pts, col, al, muro) => { const n = V.P.length / 3; pts.forEach((p, i) => { V.P.push(...p); V.C.push(col[0] / 255, col[1] / 255, col[2] / 255, al[i]); V.W.push(muro == null ? 5 : muro); }); V.I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const gris = v => [v, v, v], SOM = [70, 42, 22];
  /* pisos */
  const piso = (k, x0, x1, z0, z1, esc, giro, tinte) => m[k].cara([x0, PISO, z1], [x1, PISO, z1], [x1, PISO, z0], [x0, PISO, z0], giro ? [x0 / 2, -z1 / 2, x1 / 2, -z0 / 2] : [x0 / esc, -z1 / esc * 1.19, x1 / esc, -z0 / esc * 1.19], tinte, 5);
  piso('tablas', -X, X, ZA, Z, 4.2, 0, [.93, .84, .76]); piso('baldosas', XB, X, -Z, ZA, 1, 1, gris(1));
  /* el dormitorio lleva las tablas al través y más claras */
  m.tablas.cara([-X, PISO, -Z], [-X, PISO, ZA], [XB, PISO, ZA], [XB, PISO, -Z], [0, 0, (ZA + Z) / 4.2, (XB + X) / 4.2 * 1.19], [1.38, 1.36, 1.3], 5);
  /* ---- las cuatro paredes de afuera ---- */
  const LUZ = [.95, 1, .93, .9];
  [[-1, 0], [0, -1], [1, 0], [0, 1]].forEach(([nx, nz], k) => {   // hacia afuera
    const largo = nx ? Z : X, v = nx ? X : Z, p = (a, y, e) => nx ? [nx * (v + e), y, a] : [a, y, nz * (v + e)], tono = gris(LUZ[k]), par = nx ? 0 : D / 2;
    /* adentro: el papel del dormitorio y el yeso de lo demás */
    const yeso = (a, b, mat, t) => m[mat].cara(p(a, 0, 0), p(b, 0, 0), p(b, H, 0), p(a, H, 0), [a / 2.1, 0, b / 2.1, H / 2.1], t.map(q => q * LUZ[k]), k);
    const COC = [1, .965, .9];
    if (k === 0) { yeso(-Z, ZA, 'papel', [1, 1, 1]); yeso(ZA, Z, 'yeso', [1, 1, 1]); } else if (k === 1) { yeso(-X, XB, 'papel', [1, 1, 1]); yeso(XB, X, 'yeso', COC); } else if (k === 2) { yeso(-Z, ZA, 'yeso', COC); yeso(ZA, Z, 'yeso', [1, 1, 1]); } else yeso(-X, X, 'yeso', [1, 1, 1]);
    const liston = (y0, y1, e, t) => { m.viga.cara(p(-largo, y0, -e), p(largo, y0, -e), p(largo, y1, -e), p(-largo, y1, -e), [0, 0, largo / 1.6, 1], gris(LUZ[k] * t), k); m.viga.cara(p(-largo, y1, -e), p(largo, y1, -e), p(largo, y1, 0), p(-largo, y1, 0), [0, .2, largo / 1.6, .8], gris(LUZ[k] * t * 1.12), k); };
    liston(0, .17, .035, 1); liston(H - .17, H, .05, .96);
    /* el canto de arriba, que baja con la pared */
    const f = largo + G, tp = (a, e) => p(a, H, e); m.viga.cara(tp(-f, -.05), tp(f, -.05), tp(f, G + .035), tp(-f, G + .035), [0, 0, f / 1.5, 1], gris(1.14), k, 1);
    /* afuera: los troncos, redondos */
    const SEG = 6, fila = y0 => { const i = Math.round(y0 / D + 9), v0 = (i % 4) / 4; for (let s = 0; s < SEG; s++) { const a0 = s / SEG * Math.PI - Math.PI / 2, a1 = (s + 1) / SEG * Math.PI - Math.PI / 2, y = q => y0 + D / 2 + Math.sin(q) * D / 2, e = q => G / 2 + Math.cos(q) * D / 2; if (y(a1) < 0) continue;
      m.troncos.cara(p(-f, Math.max(0, y(a0)), e(a0)), p(f, Math.max(0, y(a0)), e(a0)), p(f, y(a1), e(a1)), p(-f, y(a1), e(a1)), [i * .37, v0 + s / SEG / 4, i * .37 + f * 2 / 2.1, v0 + (s + 1) / SEG / 4], tono, k); } };
    for (let i = nx ? 0 : -1; i < 8; i++) fila(i * D + par);
    /* las puntas cruzadas de las esquinas */
    for (let i = nx ? 0 : -1; i < 8; i++) for (const l of [-1, 1]) {
      const y0 = i * D + par + D / 2, r = D / 2, a0 = f - G, a1 = f + .2, N = 10; if (y0 - r > H - .02) continue;
      for (let s = 0; s < N; s++) { const q0 = s / N * PI2, q1 = (s + 1) / N * PI2, Q = (a, q) => { const w = p(l * a, y0 + Math.sin(q) * r, G / 2 + Math.cos(q) * r); w[1] = Math.max(.001, w[1]); return w; }; const sh = .78 + .3 * Math.max(0, Math.sin((q0 + q1) / 2));
        m.troncos.cara(Q(a0, q0), Q(a1, q0), Q(a1, q1), Q(a0, q1), [.2, .06 + .1 * (s % 2), .4, .16], gris(sh), k);
        const c = p(l * a1, y0, G / 2), uv = q => [.5 + Math.cos(q) * .47, .5 + Math.sin(q) * .47], n = m.punta; n.cara(c, Q(a1, q0), Q(a1, q1), c, [0, 0, 1, 1], gris(1), k); n.uv(uv(q0), uv(q1)); }
    }
    /* sombras suaves: al pie de la pared (piso y pared), en las esquinas y afuera en el pasto */
    const q = (a, d, y) => p(a, y == null ? PISO + .004 : y, -d);
    velo([q(-largo, 0), q(largo, 0), q(largo, .62), q(-largo, .62)], SOM, [.36, .36, 0, 0]); velo([q(-largo, .004, .17), q(largo, .004, .17), q(largo, .004, .8), q(-largo, .004, .8)], SOM, [.16, .16, 0, 0], k);
    for (const l of [-1, 1]) velo([q(l * largo, .004, 0), q(l * largo, .004, H), q(l * (largo - .7), .004, H), q(l * (largo - .7), .004, 0)], SOM, [.2, .2, 0, 0], k);
    velo([p(-f, .006, G), p(f, .006, G), p(f + .95, .006, G + .95), p(-f - .95, .006, G + .95)], nevado ? [58, 72, 92] : [52, 58, 22], [.6, .6, 0, 0]);
  });
  /* ---- ventanas (se ven de los dos lados) y la puerta ---- */
  const cuadro = (k, mat, eje, v, n, c, w, y0, alto) => { const s = eje === 'x' ? 1 : -1, p = (a, y, e) => eje === 'x' ? [v + e * n, y, a] : [a, y, v + e * n], izq = c - w / 2 * s * n, der = c + w / 2 * s * n;
    for (const [e, t] of [[-.045, 1], [G + .05, .94]]) { m[mat].cara(p(izq, y0, e), p(der, y0, e), p(der, y0 + alto, e), p(izq, y0 + alto, e), e < 0 ? [1, 0, 0, 1] : [0, 0, 1, 1], gris(t), k);
      const b = e < 0 ? 0 : G * .7, caja = [[izq, y0, der, y0], [izq, y0 + alto, der, y0 + alto]]; caja.forEach(([a, y, a2], i) => m.viga.cara(p(a, y, e), p(a2, y, e), p(a2, y, b), p(a, y, b), [0, .1, w / 1.6, .9], gris(i ? 1.1 : .6), k)); [izq, der].forEach(a => m.viga.cara(p(a, y0, e), p(a, y0 + alto, e), p(a, y0 + alto, b), p(a, y0, b), [0, .1, .6, .9], gris(.82), k)); }
    if (mat === 'ventana') { const a0 = Math.min(izq, der) - .07, a1 = Math.max(izq, der) + .07; m.viga.cara(p(a0, y0, -.09), p(a1, y0, -.09), p(a1, y0, 0), p(a0, y0, 0), [0, 0, w / 1.2, 1], gris(1.18), k); m.viga.cara(p(a0, y0 - .07, -.09), p(a1, y0 - .07, -.09), p(a1, y0, -.09), p(a0, y0, -.09), [0, 0, w / 1.2, 1], gris(.98), k); velo([p(a0, y0 - .07, -.006), p(a1, y0 - .07, -.006), p(a1, y0 - .26, -.006), p(a0, y0 - .26, -.006)], SOM, [.3, .3, 0, 0], k); } };
  const VEN = [[0, 'x', -X, -1, 2.05], [0, 'x', -X, -1, -2.2], [1, 'z', -Z, -1, -2.35], [1, 'z', -Z, -1, 2.2], [2, 'x', X, 1, -2.2], [3, 'z', Z, 1, -2.4], [3, 'z', Z, 1, 2.4]];
  VEN.forEach(([k, eje, v, n, c]) => cuadro(k, 'ventana', eje, v, n, c, 1.12, .74, 1.06)); cuadro(2, 'puerta', 'x', X, 1, 1.95, 1.06, PISO, 1.84);
  /* la luz que entra: cuatro manchitas tibias en el piso, al pie de cada ventana del fondo */
  VEN.slice(0, 4).forEach(([k, eje, v, n, c]) => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const a0 = c - .44 + i * .46 + .3, a1 = a0 + .4, d0 = .75 + j * .62, d1 = d0 + .54, sk = .34, q = (a, d) => eje === 'x' ? [v - n * d, PISO + .006, a + d * sk] : [a + d * sk, PISO + .006, v - n * d]; velo([q(a0, d0), q(a1, d0), q(a1, d1), q(a0, d1)], [255, 236, 176], [.26, .26, .17, .17]); } });
  /* ---- los tabiques ---- */
  const tabique = (eje, v, a, b) => { const p = (k, y, e) => eje === 'x' ? [v + e, y, k] : [k, y, v + e], w = b - a;
    for (const e of [-GP, GP]) { m.troncos.cara(p(a, 0, e), p(b, 0, e), p(b, HP, e), p(a, HP, e), [a / 2.1, 0, b / 2.1, HP / (D * 4)], gris(eje === 'x' ? 1.08 : e > 0 ? 1.16 : 1.04), 4); velo([p(a, PISO + .004, e), p(b, PISO + .004, e), p(b, PISO + .004, e * 6.5), p(a, PISO + .004, e * 6.5)], SOM, [.36, .36, 0, 0]); }
    m.viga.cara(p(a, HP, -GP - .035), p(b, HP, -GP - .035), p(b, HP, GP + .035), p(a, HP, GP + .035), [0, 0, w / 1.5, 1], gris(1.14), 4, 1); for (const e of [-GP - .035, GP + .035]) m.viga.cara(p(a, HP - .1, e), p(b, HP - .1, e), p(b, HP, e), p(a, HP, e), [0, 0, w / 1.6, 1], gris(.96), 4); };
  const poste = (x, z) => { const r = .115, y = HP + .09, c = [[-r, -r], [r, -r], [r, r], [-r, r]]; for (let i = 0; i < 4; i++) { const [a, b] = [c[i], c[(i + 1) % 4]]; m.viga.cara([x + a[0], 0, z + a[1]], [x + a[0], y, z + a[1]], [x + b[0], y, z + b[1]], [x + b[0], 0, z + b[1]], [0, 0, y / 1.6, 1], gris([.84, 1.02, 1.08, .94][i]), 5); } m.viga.cara([x - r, y, z + r], [x + r, y, z + r], [x + r, y, z - r], [x - r, y, z - r], [0, .1, .1, .9], gris(1.22), 5); };
  const [[p0, p1], [p2, p3]] = M.PUERTAS; tabique('z', ZA, -X, p0); tabique('z', ZA, p1, p2); tabique('z', ZA, p3, X); tabique('x', XB, -Z, ZA); [p0, p1, p2, p3].forEach(x => poste(x, ZA)); poste(XB, ZA); poste(-X + .1, ZA); poste(X - .1, ZA); poste(XB, -Z + .1);
  for (const [a, b] of M.PUERTAS) m.viga.cara([a, PISO + .003, ZA + GP], [b, PISO + .003, ZA + GP], [b, PISO + .003, ZA - GP], [a, PISO + .003, ZA - GP], [0, 0, .7, 1], gris(1), 5);
  Object.keys(m).forEach(k => { g.add(m[k].malla(matCasa(tx[k]))); });
  const gv = new T.BufferGeometry(); gv.setAttribute('position', new T.Float32BufferAttribute(V.P, 3)); gv.setAttribute('color4', new T.Float32BufferAttribute(V.C, 4)); gv.setAttribute('muro', new T.Float32BufferAttribute(V.W, 1)); gv.setIndex(V.I); const mv = new T.Mesh(gv, matVelo()); mv.frustumCulled = false; mv.renderOrder = 2; g.add(mv);
  return g;
}

/* ---------- las calcomanías ---------- */
const cuadrito = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
const CAM = { dir: { value: new T.Vector3() }, der: { value: new T.Vector3() }, arr: { value: new T.Vector3() } };   // hacia la cámara (en el piso), derecha y arriba de la pantalla
const VERT = `uniform vec3 dir,der,arr,ancla,eu,ev;uniform float ancho,pie,sesgo,modo,giro,corre;uniform vec4 mat;uniform vec4 mov;varying vec2 u;
  void main(){u=position.xy;vec2 p=position.xy;if(giro>.5)u.x=1.-u.x;
    vec2 o=vec2(mov.z,1.-mov.w);p-=o;p=vec2(mat.x*p.x-mat.z*p.y,-mat.y*p.x+mat.w*p.y)+o+vec2(mov.x,-mov.y);   // el gesto: la matriz que calcula el navegador (y hacia abajo)
    vec3 w,d;if(modo<.5){vec2 l=vec2(p.x-.5,p.y-pie)*ancho;w=ancla+der*l.x+arr*l.y;d=ancla+dir*sesgo+der*l.x+vec3(0.,1.,0.)*max(l.y,0.)*.72;}
    else{vec2 l=(p-.5)*ancho;w=ancla+eu*(l.x+corre*.022*ancho)+ev*(l.y-corre*.03*ancho)-normalize(cross(eu,ev))*corre*.055;d=w;}
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(modo<.5){vec4 c=projectionMatrix*viewMatrix*vec4(d,1.);gl_Position.z=c.z/c.w*gl_Position.w;}}`;
const matCalco = uni => new T.ShaderMaterial({ side: T.DoubleSide, alphaToCoverage: true, uniforms: uni, vertexShader: VERT,
  fragmentShader: `uniform sampler2D tex;uniform float ver,luz;varying vec2 u;void main(){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;vec4 c=texture2D(tex,u);float a=clamp((c.a-.5)/max(fwidth(c.a),.0001)+.5,0.,1.)*ver;if(a<.02)discard;gl_FragColor=vec4(mix(c.rgb,min(c.rgb*1.12+vec3(.05,.03,0.),1.),luz),a);}` });
const matSombraPared = uni => new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: Object.assign({}, uni, { corre: { value: 1 } }), vertexShader: VERT,
  fragmentShader: `uniform sampler2D tex;uniform float ver;varying vec2 u;void main(){float a=texture2D(tex,u,3.).a;gl_FragColor=vec4(.24,.14,.07,a*.34*ver);}` });
const matMancha = (col, fuerza) => new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: fuerza.luz ? T.AdditiveBlending : T.NormalBlending, uniforms: { ancla: { value: new T.Vector3() }, eu: { value: new T.Vector3(1, 0, 0) }, ev: { value: new T.Vector3(0, 0, 1) }, fuerza: { value: fuerza.v }, col: { value: new T.Color(col) } },
  vertexShader: 'uniform vec3 ancla,eu,ev;varying vec2 u;void main(){u=position.xy*2.-1.;gl_Position=projectionMatrix*viewMatrix*vec4(ancla+eu*u.x+ev*u.y,1.);}', fragmentShader: 'uniform vec3 col;uniform float fuerza;varying vec2 u;void main(){float d=length(u);float a=pow(max(0.,1.-d),1.35)*fuerza;gl_FragColor=vec4(col,a);}' });

/* ---------- el mapa del bosque, debajo de la casita ----------
   La dueña (2-ene): «puedes poner la casita 3d encima del mapa para que se vea más natural». Es el mismo mapa del camino, con sus árboles:
   la casa está parada en el claro. El mapa se acerca y se corre con la cámara; al girar, gira la casa. AQUI_ESTA: el punto del mapa (en partes de
   su ancho) donde queda el centro de la casa; MIDE: cuánto mapa ocupa una unidad de la casa */
const AQUI_ESTA = [.465, .632], MIDE = .0228;
const matMapa = tex => new T.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { tex: { value: tex }, a: { value: new T.Vector2() }, b: { value: new T.Vector2() } },
  vertexShader: 'uniform vec2 a,b;varying vec2 u;void main(){u=a+b*position.xy;gl_Position=vec4(position.xy*2.-1.,0.,1.);}', fragmentShader: 'uniform sampler2D tex;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(tex,u).rgb,1.);}' });

export async function crear(op) {
  const nevado = !!(op && op.navidad), LEJOS = new T.Color(nevado ? 0xE4EBEF : 0xC9D695), estacion = nevado ? 'invierno' : 'primavera';
  const lienzo = document.createElement('canvas'); lienzo.className = 'casita-3d'; lienzo.setAttribute('aria-hidden', 'true');
  const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'default' }); r.outputColorSpace = T.LinearSRGBColorSpace; r.setClearColor(LEJOS); NIEBLA.value = LEJOS;
  const aniso = Math.min(8, r.capabilities.getMaxAnisotropy()), carga = new T.TextureLoader(), escena = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 1, 90);
  const textura = async (u, rep) => { const t = await carga.loadAsync(u); t.colorSpace = T.NoColorSpace; t.anisotropy = aniso; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const N = ['tablas', 'baldosas', 'yeso', 'papel', 'troncos', 'punta', 'viga', 'ventana', 'puerta'], tx = {};
  (await Promise.all(N.map(n => textura(AQUI + n + (nevado && n === 'ventana' ? '-nieve' : '') + '.webp', !['punta', 'ventana', 'puerta'].includes(n))))).forEach((t, i) => { tx[N[i]] = t; });
  escena.add(construir(tx, nevado));
  const txMapa = await textura(AQUI + 'mapa-' + estacion + '.webp'); txMapa.wrapS = txMapa.wrapT = T.MirroredRepeatWrapping;
  const mapa = new T.Mesh(cuadrito, matMapa(txMapa)); mapa.frustumCulled = false; mapa.renderOrder = -10; escena.add(mapa);

  /* ---- la cámara ---- */
  const C = { az: AZ0, al: .74, ve: 9, x: 0, z: 0 }, A = Object.assign({}, C);   // C: donde está; A: a dónde va. ve: cuántas unidades se ven en el lado corto
  let V = { W: 1, H: 1, x: 0, y: 0, w: 1, h: 1 }, primera = true, vaz = 0, movido = 1e9, reloj = 0, sucio = true;
  /* lo más lejos: la casa cabe justa en la parte libre de la pantalla (no más). En un celular parado se cortan un poquito las esquinas del jardín */
  const vista = () => ({ lejos: Math.max(12.3 / Math.max(.2, V.w / V.h), 9.4), cerca: 2.3, inicio: V.h > V.w ? Math.max(8.1 / Math.max(.2, V.w / V.h), 8) : Math.max(11.2 / (V.w / V.h), 8.5) });   // en unidades de alto
  /* La dueña (2-ene): «que la casita solo se mueva a los lados»: se balancea LADO a cada lado de la esquina de adelante; nunca se ve por detrás */
  const LADO = .62, limita = () => { const v = vista(); A.az = entre(A.az, AZ0 - LADO, AZ0 + LADO); A.ve = entre(A.ve, v.cerca, v.lejos); A.al = entre(A.al, .5, 1.12); const k = entre((v.lejos - A.ve) / (v.lejos - v.cerca) * 1.5, 0, 1), mx = mez(.3, X - .6, k), mz = mez(.3, Z - .6, k); A.x = entre(A.x, -mx, mx); A.z = entre(A.z, -mz, mz); };
  const ojo = new T.Vector3(), mira = new T.Vector3();
  function camara() {
    const d = C.ve / 2 / Math.tan(FOV / 2 * Math.PI / 180) ; const ca = Math.cos(C.al); mira.set(C.x, .55, C.z); ojo.set(C.x + Math.sin(C.az) * ca * d, .55 + Math.sin(C.al) * d, C.z + Math.cos(C.az) * ca * d);
    cam.fov = 2 * Math.atan(Math.tan(FOV / 2 * Math.PI / 180) * V.H / V.h) * 180 / Math.PI; cam.aspect = V.W / V.H; cam.near = Math.max(.5, d - 16); cam.far = d + 60; cam.position.copy(ojo); cam.lookAt(mira);
    cam.setViewOffset(V.W, V.H, V.W / 2 - (V.x + V.w / 2), V.H / 2 - (V.y + V.h / 2), V.W, V.H); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    CAM.dir.value.set(Math.sin(C.az), 0, Math.cos(C.az)); CAM.der.value.setFromMatrixColumn(cam.matrixWorld, 0); CAM.arr.value.setFromMatrixColumn(cam.matrixWorld, 1); ponerMapa(cam, V.W, V.H, C.al);
  }
  function ponerMapa(cm, W, H, al) {
    const p = v => { v.project(cm); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }, [ox, oy] = p(new T.Vector3(0, 0, 0)), [qx, qy] = p(CAM.der.value.clone().setY(0).normalize()), l = Math.hypot(qx - ox, qy - oy) / MIDE, k = entre(Math.sin(al) / Math.sin(.74), .9, 1.14), u = mapa.material.uniforms;   // l: cuántos píxeles mide el mapa entero
    u.a.value.set(AQUI_ESTA[0] - ox / l, 1 - AQUI_ESTA[1] - (H - oy) / (l * k)); u.b.value.set(W / l, H / (l * k));
  }
  /* la pared que queda delante se baja; con un margen, para que no suba y baje en el límite */
  const baja = [false, false, true, true], AFUERA = [[-1, 0], [0, -1], [1, 0], [0, 1]];
  function paredes(dt) { let m = false; const s = Math.sin(C.az), c = Math.cos(C.az); AFUERA.forEach(([x, z], i) => { const q = x * s + z * c; if (q > .14) baja[i] = true; else if (q < .02) baja[i] = false; const a = baja[i] ? BAJA : H, v = cortes.value[i], n = Math.abs(a - v) < .004 ? a : v + (a - v) * (1 - Math.exp(-dt * 9)); if (n !== v) { cortes.value[i] = n; m = true; } }); return m; }
  const paredVisible = pl => { const w = M.PAREDES[pl]; if (!w) return 1; const q = (w.eje === 'x' ? Math.sin(C.az) : Math.cos(C.az)) * w.n, de = w.muro < 0 ? 1 : suave((cortes.value[w.muro] - BAJA) / (H - BAJA) * 1.6 - .6); return q > .05 ? de : 0; };

  /* ---- calcomanías ---- */
  const puestas = new Map(), texturas = new Map(), v3 = new T.Vector3(), v4 = new T.Vector3();
  const pies = new Map();   // dónde empieza el dibujo por abajo (0 a 1): ahí toca el piso
  function textCalco(src) { if (!texturas.has(src)) texturas.set(src, textura(src).then(t => { const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t.image, 0, 0, 48, 48); const d = x.getImageData(0, 0, 48, 48).data; let y = 47; for (; y > 0; y--) { let n = 0; for (let i = 0; i < 48; i++) n += d[(y * 48 + i) * 4 + 3] > 120; if (n > 1) break; } pies.set(src, (47 - y) / 48 + .012); return t; })); return texturas.get(src); }
  const ALT = new T.Vector3(0, 1, 0);
  function ubicar(s) {
    const { p, w, u } = s, t = M.tipo(s.id), pared = M.PAREDES[p.pl]; u.ancho.value = w; u.giro.value = s.f ? 1 : 0;
    s.R = t === 'acostado' ? 0 : w * M.fondo(s.id);
    if (pared) { u.modo.value = 1; const e = .095 + s.orden * .0016; pared.eje === 'x' ? (u.ancla.value.set(p.x + pared.n * e, p.y, p.z), u.eu.value.set(0, 0, -pared.n)) : (u.ancla.value.set(p.x, p.y, p.z + pared.n * e), u.eu.value.set(pared.n, 0, 0)); u.ev.value.copy(ALT); }
    else if (t === 'acostado' && p.pl === M.SUELO) { u.modo.value = 1; u.ancla.value.set(p.x, PISO + .012 + s.orden * .0012, p.z); const q = Math.SQRT1_2; u.eu.value.set(q, 0, -q); u.ev.value.set(-q / .66, 0, -q / .66); }   // estirada: dibujada en perspectiva, acostada vuelve a su forma
    else { u.modo.value = 0; s.y0 = PISO + p.y; u.sesgo.value = s.R * .55 + (p.y > 0 ? .75 : 0) + s.orden * .002; }
    s.sombra.visible = !!pared; const m = s.mancha; m.visible = u.modo.value === 0 && p.y < .05; if (m.visible) { const q = M.cuartoDe(p.x, p.z) === 'jardin' ? .008 : PISO + .008; m.material.uniforms.ancla.value.set(p.x, q, p.z); }
    const l = s.brillo; if (l) { const a = l.material.uniforms; if (pared) { a.ancla.value.copy(u.ancla.value); a.eu.value.copy(u.eu.value).multiplyScalar(w * 1.3); a.ev.value.copy(ALT).multiplyScalar(w * 1.3); } else { a.ancla.value.set(p.x, PISO + .01 + p.y, p.z); a.eu.value.set(w * 1.5, 0, 0); a.ev.value.set(0, 0, w * 1.5); } }
    sucio = true;
  }
  function cadaCuadro(s) {   // lo que depende de la cámara
    const u = s.u; if (u.modo.value === 0) { u.ancla.value.set(s.p.x, s.y0, s.p.z).addScaledVector(CAM.dir.value, s.R); const e = s.mancha.material.uniforms; e.eu.value.copy(CAM.der.value).setY(0).normalize().multiplyScalar(s.w * .46); e.ev.value.copy(CAM.dir.value).multiplyScalar(Math.max(s.w * .16, s.R * 1.35)); }
    const v = paredVisible(s.p.pl); u.ver.value = v; s.malla.visible = v > .02; if (s.sombra.visible !== (!!M.PAREDES[s.p.pl] && v > .02)) s.sombra.visible = !!M.PAREDES[s.p.pl] && v > .02; if (s.brillo) s.brillo.visible = s.luz && v > .3;
  }
  async function agregar(s) {
    const t = await textCalco(s.src); if (puestas.get(s.id) !== s) return;
    s.u.tex.value = t; s.u.pie.value = pies.get(s.src); ubicar(s); escena.add(s.malla, s.sombra, s.mancha); s.listo = true; sucio = true;
  }
  function soltar(s) { escena.remove(s.malla, s.sombra, s.mancha); if (s.brillo) { escena.remove(s.brillo); s.brillo.material.dispose(); } s.malla.material.dispose(); s.sombra.material.dispose(); s.mancha.material.dispose(); }
  const aPantalla = p => { v4.copy(p).project(cam); return { x: (v4.x + 1) / 2 * V.W, y: (1 - v4.y) / 2 * V.H, z: v4.z }; };
  const rayo = (x, y) => { v3.set(x / V.W * 2 - 1, 1 - y / V.H * 2, .5).unproject(cam).sub(cam.position).normalize(); return { o: cam.position, d: v3.clone() }; };
  const px = (s, l) => { const a = aPantalla(s), b = aPantalla(v3.copy(s).addScaledVector(CAM.der.value, l)); return Math.hypot(b.x - a.x, b.y - a.y); };

  const o = {
    lienzo, alPintar: null, alApagar: null, C, girando: () => Math.abs(A.az - C.az) > .002,
    /* W, H: toda la pantalla; x, y, w, h: la parte libre (entre la cabecera y los cajones), donde se centra la casa */
    medir(q) { if (q.W === V.W && q.H === V.H && q.x === V.x && q.y === V.y && q.w === V.w && q.h === V.h) return; V = Object.assign({}, q); r.setPixelRatio(cal[escalon]); r.setSize(V.W, V.H, false); if (primera) { primera = false; A.ve = C.ve = vista().inicio; A.z = C.z = .15; if (V.h > V.w) A.al = C.al = .86; } limita(); Object.assign(C, { ve: A.ve }); camara(); sucio = true; },
    /* las que van: [{id, src, p: lugar en la maqueta, w: ancho en unidades, f, orden, luz}] */
    poner(L) {
      const van = new Set(L.map(q => q.id)); puestas.forEach((s, id) => { if (!van.has(id)) { soltar(s); puestas.delete(id); sucio = true; } });
      L.forEach(q => {
        const pl = { 4: 2, 5: 3, 7: 6, 8: 9 }[q.p.pl]; if (pl) q.p = Object.assign({}, q.p, { pl, [M.PAREDES[pl].eje]: M.PAREDES[pl].v });   // esas paredes ya no se ven: lo colgado ahí pasa a la de enfrente
        let s = puestas.get(q.id); if (s && s.src !== q.src) { soltar(s); puestas.delete(q.id); s = null; }
        if (!s) { const u = { tex: { value: null }, ancla: { value: new T.Vector3() }, eu: { value: new T.Vector3() }, ev: { value: new T.Vector3() }, ancho: { value: 1 }, pie: { value: 0 }, sesgo: { value: 0 }, modo: { value: 0 }, giro: { value: 0 }, corre: { value: 0 }, mat: { value: new T.Vector4(1, 0, 0, 1) }, mov: { value: new T.Vector4(0, 0, .5, 1) }, ver: { value: 1 }, luz: { value: 0 }, ...CAM };
          s = { id: q.id, u, malla: new T.Mesh(cuadrito, matCalco(u)), sombra: new T.Mesh(cuadrito, matSombraPared(u)), mancha: new T.Mesh(cuadrito, matMancha(0x3A2412, { v: .5 })) }; [s.malla, s.sombra, s.mancha].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = [5, 3, 3][i]; }); Object.assign(s, q); puestas.set(q.id, s); agregar(s).catch(e => console.warn('[casita3d]', e && e.message)); o.luz(q.id, q.luz); return; }
        Object.assign(s, q); if (s.listo) ubicar(s); o.luz(q.id, q.luz);
      });
      sucio = true;
    },
    mueve(id, p) { const s = puestas.get(id); if (!s) return; s.p = p; if (s.listo) ubicar(s); },
    luz(id, si) { const s = puestas.get(id); if (!s) return; s.luz = !!si; s.u.luz.value = si ? 1 : 0; if (si && !s.brillo) { s.brillo = new T.Mesh(cuadrito, matMancha(0xFFC766, { v: .62, luz: true })); s.brillo.frustumCulled = false; s.brillo.renderOrder = 4; escena.add(s.brillo); if (s.listo) ubicar(s); } sucio = true; },
    /* el gesto que hace el botón invisible: su matriz, en partes de su tamaño, y desde dónde gira */
    gesto(id, m, e, f, ox, oy) { const s = puestas.get(id); if (!s) return; if (!m) { if (s.quieta) return; s.quieta = true; s.u.mat.value.set(1, 0, 0, 1); s.u.mov.value.set(0, 0, .5, 1); } else { s.quieta = false; s.u.mat.value.set(m[0], m[1], m[2], m[3]); s.u.mov.value.set(e, f, ox, oy); } sucio = true; },
    /* dónde cae una calcomanía en la pantalla: su centro, su ancho, si se ve y qué tan cerca está */
    caja(id) {
      const s = puestas.get(id); if (!s) return null; const u = s.u, pie = u.pie.value || .03; let c;
      if (u.modo.value === 0) { c = new T.Vector3(s.p.x, PISO + s.p.y, s.p.z).addScaledVector(CAM.dir.value, s.R || 0).addScaledVector(CAM.arr.value, (.5 - pie) * s.w); } else c = u.ancla.value.clone();
      const q = aPantalla(c), w = px(c, s.w); let alto = w, an = w; if (u.modo.value === 1) { const a = aPantalla(v3.copy(c).addScaledVector(u.eu.value, s.w / 2)), b = aPantalla(v3.copy(c).addScaledVector(u.ev.value, s.w / 2)), l = 2 * (Math.abs(a.x - q.x) + Math.abs(b.x - q.x)), h = 2 * (Math.abs(a.y - q.y) + Math.abs(b.y - q.y)); an = Math.max(24, l * .8); alto = Math.max(24, h * .8); }
      return { x: q.x, y: q.y, w: an, h: alto, ve: u.ver.value > .5, z: Math.round((1 - aPantalla(v3.copy(c).addScaledVector(CAM.dir.value, u.sesgo.value)).z) * 9000) };
    },
    ancla(id) { const s = puestas.get(id); if (!s) return null; return aPantalla(v3.set(s.p.x, (M.PAREDES[s.p.pl] ? 0 : PISO) + s.p.y, s.p.z)); },
    /* dónde queda una cosa si se suelta en (x, y) de la pantalla: la pared o el piso que está debajo del dedo, o encima de una mesa */
    lugar(id, x, y, w) {
      const t = M.tipo(id), R = t === 'acostado' ? w * .46 : w * M.fondo(id), { o: O, d } = rayo(x, y); let mejor = null;
      if (t === 'pared') {   // un cuadro vive en las paredes: va a la que esté más cerca del dedo
        for (const pl of Object.keys(M.PAREDES)) { const q = M.PAREDES[pl], e = q.eje; if (paredVisible(+pl) < .5) continue; const k = (q.v - O[e]) / d[e]; if (!(k > 0) || k > 200) continue; const h = M.acomoda({ pl: +pl, x: O.x + d.x * k, y: O.y + d.y * k, z: O.z + d.z * k }, R, w); h[e] = q.v; const s = aPantalla(v3.set(h.x, h.y, h.z)), f = Math.hypot(s.x - x, s.y - y) + k * .6; if (!mejor || f < mejor.f) mejor = { f, h }; }
        if (mejor) return mejor.h;
      }
      for (const pl of Object.keys(M.PAREDES)) { const q = M.PAREDES[pl]; if (paredVisible(+pl) < .5) continue; const e = q.eje, k = (q.v - O[e]) / d[e]; if (!(k > 0) || (mejor && k > mejor.k)) continue; const h = { x: O.x + d.x * k, y: O.y + d.y * k, z: O.z + d.z * k }, l = e === 'x' ? h.z : h.x; if (h.y < 0 || h.y > q.alto || l < q.de || l > q.a || (q.pasos && M.PUERTAS.some(([a, b]) => h.x > a && h.x < b))) continue; mejor = Object.assign(h, { pl: +pl, k, n: q.n, e }); }
      const kp = (PISO - O.y) / d.y, s = kp > 0 ? { pl: M.SUELO, x: O.x + d.x * kp, y: 0, z: O.z + d.z * kp, k: kp } : null; if (s && (!mejor || s.k < mejor.k)) mejor = s; if (!mejor) return null;
      /* encima de un mueble */
      if (t !== 'acostado' && t !== 'pared') { let ap = null; puestas.forEach(q => { const a = M.APOYO[q.id]; if (!a || q.id === id || !q.listo || q.p.pl !== M.SUELO || (t === 'piso' && !/^(amigo|navidad|invierno)-/.test(id)) || w > q.w * .95) return; const c = o.caja(q.id), cx = c.x + ((q.f ? 1 - a[0] : a[0]) - .5) * c.w, cy = c.y + (a[1] - .5) * c.w, e = Math.hypot((x - cx) / (a[2] * c.w), (y - cy) / (a[3] * c.w * 1.25)); if (e < 1 && (!ap || c.z > ap.z)) ap = { z: c.z, q, a, x, y }; });
        if (ap) { const { q, a } = ap, pie = q.u.pie.value, h = Math.max(.1, ((1 - a[1] - pie) * q.w - q.R * Math.sin(.74)) / Math.cos(.74)), alt = entre(Math.round(h * 10), 1, M.ALTURAS), k = (PISO + alt / 10 - O.y) / d.y, l = { pl: M.SUELO + alt, y: alt / 10, x: O.x + d.x * k, z: O.z + d.z * k }, m = q.R * .95, dx = l.x - q.p.x, dz = l.z - q.p.z, r2 = Math.hypot(dx, dz); if (r2 > m) { l.x = q.p.x + dx / r2 * m; l.z = q.p.z + dz / r2 * m; } return l; } }
      if (M.PAREDES[mejor.pl] && (t === 'piso' || t === 'acostado')) { const e = mejor.e; mejor = { pl: M.SUELO, x: mejor.x, y: 0, z: mejor.z }; mejor[e] += M.PAREDES[2] && .02 * (e === 'x' ? Math.sign(Math.sin(C.az)) : Math.sign(Math.cos(C.az))); }   // un mueble no se pega a la pared: se para a su pie
      return M.acomoda({ pl: mejor.pl, x: mejor.x, y: mejor.y, z: mejor.z }, R, w);
    },
    /* lo que está apoyado en un mueble, para que se mueva con él */
    encima(id) { const s = puestas.get(id); if (!s || !M.APOYO[id] || s.p.pl !== M.SUELO) return []; return [...puestas.values()].filter(q => q.id !== id && !M.PAREDES[q.p.pl] && q.p.y > .05 && Math.hypot(q.p.x - s.p.x, q.p.z - s.p.z) < s.R * 1.05).map(q => ({ id: q.id, dx: q.p.x - s.p.x, dz: q.p.z - s.p.z, y: q.p.y })); },
    /* el centro de lo que se ve (para pegar algo nuevo): lo de pared, en la pared del fondo más de frente */
    alCentro(id, w) {
      const t = M.tipo(id), x = V.x + V.w / 2, y = V.y + V.h / 2;
      if (t === 'pared') { let m = null; [2, 3, 4, 5, 6].forEach(pl => { const q = M.PAREDES[pl]; if (paredVisible(pl) < .5) return; const f = (q.eje === 'x' ? Math.sin(C.az) : Math.cos(C.az)) * q.n; if (!m || f > m.f + .01) m = { f, pl, q }; }); if (m) { const l = (m.q.eje === 'x' ? A.z : A.x) + (Math.random() - .5) * 1.2; return M.acomoda({ pl: m.pl, x: m.q.eje === 'x' ? m.q.v : l, y: m.q.alto * .66, z: m.q.eje === 'x' ? l : m.q.v }, .2, w); } }
      /* en el piso libre más cerca del centro: que no caiga encima de lo que ya está */
      let m = null; const u = V.h / C.ve; for (let i = 0; i < 26; i++) { const g = i * 2.4, d = Math.sqrt(i) * .42 * u, q = o.lugar(id, x + Math.cos(g) * d, y + Math.sin(g) * d * .7, w); if (!q || q.pl !== M.SUELO) continue; let l = 9; if (t !== 'acostado') puestas.forEach(s => { if (s.p.pl === M.SUELO && M.tipo(s.id) !== 'acostado') l = Math.min(l, Math.hypot(s.p.x - q.x, s.p.z - q.z) - (s.w + w) * .36); }); const v = Math.min(l, .15) * 8 - d / u * .5 - (M.cuartoDe(q.x, q.z) === 'jardin' ? 2 : 0); if (!m || v > m.v) m = { v, q }; }
      return m ? m.q : o.lugar(id, x, y, w);
    },
    /* ---- mover la vista ---- */
    girar(dx, dy, ya) { A.az -= dx; A.al += dy; limita(); if (ya) { C.az = A.az; C.al = A.al; } movido = reloj; sucio = true; },
    impulso(v) { vaz = entre(v, -5, 5); movido = reloj; },
    cuarto(n) { vaz = 0; A.az = AZ0 + (Math.round((A.az - AZ0) / LADO) + n) * LADO; limita(); movido = reloj; },
    frenar() { vaz = 0; Object.assign(A, C); },
    mover(dx, dy, ya) { const k = C.ve / V.h, s = Math.sin(C.az), c = Math.cos(C.az), a = -dx * k, b = -dy * k / Math.sin(C.al); A.x += c * a + s * b; A.z += -s * a + c * b; limita(); if (ya) { C.x = A.x; C.z = A.z; } movido = reloj; sucio = true; },
    acercar(f, x, y, ya) { const v0 = A.ve; A.ve = A.ve / f; limita(); if (x != null) { const k = 1 - A.ve / v0; if (k > 0 || A.ve < vista().lejos - .01) { const q = (x - V.x - V.w / 2) * k, w = (y - V.y - V.h / 2) * k, e = v0 / V.h, s = Math.sin(C.az), c = Math.cos(C.az), a = q * e, b = w * e / Math.sin(C.al); A.x += c * a + s * b; A.z += -s * a + c * b; limita(); } } if (ya) { C.ve = A.ve; C.x = A.x; C.z = A.z; } movido = reloj; sucio = true; },
    topes() { const v = vista(); return { lejos: A.ve >= v.lejos - .02, cerca: A.ve <= v.cerca + .02, izq: A.az <= AZ0 - LADO + .01, der: A.az >= AZ0 + LADO - .01 }; },
    /* llevar la vista a una calcomanía (para «Ir a verlo») */
    irA(p) { A.x = p.x; A.z = p.z; A.ve = Math.min(A.ve, vista().inicio * .72); const w = M.PAREDES[p.pl]; if (w) { const a = Math.atan2(w.eje === 'x' ? w.n : 0, w.eje === 'z' ? w.n : 0); let d = ((a - A.az) % PI2 + PI2 * 1.5) % PI2 - Math.PI; if (Math.abs(d) > .95) A.az += d - Math.sign(d) * .7; } limita(); movido = reloj; },
    /* una foto de lo que se ve, con otra forma (para compartir). quieta: la vista fija del dibujo de respaldo */
    foto(w, h, quieta) {
      const v = V, pr = r.getPixelRatio(), c = document.createElement('canvas'); c.width = w; c.height = h; r.setPixelRatio(1); r.setSize(w, h, false);
      if (quieta) { const e = new T.OrthographicCamera((quieta.x0 - 50.5) / 5.4, (quieta.x1 - 50.5) / 5.4, (58 - quieta.y0) / 5.4, (58 - quieta.y1) / 5.4, 1, 90), al = Math.asin(2.623 * Math.SQRT2 / 5.4); e.position.set(Math.sin(AZ0) * Math.cos(al) * 40, Math.sin(al) * 40, Math.cos(AZ0) * Math.cos(al) * 40); e.lookAt(0, 0, 0); e.updateProjectionMatrix(); e.updateMatrixWorld(); CAM.dir.value.set(Math.sin(AZ0), 0, Math.cos(AZ0)); CAM.der.value.setFromMatrixColumn(e.matrixWorld, 0); CAM.arr.value.setFromMatrixColumn(e.matrixWorld, 1); ponerMapa(e, w, h, .76); r.render(escena, e); }
      else { const ve = C.ve; V = { W: w, H: h, x: 0, y: h * .16, w, h: h * .66 }; C.ve = Math.max(ve, 0) * (V.h / V.w) / (v.h / v.w) * .92; camara(); puestas.forEach(cadaCuadro); r.render(escena, cam); C.ve = ve; }
      c.getContext('2d').drawImage(lienzo, 0, 0); V = v; r.setPixelRatio(pr); r.setSize(V.W, V.H, false); camara(); sucio = true; cuadroYa(); return c;
    },
    prender() { r.setAnimationLoop(cuadro); }, sucio() { sucio = true; },
    apagar(por) { if (!vivo) return; vivo = false; r.setAnimationLoop(null); console.warn('[casita3d] apagado:', por); lienzo.remove(); if (o.alApagar) o.alApagar(por); r.dispose(); }
  };
  let vivo = true, escalon = 0, ultimo = 0, cuadros = [], cal = [Math.min(devicePixelRatio || 1, 2), 1.4, 1, .75].filter((v, i, a) => !i || v < a[0]);
  function cuadroYa() { puestas.forEach(s => { if (s.listo) cadaCuadro(s); }); r.render(escena, cam); }
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cuadro = ms => {
    if (!vivo || !lienzo.isConnected || document.hidden || !lienzo.offsetParent) { ultimo = 0; cuadros = []; return; }
    const dt = Math.min(.05, ultimo ? (ms - ultimo) / 1000 : .016), crudo = ultimo ? ms - ultimo : 0; ultimo = ms; reloj += dt;
    if (Math.abs(vaz) > .02) { A.az += vaz * dt; limita(); C.az = entre(C.az + vaz * dt, AZ0 - LADO, AZ0 + LADO); vaz *= Math.exp(-dt * 3.4); sucio = true; }
    const k = quieto ? 1 : 1 - Math.exp(-dt * 8); for (const q of ['az', 'al', 've', 'x', 'z']) { const d = A[q] - C[q]; if (Math.abs(d) > .0008) { C[q] += d * k; sucio = true; } else C[q] = A[q]; }
    if (paredes(quieto ? 9 : dt)) sucio = true;
    if (o.antes) o.antes();   // app.js pasa los gestos en curso
    if (!sucio) { cuadros = []; return; }   // nada cambió: no se dibuja (no gasta batería)
    sucio = false;
    try { camara(); cuadroYa(); if (o.alPintar) o.alPintar(); } catch (e) { console.error('[casita3d]', e); o.apagar('error'); return; }
    if (crudo && crudo < 400) cuadros.push(crudo); if (cuadros.length >= 45) { const m = cuadros.slice().sort((a, b) => a - b)[22]; cuadros = []; if (m > 30 && escalon < cal.length - 1) { escalon++; r.setPixelRatio(cal[escalon]); r.setSize(V.W, V.H, false); sucio = true; } }
  };
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); o.apagar('contexto'); });
  return o;
}
