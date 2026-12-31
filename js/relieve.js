/* El mapa del bosque EN RELIEVE (31-dic-2026, pedido de la dueña: «en el mapa principal algo más inmersivo, como con relieve,
   los animalitos que respiran o hacen gestos»). Va en lugar del dibujo quieto del camino; los botones de las lecciones son los
   mismos de siempre (js/app.js, tapiz()) y se apoyan en este suelo.
   - La acuarela es la del mapa B. Un modelo de profundidad le dio volumen (assets/relieve/<estación>.json) y separó los árboles.
   - Cada animalito es su propio dibujo inflado, con articulaciones. El osito usa los dibujos del vestidor: lleva la ropa puesta.
   - Si el celular no puede con el 3D (o va lento), la app sigue con el dibujo quieto: ver `apagar`.
   Medidas: el mapa mide 1024 × 1024 px; F es la distancia focal en esos mismos px. La cámara mira hacia -z. */
import * as T from './libs/three.module.min.js';
T.ColorManagement.enabled = false;
const N = 1024, F = N * 1.1, ZN = 2.2, ZF = 15, AQUI = 'assets/relieve/', ZOOM = 1.03;
const zDe = d => 1 / (d * (1 / ZN - 1 / ZF) + 1 / ZF);
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mez = (a, b, t) => a + (b - a) * t, suave = t => { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const OPACO = { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };   // bordes suaves sin volver transparente el lienzo
const U = { t: { value: 0 }, viento: { value: 1 }, luz: { value: new T.Vector3(-.45, .55, .7).normalize() }, frio: { value: 1 }, vida: { value: 1 } };
const punto = { x: 0, y: 0, t: -9 }, img = new T.TextureLoader();
const escena = new T.Scene(), cam = new T.PerspectiveCamera();
let r, aniso = 1;
const lisa = t => { t.colorSpace = T.NoColorSpace; t.anisotropy = aniso; return t; };
const textura = async u => { const t = lisa(await img.loadAsync(AQUI + u)); t.wrapS = t.wrapT = T.MirroredRepeatWrapping; return t; };
const datos = u => fetch(AQUI + u).then(x => { if (!x.ok) throw Error(u + ' ' + x.status); return x.json(); });

/* ---------- el terreno y los árboles ---------- */
const VENTO = `
  float ola(vec3 p,float t){return sin(t*1.1+p.x*1.7+p.z*.6)*.6+sin(t*2.3+p.x*3.1)*.25+sin(t*.47+p.z)*.5;}`;
const matSuelo = (fondo, guia) => new T.ShaderMaterial({
  uniforms: { ...U, fondo: { value: fondo }, guia: { value: guia } },
  vertexShader: `varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D fondo,guia;uniform float t,vida,frio;varying vec2 u;varying vec3 p;
  void main(){
    float a=texture2D(guia,u).g; vec2 q=u;
    float w1=sin(u.y*520.+t*1.7+sin(u.x*70.+t*.6)*2.),w2=sin(u.x*160.-t*1.1+u.y*240.);
    q+=vec2(w1*.0016+w2*.0009,w2*.0008)*a*vida;
    vec3 c=texture2D(fondo,q).rgb;
    float br=smoothstep(.86,1.,sin(u.y*610.+t*1.3+sin(u.x*95.-t*.8)*2.4)*.5+.5)*smoothstep(.25,.9,sin(u.x*64.+u.y*120.+t*.55)*.5+.5);
    c+=a*vida*(br*vec3(.26,.27,.25)+w2*w1*.018);
    if(u.y>.86){float n=sin(u.x*9.+t*.05)*.5+.5;c=mix(c,texture2D(fondo,u+vec2(sin(t*.045)*.012,0.)).rgb,smoothstep(.86,.9,u.y)*vida);}   // las nubes se corren apenas
    gl_FragColor=vec4(c,1.);
  }`
});
const matArbol = (tex, guia, cerca) => new T.ShaderMaterial({
  uniforms: { ...U, tex: { value: tex }, guia: { value: guia }, cerca: { value: cerca } }, side: T.DoubleSide, alphaToCoverage: true, ...OPACO,
  vertexShader: `attribute float alto;uniform float t,vida,viento;varying vec2 u;varying vec3 nn;varying float zz;${VENTO}
  void main(){u=uv;vec3 p=position;float s=alto*alto*vida*viento;float o=ola(p*vec3(1.,1.,1.),t);
    float esc=-p.z*.0052;p.x+=o*s*esc*1.5;p.y+=sin(t*1.9+p.x*5.)*s*esc*.35;p.x+=sin(t*3.7+p.y*9./-p.z*2.+p.x*7.)*s*esc*.28;
    nn=normal;vec4 v=viewMatrix*vec4(p,1.);zz=-v.z;gl_Position=projectionMatrix*v;}`,
  fragmentShader: `uniform sampler2D tex,guia;uniform float cerca,frio;uniform vec3 luz;varying vec2 u;varying vec3 nn;varying float zz;
  void main(){vec4 c=texture2D(tex,u);float m=texture2D(guia,u).r;float a=c.a*mix(1.-m,m,cerca);
    a=(a-.5)/max(fwidth(a),.0001)+.5;a=clamp(a,0.,1.)*smoothstep(.55,1.05,zz);if(a<.02)discard;
    vec3 n=normalize(nn);float l=dot(n,luz)-.55;gl_FragColor=vec4(c.rgb*(1.+l*.22),a);}`
});
const MARGEN = 7;   // columnas de más a cada lado, en espejo: al mirar de costado no se acaba el papel
function malla(g, d, alto, celdas, margen) {
  const { nx, ny } = g, mx = margen ? MARGEN : 0, NX = nx + mx * 2, my = margen ? 4 : 0, NY = ny + my, P = new Float32Array(NX * NY * 3), UV = new Float32Array(NX * NY * 2), A = new Float32Array(NX * NY), I = [];
  const px = N / (nx - 1), py = N / (ny - 1);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, ii = i - mx, ci = lim(ii, 0, nx - 1), cj = Math.min(j, ny - 1), dv = d[cj * nx + ci] / 65535, Z = zDe(Math.min(1.12, dv + (j - cj) * .02)), x = ii * px, y = j * py;
    P[k * 3] = (x - N / 2) / F * Z; P[k * 3 + 1] = -(y - N / 2) / F * Z; P[k * 3 + 2] = -Z;
    UV[k * 2] = x / N; UV[k * 2 + 1] = 1 - y / N; if (alto) A[k] = alto[cj * nx + ci] / 255;
  }
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    if (celdas) { const b = j * (nx - 1) + i; if (!(celdas[b >> 3] >> (7 - (b & 7)) & 1)) continue; }
    const a = j * NX + i; I.push(a, a + NX, a + 1, a + 1, a + NX, a + NX + 1);
  }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('uv', new T.BufferAttribute(UV, 2)); G.setAttribute('alto', new T.BufferAttribute(A, 1));
  G.setIndex(I); G.computeVertexNormals(); return G;
}
const u16 = s => new Uint16Array(bytes(s).buffer);
async function hacerMapa(id) {
  const [m, fondo, arb, guia] = await Promise.all([datos(id + '.json'), textura(id + '-fondo.webp'), textura(id + '-arboles.webp'), textura(id + '-guia.webp')]);
  const g = new T.Group(), suelo = u16(m.suelo), s = new T.Mesh(malla(m, suelo, null, null, true), matSuelo(fondo, guia)); s.renderOrder = 0; g.add(s);
  m.arboles.forEach((c, k) => { const q = new T.Mesh(malla(c, u16(c.d), bytes(c.v), bytes(c.c)), matArbol(arb, guia, k)); q.renderOrder = 1; g.add(q); });
  g.traverse(o => { o.frustumCulled = false; }); escena.add(g);
  /* el punto del suelo que está debajo de un punto del dibujo (más abajo del dibujo, sigue derecho) */
  g.suelo = (x, y) => { const i = lim(x / N * (m.nx - 1), 0, m.nx - 1.001), j = lim(y / N * (m.ny - 1), 0, m.ny - 1.001), a = i | 0, b = j | 0, u = i - a, v = j - b, q = (p, s) => suelo[s * m.nx + p] / 65535;
    const Z = zDe(mez(mez(q(a, b), q(a + 1, b), u), mez(q(a, b + 1), q(a + 1, b + 1), u), v)); return new T.Vector3((x - N / 2) / F * Z, -(y - N / 2) / F * Z, -Z); };
  return g;
}

