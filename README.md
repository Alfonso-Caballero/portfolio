# Portfolio de Alfonso Caballero

Código de [alfonsocaballero.com](https://alfonsocaballero.com). Una página hecha a mano con HTML, CSS, SVG y JavaScript, sin framework, sin dependencias y sin paso de compilación.

## Dos versiones, un contenido

| Pantalla | Archivo | Idea |
| --- | --- | --- |
| Ordenador | `index.html` | Una torre. Al hacer scroll la cámara baja por la fachada y a cada sección se entra por su ventana. |
| Móvil | `movil.html` | La pantalla es una ventana de cristal estriado: detrás cambia la luz de cada sección y un menú de ventanas lleva de una a otra. |

En pantallas de hasta 760 px, `index.html` redirige a `movil.html`. Con `?torre` se fuerza la versión de ordenador.

Las dos leen el mismo `js/data.js`, que es el único sitio donde vive el contenido: textos, proyectos, trayectoria y contacto.

## Estructura

```
├── index.html            # Versión de ordenador
├── movil.html            # Versión móvil, con su CSS y su JS dentro
├── css/styles.css        # Estilos de la versión de ordenador
├── js/data.js            # Todo el contenido
├── js/building.js        # La torre, generada en SVG
├── js/main.js            # Cámara, salas e interacción
├── js/sound.js           # Sonido, apagado por defecto
├── scripts/estatico.mjs  # Vuelca data.js en index.html para buscadores y para quien no tiene JavaScript
├── cv/cv.html            # Origen del CV; el PDF está en assets/
├── assets/               # Fuentes, iconos, capturas y CV
├── designs/neon/         # Un diseño anterior, conservado
├── Dockerfile, nginx.conf
└── .github/workflows/    # Construye, prueba y publica en GitHub Pages
```

## Algunas decisiones

- **Sin dependencias.** No hay nada que instalar ni que actualizar, y la página pesa lo que pesa su código.
- **Funciona sin JavaScript.** `scripts/estatico.mjs` deja el contenido escrito en el HTML; el JavaScript añade la experiencia encima.
- **Rendimiento en móviles modestos.** La versión móvil se midió con la CPU frenada seis veces y mantiene el mismo ritmo de fotogramas que una página sin efectos.
- **Modo día y modo noche**, respeto a `prefers-reduced-motion` y navegación con teclado.

## En local

Sirve con abrir `index.html`, aunque es mejor con un servidor para que las rutas se comporten como en producción:

```bash
python -m http.server 8090
# http://localhost:8090
```

Con Docker, igual que en producción:

```bash
docker build -t portfolio .
docker run --rm -p 8080:80 portfolio
# http://localhost:8080
```

Después de cambiar `js/data.js`:

```bash
node scripts/estatico.mjs
```

## Publicación

Cada push a `main` regenera el contenido estático, construye la imagen, comprueba que las dos versiones responden y publica en GitHub Pages.
