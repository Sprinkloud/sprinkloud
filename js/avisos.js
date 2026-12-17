/* Avisos del bosque y el cuadro para fijar la app (16-dic-2026, pedido de la dueña: «un cuadro con las explicaciones de
   forma muy corta y clara de cómo fijar la app en la pantalla de inicio… así empieza a recibir las notificaciones»).
   - El cuadro (camino): solo con la app abierta en el navegador, la primera semana; con ✕ se va hasta mañana.
     Android/computadora con Chrome: un botón «Instalar». iPhone: 3 pasos. Android sin ese botón: 2 pasos.
   - El permiso (al terminar una práctica): «¿Te aviso para no perder tu fogata?». En el iPhone, los avisos solo existen con
     la app fijada (Safari no los da en una pestaña), así que ahí se pregunta cuando ya está fijada.
   - Quién recibe qué y cuándo (17:00 en su país, uno al día) lo decide el servidor: Registro_Sprinkloud/maestros, sección 9g.
   En la prueba (?demo=1): ?fijar=boton|iphone|android muestra el cuadro y ?avisos=1 la pregunta. */
window.Avisos = (function () {
  'use strict';
  const VAPID = 'BFUKBqpxijNGoWDEtKddaNqDlAbgg10n6YsoqQCVXiWZBenCXLhHAhtnQ3LyxSI2qqsHjz80j06-8oEcz_0smjg';
  const q = new URLSearchParams(location.search), Api = window.Api;
  const el = (...a) => window.Actividades.el(...a), puff = (...a) => window.Actividades.puff(...a);
  const guardado = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const diasDesde = f => f ? Math.round((Date.parse(hoy()) - Date.parse(f)) / 86400000) : 0;
  const ua = navigator.userAgent || '';
  const IOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ANDROID = /Android/.test(ua);
  const fijada = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const conServidor = !Api.demo && !Api.libre;   // la versión libre sin cuenta no tiene a quién avisar
  const puedeAvisar = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && (conServidor || q.has('avisos'));

  let instalar = null, caja = null, registro = null;
  /* Chrome avisa que la app se puede instalar: se guarda para el botón del cuadro */
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); instalar = e;
    if (caja && caja.isConnected) caja.replaceWith(cajaFijar());
  });
  window.addEventListener('appinstalled', () => { instalar = null; if (caja && caja.isConnected) caja.remove(); });

  function iniciar() {
    if (!('serviceWorker' in navigator)) return;
    registro = navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => null);
    // ya dio permiso (en este celular o en la app fijada): que la suscripción esté al día en el servidor
    if (puedeAvisar() && Notification.permission === 'granted') suscribir().catch(() => { });
  }

  const llave = () => { const s = atob(VAPID.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, c => c.charCodeAt(0)); };
  async function suscribir() {
    const reg = (await registro) || (await navigator.serviceWorker.ready);
    if (!reg || !reg.pushManager) throw new Error('sin push');
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: llave() }));
    const zona = (Intl.DateTimeFormat().resolvedOptions().timeZone) || 'America/Guayaquil';
    const antes = JSON.parse(guardado('bosque-aviso') || 'null');
    // se manda si cambió algo o cada 7 días (por si el servidor la había quitado)
    if (antes && antes.endpoint === sub.endpoint && antes.zona === zona && diasDesde(antes.dia) < 7) return;
    await Api.avisar(sub.toJSON(), zona);
    guardar('bosque-aviso', JSON.stringify({ endpoint: sub.endpoint, zona, dia: hoy() }));
  }

  /* ---------- El cuadro para fijar la app (camino) ---------- */
  function cajaFijar() {
    const forzar = Api.demo ? q.get('fijar') : null;
    if (!forzar) {
      if (fijada() || guardado('bosque-fijar-cerrado') === hoy()) return null;
      const desde = guardado('bosque-fijar-desde') || (guardar('bosque-fijar-desde', hoy()), hoy());
      if (diasDesde(desde) > 7) return null;   // solo la primera semana
    }
    const tipo = forzar || (instalar ? 'boton' : IOS ? 'iphone' : ANDROID ? 'android' : null);
    if (!tipo) return null;   // computadora sin el botón de Chrome: no hay pasos que mostrar
    const cerrar = el('button', { class: 'fijar-cerrar', type: 'button', 'aria-label': 'Cerrar', text: '✕', onclick: () => {
      guardar('bosque-fijar-cerrado', hoy()); caja.remove();
    } });
    const pasos = lista => el('ol', { class: 'fijar-pasos' }, lista.map(p => el('li', { html: p })));
    const cuerpo = tipo === 'boton'
      ? puff('📲 Instalar', 'ocre', async () => {
          if (!instalar) return;
          instalar.prompt();
          const r = await instalar.userChoice.catch(() => null);
          if (r && r.outcome === 'accepted') caja.remove();
          instalar = null;
        })
      : tipo === 'iphone' ? pasos(['<b aria-label="Toca Compartir">⬆️</b>', '<b>Agregar a inicio</b>', '<b>Agregar</b>'])
      : pasos(['<b aria-label="Toca el menú">⋮</b>', '<b>Agregar a inicio</b>']);
    caja = el('aside', { class: 'fijar fijar-' + tipo, 'aria-label': 'Fija el bosque en tu pantalla' },
      el('p', { class: 'fijar-titulo', text: '📌 Tenlo en tu pantalla' }), cuerpo, cerrar);
    return caja;
  }

  /* ---------- «¿Te aviso para no perder tu fogata?» (al terminar la práctica) ---------- */
  function pregunta() {
    if (!puedeAvisar() || Notification.permission !== 'default') return null;
    if (IOS && !fijada() && !q.has('avisos')) return null;   // en Safari no hay avisos: primero el cuadro de fijar
    const no = guardado('bosque-avisos-no');
    if (no && diasDesde(no) < 7 && !q.has('avisos')) return null;   // dijo «Ahora no»: otra vez en una semana
    const tarjeta = el('div', { class: 'avisar aparece d4', role: 'group', 'aria-label': 'Avisos' });
    const botones = el('div', { class: 'avisar-botones' },
      puff('🔔 Sí', 'ocre', async () => {
        botones.querySelectorAll('button').forEach(b => { b.disabled = true; });
        let permiso = 'default';
        try { permiso = await Notification.requestPermission(); } catch (e) { }
        if (permiso !== 'granted') { tarjeta.remove(); return; }
        tarjeta.replaceChildren(el('p', { class: 'avisar-texto', text: '¡Listo! Te aviso 🔔' }));
        suscribir().catch(() => { });
      }),
      puff('Ahora no', 'papel', () => { guardar('bosque-avisos-no', hoy()); tarjeta.remove(); }));
    tarjeta.append(el('p', { class: 'avisar-texto', text: '¿Te aviso para no perder tu fogata?' }), botones);
    return tarjeta;
  }

  return { iniciar, cajaFijar, pregunta };
})();