/* ---------- sombras que se acuestan en el suelo ---------- */
const matSombra = new T.ShaderMaterial({ blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, depthWrite: false, depthTest: false, uniforms: U,   // va justo después del suelo y antes de los árboles
  vertexShader: `varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform float frio;varying vec2 u;void main(){float a=exp(-dot(u,u)*2.6)-.075;gl_FragColor=vec4(mix(vec3(.16,.20,.10),vec3(.20,.27,.42),frio),max(a,0.)*.62);}` });
const geoSombra = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2 + .25);
const sombra = (an, fo) => { const s = new T.Mesh(geoSombra, matSombra); s.scale.set(an, 1, fo); s.renderOrder = .5; return s; };

/* ---------- los animalitos ---------- */
const matAnimal = (tex, u) => new T.ShaderMaterial({ side: T.DoubleSide, alphaToCoverage: true, ...OPACO, uniforms: { ...U, tex: { value: tex }, ...u },
  vertexShader: `attribute vec4 peso;uniform vec3 cab,cuello;uniform vec2 oreja,oI,oD,hombro,rabo;uniform vec2 eje;uniform vec3 gordo;uniform float sesgo,sube,cola,aire,aplasta,brazo,codo,largo,esBrazo,delante,centro,pie;
  varying vec2 u,q;varying vec3 nn;varying float hh;
  vec2 gira(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;return c+vec2(p.x*k+p.y*s,-p.x*s+p.y*k);}   // y hacia abajo
  void main(){u=uv;q=position.xy;vec3 p=position;vec3 n=normal;
    float ba=exp(-pow((p.y-(cuello.y+pie)*.52)/190.,2.));
    p.xy=gira(p.xy,oI,oreja.x*peso.y);p.xy=gira(p.xy,oD,oreja.y*peso.z);p.xy=gira(p.xy,rabo,cola*peso.w);
    if(esBrazo>.5){vec2 r=p.xy-hombro;float k=smoothstep(.05,.7,brazo),al=dot(r,eje),d=al/largo;vec2 pe=r-eje*al;pe*=1.+k*mix(gordo.x,gordo.y,smoothstep(0.,.55,d));al*=1.-k*gordo.z*step(0.,al);p.xy=hombro+eje*al+pe;p.xy=gira(p.xy,hombro+eje*largo*(1.-k*gordo.z)*.44,codo*smoothstep(.22,.66,d));p.xy=gira(p.xy,hombro,brazo);p.z+=sube*smoothstep(.3,1.2,brazo)*smoothstep(-.05,.35,d);}
    p.z+=ba*aire*13.;p.x+=(p.x-centro)*ba*aire*.018;p.y-=aire*5.*smoothstep(pie,cuello.y,p.y);
    float w=peso.x;vec3 g=vec3(cuello.xy,60.);vec3 v=p-g;float a=cab.x*w,b=cab.y*w,c=cab.z*w;
    v=vec3(v.x*cos(a)+v.z*sin(a),v.y,-v.x*sin(a)+v.z*cos(a));n=vec3(n.x*cos(a)+n.z*sin(a),n.y,-n.x*sin(a)+n.z*cos(a));
    v=vec3(v.x,v.y*cos(b)-v.z*sin(b),v.y*sin(b)+v.z*cos(b));v.xy=gira(v.xy,vec2(0.),c);p=v+g;
    vec3 l=vec3((p.x-centro)*(1.-aplasta*.55),(pie-p.y)*(1.+aplasta),p.z);nn=normalize(mat3(modelMatrix)*vec3(n.x,-n.y,n.z));hh=l.y;
    vec4 vv=viewMatrix*modelMatrix*vec4(l,1.);gl_Position=projectionMatrix*vv;
    if(sesgo>0.){vv.z+=sesgo;vec4 c=projectionMatrix*vv;gl_Position.z=c.z/c.w*gl_Position.w;}}`,   // solo cambia el orden, no el lugar: al osito nunca lo tapa un pino
  fragmentShader: `uniform sampler2D tex;uniform vec2 hombro,eje;uniform float esBrazo,delante,radio,rc,brazo;uniform vec3 luz,p1,p2;uniform vec2 e1,e2,re;uniform float par,feliz,frio;varying vec2 u,q;varying vec3 nn;varying float hh;
  void ojo(inout vec3 c,vec2 e,vec3 piel){vec2 k=(q-e)/re;float d=length(k*vec2(.80,.80));if(d>1.25)return;
    float m=1.-smoothstep(.98,1.14,d);float linea=mix(-1.4,1.5,par);c=mix(c,piel*(.97+.03*sin(q.x*.7+q.y*.5)),m*smoothstep(-.12,.12,linea-k.y));
    float y=mix(.42-.55*k.x*k.x,-.30+.62*k.x*k.x,feliz);float t=1.-smoothstep(.13,.25,abs(k.y-y));c=mix(c,vec3(.20,.13,.09),t*smoothstep(.55,.95,par)*(1.-smoothstep(1.02,1.16,abs(k.x))));}
  void main(){vec4 c=texture2D(tex,u);float a=(c.a-.5)/max(fwidth(c.a),.0001)+.5;a=clamp(a,0.,1.);if(esBrazo*delante>.5){a*=smoothstep(-radio*.95,rc>0.?-radio*.55:0.,dot(q-hombro,eje));if(rc>0.)a*=mix(smoothstep(rc-15.,rc-10.,length(q-hombro)),1.,smoothstep(.06,.3,brazo));}if(a<.02)discard;
    vec3 col=c.rgb;ojo(col,e1,p1);ojo(col,e2,p2);
    vec3 n=normalize(nn);float l=dot(n,luz);col*=.86+.24*smoothstep(-.35,1.,l);col+=pow(max(0.,1.-abs(n.z)),3.)*max(0.,-n.x*.5+n.y*.6)*.10;
    col=mix(col,col*mix(vec3(.80,.86,.70),vec3(.80,.86,.98),frio),(1.-smoothstep(0.,170.,hh))*.75);
    gl_FragColor=vec4(col,a);}` });
