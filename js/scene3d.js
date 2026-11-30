/* ═══════════════════════════════════════════════════════════
   scene3d.js — Escena 3D del viaje (Three.js)
   Contiene:
     - El mundo nevado (suelo, árboles, nieve cayendo, niebla)
     - La ruta dorada que une las paradas
     - Los marcadores de parada (cajas de regalo + estrella)
     - El muñeco viajero (mono de nieve con maleta)
   Todas las ANIMACIONES usan anime.js, incluso las del mundo 3D
   (anime.js puede animar cualquier objeto JavaScript, incluidos
   los vectores de Three.js).
   ═══════════════════════════════════════════════════════════ */

import * as THREE from 'three';

/* ── Estado del módulo ─────────────────────────────────────── */
let renderer = null;
let escena, camara, muneco, cuerpoMuneco;
let marcadores = [];        // [{posicion, grupo, estrella}]
let nieveGeo, nieveVel;     // copos de nieve (posiciones y velocidades)
let animPulso = null;       // animación de la estrella actual
let bucleActivo = false;

/* La cámara siempre mira al muñeco desde este desplazamiento */
const DESPLAZAMIENTO_CAMARA = new THREE.Vector3(0, 6.5, 11);

/* ═══════════════════════════════════════════════════════════
   montarViaje(canvas, paradas)
   Construye (o reconstruye) el mundo para un plan nuevo.
   ═══════════════════════════════════════════════════════════ */
export function montarViaje(canvas, paradas) {
  // El renderer se crea UNA sola vez y se reutiliza en cada viaje
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    window.addEventListener('resize', alRedimensionar);
  }

  const ancho = canvas.clientWidth || 600;
  const alto = canvas.clientHeight || 400;
  renderer.setSize(ancho, alto, false);

  escena = new THREE.Scene();
  escena.background = new THREE.Color(0x0a1a2f);
  escena.fog = new THREE.Fog(0x0a1a2f, 20, 60); // niebla de invierno

  camara = new THREE.PerspectiveCamera(55, ancho / alto, 0.1, 120);
  camara.position.set(0, 7, 15);

  /* Luces: ambiente frío + "sol" cálido + luces festivas roja/azul */
  escena.add(new THREE.HemisphereLight(0xbfd9ff, 0x0a1a2f, 1.1));
  const sol = new THREE.DirectionalLight(0xfff2d8, 2.2);
  sol.position.set(8, 14, 6);
  escena.add(sol);
  const luzFestiva = new THREE.PointLight(0xff4444, 60, 40);
  luzFestiva.position.set(-10, 6, -8);
  escena.add(luzFestiva);
  const luzFria = new THREE.PointLight(0x4488ff, 50, 40);
  luzFria.position.set(12, 5, 8);
  escena.add(luzFria);

  construirSuelo();
  construirArboles();
  construirNieve();
  construirRuta(paradas);
  construirMarcadores(paradas);

  /* El muñeco aparece en la PRIMERA parada */
  muneco = construirMuneco();
  escena.add(muneco);
  const inicio = new THREE.Vector3(paradas[0].pos.x, 0, paradas[0].pos.z);
  muneco.position.copy(inicio);
  apuntarCamara(inicio);

  if (!bucleActivo) {
    bucleActivo = true;
    requestAnimationFrame(animar);
  }
}

/* ═══════════════════════════════════════════════════════════
   moverAParada(indice, alTerminar)
   anime.js mueve al muñeco hasta la parada indicada mientras
   salta de alegría. La cámara lo sigue todo el camino.
   ═══════════════════════════════════════════════════════════ */
