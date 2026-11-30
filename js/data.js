/* ═══════════════════════════════════════════════════════════
   data.js — Catálogo de la agencia NaviViajes
   Aquí viven los datos "ficticios": categorías, planes y paradas.
   Cada parada tiene:
     - pos: posición {x, z} en la escena 3D
     - estrellasBase / votosBase: valoración "de otros viajeros"
       (simulada, para que se vean estrellas aunque nadie haya votado)
   ═══════════════════════════════════════════════════════════ */

export const CATEGORIAS = {
  parejas: {
    titulo: 'Parejas',
    emoji: '💑',
    descripcion: 'Escapadas románticas bajo la aurora boreal y cenas en iglús de cristal.',
  },
  solteros: {
    titulo: 'Solteros',
    emoji: '🧍',
    descripcion: 'Aventuras veloces y extremas para viajeros sin miedo.',
  },
  familias: {
    titulo: 'Familias',
    emoji: '👨‍👩‍👧',
    descripcion: 'Magia en grupo: conoce el taller de Santa y las islas de dulces.',
  },
};

export const PLANES = [
  /* ─────────────── PAREJAS ─────────────── */
  {
    id: 'crucero-aurora',
    categoria: 'parejas',
    nombre: 'Crucero Aurora Boreal',
    emoji: '🚢✨',
    precio: 1500,
    duracion: '3 noches',
    descripcion: 'Navega entre icebergs mientras el cielo baila en verde. Cena para dos en cubierta y vals bajo las estrellas del norte.',
    paradas: [
      { id: 'puerto-reno', nombre: 'Puerto Reno', descripcion: 'Embarque con chocolate caliente y música en vivo junto al muelle.', pos: { x: -12, z: 4 }, estrellasBase: 4.6, votosBase: 132 },
      { id: 'fiordo-aurora', nombre: 'Fiordo de la Aurora', descripcion: 'El punto exacto donde el cielo se enciende de verde y violeta.', pos: { x: -4, z: -2 }, estrellasBase: 4.9, votosBase: 214 },
      { id: 'isla-vellon', nombre: 'Isla del Vellón', descripcion: 'Cena para dos en un iglú de cristal con vista al mar congelado.', pos: { x: 4, z: 2 }, estrellasBase: 4.4, votosBase: 87 },
      { id: 'bahia-farol', nombre: 'Bahía del Farol', descripcion: 'Vals lento bajo las estrellas del norte, con luces de faroles.', pos: { x: 12, z: -3 }, estrellasBase: 4.7, votosBase: 156 },
    ],
  },
  {
    id: 'navidad-victoriana',
    categoria: 'parejas',
    nombre: 'Navidad Victoriana',
    emoji: '🕰️❤️',
    precio: 980,
    duracion: '2 noches',
    descripcion: 'Un portal a la Navidad de 1850: farolas de gas, mercados de acebo y villancicos con corset y chistera.',
    paradas: [
      { id: 'calle-farolas', nombre: 'Calle de las Farolas', descripcion: 'Paseo empedrado entre faroles de gas y vendedores de castañas.', pos: { x: -12, z: -3 }, estrellasBase: 4.5, votosBase: 98 },
      { id: 'mercado-acebo', nombre: 'Mercado de Acebo', descripcion: 'Puestos de acebo, malvaviscos y pequeños regalos de lata.', pos: { x: -4, z: 3 }, estrellasBase: 4.3, votosBase: 76 },
      { id: 'puente-muerdago', nombre: 'Puente del Muérdago', descripcion: 'Dicen que quien se besa aquí no se separa jamás. Obvio.', pos: { x: 4, z: -1 }, estrellasBase: 4.8, votosBase: 187 },
      { id: 'plaza-villancicos', nombre: 'Plaza de los Villancicos', descripcion: 'Coros victorianos, nieve y café de especias humeante.', pos: { x: 12, z: 3 }, estrellasBase: 4.6, votosBase: 121 },
    ],
  },

  /* ─────────────── SOLTEROS ─────────────── */
  {
    id: 'trineo-express',
    categoria: 'solteros',
    nombre: 'Trineo Express',
    emoji: '🛷💨',
    precio: 24.99,
    duracion: '1 noche (¡el mundo entero!)',
    descripcion: 'El servicio de trineo más veloz del Polo Norte: da la vuelta al mundo en una noche con Papá Noel de chofer 5 estrellas.',
    paradas: [
      { id: 'estacion-norte', nombre: 'Estación Norte', descripcion: 'Check-in express: te dan la bufanda oficial y un termo.', pos: { x: -12, z: 3 }, estrellasBase: 4.2, votosBase: 245 },
      { id: 'cumbre-vientos', nombre: 'Cumbre de los Vientos', descripcion: 'Despegue vertical entre ráfagas de nieve diamantina.', pos: { x: -4, z: -3 }, estrellasBase: 4.7, votosBase: 178 },
      { id: 'cascada-hielo', nombre: 'Cascada de Hielo', descripcion: 'Maniobra prohibida: trineo en caída libre con giro doble.', pos: { x: 4, z: 3 }, estrellasBase: 4.9, votosBase: 261 },
      { id: 'ciudad-medianoche', nombre: 'Ciudad Medianoche', descripcion: 'Aterrizaje en el tejado más alto para el brindis final.', pos: { x: 12, z: -2 }, estrellasBase: 4.5, votosBase: 143 },
    ],
  },
  {
    id: 'nochebuena-extrema',
    categoria: 'solteros',
    nombre: 'Nochebuena Extrema',
    emoji: '🏂🔥',
    precio: 666,
    duracion: '1 noche',
    descripcion: 'Paquete anti-navidad para gruñones valientes: cero villancicos, cero abrazos, pura adrenalina helada.',
    paradas: [
      { id: 'pico-grinch', nombre: 'Base del Pico Grinch', descripcion: 'Escalada al refugio del gruñón más famoso del mundo.', pos: { x: -12, z: -4 }, estrellasBase: 4.1, votosBase: 64 },
      { id: 'garganta-congelada', nombre: 'Garganta Congelada', descripcion: 'Rappel sobre un cañón de hielo azul. No mires abajo.', pos: { x: -4, z: 3 }, estrellasBase: 4.6, votosBase: 92 },
      { id: 'bosque-silencio', nombre: 'Bosque Sin Villancicos', descripcion: 'La única zona del mundo 100% libre de música navideña.', pos: { x: 4, z: -1 }, estrellasBase: 4.8, votosBase: 118 },
      { id: 'mirador-solsticio', nombre: 'Mirador del Solsticio', descripcion: 'Amanecer polar con desayuno de altura y café triple.', pos: { x: 12, z: 2 }, estrellasBase: 4.4, votosBase: 71 },
    ],
  },

  /* ─────────────── FAMILIAS ─────────────── */
  {
    id: 'polo-norte-premium',
    categoria: 'familias',
    nombre: 'Polo Norte Premium',
    emoji: '🎅🏭',
    precio: 1200,
    duracion: '2 días',
    descripcion: 'El clásico definitivo: visita guiada por elfos a la fábrica de juguetes, establos de renos y casa de Santa con merienda.',
    paradas: [
      { id: 'hangar-trineos', nombre: 'Hangar de Trineos', descripcion: 'Museo de trineos históricos. Sube al Trineo Uno para la foto.', pos: { x: -12, z: 2 }, estrellasBase: 4.7, votosBase: 310 },
      { id: 'establos-renos', nombre: 'Establos de Renos', descripcion: 'Conoce a Rodolfo: acepta zanahorias pero no selfies gruñones.', pos: { x: -4, z: -3 }, estrellasBase: 4.8, votosBase: 289 },
      { id: 'taller-juguetes', nombre: 'Taller de Juguetes', descripcion: 'Línea de producción mágica: 2 millones de juguetes por hora.', pos: { x: 4, z: 3 }, estrellasBase: 4.9, votosBase: 402 },
      { id: 'casa-santa', nombre: 'Casa de Santa', descripcion: 'Merienda con galletas, carta express y foto oficial con Santa.', pos: { x: 12, z: -1 }, estrellasBase: 5.0, votosBase: 455 },
    ],
  },
  {
    id: 'islas-jengibre',
    categoria: 'familias',
    nombre: 'Islas de Jengibre',
    emoji: '🍬🏝️',
    precio: 850,
    duracion: '3 días',
    descripcion: 'Archipiélago comestible: muelles de malvavisco, lago de chocolate caliente y montañas de merengue. Trae el estómago vacío.',
    paradas: [
      { id: 'muelle-malvavisco', nombre: 'Muelle de Malvavisco', descripcion: 'Desembarque suave: el muelle es esponjoso y comestible.', pos: { x: -12, z: -2 }, estrellasBase: 4.5, votosBase: 154 },
      { id: 'lago-chocolate', nombre: 'Lago de Chocolate', descripcion: 'Balneario termal de chocolate caliente. Traje de baño: cuchara.', pos: { x: -4, z: 3 }, estrellasBase: 4.9, votosBase: 221 },
      { id: 'montana-menguante', nombre: 'Montaña Merengue', descripcion: 'Escalada con chupetín de pico. La cima se derrite al atardecer.', pos: { x: 4, z: -3 }, estrellasBase: 4.6, votosBase: 133 },
      { id: 'pueblo-galleta', nombre: 'Pueblo Galleta', descripcion: 'Casas de jengibre con ventanas de caramelo. No muerdas los muros.', pos: { x: 12, z: 2 }, estrellasBase: 4.8, votosBase: 198 },
    ],
  },
];
