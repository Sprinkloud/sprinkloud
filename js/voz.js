/* El oído del osito: Whisper «tiny» de OpenAI dentro del navegador (transformers.js + ONNX Runtime Web), desde el 25-dic-2026.
   La dueña: «la lectura de voz de la app definitivamente no sirve… usemos whisper». Antes era Vosk (29-oct al 24-dic), con
   una lista cerrada de sílabas: con la voz de verdad casi no entendía las notas cortas.
   - Los archivos están en assets/voz/whisper/ (ver assets/voz/LEEME.txt): unos 85 MB, que se bajan la primera vez y
     quedan en la caché del navegador. El codificador va completo (fp32): el comprimido entendía mal las notas.
   - Whisper no escucha en vivo: graba mientras el alumno lee y, al terminar, escucha la grabación completa (como una frase:
     «sol, mi, la, do…»). La lectura (motores/lectura.js) parte lo que escribió en sílabas y las compara con las notas.
   - El micrófono va sin cancelador de eco ni supresor de ruido (24-dic-2026: tapaban la consonante de una nota corta bajo el
     clic); el volumen automático se queda, por las voces bajitas.
   Se presenta como SpeechRecognition (window.BosqueReconocedor): la lectura lo usa igual que al del navegador. */
window.Voz = (function () {
  'use strict';
  const BASE = new URL('assets/voz/whisper/', location.href).href;
  let asr = null, cargando = null, avance = 0;
  const avisos = new Set();

  const soportado = () => !!(window.WebAssembly && (window.AudioContext || window.webkitAudioContext) && window.OfflineAudioContext
    && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  function avisar(x) { avance = x; avisos.forEach(f => { try { f(x); } catch (e) { } }); }
  const conLimite = (promesa, ms) => Promise.race([promesa, new Promise((_, mal) => setTimeout(() => mal(new Error('El oído del osito tardó demasiado.')), ms))]);
  /* prepara Whisper una sola vez; progreso(0..1) avisa cuánto falta (lo bajado de los archivos) */
  function preparar(progreso) {
    if (progreso) { avisos.add(progreso); progreso(asr ? 1 : avance); }
    if (asr) return Promise.resolve(asr);
    if (!cargando) {
      cargando = (async () => {
        if (!soportado()) throw new Error('Este celular no puede usar el oído del osito.');
        const T = await conLimite(import(BASE + 'transformers.min.js'), 60000);
        T.env.allowRemoteModels = false; T.env.allowLocalModels = true; T.env.localModelPath = BASE;
        /* el cargador del motor va como .js (no .mjs): así cualquier servidor lo entrega como JavaScript */
        T.env.backends.onnx.wasm.wasmPaths = { mjs: BASE + 'ort-wasm-simd-threaded.jsep.js', wasm: BASE + 'ort-wasm-simd-threaded.jsep.wasm' };
        T.env.backends.onnx.wasm.numThreads = 1;
        const pesos = {};
        asr = await conLimite(T.pipeline('automatic-speech-recognition', 'whisper-tiny', {
          dtype: { encoder_model: 'fp32', decoder_model_merged: 'q8' }, device: 'wasm',
          progress_callback: x => {
            if (x.status !== 'progress' || !x.total) return;
            pesos[x.file] = [x.loaded, x.total];
            const v = Object.values(pesos), l = v.reduce((a, q) => a + q[0], 0);
            avisar(Math.min(.99, l / 89e6));   // ~85 MB en total (los archivos llegan de a uno)
          }
        }), 300000);
        avisar(1);
        return asr;
      })().catch(e => { cargando = null; throw e; });
    }
    return cargando;
  }
  /* la grabación (a la tasa del micrófono) → 16 kHz, lo que espera Whisper → el texto */
  async function oir(trozos, tasa) {
    const largo = trozos.reduce((x, t) => x + t.length, 0);
    if (largo < tasa * .3) return '';
    const todo = new Float32Array(largo); let k = 0;
    trozos.forEach(t => { todo.set(t, k); k += t.length; });
    const off = new OfflineAudioContext(1, Math.ceil(largo / tasa * 16000), 16000);
    const buf = off.createBuffer(1, largo, tasa); buf.copyToChannel(todo, 0);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    const x = (await off.startRendering()).getChannelData(0);
    const r = await conLimite(asr(x, { language: 'spanish', task: 'transcribe' }), 30000);
    return String((r && r.text) || '').trim();
  }

  /* resultado con la forma de SpeechRecognition: results[i][0].transcript e isFinal */
  const resultado = (texto, final) => { const r = [{ transcript: texto, confidence: 1 }]; r.isFinal = final; return r; };

  class Reconocedor {
    constructor() { this.lang = 'es'; this.continuous = true; this.interimResults = true; this.maxAlternatives = 1; this._trozos = []; }
    async start() {
      if (!asr) { this._fallo('network'); return; }
      try { this._stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true, channelCount: 1 } }); }
      catch (e) { this._fallo('not-allowed'); return; }
      if (this._cerrado) { this._soltar(); return; }   // se canceló mientras pedía el micrófono
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this._ctx.state === 'suspended') await this._ctx.resume();
      this._tasa = this._ctx.sampleRate;
      const fuente = this._ctx.createMediaStreamSource(this._stream);
      this._proc = this._ctx.createScriptProcessor(4096, 1, 1);
      this._proc.onaudioprocess = e => { if (!this._cerrado) this._trozos.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
      const mudo = this._ctx.createGain(); mudo.gain.value = 0;
      fuente.connect(this._proc); this._proc.connect(mudo); mudo.connect(this._ctx.destination);   // la salida queda en silencio
      if (this.onstart) this.onstart();
    }
    _soltar() {
      try { if (this._proc) this._proc.disconnect(); } catch (e) { }
      try { if (this._stream) this._stream.getTracks().forEach(t => t.stop()); } catch (e) { }
      try { if (this._ctx) this._ctx.close(); } catch (e) { }
    }
    /* al terminar la lectura: Whisper escucha la grabación entera y avisa una sola vez, con el texto */
    stop() {
      if (this._cerrado) return; this._cerrado = true;
      const trozos = this._trozos, tasa = this._tasa || 48000;
      this._soltar();
      oir(trozos, tasa).then(texto => {
        if (texto && this.onresult) this.onresult({ results: [resultado(texto, true)], resultIndex: 0 });
      }, () => { }).then(() => { if (this.onend) this.onend(); });
    }
    abort() { if (this._cerrado) return; this._cerrado = true; this._soltar(); if (this.onend) this.onend(); }
    _fallo(codigo) { if (this.onerror) this.onerror({ error: codigo }); if (this.onend) this.onend(); }
  }
  if (soportado()) window.BosqueReconocedor = Reconocedor;
  /* _oir: para las pruebas (una grabación → el texto) */
  return { preparar, soportado, listo: () => !!asr, _oir: oir };
})();