class Animal {
  constructor(d, tex, op) {
    Object.assign(this, op, { d, n: d.n }); this.g = new T.Group(); this.u = {
      cab: { value: new T.Vector3() }, cuello: { value: new T.Vector3(...d.cuello, 0) }, oreja: { value: new T.Vector2() }, oI: { value: new T.Vector2(...d.orejas[0]) }, oD: { value: new T.Vector2(...d.orejas[1]) },
      hombro: { value: new T.Vector2(...d.hombro) }, rabo: { value: new T.Vector2(...(d.cola || [0, 0])) }, cola: { value: 0 }, aire: { value: 0 }, aplasta: { value: 0 }, brazo: { value: 0 }, codo: { value: 0 }, largo: { value: d.largo }, eje: { value: new T.Vector2(...d.eje) }, radio: { value: d.R }, rc: { value: d.rc }, gordo: { value: new T.Vector3(...d.gordo) }, sube: { value: d.sube }, delante: { value: d.delante },
      centro: { value: d.cx }, pie: { value: d.pie }, e1: { value: new T.Vector2(...d.ojos[0]) }, e2: { value: new T.Vector2(...d.ojos[1]) }, re: { value: new T.Vector2(...d.r) },
      p1: { value: new T.Vector3(...d.piel[0]).divideScalar(255) }, p2: { value: new T.Vector3(...d.piel[1]).divideScalar(255) }, par: { value: 0 }, feliz: { value: 0 } };
    this.mallas = d.partes.map((p, k) => {
      const { nx, ny, caja: [x0, y0, x1, y1] } = p, z = new Int16Array(bytes(p.z).buffer), w = bytes(p.w), c = bytes(p.c), P = [], UV = [], I = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { P.push(mez(x0, x1, i / (nx - 1)), mez(y0, y1, j / (ny - 1)), z[j * nx + i]); UV.push(i / (nx - 1), 1 - j / (ny - 1)); }
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const b = j * (nx - 1) + i; if (c[b >> 3] >> (7 - (b & 7)) & 1) { const a = j * nx + i; I.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); } }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); G.setAttribute('peso', new T.BufferAttribute(w, 4, true)); G.setIndex(I); G.computeVertexNormals();
      const nr = G.attributes.normal; let sz = 0; for (let i = 0; i < nr.count; i++) sz += nr.getZ(i); if (sz < 0) for (let i = 0; i < nr.array.length; i++) nr.array[i] *= -1;
      const m = new T.Mesh(G, matAnimal(tex[k], { ...this.u, esBrazo: { value: +(k === 1) }, sesgo: { value: d.viste ? 1.3 + k * .035 : 0 } })); if (k === 1 && d.delante) Object.assign(m.material, { blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, alphaToCoverage: false }); m.frustumCulled = false; m.renderOrder = 3; m.animal = this; this.g.add(m); return m;
    });
    this.sombra = sombra(this.alto * .95, this.alto * .5); escena.add(this.g, this.sombra);
    this.talla(this.alto);
    this.fase = Math.random() * 6; this.prox = 1 + Math.random() * 3; this.ore = 2 + Math.random() * 4; this.mira = [0, 0]; this.miraA = [0, 0]; this.proxM = Math.random() * 3; this.actos = []; this.asoma = 0;
  }
  talla(h) { this.alto = h; const s = h / (this.d.pie - 40); this.g.scale.set(s, s, s * .9); }
  poner(x, y, z) { this.base = new T.Vector3(x, y, z); }
  hacer(nombre, dur) { if (this.actos.some(a => a.n === nombre)) return; this.actos.push({ n: nombre, t: 0, dur }); }
  acto(n) { const a = this.actos.find(a => a.n === n); return a ? a.t / a.dur : -1; }
  mover(t, dt, vida) {
    const u = this.u, q = t + this.fase; this.actos.forEach(a => { a.t += dt; }); this.actos = this.actos.filter(a => a.t < a.dur);
    u.aire.value = Math.sin(q * 1.75) * vida;
    /* parpadeo: cada tanto y a veces doble */
    if (t > this.prox) { this.pp = t; this.prox = t + (Math.random() < .22 ? .32 : 2.2 + Math.random() * 3.4); }
    const pa = this.pp ? (t - this.pp) / .19 : 9, sal = this.acto('saludo'), feliz = sal >= 0 ? suave(Math.min(sal * 7, (1 - sal) * 6)) : 0;
    u.feliz.value = feliz > .02 ? 1 : 0; u.par.value = Math.max(pa < 1 ? Math.sin(pa * Math.PI) : 0, feliz) * vida;
    /* orejas */
    if (t > this.ore) { this.po = t; this.lado = Math.random() < .5 ? 0 : 1; this.ore = t + 2.5 + Math.random() * 5; }
    const po = this.po ? (t - this.po) / .5 : 9, tic = po < 1 ? Math.sin(po * Math.PI * 3) * (1 - po) * .26 : 0;
    u.oreja.value.set(((this.lado ? 0 : tic) + Math.sin(q * .9) * .025) * vida, (-(this.lado ? tic : 0) - Math.sin(q * .9 + .6) * .025) * vida);
    u.cola.value = (Math.sin(q * (sal >= 0 ? 9 : 1.5)) * (sal >= 0 ? .16 : .075) + Math.sin(q * .7) * .03) * vida;
    /* mira a su alrededor; si el dedo o el mouse anda cerca, lo sigue */
    if (t > this.proxM) { this.miraA = Math.random() < .35 ? [0, 0] : [(Math.random() - .5) * .75, (Math.random() - .5) * .22]; this.proxM = t + 1.6 + Math.random() * 3; }
    const ob = t - punto.t < 2.5 ? [lim((punto.x - this.sx) * .9, -.5, .5), lim((punto.y - this.sy) * -.5, -.2, .2)] : this.miraA, k = 1 - Math.exp(-dt * 4.5);
    this.mira[0] += (ob[0] - this.mira[0]) * k; this.mira[1] += (ob[1] - this.mira[1]) * k;
    u.cab.value.set(this.mira[0] * vida, this.mira[1] * vida, (Math.sin(q * .55) * .035 + this.mira[0] * .10 + (sal >= 0 ? Math.sin(sal * Math.PI * 4) * .09 * (1 - sal) : 0)) * vida);
    /* saluda: levanta la patita y la agita */
    const sub = sal < 0 ? 0 : suave(sal * 5) * suave((1 - sal) * 5); const ag = sub > .9 ? Math.sin(t * 11) : 0; u.brazo.value = (sub * this.d.alza + ag * (this.d.codo < .6 ? .13 : .06) + Math.sin(q * 1.75) * .018) * vida; u.codo.value = (sub * this.d.codo + ag * (this.d.codo < .6 ? .16 : .30)) * vida;
    /* salto: se agacha, sube estirado y cae aplastado */
    const s = this.acto('salto'); let y = 0, ap = 0;
    if (this.camina && s < 0) { const v = t * 6.6; y = Math.abs(Math.sin(v)) * .22; ap = Math.sin(v * 2) * .03; u.cab.value.z += Math.sin(v) * .07; }   // mientras el bosque da el paso
    if (s >= 0) { if (s < .2) ap = -Math.sin(s / .2 * Math.PI / 2) * .13; else if (s < .7) { const v = (s - .2) / .5; y = 4 * v * (1 - v); ap = .10 * Math.cos(v * Math.PI) * (v < .5 ? 1 : .6) + .03; } else { const v = (s - .7) / .3; ap = -.14 * Math.exp(-v * 4) * Math.cos(v * 9); } }
    u.aplasta.value = ap;
    const p = this.g.position.copy(this.base); if (this.escondite) { const o = this.escondite, a = suave(Math.sin(t * .42 + 1) * 1.7 + .5); this.asoma += ((sal >= 0 ? 1.12 : mez(o.min, 1, a)) - this.asoma) * (1 - Math.exp(-dt * 5)); p.x += o.dx * this.asoma * vida + o.dx * (1 - vida) * .9; u.cab.value.z += -.10 * Math.sign(o.dx) * this.asoma * vida; }
    this.sombra.position.copy(p); this.sombra.position.y += .012; const f = 1 - y * .35; this.sombra.scale.set(this.alto * .95 * f, 1, this.alto * .5 * f);
    p.y += y * this.alto * .34;
  }
}

