/* ═══════════════════════════════════════════════════════════
   album.js — Álbum interactivo del viaje
   1. renderizarAlbum → arma el álbum en pantalla (por paradas)
   2. descargarAlbum  → crea un .zip (JSZip) con las fotos, los
      videos y un album.html interactivo para abrir offline
   3. compartirAlbum  → Web Share API: en móvil abre el menú
      nativo de compartir (Instagram, Facebook, WhatsApp...)
      Si el navegador no lo soporta, avisamos para descargar.
   ═══════════════════════════════════════════════════════════ */

import { promedioEstrellas, estrellasHtml, obtenerVoto } from './ratings.js';

/* ── 1. Render en pantalla ─────────────────────────────────── */
export function renderizarAlbum(estado, contenedor, alAbrirMedia) {
  contenedor.innerHTML = '';
  const plan = estado.plan;

  plan.paradas.forEach((parada) => {
    const mediasParada = estado.medias.filter((m) => m.paradaId === parada.id);

    const seccion = document.createElement('div');
    seccion.className = 'album-parada';

    const encabezado = document.createElement('h3');
    encabezado.className = 'album-parada-nombre';
    encabezado.innerHTML =
      parada.nombre +
      estrellasHtml(promedioEstrellas(parada)) +
      (obtenerVoto(parada.id) != null
        ? '<span class="estrellas-voto">Tu voto: ' + '★'.repeat(obtenerVoto(parada.id)) + '</span>'
        : '');

    const malla = document.createElement('div');
    malla.className = 'album-malla';

    if (!mediasParada.length) {
      malla.innerHTML = '<p class="vacio">Sin fotos ni videos en esta parada 😢</p>';
    }

    mediasParada.forEach((media) => {
      const item = document.createElement('div');
      item.className = 'album-item';
      if (media.tipo === 'foto') {
        item.innerHTML =
          '<img src="' + media.url + '" loading="lazy" alt="Foto en ' + parada.nombre + '">';
      } else {
        item.innerHTML =
          '<video src="' + media.url + '" muted playsinline preload="metadata"></video>';
      }
      item.addEventListener('click', () => alAbrirMedia && alAbrirMedia(media));
      malla.appendChild(item);
    });

    seccion.append(encabezado, malla);
    contenedor.appendChild(seccion);
  });

  /* Datos para el resumen de la pantalla del álbum */
  const paradasCalificadas = plan.paradas.filter((p) => obtenerVoto(p.id) != null).length;
  return { totalMedias: estado.medias.length, paradasCalificadas };
}

/* ── 2. Descarga como .zip ─────────────────────────────────── */
export async function descargarAlbum(estado) {
  if (!estado.medias.length) {
    return { ok: false, mensaje: 'Tu álbum está vacío: toma alguna foto o video 📸' };
  }

  const zip = new JSZip();
  const carpetaFotos = zip.folder('fotos');
  const carpetaVideos = zip.folder('videos');

  /* Guardamos cada recuerdo y anotamos su ruta en el zip */
  estado.medias.forEach((media, i) => {
    const parada = estado.plan.paradas.find((p) => p.id === media.paradaId);
    const base = String(i + 1).padStart(2, '0') + '_' + parada.id;

    if (media.tipo === 'foto') {
      // dataURL = "data:image/png;base64,XXXX" → nos quedamos con XXXX
      carpetaFotos.file(base + '.png', media.url.split(',')[1], { base64: true });
      media.rutaArchivo = 'fotos/' + base + '.png';
    } else {
      // los videos viven como Blob (archivo en memoria)
      carpetaVideos.file(base + '.webm', media.blob);
      media.rutaArchivo = 'videos/' + base + '.webm';
    }
  });

  zip.file('album.html', plantillaAlbum(estado));

  const blob = await zip.generateAsync({ type: 'blob' });

  /* Truco de descarga en JS: creamos un <a> invisible y lo "clickeamos" */
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(blob);
  enlace.download = 'naviviajes-' + estado.plan.id + '.zip';
  enlace.click();

  setTimeout(() => URL.revokeObjectURL(enlace.href), 5000);
  return { ok: true };
}

/* El album.html que va dentro del zip: funciona offline */
function plantillaAlbum(estado) {
  const secciones = estado.plan.paradas
    .map((parada) => {
      const medias = estado.medias.filter((m) => m.paradaId === parada.id);
      const estrellas = '★'.repeat(Math.round(promedioEstrellas(parada)));

      const contenido = medias
        .map((m) => {
          if (m.tipo === 'foto') {
            return '<img src="' + m.rutaArchivo + '" loading="lazy" alt="' + parada.nombre + '">';
          }
          return '<video controls preload="metadata" src="' + m.rutaArchivo + '"></video>';
        })
        .join('\n      ');

      return (
        '<section>\n' +
        '  <h2>' + parada.nombre + ' <span class="estrellas">' + estrellas + '</span></h2>\n' +
        '  <p class="desc">' + parada.descripcion + '</p>\n' +
        '  <div class="malla">' + contenido + '</div>\n' +
        '</section>'
      );
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Mi viaje: ${estado.plan.nombre} ✈️🎄</title>
<style>
  body { font-family: sans-serif; background: #071426; color: #eef4ff; margin: 0; padding: 40px 20px; }
  h1 { text-align: center; }
  .subtitulo { text-align: center; color: #9fb4d0; }
  section { max-width: 900px; margin: 40px auto; }
  .estrellas { color: #ffd166; }
  .desc { color: #9fb4d0; }
  .malla { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; margin-top: 14px; }
  img, video { width: 100%; border-radius: 10px; display: block; }
  footer { text-align: center; color: #9fb4d0; font-size: .85rem; margin-top: 40px; }
</style>
</head>
<body>
<h1>${estado.plan.emoji} ${estado.plan.nombre}</h1>
<p class="subtitulo">Álbum generado por NaviViajes ✈️🎄</p>
${secciones}
<footer>Hecho con NaviViajes — prototipo educativo</footer>
</body>
</html>`;
}

/* ── 3. Compartir (Web Share API) ───────────────────────────── */
export async function compartirAlbum(estado) {
  if (!estado.medias.length) {
    return { ok: false, mensaje: 'Tu álbum está vacío: toma alguna foto o video 📸' };
  }

  /* Convertimos los recuerdos a File (máximo 10, por límite del SO) */
  const archivos = [];
  for (const media of estado.medias.slice(0, 10)) {
    if (media.tipo === 'foto') {
      const blob = await (await fetch(media.url)).blob(); // dataURL → Blob
      archivos.push(new File([blob], 'foto-naviviajes.png', { type: 'image/png' }));
    } else {
      archivos.push(
        new File([media.blob], 'video-naviviajes.webm', {
          type: media.blob.type || 'video/webm',
        })
      );
    }
  }

  /* ¿El navegador puede compartir archivos? (móvil casi siempre) */
  if (navigator.canShare && navigator.canShare({ files: archivos })) {
    try {
      await navigator.share({
        files: archivos,
        title: 'Mi viaje navideño ✈️🎄',
        text: '¡Mira mi viaje "' + estado.plan.nombre + '" con NaviViajes!',
      });
      return { ok: true };
    } catch (error) {
      if (error.name === 'AbortError') {
        return { ok: false, mensaje: 'Compartir se canceló 🙂' };
      }
      return { ok: false, mensaje: 'Hubo un problema al compartir 😕' };
    }
  }

  return {
    ok: false,
    mensaje: 'Tu navegador no comparte archivos directo: descarga el álbum y súbelo a Instagram/Facebook 📤',
  };
}
