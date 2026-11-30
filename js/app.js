/* ═══════════════════════════════════════════════════════════
   app.js — El "director de orquesta" de NaviViajes
   Conecta todos los módulos y controla la navegación:
     - Pantallas: inicio → planes → viaje (3D) → álbum
     - Estado del viaje: plan elegido, parada actual, recuerdos
   ═══════════════════════════════════════════════════════════ */

import { CATEGORIAS, PLANES } from './data.js';
import * as escena from './scene3d.js';
import * as captura from './capture.js';
import { promedioEstrellas, estrellasHtml, crearWidgetEstrellas, obtenerVoto, numeroVotos } from './ratings.js';
import { renderizarAlbum, descargarAlbum, compartirAlbum } from './album.js';

/* ── Estado global de la aplicación ─────────────────────────── */
const estado = {
  categoria: null,       // 'parejas' | 'solteros' | 'familias'
  plan: null,            // el plan elegido (objeto de data.js)
  paradaActual: 0,       // índice de la parada en el viaje
  medias: [],             // recuerdos: {paradaId, tipo, url, blob?}
  tipoCaptura: 'foto',   // qué hace el modal: 'foto' | 'video'
  grabando: false,
};

/* Atajo para document.querySelector */
const $ = (selector) => document.querySelector(selector);

/* ══════════════════ Navegación entre pantallas ═════════════ */

function irAPantalla(id) {
  document.querySelectorAll('.pantalla').forEach((p) => p.classList.remove('activa'));
  const destino = document.getElementById('pantalla-' + id);
  destino.classList.add('activa');

  // transición suave con anime.js
  anime({
    targets: destino,
    opacity: [0, 1],
    translateY: [24, 0],
    duration: 600,
    easing: 'easeOutQuad',
  });

  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* Todos los botones con data-ir="..." vuelven al inicio por ahora */
document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-ir]');
  if (!boton) return;
  if (boton.dataset.ir === 'inicio') {
    estado.categoria = null;
    irAPantalla('inicio');
  }
});

/* ══════════════════ Nieve decorativa de la interfaz ════════ */
function crearNieveUI() {
  const contenedor = $('#nieve');
  for (let i = 0; i < 50; i++) {
    const copo = document.createElement('i');
    copo.className = 'copo';
    const duracion = 4 + Math.random() * 8;

    copo.style.left = Math.random() * 100 + 'vw';
    copo.style.width = copo.style.height = (2 + Math.random() * 4) + 'px';
    copo.style.opacity = 0.3 + Math.random() * 0.6;
    copo.style.animationDuration = duracion + 's';
    copo.style.animationDelay = -Math.random() * duracion + 's';

    contenedor.appendChild(copo);
  }
}

/* ══════════════════ Pantalla 1: categorías ══════════════════ */
function renderCategorias() {
  const contenedor = $('#categorias');

  Object.entries(CATEGORIAS).forEach(([id, categoria]) => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'categoria';
    tarjeta.innerHTML =
      '<span class="categoria-emoji">' + categoria.emoji + '</span>' +
      '<h3 class="categoria-nombre">' + categoria.titulo + '</h3>' +
      '<p class="categoria-desc">' + categoria.descripcion + '</p>';

    tarjeta.addEventListener('click', () => mostrarPlanes(id));
    contenedor.appendChild(tarjeta);
  });

  // entrada escalonada de las tarjetas (anime.stagger)
  anime({
    targets: '#categorias .categoria',
    opacity: [0, 1],
    translateY: [30, 0],
    delay: anime.stagger(120, { start: 200 }),
    duration: 600,
    easing: 'easeOutQuad',
  });
}

