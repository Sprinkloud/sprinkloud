// Grabadora de frases con la voz de la dueña (8-dic-2026): node herramientas/grabar-frases/servidor.js
// → http://localhost:8021/  (localhost: el navegador deja usar el micrófono sin https)
// Cada grabación se guarda cruda en crudas/ (fuera de git) y se limpia con ffmpeg (sin silencios al inicio y al final,
// sin zumbido grave, volumen parejo) en assets/frases/<id>.mp3, que es lo que usa la app.
const http = require('http'), fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const AQUI = __dirname, RAIZ = path.resolve(AQUI, '..', '..');
const LISTA = path.join(AQUI, 'frases.json'), CRUDAS = path.join(AQUI, 'crudas'), SALIDA = path.join(RAIZ, 'assets', 'frases');
fs.mkdirSync(CRUDAS, { recursive: true }); fs.mkdirSync(SALIDA, { recursive: true });
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const FILTRO = [
  'highpass=f=80',
  'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05',
  'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08', 'areverse',
  'loudnorm=I=-16:TP=-1.5:LRA=11', 'afade=t=in:d=0.015'
].join(',');

const leer = () => JSON.parse(fs.readFileSync(LISTA, 'utf8'));
const json = (res, o, c = 200) => { res.writeHead(c, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
const cuerpo = req => new Promise((ok, mal) => { const t = []; req.on('data', d => t.push(d)); req.on('end', () => ok(Buffer.concat(t))); req.on('error', mal); });
const duracion = f => new Promise(ok => execFile('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
  (e, out) => ok(e ? 0 : Math.round(parseFloat(out) * 10) / 10)));
const slug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (u.pathname === '/api/frases') {
      const l = await Promise.all(leer().map(async f => {
        const mp3 = path.join(SALIDA, f.id + '.mp3');
        return fs.existsSync(mp3) ? { ...f, grabada: true, segundos: await duracion(mp3), v: fs.statSync(mp3).mtimeMs | 0 } : f;
      }));
      return json(res, l);
    }
    if (u.pathname === '/api/guardar' && req.method === 'POST') {
      const id = u.searchParams.get('id') || '';
      if (!leer().some(f => f.id === id)) return json(res, { error: 'frase desconocida' }, 400);
      const cruda = path.join(CRUDAS, `${id}-${Date.now()}.webm`), mp3 = path.join(SALIDA, id + '.mp3');
      fs.writeFileSync(cruda, await cuerpo(req));
      await new Promise((ok, mal) => execFile('ffmpeg', ['-y', '-v', 'error', '-i', cruda, '-af', FILTRO, '-ac', '1', '-ar', '44100',
        '-c:a', 'libmp3lame', '-b:a', '96k', mp3], e => e ? mal(e) : ok()));
      return json(res, { ok: true, segundos: await duracion(mp3), v: Date.now() });
    }
    if (u.pathname === '/api/agregar' && req.method === 'POST') {
      const texto = String(JSON.parse((await cuerpo(req)).toString() || '{}').texto || '').trim().slice(0, 80);
      if (!texto) return json(res, { error: 'sin texto' }, 400);
      const l = leer(); let id = slug(texto) || 'frase', n = 2;
      while (l.some(f => f.id === id)) id = `${slug(texto)}-${n++}`;
      l.push({ id, texto, cuando: '' }); fs.writeFileSync(LISTA, JSON.stringify(l, null, 2) + '\n');
      return json(res, { ok: true, id });
    }
    const ruta = u.pathname === '/' ? '/herramientas/grabar-frases/index.html' : decodeURIComponent(u.pathname);
    const archivo = path.join(RAIZ, ruta);
    if (!archivo.startsWith(RAIZ) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) { res.writeHead(404); return res.end('no'); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(archivo).pipe(res);
  } catch (e) { json(res, { error: String(e.message || e) }, 500); }
}).listen(8021, () => console.log('http://localhost:8021/'));
