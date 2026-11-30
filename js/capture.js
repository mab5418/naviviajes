/* ═══════════════════════════════════════════════════════════
   capture.js — Fotos y videos con la cámara del dispositivo
   APIs del navegador usadas:
     - navigator.mediaDevices.getUserMedia → acceso a la cámara
     - <canvas> + drawImage → capturar un frame como foto (PNG)
     - MediaRecorder → grabar video con (o sin) audio
   IMPORTANTE: la cámara solo funciona en contextos seguros:
     http://localhost  o  https:// (como GitHub Pages). ✅
   ═══════════════════════════════════════════════════════════ */

let flujo = null;      // el "stream" de la cámara
let grabador = null;   // el MediaRecorder
let trozos = [];       // pedacitos del video mientras se graba

/* Abre la cámara y la muestra en el elemento <video> del modal.
   Si el micrófono falla, reintenta solo con video. */
export async function abrirCamara(videoEl) {
  cerrarCamara(); // si había una cámara abierta, la cerramos

  try {
    flujo = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' }, // cámara trasera en móvil
      audio: true,
    });
  } catch (error) {
    // sin micrófono también viajamos: reintentamos solo video
    flujo = await navigator.mediaDevices.getUserMedia({ video: true });
  }

  videoEl.srcObject = flujo;
  return flujo;
}

/* Captura el frame actual del video como imagen PNG (dataURL) */
export function capturarFoto(videoEl) {
  const ancho = videoEl.videoWidth || 640;
  const alto = videoEl.videoHeight || 480;

  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;

  const contexto = lienzo.getContext('2d');
  contexto.drawImage(videoEl, 0, 0, ancho, alto);

  // toDataURL devuelve la imagen como texto: "data:image/png;base64,..."
  return lienzo.toDataURL('image/png');
}

/* ¿Hay una grabación en curso? */
export function estaGrabando() {
  return grabador && grabador.state === 'recording';
}

/* Empieza a grabar video. Llama a alIniciar() cuando arranca. */
export function comenzarGrabacion(alIniciar) {
  if (!flujo) return;

  // buscamos un formato que el navegador soporte
  const candidatos = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'];
  const mime = candidatos.find((tipo) => MediaRecorder.isTypeSupported(tipo)) || '';

  trozos = [];
  grabador = new MediaRecorder(flujo, mime ? { mimeType: mime } : undefined);

  grabador.ondataavailable = (evento) => {
    if (evento.data && evento.data.size > 0) trozos.push(evento.data);
  };

  grabador.start();
  if (alIniciar) alIniciar();
}

/* Termina la grabación y devuelve el video completo como Blob.
   (Un Blob es "un archivo en memoria", listo para usarse). */
export function terminarGrabacion() {
  if (!grabador || grabador.state !== 'recording') {
    return Promise.resolve(null);
  }

  return new Promise((resolver) => {
    grabador.onstop = () => {
      resolver(new Blob(trozos, { type: grabador.mimeType || 'video/webm' }));
      grabador = null;
    };
    grabador.stop();
  });
}

/* Cierra la cámara: OBLIGATORIO al salir del modal,
   o la luz de la cámara queda prendida para siempre 🔦 */
export function cerrarCamara() {
  if (grabador && grabador.state !== 'inactive') {
    grabador.stop();
  }
  grabador = null;

  if (flujo) {
    flujo.getTracks().forEach((pista) => pista.stop());
    flujo = null;
  }
}