/* ══════════════════ Pantalla 2: planes de viaje ═════════════ */
function mostrarPlanes(categoriaId) {
  estado.categoria = categoriaId;

  $('#titulo-planes').textContent =
    'Planes para ' + CATEGORIAS[categoriaId].titulo.toLowerCase();

  const contenedor = $('#planes-grid');
  contenedor.innerHTML = '';

  PLANES.filter((plan) => plan.categoria === categoriaId).forEach((plan) => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'plan';
    tarjeta.innerHTML =
      '<span class="plan-emoji">' + plan.emoji + '</span>' +
      '<h3 class="plan-nombre">' + plan.nombre + '</h3>' +
      '<p class="plan-desc">' + plan.descripcion + '</p>' +
      '<p class="plan-meta"><span>📍 ' + plan.paradas.length + ' paradas</span>' +
      '<span>⏳ ' + plan.duracion + '</span></p>' +
      '<p class="plan-precio">$' + plan.precio + '</p>' +
      '<button class="btn btn-verde">¡Lo quiero! 🎁</button>';

    tarjeta.querySelector('button').addEventListener('click', () => iniciarViaje(plan));
    contenedor.appendChild(tarjeta);
  });

  irAPantalla('planes');
  anime({
    targets: '#planes-grid .plan',
    opacity: [0, 1],
    translateY: [26, 0],
    delay: anime.stagger(140),
    duration: 550,
    easing: 'easeOutQuad',
  });
}

/* ══════════════════ Pantalla 3: el viaje ════════════════════ */
function iniciarViaje(plan) {
  estado.plan = plan;
  estado.paradaActual = 0;
  estado.medias = [];

  $('#titulo-viaje').textContent = plan.emoji + ' ' + plan.nombre;

  irAPantalla('viaje');

  /* Esperamos un frame para que el canvas tenga tamaño real
     antes de construir la escena 3D */
  requestAnimationFrame(() => {
    escena.montarViaje($('#lienzo3d'), plan.paradas);
    escena.resaltarParada(0);
    renderPanelParada();
  });
}

function renderPanelParada() {
  const parada = estado.plan.paradas[estado.paradaActual];
  const esUltima = estado.paradaActual === estado.plan.paradas.length - 1;

  const panel = $('#panel-viaje');
  panel.innerHTML =
    '<p class="parada-paso">Parada ' + (estado.paradaActual + 1) + ' de ' +
      estado.plan.paradas.length + '</p>' +
    '<h3 class="parada-nombre">' + parada.nombre + '</h3>' +
    '<p class="parada-desc">' + parada.descripcion + '</p>' +

    '<div class="panel-bloque">' +
      '<p class="panel-etiqueta">⭐ Lo que dicen los viajeros</p>' +
      estrellasHtml(promedioEstrellas(parada)) +
      '<span class="estrellas-voto">(' + numeroVotos(parada) + ' votos)</span>' +
    '</div>' +

    '<div class="panel-bloque">' +
      '<p class="panel-etiqueta">🎁 Tus recuerdos aquí</p>' +
      '<div class="miniaturas" id="miniaturas"></div>' +
    '</div>' +

    '<div class="panel-bloque">' +
      '<p class="panel-etiqueta">Califica esta parada</p>' +
      '<div id="widget-estrellas"></div>' +
    '</div>' +

    '<div class="panel-botones">' +
      '<button class="btn btn-dorado" data-accion="foto">📸 Foto</button>' +
      '<button class="btn btn-rojo" data-accion="video">🎬 Video</button>' +
      '<button class="btn btn-verde" id="btn-siguiente">' +
        (esUltima ? '🎁 Finalizar viaje' : '➡️ Siguiente parada') +
      '</button>' +
    '</div>';

  /* Widget de estrellas (al votar, el panel se refresca) */
  panel.querySelector('#widget-estrellas').appendChild(
    crearWidgetEstrellas(parada, () => renderPanelParada())
  );

  /* Miniaturas de los recuerdos de esta parada */
  const minis = panel.querySelector('#miniaturas');
  const recuerdos = estado.medias.filter((m) => m.paradaId === parada.id);
  if (!recuerdos.length) {
    minis.innerHTML = '<p class="vacio">Aún no hay recuerdos aquí…</p>';
  }
  recuerdos.forEach((media) => {
    const mini = document.createElement('div');
    mini.className = 'miniatura';
    mini.innerHTML =
      media.tipo === 'foto'
        ? '<img src="' + media.url + '" loading="lazy" alt="Recuerdo en ' + parada.nombre + '">'
        : '<video src="' + media.url + '" muted playsinline preload="metadata"></video><span class="miniatura-tipo">🎬</span>';
    mini.addEventListener('click', () => abrirLightbox(media));
    minis.appendChild(mini);
  });

  /* Botones de acción */
  panel.querySelector('#btn-siguiente').addEventListener('click', siguienteParada);
  panel.querySelectorAll('[data-accion]').forEach((boton) => {
    boton.addEventListener('click', () => abrirModalCaptura(boton.dataset.accion));
  });

  /* Entrada animada del contenido del panel */
  anime({
    targets: panel.children,
    opacity: [0, 1],
    translateY: [14, 0],
    delay: anime.stagger(60),
    duration: 400,
    easing: 'easeOutQuad',
  });
}