// Notas dibujadas a trazo: la letra ♪ depende de la fuente de cada equipo.
function trazoNota(doble) {
  const p = new Path2D(), cab = (x, y) => { p.moveTo(x + 13, y); p.ellipse(x, y, 13, 9.5, -.4, 0, 7); };
  if (doble) { cab(-20, 24); cab(20, 17); p.rect(-12.5, -24, 5.5, 48); p.rect(27.5, -31, 5.5, 48); p.moveTo(-12.5, -26); p.lineTo(33, -34); p.lineTo(33, -20); p.lineTo(-12.5, -12); p.closePath(); }
  else { cab(-7, 24); p.rect(.5, -34, 5.5, 58); p.moveTo(3, -34); p.bezierCurveTo(7, -18, 27, -14, 20, 10); p.bezierCurveTo(20, -4, 10, -8, 3, -10); p.closePath(); }
  return p;
}
/* ---------- nieve (o polen) que flota entre los árboles ---------- */
function copos(n) {
  const P = new Float32Array(n * 3), S = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const z = 1.7 + Math.pow(Math.random(), 1.4) * 9; P.set([(Math.random() - .5) * z * 1.5, Math.random() * 6, -z], i * 3); S.set([.5 + Math.random(), Math.random() * 6.28], i * 2); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('s', new T.BufferAttribute(S, 2));
  const p = new T.Points(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, px: { value: 1 } },
    vertexShader: `attribute vec2 s;uniform float t,px,frio;varying float a;void main(){vec3 p=position;float v=mix(-.035,.16,frio)*s.x;p.y=mod(p.y-t*v*1.6,6.)-3.;p.y+=p.z*.10+.3;p.x+=sin(t*.6*s.x+s.y)*.16+sin(t*.23+s.y*2.)*.1;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*mix(.012,.015,frio)*s.x/-q.z;a=smoothstep(.5,1.2,-q.z)*mix(.55+.45*sin(t*1.4*s.x+s.y),1.,frio);}`,
    fragmentShader: `uniform float frio;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float f=1.-smoothstep(.45,1.,d);vec3 c=mix(vec3(1.,.93,.55),mix(vec3(.80,.87,.95),vec3(1.),1.-smoothstep(.3,.95,d)),frio);gl_FragColor=vec4(c,f*a*mix(.75,.92,frio));}` }));
  p.frustumCulled = false; p.renderOrder = 6; return p;
}
/* mariposas de primavera: dos alas que aletean */
function mariposa(color) {
  const f = new T.Shape(); f.moveTo(0, 0); f.bezierCurveTo(.2, .9, 1, .9, .95, .35); f.bezierCurveTo(.9, .05, .4, .05, .3, 0); f.bezierCurveTo(.8, -.1, .7, -.7, .35, -.6); f.bezierCurveTo(.1, -.5, .05, -.2, 0, 0);
  const G = new T.ShapeGeometry(f, 8), M = new T.MeshBasicMaterial({ color, side: T.DoubleSide }), g = new T.Group(), a = new T.Mesh(G, M), b = new T.Mesh(G, M); b.scale.x = -1; g.a = a; g.b = b; g.add(a, b); g.scale.setScalar(.05); return g;
}
/* notas musicales que salen al saludar */
const chispas = [];
function nota(p, i) {
  const c = nota.t ||= ['♪', '♫'].map(s => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.translate(44, 50); const p = trazoNota(s === '♫'); x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#FFFDF6'; x.stroke(p); x.fillStyle = '#48592F'; x.fill(p); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; return t; });
  const s = new T.Sprite(new T.SpriteMaterial({ map: c[i % 2], transparent: true, depthTest: false })); s.position.copy(p); s.renderOrder = 9; s.scale.setScalar(.001); s.v = [(i - 1) * .13, .30 + i * .05, -i * .16]; chispas.push(s); escena.add(s);
}

/* ---------- la ropa del osito ----------
   Las prendas están dibujadas sobre el mismo lienzo que el osito (700 × 1051). Se pintan una sobre otra y el resultado se
   reparte en tres piezas: el cuerpo sin el brazo que saluda, ese brazo con su manga, y lo del cuello, que va por encima. */
const LW = 700, LH = 1051, hoja = () => { const c = document.createElement('canvas'); c.width = LW; c.height = LH; return c; };
const dibujo = src => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => no(Error(src)); i.src = src; });
function trazo(x, P) { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); }
async function piezas(d, capas) {
  const base = await dibujo('assets/vestidor/base.webp'), ims = (await Promise.all(capas.map(c => dibujo(c.src).then(i => ({ i, r: c.ranura })).catch(() => null)))).filter(Boolean);
  const [hx, hy] = d.hombro, [ex, ey] = d.eje, todo = hoja(), x = todo.getContext('2d'), sin = hoja(), y = sin.getContext('2d'), cuello = hoja(), z = cuello.getContext('2d');
  [x, y].forEach(c => c.drawImage(base, 0, 0));
  ims.forEach(({ i, r }) => { x.drawImage(i, 0, 0, LW, LH); (r === 'cuello' ? z : y).drawImage(i, 0, 0, LW, LH); });
  z.clearRect(512, 422, 200, 640);   // un resto suelto en el dibujo de la bufanda
  /* lo de adelante del hombro (hacia la mano) o lo de atrás, como un rectángulo grande girado con el brazo */
  const medio = (c, desde, hasta) => { c.save(); c.translate(hx, hy); c.rotate(Math.atan2(ey, ex)); c.beginPath(); c.rect(desde, -700, hasta - desde, 1400); c.restore(); };
  /* el brazo */
  const mb = hoja(), m = mb.getContext('2d'); m.save(); medio(m, -6, 900); m.clip(); trazo(m, d.brazo); m.fill(); m.restore(); m.beginPath(); m.arc(hx, hy, d.R, 0, 7); m.fill();
  const brazo = hoja(), b = brazo.getContext('2d'); b.drawImage(sin, 0, 0);
  /* la raíz del brazo se pinta con el color de esa manga: al levantarlo no asoman el cuello ni el contorno viejo */
  const q = sin.getContext('2d').getImageData(hx - 2, hy - 8, 16, 16).data; let R = 0, G = 0, B = 0, n = 0; for (let i = 0; i < q.length; i += 4) if (q[i] + q[i + 1] + q[i + 2] > 200) { R += q[i]; G += q[i + 1]; B += q[i + 2]; n++; }
  if (n) { const col = [R, G, B].map(v => Math.round(v / n)).join(','), gr = b.createLinearGradient(hx + ex * 2, hy + ey * 2, hx + ex * 24, hy + ey * 24); gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(1, `rgba(${col},0)`); b.globalCompositeOperation = 'source-atop'; b.fillStyle = gr; b.save(); medio(b, -60, 24); b.fill(); b.restore(); }
  b.globalCompositeOperation = 'destination-in'; b.drawImage(mb, 0, 0);
  b.globalCompositeOperation = 'source-atop'; b.strokeStyle = 'rgb(66,42,30)'; b.lineWidth = 6.5; b.lineJoin = 'round'; b.beginPath(); d.brazo.slice(6, 14).forEach(([a, c], i) => i ? b.lineTo(a, c) : b.moveTo(a, c)); const an = Math.atan2(ey, ex) + Math.PI / 2; b.arc(hx, hy, d.R, an, an + .8); b.stroke();
  /* el cuerpo: sin ese brazo, con tinta en el costado nuevo (en reposo la tapa el brazo) */
  const mc = hoja(), k = mc.getContext('2d'); k.save(); medio(k, 0, 900); k.clip(); trazo(k, d.corte); k.fill(); k.restore(); k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(hx, hy, d.rc, 0, 7); k.fill();
  const cuerpo = hoja(), c = cuerpo.getContext('2d'); c.drawImage(todo, 0, 0); c.globalCompositeOperation = 'destination-out'; c.drawImage(mc, 0, 0);
  c.globalCompositeOperation = 'source-atop'; c.strokeStyle = 'rgb(58,38,28)'; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); d.corte.slice(6).filter(([a, e]) => Math.hypot(a - hx, e - hy) > d.rc).forEach(([a, e], i) => i ? c.lineTo(a, e) : c.moveTo(a, e)); c.stroke();
  c.save(); medio(c, 0, 900); c.clip(); c.beginPath(); trazo(c, d.corte); c.clip(); c.beginPath(); c.arc(hx, hy, d.rc, 0, 7); c.stroke(); c.restore();
  return [cuerpo, brazo, cuello].map((l, i) => { const [x0, y0, x1, y1] = d.partes[i].caja, o = document.createElement('canvas'); o.width = x1 - x0; o.height = y1 - y0; o.getContext('2d').drawImage(l, -x0, -y0); return o; });
}