export function moverAParada(indice, alTerminar) {
  const destino = marcadores[indice].posicion.clone();
  const inicio = muneco.position.clone();

  /* El muñeco gira para mirar hacia donde camina */
  const direccion = destino.clone().sub(inicio);
  if (direccion.lengthSq() > 0.001) {
    muneco.rotation.y = Math.atan2(-direccion.z, direccion.x);
  }

  /* anime.js no anima al muñeco directamente: anima un objeto
     "seguidor" de 0 → 1 y en cada frame nosotros interpolamos
     la posición. Así controlamos exactamente cómo se mueve. */
  const seguidor = { t: 0 };
  anime({
    targets: seguidor,
    t: 1,
    duration: 1800,
    easing: 'easeInOutQuad',
    update: () => {
      muneco.position.lerpVectors(inicio, destino, seguidor.t);
      apuntarCamara(muneco.position);
    },
    complete: () => {
      if (typeof alTerminar === 'function') alTerminar();
    },
  });

  /* Saltitos alegres durante el trayecto (en el subgrupo cuerpo,
     para no chocar con el movimiento del grupo raíz) */
  anime.remove(cuerpoMuneco.position);
  cuerpoMuneco.position.y = 0;
  anime({
    targets: cuerpoMuneco.position,
    y: [0, 0.45, 0],        // sube y baja: keyframes
    duration: 450,
    loop: 4,
    easing: 'easeOutSine',
  });
}

/* ═══════════════════════════════════════════════════════════
   resaltarParada(indice)
   Hace pulsar la estrella de la parada actual (más grande y
   brillante). Detiene el pulso anterior.
   ═══════════════════════════════════════════════════════════ */
export function resaltarParada(indice) {
  marcadores.forEach((m, i) => {
    const estrella = m.estrella;
    if (i === indice) {
      anime.remove(estrella.scale);
      anime({
        targets: estrella.scale,
        x: 1.6, y: 1.6, z: 1.6,
        duration: 700,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    } else {
      anime.remove(estrella.scale);
      estrella.scale.set(1, 1, 1);
    }
  });
}

/* ── Construcción del mundo ────────────────────────────────── */

function construirSuelo() {
  const geometria = new THREE.CircleGeometry(45, 48);
  geometria.rotateX(-Math.PI / 2); // el círculo mira hacia arriba
  const material = new THREE.MeshStandardMaterial({
    color: 0xeaf4ff,
    roughness: 0.95,
  });
  escena.add(new THREE.Mesh(geometria, material));
}

function construirArboles() {
  const materialConifera = new THREE.MeshStandardMaterial({ color: 0x1b7f4d, roughness: 0.8 });
  const materialTronco = new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.9 });

  for (let i = 0; i < 26; i++) {
    const arbol = new THREE.Group();

    const copa = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.6, 10), materialConifera);
    copa.position.y = 1.6;

    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.6, 8), materialTronco);
    tronco.position.y = 0.3;

    arbol.add(copa, tronco);

    // posición en un anillo LEJANO (para no pisar la ruta)
    const angulo = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
    const radio = 17 + Math.random() * 13;
    arbol.position.set(Math.cos(angulo) * radio, 0, Math.sin(angulo) * radio);

    const escala = 0.7 + Math.random() * 0.7;
    arbol.scale.set(escala, escala, escala);

    escena.add(arbol);
  }
}

function construirNieve() {
  const CANTIDAD = 350;
  const posiciones = [];
  nieveVel = [];

  for (let i = 0; i < CANTIDAD; i++) {
    posiciones.push(
      (Math.random() - 0.5) * 50,   // x
      Math.random() * 22,           // y
      (Math.random() - 0.5) * 50    // z
    );
    nieveVel.push(0.02 + Math.random() * 0.04); // cada copo cae distinto
  }

  nieveGeo = new THREE.BufferGeometry();
  nieveGeo.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.12,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });

  escena.add(new THREE.Points(nieveGeo, material));
}

function construirRuta(paradas) {
  /* La ruta es una curva suave que pasa por todas las paradas */
  const puntos = paradas.map((p) => new THREE.Vector3(p.pos.x, 0.05, p.pos.z));
  const curva = new THREE.CatmullRomCurve3(puntos, false, 'catmullrom', 0.5);

  const geometria = new THREE.TubeGeometry(curva, 64, 0.18, 10, false);
  const material = new THREE.MeshStandardMaterial({
    color: 0xd4af37,              // dorado
    emissive: 0x6b5514,
    emissiveIntensity: 0.5,
    roughness: 0.4,
  });

  escena.add(new THREE.Mesh(geometria, material));
}