function siguienteParada() {
  const total = estado.plan.paradas.length;

  if (estado.paradaActual < total - 1) {
    estado.paradaActual++;

    /* Mientras viaja, mostramos aviso en el panel */
    $('#panel-viaje').innerHTML =
      '<p class="parada-paso">✈️ En camino…</p>' +
      '<h3 class="parada-nombre">Santa está acelerando 🛷</h3>' +
      '<p class="parada-desc">Viajando a la siguiente parada. ¡Mira al muñeco saltar!</p>';

    escena.resaltarParada(estado.paradaActual);
    escena.moverAParada(estado.paradaActual, renderPanelParada);
  } else {
    finalizarViaje();
  }
}

/* ══════════════════ Pantalla 4: el álbum ════════════════════ */
function finalizarViaje() {
  const resumen = renderizarAlbum(estado, $('#album-contenido'), abrirLightbox);

  $('#album-resumen').textContent =
    resumen.totalMedias + ' recuerdos • ' +
    resumen.paradasCalificadas + ' de ' + estado.plan.paradas.length +
    ' paradas calificadas';

  irAPantalla('album');

  anime({
    targets: '.album-parada',
    opacity: [0, 1],
    translateY: [30, 0],
    delay: anime.stagger(150),
    duration: 550,
    easing: 'easeOutQuad',
  });
}

$('#btn-descargar').addEventListener('click', async () => {
  if (!estado.medias.length) {
    toast('Tu álbum está vacío: toma alguna foto o video 📸');
    return;
  }
  toast('Preparando tu álbum… 📦');
  const resultado = await descargarAlbum(estado);
  if (resultado.ok) toast('¡Álbum descargado! 🎁');
});

$('#btn-compartir').addEventListener('click', async () => {
  const resultado = await compartirAlbum(estado);
  toast(resultado.ok ? '¡Compartido! 📤' : resultado.mensaje);
});

/* ══════════════════ Modal de captura (foto/video) ══════════ */
const videoCamara = $('#camara-video');

async function abrirModalCaptura(tipo) {
  estado.tipoCaptura = tipo;
  estado.grabando = false;

  const modal = $('#modal-captura');
  modal.classList.remove('oculto');
  anime({
    targets: '#modal-captura .modal-caja',
    scale: [0.9, 1],
    opacity: [0, 1],
    duration: 300,
    easing: 'easeOutQuad',
  });

  const botonAccion = $('#btn-capturar-accion');
  botonAccion.disabled = true;
  botonAccion.textContent = tipo === 'foto' ? '📸 Tomar foto' : '🔴 Grabar video';
  $('#captura-estado').textContent = 'Pidiendo permiso de cámara…';

  try {
    await captura.abrirCamara(videoCamara);
    $('#captura-estado').textContent =
      tipo === 'foto' ? '¡Sonríe! Presiona el botón 📸' : 'Presiona grabar cuando quieras 🎬';
    botonAccion.disabled = false;
  } catch (error) {
    $('#captura-estado').innerHTML =
      'No pudimos usar tu cámara.<br>Revisa los permisos del navegador y abre la página ' +
      'por <b>http://localhost</b> o <b>HTTPS</b>.';
    botonAccion.textContent = '❌ Reintentar';
    botonAccion.disabled = false;
    botonAccion.dataset.reintentar = '1';
  }
}