/* ---------- la cámara ---------- */
/* dónde vive cada uno (px del mapa cuadrado). El osito no: va junto al botón de hoy */
const VIVEN = { osito: { x: 600, y: 860, alto: .4 }, zorro: { x: 330, y: 776, alto: .36 }, raton: { x: 706, y: 850, alto: .23 }, ardilla: { x: 352, y: 532, alto: .30 }, erizo: { x: 500, y: 600, alto: .27 }, conejo: { x: 700, y: 742, alto: .40, escondite: { dx: -.18, min: .12 }, atras: .20 } };
const VIVEN_PRI = { zorro: { x: 362, y: 826, alto: .33 } };   // en primavera, el abedul con hojas le tapaba la cara
const C = { ox: 0, oy: 0, a: 0, oxA: 0, oyA: 0, aA: 0, ult: -9 };
let mapa, animales = [], osito, nieve, mars = [], g = null, reloj = 0, saludoSolo = 6;   // g: el lugar del dibujo en la pantalla
const v3 = new T.Vector3(), px = (v, c) => [N / 2 + F * (v.x - c.x) / -(v.z - c.z), N / 2 - F * (v.y - c.y) / -(v.z - c.z)];
function camara() {
  const Hv = N * g.H / g.ih / ZOOM, Wv = Hv * g.W / g.H, f = g.foco, k = C.a * .5, c = cam.position;
  c.set(f.x * k + C.ox, f.y * k * .93 + C.oy, f.z * k);
  /* el punto de enfoque se queda donde estaba y lo demás se corre según su distancia: eso es el relieve */
  const q = new T.Vector3(f.x * k, f.y * k * .93, f.z * k), e = f.clone().lerp(new T.Vector3(0, -.35, -5), .35), [ux, uy] = px(e, c), [vx, vy] = px(e, q), [wx, wy] = px(f, q), [zx, zy] = px(f, new T.Vector3());
  const cx = g.cx + wx - zx + ux - vx, cy = g.cy + wy - zy + uy - vy, m = cam.projectionMatrix.elements, n = .3, l = 40;
  m.fill(0); m[0] = 2 * F / Wv; m[5] = 2 * F / Hv; m[8] = (cx - N / 2) / (Wv / 2); m[9] = (N / 2 - cy) / (Hv / 2); m[10] = -(l + n) / (l - n); m[11] = -1; m[14] = -2 * l * n / (l - n);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); nieve.material.uniforms.px.value = F / Hv * g.H * r.getPixelRatio() * 1.6;
}
const aMapa = (x, y) => [(x - g.il) / g.ih * N, (y - g.it) / g.ih * N];   // de la pantalla (sin relieve) al dibujo
function chispa(a) { const p = a.g.position.clone(); p.y += a.alto * 1.02; for (let i = 0; i < 3; i++) nota(p, i); }
function quien(x, y) {   // el animalito bajo el dedo: por su caja en pantalla, el más cercano primero
  let m = null; animales.forEach(a => { if (!a.g.visible) return; const p = a.g.position, q = v3.copy(p).project(cam), bx = (q.x + 1) / 2 * g.W, by = (1 - q.y) / 2 * g.H, z = -v3.copy(p).applyMatrix4(cam.matrixWorldInverse).z, h = a.alto / z * cam.projectionMatrix.elements[5] / 2 * g.H; if (z > .4 && Math.abs(x - bx) < Math.max(26, h * .36) && y < by + 12 && y > by - h - 10 && (!m || z < m.z)) m = { a, z }; }); return m && m.a;
}