function construirMarcadores(paradas) {
  marcadores = [];
  const coloresRegalo = [0xe63946, 0x1b7f4d, 0x4488ff, 0xffd166];

  paradas.forEach((parada, i) => {
    const grupo = new THREE.Group();
    grupo.position.set(parada.pos.x, 0, parada.pos.z);

    // caja de regalo
    const caja = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.9, 0.9),
      new THREE.MeshStandardMaterial({
        color: coloresRegalo[i % coloresRegalo.length],
        roughness: 0.5,
      })
    );
    caja.position.y = 0.45;

    // lazo (toro horizontal sobre la caja)
    const lazo = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.07, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 })
    );
    lazo.rotation.x = Math.PI / 2;
    lazo.position.y = 1.05;

    // estrella dorada flotando arriba (se anima con anime.js)
    const estrella = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.35),
      new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0x996600,
        emissiveIntensity: 0.6,
      })
    );
    estrella.position.y = 2.2;

    grupo.add(caja, lazo, estrella);
    escena.add(grupo);

    marcadores.push({
      posicion: new THREE.Vector3(parada.pos.x, 0, parada.pos.z),
      grupo,
      estrella,
    });
  });
}

/* El muñeco viajero: un mono de nieve elegante con maleta.
   raiz = se mueve por el mundo | cuerpo = da los saltitos */
function construirMuneco() {
  const raiz = new THREE.Group();
  const cuerpo = new THREE.Group();
  raiz.add(cuerpo);

  const blanco = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.65 });
  const negro = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.5 });
  const rojo = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.5 });

  const base = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), blanco);
  base.position.y = 0.55;

  const medio = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 18), blanco);
  medio.position.y = 1.18;

  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), blanco);
  cabeza.position.y = 1.62;

  // nariz de zanahoria apuntando hacia +x (su "frente")
  const nariz = new THREE.Mesh(
    new THREE.ConeGeometry(0.06, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0xff8c42 })
  );
  nariz.rotation.z = -Math.PI / 2;
  nariz.position.set(0.3, 1.64, 0);

  const ojo1 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), negro);
  ojo1.position.set(0.24, 1.7, 0.1);
  const ojo2 = ojo1.clone();
  ojo2.position.z = -0.1;

  // sombrero de copa
  const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20), negro);
  ala.position.y = 1.86;
  const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.34, 20), rojo);
  copa.position.y = 2.03;

  // bufanda
  const bufanda = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.07, 10, 24), rojo);
  bufanda.rotation.x = Math.PI / 2;
  bufanda.position.y = 1.38;

  // maleta de viajero
  const maleta = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.55, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.8 })
  );
  maleta.position.set(0.78, 0.5, 0);

  cuerpo.add(base, medio, cabeza, nariz, ojo1, ojo2, ala, copa, bufanda, maleta);

  cuerpoMuneco = cuerpo;
  return raiz;
}

/* ── Cámara y bucle de renderizado ─────────────────────────── */

function apuntarCamara(posicionMuneco) {
  camara.position.copy(posicionMuneco).add(DESPLAZAMIENTO_CAMARA);
  camara.lookAt(posicionMuneco.x, 1, posicionMuneco.z);
}

function alRedimensionar() {
  if (!renderer) return;
  const canvas = renderer.domElement;
  const ancho = canvas.clientWidth;
  if (!ancho) return; // pantalla oculta: no pasa nada
  const alto = canvas.clientHeight;
  renderer.setSize(ancho, alto, false);
  camara.aspect = ancho / alto;
  camara.updateProjectionMatrix();
}

/* Bucle de animación: ~60 veces por segundo */
function animar() {
  if (!bucleActivo) return;
  requestAnimationFrame(animar);

  // la nieve cae: bajamos cada copo y lo devolvemos arriba
  const posiciones = nieveGeo.attributes.position;
  for (let i = 0; i < posiciones.count; i++) {
    let y = posiciones.getY(i) - nieveVel[i];
    if (y < 0) y = 22;
    posiciones.setY(i, y);
  }
  posiciones.needsUpdate = true;

  renderer.render(escena, camara);
}