$('#btn-capturar-accion').addEventListener('click', async () => {
  const botonAccion = $('#btn-capturar-accion');

  /* ¿Venimos de un error? Reintentar abrir la cámara */
  if (botonAccion.dataset.reintentar) {
    delete botonAccion.dataset.reintentar;
    abrirModalCaptura(estado.tipoCaptura);
    return;
  }

  const paradaId = estado.plan.paradas[estado.paradaActual].id;

  if (estado.tipoCaptura === 'foto') {
    const url = captura.capturarFoto(videoCamara);
    estado.medias.push({ paradaId, tipo: 'foto', url });
    toast('¡Foto guardada! 📸');
    renderPanelParada();
  } else if (!estado.grabando) {
    captura.comenzarGrabacion(() => {
      estado.grabando = true;
      botonAccion.textContent = '⏹ Detener';
      $('#captura-estado').textContent = 'Grabando… 🎬 Presiona detener para terminar.';
    });
  } else {
    const blob = await captura.terminarGrabacion();
    estado.grabando = false;
    botonAccion.textContent = '🔴 Grabar otro';
    $('#captura-estado').textContent = '¡Video listo! 🎬';

    if (blob && blob.size) {
      const url = URL.createObjectURL(blob);
      estado.medias.push({ paradaId, tipo: 'video', url, blob });
      toast('¡Video guardado! 🎬');
      renderPanelParada();
    } else {
      toast('El video quedó vacío 😅 intenta de nuevo');
    }
  }
});

$('#btn-capturar-cerrar').addEventListener('click', async () => {
  /* Si estaba grabando, guardamos ese video antes de cerrar */
  if (estado.grabando) {
    const blob = await captura.terminarGrabacion();
    estado.grabando = false;
    if (blob && blob.size) {
      const paradaId = estado.plan.paradas[estado.paradaActual].id;
      const url = URL.createObjectURL(blob);
      estado.medias.push({ paradaId, tipo: 'video', url, blob });
      toast('Video guardado 🎬');
      renderPanelParada();
    }
  }

  captura.cerrarCamara();
  $('#modal-captura').classList.add('oculto');
});

/* Cerrar el modal si tocan el fondo oscuro */
$('#modal-captura').addEventListener('click', (evento) => {
  if (evento.target === $('#modal-captura')) {
    $('#btn-capturar-cerrar').click();
  }
});

/* ══════════════════ Lightbox (ver recuerdos en grande) ══════ */
function abrirLightbox(media) {
  const caja = $('#lightbox-contenido');
  caja.innerHTML =
    media.tipo === 'foto'
      ? '<img src="' + media.url + '" loading="lazy" alt="Recuerdo del viaje">'
      : '<video src="' + media.url + '" controls autoplay playsinline></video>';

  const lightbox = $('#lightbox');
  lightbox.classList.remove('oculto');
  anime({
    targets: '#lightbox .lightbox-caja',
    scale: [0.85, 1],
    opacity: [0, 1],
    duration: 350,
    easing: 'easeOutQuad',
  });
}

function cerrarLightbox() {
  $('#lightbox-contenido').innerHTML = ''; // detiene el video
  $('#lightbox').classList.add('oculto');
}

$('#lightbox-cerrar').addEventListener('click', cerrarLightbox);
$('#lightbox').addEventListener('click', (evento) => {
  if (evento.target === $('#lightbox')) cerrarLightbox();
});

/* ══════════════════ Toast (avisos flotantes) ════════════════ */
function toast(mensaje) {
  const aviso = $('#toast');
  aviso.textContent = mensaje;
  anime.remove(aviso);
  anime({
    targets: aviso,
    opacity: [0, 1],
    translateY: [20, 0],
    duration: 300,
    easing: 'easeOutQuad',
    complete: () => {
      setTimeout(() => {
        anime({ targets: aviso, opacity: 0, translateY: 10, duration: 400 });
      }, 2200);
    },
  });
}

/* ══════════════════ Arranque de la aplicación ═══════════════ */
crearNieveUI();
renderCategorias();

anime({
  targets: '.hero-titulo',
  opacity: [0, 1],
  translateY: [-20, 0],
  duration: 900,
  easing: 'easeOutQuad',
});
anime({
  targets: '.hero-sub',
  opacity: [0, 1],
  translateY: [10, 0],
  duration: 900,
  delay: 250,
  easing: 'easeOutQuad',
});
