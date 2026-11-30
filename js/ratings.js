/* ═══════════════════════════════════════════════════════════
   ratings.js — Calificación por estrellas ⭐
   Reglas del concepto:
     1. Solo estrellas, sin comentarios (para no perder tiempo).
     2. Los votos se guardan en localStorage (persisten aunque
        recargues la página; en un prototipo real con backend
        aquí iría una petición a un servidor).
     3. El promedio que ven los usuarios mezcla las valoraciones
        "ficticias" de otros viajeros (data.js) con tu voto.
   ═══════════════════════════════════════════════════════════ */

const CLAVE = 'naviviajes:votos';

/* Lee todos los votos guardados. Devuelve un objeto {paradaId: estrellas} */
function leerVotos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {};
  } catch {
    return {}; // si localStorage está dañado, empezamos de cero
  }
}

function escribirVotos(votos) {
  localStorage.setItem(CLAVE, JSON.stringify(votos));
}

/* ¿El usuario ya calificó esta parada? Devuelve 1-5 o null */
export function obtenerVoto(paradaId) {
  return leerVotos()[paradaId] ?? null;
}

/* Guarda (o reemplaza) el voto del usuario para una parada */
export function registrarVoto(paradaId, estrellas) {
  const votos = leerVotos();
  votos[paradaId] = estrellas;
  escribirVotos(votos);
}

/* Cuántos votos "ve" el público: los ficticios + el tuyo (si votaste) */
export function numeroVotos(parada) {
  return parada.votosBase + (obtenerVoto(parada.id) != null ? 1 : 0);
}

/* Promedio de estrellas que ven los demás usuarios */
export function promedioEstrellas(parada) {
  const sumaBase = parada.estrellasBase * parada.votosBase;
  const votoUsuario = obtenerVoto(parada.id);
  if (votoUsuario != null) {
    return (sumaBase + votoUsuario) / (parada.votosBase + 1);
  }
  return sumaBase / parada.votosBase;
}

/* HTML de 5 estrellas (solo lectura, para mostrar un promedio) */
export function estrellasHtml(promedio) {
  const llenas = Math.round(promedio);
  let html = '<span class="estrellas" title="' + promedio.toFixed(1) + ' estrellas">';
  for (let i = 1; i <= 5; i++) {
    html += '<span class="estrella ' + (i <= llenas ? 'activa' : '') + '">★</span>';
  }
  return html + '</span>';
}

/* Widget interactivo de 5 estrellas para calificar una parada.
   Devuelve un elemento HTML listo para insertar en el panel. */
export function crearWidgetEstrellas(parada, alVotar) {
  const contenedor = document.createElement('div');
  contenedor.className = 'widget-estrellas';

  const votoGuardado = obtenerVoto(parada.id);

  for (let i = 1; i <= 5; i++) {
    const boton = document.createElement('button');
    boton.className = 'estrella ' + (votoGuardado != null && i <= votoGuardado ? 'activa' : '');
    boton.textContent = '★';
    boton.dataset.valor = i;
    boton.title = i + ' estrella' + (i > 1 ? 's' : '');
    boton.addEventListener('click', () => {
      registrarVoto(parada.id, i);
      // repintamos las estrellas del widget según el voto
      contenedor.querySelectorAll('.estrella').forEach((e) => {
        e.classList.toggle('activa', Number(e.dataset.valor) <= i);
      });
      // pequeña animación de agradecimiento (anime.js)
      anime({
        targets: boton,
        scale: [1.7, 1],
        duration: 450,
        easing: 'easeOutElastic(1, .6)',
      });
      if (alVotar) alVotar(i);
    });
    contenedor.appendChild(boton);
  }

  if (votoGuardado != null) {
    const nota = document.createElement('span');
    nota.className = 'estrellas-voto';
    nota.textContent = '¡Gracias por calificar! 🎄';
    contenedor.appendChild(nota);
  }

  return contenedor;
}