/* ---------- cada cuadro ---------- */
function dibujar(dt) {
  reloj += dt; const t = reloj, k = 1 - Math.exp(-dt * 4.5); U.t.value = t;
  if (t - C.ult > 2.2) { C.oxA = Math.sin(t * .33) * .15; C.oyA = Math.sin(t * .24 + 1) * .04; }   // sin tocar nada, la cámara se mece
  C.ox += (C.oxA - C.ox) * k; C.oy += (C.oyA - C.oy) * k; C.a += (C.aA - C.a) * (1 - Math.exp(-dt * 5)); C.aA *= Math.exp(-dt * 3); camara();
  animales.forEach(a => { v3.copy(a.g.position); v3.y += a.alto * .8; v3.project(cam); a.sx = v3.x; a.sy = v3.y; a.mover(t, dt, 1); });
  if (t > saludoSolo) { saludoSolo = t + 5 + Math.random() * 4; const v = animales.filter(a => a.g.visible), a = v[Math.random() * v.length | 0], s = Math.random() < .55; if (a && !a.camina) a.hacer(s ? 'saludo' : 'salto', s ? 2.3 : .75); }
  mars.forEach((m, i) => { const q = t * .35 + i * 2.1, b = mapa.suelo(mez(380, 700, Math.sin(q * .7 + i) * .5 + .5), mez(640, 860, Math.sin(q * .43 + i * 1.7) * .5 + .5)); m.position.set(b.x, b.y + .35 + Math.sin(q * 3) * .10, b.z + .1); const al = Math.sin(t * 17 + i) * .9; m.a.rotation.y = -al * .8; m.b.rotation.y = al * .8; m.rotation.set(-.5, Math.sin(q) * .6, Math.sin(q * 1.3) * .4); });
  for (let i = chispas.length; i--;) { const s = chispas[i]; s.v[2] += dt; const v = s.v[2] / 1.3; if (v > 1) { escena.remove(s); s.material.dispose(); chispas.splice(i, 1); continue; } if (v > 0) { s.position.x += s.v[0] * dt; s.position.y += s.v[1] * dt * (1 - v * .5); s.scale.setScalar(.13 * Math.min(1, v * 6)); s.material.opacity = 1 - suave((v - .55) / .45); } }
  r.render(escena, cam);
}

