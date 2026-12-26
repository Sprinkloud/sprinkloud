/* 26-dic-2026 (revisión de seguridad): el bosque no se muestra dentro de otra página (un iframe ajeno podría taparlo
   y engañar al alumno para que toque algo). GitHub Pages no deja mandar el encabezado que lo prohíbe. */
if (window.top !== window.self) { document.documentElement.style.display = 'none'; throw new Error('El bosque no se abre dentro de otra página.'); }
/* Dónde vive el bosque: la web app del panel del maestro (Registro_Sprinkloud/maestros), que guarda en la hoja del sistema.
   Al cambiar el despliegue de esa web app, se actualiza aquí. */
window.BOSQUE_API = 'https://script.google.com/macros/s/AKfycbyyS3H2cdaXUz9zj1oilSdmsrF6ANcy0zPkGD4NuZZNUMj7QdO8A29pioM-jYNlf7YL/exec';
/* Canción del mapa (CC0, ver CREDITOS.md): un amanecer feliz de primavera (pedido de la dueña, 29-oct). Con una sola,
   suena en bucle. Las de la tienda y la casita están en ESCENAS (js/sonido.js). */
window.BOSQUE_MUSICA = ['assets/musica/amanecer-1.mp3'];
/* Versión libre (30-oct): a dónde llevan las invitaciones del club. Los libros: la búsqueda de la serie en Amazon (cuando
   estén los 7 publicados se puede poner el enlace de la página de la serie). */
window.BOSQUE_CLUB = {
  planes: 'https://wa.me/593987999154?text=' + encodeURIComponent('Hola, probé la app El bosque de Sprinkloud y quiero información sobre los planes del club 🎶'),
  // comprar la app sola desde la web (iPhone, computadora; 18-dic-2026): mismo precio que en Google Play
  app: 'https://wa.me/593987999154?text=' + encodeURIComponent('Hola, quiero comprar la app completa El bosque de Sprinkloud 🌲 (9,99 USD al mes o 79,99 USD al año)'),
  // la app sola venció (30-oct): para renovarla
  renovar: 'https://wa.me/593987999154?text=' + encodeURIComponent('Hola, quiero renovar mi app El bosque de Sprinkloud 🌲'),
  // un ex alumno que quiere volver al club
  volver: 'https://wa.me/593987999154?text=' + encodeURIComponent('Hola, quiero volver al Club musical Sprinkloud 🎶'),
  amazon: 'https://www.amazon.com/dp/B0HQ1SMLFN',   // la página de la serie en Amazon (16-dic-2026)
  sitio: 'https://sprinkloud.vercel.app'
};
/* «Guardar mi progreso con Google» (versión libre): ID de cliente OAuth del proyecto «Bosque Sprinkloud» de Google Cloud
   (cuenta del club). No es secreto. Orígenes autorizados: https://sprinkloud.github.io y http://localhost:8020. El mismo ID
   está en GOOGLE_CLIENT_ID (Registro_Sprinkloud/maestros/Código.js). */
window.BOSQUE_GOOGLE_ID = '219016713423-ut0n7sbdjhepmdhdua98a0mqkc5ndi4n.apps.googleusercontent.com';
/* La app de Android (Google Play, 17-dic-2026; App_Bosque_Play). Abre el bosque con ?play=1; si entra por el enlace de un
   alumno, Android la abre con el referrer android-app://com.sprinkloud.bosque. Se recuerda en sessionStorage (solo esa
   ventana): Chrome y la app comparten lo guardado del sitio, y la web no tiene que quedar en modo Android. ?play=0 lo quita.
   En Android: nada de WhatsApp ni Amazon (Google no deja mandar a pagar fuera de Play), un filtro para adultos antes de
   salir de la app, compartir, reportar o entrar con Google (la app es también para niños: política de Familias).
   BOSQUE_PLAY_GRATIS (la dueña, 17-dic: «si no se puede comprar ahorita, deja la app libre a todo el mundo»): mientras no
   esté el cobro con Google Play, en Android la versión libre es la app completa. El mismo PLAY_GRATIS está en el servidor
   (Registro_Sprinkloud/maestros/Código.js, 9h). */
window.BOSQUE_PLAY = (function () {
  const q = new URLSearchParams(location.search);
  let si = q.get('play') === '1' || /^android-app:\/\/com\.sprinkloud\.bosque/.test(document.referrer);
  try {
    if (q.get('play') === '0') { sessionStorage.removeItem('bosque-play'); si = false; }
    else if (si) sessionStorage.setItem('bosque-play', '1');
    else si = sessionStorage.getItem('bosque-play') === '1';
  } catch (e) { }
  if (si) document.documentElement.dataset.play = '1';
  return si;
})();
window.BOSQUE_PLAY_GRATIS = (function () {
  /* ?gratis=0 (solo para probar la compra antes de quitar lo gratis; se recuerda en esa ventana, ?gratis=1 lo quita) */
  const q = new URLSearchParams(location.search);
  try {
    if (q.get('gratis') === '0') sessionStorage.setItem('bosque-gratis', '0');
    else if (q.get('gratis') === '1') sessionStorage.removeItem('bosque-gratis');
    if (sessionStorage.getItem('bosque-gratis') === '0') return false;
  } catch (e) { }
  return true;
})();
/* La compra en Google Play (18-dic-2026): el celular compra con la Digital Goods API y manda el comprobante a Vercel
   (página_Sprinkloud/api/play.js), que lo revisa con Google, lo anota en el sistema y devuelve la clave del bosque.
   Los productos son las suscripciones de Play Console. */
window.BOSQUE_PLAY_API = 'https://sprinkloud.vercel.app/api/play';
window.BOSQUE_PLAY_PRODUCTOS = ['app_mensual', 'app_anual'];
/* Jingle del festejo al terminar la práctica (CC0) */
window.BOSQUE_JINGLE = 'assets/musica/festejo.mp3';
/* Modo Navidad (25-nov-2026, pedido de la dueña): entre estas fechas (día del celular), la app usa el osito navideño, nieve,
   botones rojos y verdes, cascabeles en vez del «tic» de los botones, música navideña y el «Jingle Bells» al terminar.
   Para verlo en otra fecha: ?navidad=1 (o ?navidad=0 para apagarlo). La música de cada escena va en `musica` (CC0, ver
   CREDITOS.md); una escena sin pista usa la de siempre. La dueña eligió todas las del 25-nov: una por escena y las demás
   van cambiando en el mapa, una tras otra. */
window.BOSQUE_NAVIDAD = {
  desde: '2026-11-25', hasta: '2027-01-06',
  musica: {
    mapa: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => 'assets/musica/navidad-mapa-' + n + '.mp3'),
    tienda: ['assets/musica/navidad-tienda.mp3'],
    casita: ['assets/musica/navidad-casita.mp3'],
    logros: ['assets/musica/navidad-biblioteca.mp3']
  }
};
(function () {
  const n = window.BOSQUE_NAVIDAD, q = new URLSearchParams(location.search).get('navidad'), d = new Date();
  const hoy = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const si = q === '1' ? true : q === '0' ? false : !!n && hoy >= n.desde && hoy <= n.hasta;
  if (si) document.documentElement.dataset.temporada = 'navidad';
})();
