# 🎄 NaviViajes — Viajes navideños imposibles

Prototipo web con temática navideña: una agencia de viajes que ofrece planes para
**parejas**, **solteros** y **familias**, con recorrido 3D, fotos, videos,
calificación por estrellas y un álbum interactivo descargable.

🔗 **Ver en GitHub Pages:** https://mab5418.github.io/naviviajes/

## ✨ Funcionalidades

- **Catálogo**: 6 planes de viaje locos divididos en 3 categorías.
- **Recorrido 3D**: un muñeco de nieve viajero camina y salta entre las paradas
  de tu plan (Three.js + anime.js), con la cámara siguiéndolo.
- **Fotos y videos**: usa la cámara de tu dispositivo en cada parada
  (`getUserMedia` + `canvas` para fotos, `MediaRecorder` para videos).
- **Calificación solo con estrellas ⭐**: sin comentarios, para no perder tiempo.
  El promedio mezcla las valoraciones ficticias "de otros viajeros" con tu voto
  (guardado en `localStorage`).
- **Álbum interactivo**: al terminar el viaje se juntan todos tus recuerdos.
  Puedes **descargarlo como .zip** (con un `album.html` que funciona offline)
  o **compartirlo** con la Web Share API (Instagram/Facebook en móvil).

## 🗂️ Estructura del proyecto

```
index.html        → las 4 pantallas (inicio, planes, viaje, álbum) + modales
css/styles.css    → diseño navideño oscuro y responsive (Grid + Flexbox)
js/data.js        → catálogo: categorías, planes y paradas (datos ficticios)
js/ratings.js     → estrellas: votos en localStorage y widgets de calificación
js/scene3d.js     → escena 3D: nieve, árboles, ruta, marcadores y muñeco
js/capture.js     → cámara: fotos con canvas y videos con MediaRecorder
js/album.js       → álbum: render, descarga .zip (JSZip) y Web Share API
js/app.js         → integración: navegación, estado del viaje y eventos
```

## ▶️ Cómo ejecutarlo localmente

La cámara del navegador **solo funciona en contextos seguros** (`http://localhost`
o HTTPS), así que no abras el archivo con doble clic. En PowerShell, dentro de la
carpeta del proyecto:

```powershell
npx --yes http-server -p 8000
# o bien: python -m http.server 8000
```

Luego abre **http://localhost:8000** en tu navegador.

## 🛠️ Tecnologías

| Tecnología | Para qué la usamos |
|---|---|
| HTML5 + CSS3 | Estructura semántica y diseño responsive |
| JavaScript (ES Modules) | Toda la lógica del prototipo |
| [Three.js](https://threejs.org) | Escena 3D y el muñeco viajero |
| [anime.js](https://animejs.com) | Animaciones de UI y del mundo 3D |
| [JSZip](https://stuk.github.io/jszip) | Descarga del álbum como .zip |
| Web Share API, getUserMedia, MediaRecorder | APIs nativas del navegador |

## 🌲 Flujo de Git usado en este proyecto

El proyecto se construyó por fases, cada una en una **rama** que luego se
fusionó a `main` con `--no-ff` (para que el grafo muestre las ramificaciones):

| Comando | Qué hace |
|---|---|
| `git init -b main` | Crea el repositorio local con rama principal `main` |
| `git status` | Muestra el estado de los archivos (rojo/verde) |
| `git add <archivos>` | Prepara archivos para el commit (*staging*) |
| `git commit -m "mensaje"` | Guarda una versión del proyecto |
| `git log --graph --oneline` | Dibuja el grafo de commits |
| `git checkout -b <rama>` | Crea una rama nueva y te cambia a ella |
| `git checkout main` | Vuelve a la rama principal |
| `git merge --no-ff <rama>` | Fusiona la rama a main dejando rastro en el grafo |
| `git remote add origin <url>` | Conecta el repo local con GitHub |
| `git push -u origin --all` | Sube todas las ramas al remoto |
| `git branch -d <rama>` | Borra una rama ya fusionada |

Ramificaciones usadas: `feature/estructura`, `feature/catalogo-planes`,
`feature/viaje-3d`, `feature/captura-multimedia`, `feature/album-interactivo`,
`feature/app`.

Ver el grafo de formas:

- Local: `git log --graph --oneline --all`
- GitHub: pestaña **Insights → Network** del repositorio.

---

Hecho con ❤️ y espíritu navideño como prototipo educativo.