/* Lo que usa js/app.js. `navidad`: la nieve o la primavera. `forzar`: no bajar la calidad ni apagarse (para las pruebas). */
export async function crear({ navidad, forzar }) {
  const lienzo = document.createElement('canvas'); lienzo.className = 'tapiz-relieve'; lienzo.setAttribute('aria-hidden', 'true');
  r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'default' }); r.outputColorSpace = T.LinearSRGBColorSpace; r.setClearColor(navidad ? 0xE4ECEF : 0xEDF1DC);
  aniso = Math.min(4, r.capabilities.getMaxAnisotropy()); U.frio.value = navidad ? 1 : 0;
  const [D, m] = await Promise.all([datos('animales.json'), hacerMapa(navidad ? 'invierno' : 'primavera')]); mapa = m;
  animales = await Promise.all(D.map(async d => new Animal(d, d.viste ? (await piezas(d, [])).map(c => lisa(new T.CanvasTexture(c))) : await Promise.all(d.partes.map((_, k) => textura(d.n + '-' + k + '.webp'))), !navidad && VIVEN_PRI[d.n] || VIVEN[d.n])));
  osito = animales.find(a => a.n === 'osito');
  animales.forEach(a => { const v = !navidad && VIVEN_PRI[a.n] || VIVEN[a.n], p = mapa.suelo(v.x, v.y); if (v.atras) { p.x *= 1 + v.atras / -p.z; p.y *= 1 + v.atras / -p.z; p.z -= v.atras; } a.poner(p.x, p.y, p.z); });
  nieve = copos(420); escena.add(nieve); if (!navidad) mars = ['#F2B84B', '#E9A596', '#9CB8C6'].map(c => { const m = mariposa(c); escena.add(m); return m; });

  let escalon = 0, cal = [Math.min(devicePixelRatio || 1, 2), 1.4, 1, .75].filter((v, i, a) => !i || v < a[0]), cuadros = [], ultimo = 0, puesta = '', vivo = true;
  const o = {
    lienzo, alPintar: null, alApagar: null,
    /* W, H: el tapiz; il, it, ih: dónde cae el mapa cuadrado; fx, fy: el botón de adelante. Todo en px de pantalla */
    colocar(q) {
      const cambia = !g || g.W !== q.W || g.H !== q.H; g = q; g.cx = (g.W / 2 - g.il) / g.ih * N; g.cy = (g.H / 2 - g.it) / g.ih * N; g.foco = mapa.suelo(...aMapa(g.fx, g.fy));
      if (cambia) { r.setPixelRatio(cal[escalon]); r.setSize(g.W, g.H, false); } camara();
    },
    /* un punto del dibujo quieto, visto ahora con el relieve: dónde cae y cuánto se agranda */
    punto(x, y) { const [mx, my] = aMapa(x, y), p = mapa.suelo(mx, my), z = -p.z, zz = z + cam.position.z; v3.copy(p).project(cam); return { x: (v3.x + 1) / 2 * g.W, y: (1 - v3.y) / 2 * g.H, r: z / Math.max(.3, zz) * ZOOM }; },
    /* el osito, con los pies en (x, y) y alto px de alto */
    osito(x, y, alto, ver) { osito.g.visible = osito.sombra.visible = ver; if (!ver) return; const [mx, my] = aMapa(x, y), p = mapa.suelo(mx, my); osito.talla(alto / g.ih * N * -p.z / F); osito.poner(p.x, p.y, p.z); },
    async vestir(capas) { const clave = capas.map(c => c.src).join('|'); if (clave === puesta) return; puesta = clave; const c = await piezas(osito.d, capas); if (puesta !== clave) return; osito.mallas.forEach((q, i) => { const t = lisa(new T.CanvasTexture(c[i])); q.material.uniforms.tex.value.dispose(); q.material.uniforms.tex.value = t; }); },
    camina(v) { osito.camina = v; }, saluda() { osito.hacer('saludo', 2.6); },
    tocar(x, y) { const a = quien(x, y); if (!a) return null; a.hacer('saludo', 2.3); a.hacer('salto', .75); chispa(a); saludoSolo = reloj + 6; return a.n; },
    sobre: (x, y) => !!quien(x, y),
    mirar(dx) { C.oxA = lim(C.oxA - dx / Math.min(g.W, 700) * .8, -.36, .36); C.ult = reloj; },
    raton(x, y) { punto.x = x / g.W * 2 - 1; punto.y = 1 - y / g.H * 2; punto.t = reloj; C.oxA = punto.x * .16; C.oyA = punto.y * .05; C.ult = reloj; },
    paso(v) { C.aA = lim(C.aA + Math.abs(v) * .10, 0, .16); C.ult = Math.max(C.ult, reloj - 1); },   // al avanzar, la cámara se acerca un poquito
    apagar(por) { if (!vivo) return; vivo = false; r.setAnimationLoop(null); console.warn('[relieve] apagado:', por); lienzo.remove(); if (o.alApagar) o.alApagar(por); r.dispose(); }
  };
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); o.apagar('contexto'); });
  /* 60 cuadros por segundo mientras se mueve algo; en reposo, 30 (gasta la mitad de batería). Solo con el camino a la vista. */
  const cuadro = ms => {
    if (!vivo || !g || !lienzo.isConnected || document.hidden || !lienzo.offsetParent) { ultimo = 0; cuadros = []; return; }
    const meta = reloj - C.ult < 2 || chispas.length || osito.camina ? 15 : 31, dt = ultimo ? ms - ultimo : 33; if (dt < meta - 1) return; ultimo = ms;
    try { dibujar(Math.min(.06, dt / 1000)); if (o.alPintar) o.alPintar(); } catch (e) { console.error('[relieve]', e); o.apagar('error'); return; }
    if (forzar) return;
    cuadros.push(dt); if (cuadros.length < 50) return;
    const lento = cuadros.sort((a, b) => a - b)[30]; cuadros = [];
    if (lento > 46) { if (escalon < cal.length - 1) { escalon++; r.setPixelRatio(cal[escalon]); r.setSize(g.W, g.H, false); } else if (lento > 75) o.apagar('lento'); }
  };
  await r.compileAsync(escena, cam).catch(() => { });
  o.prender = () => { r.setAnimationLoop(cuadro); };
  return o;
}
