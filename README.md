# Portfolio

Portfolio profesional con forma de edificio. Al hacer scroll, la cámara baja por la fachada. Cada lugar de color (ventanas, plantas y la puerta del vestíbulo) lleva a una sección o proyecto con un zoom "a través de la ventana". HTML, CSS, SVG y JavaScript sin dependencias, con contenedor Docker y despliegue automático en GitHub Pages.

Cada sala tiene su propio enlace (`#sobre-mi`, `#formacion`, `#habilidades`, `#proyectos`, `#contacto`, `#proyecto-<nombre>`), y el botón Atrás del navegador vuelve al edificio.

## Diseños

| Diseño | Ruta | Estilo |
| --- | --- | --- |
| **Minimal** (activo) | `index.html` | Blanco liminal, edificio cúbico, lluvia y charcos negros, color solo en lo clicable |
| Neón | `designs/neon/` | Nueva York de noche, Art Déco, neón cian y magenta |

Los dos diseños leen el mismo `js/data.js`. Para cambiar el activo, intercambia los archivos de la raíz (`index.html`, `css/`, `js/building.js`, `js/main.js`) con los de su carpeta.

## Estructura

```
├── index.html              # Diseño activo (minimal)
├── css/styles.css          # Estilos del diseño activo
├── js/data.js              # ← TODO EL CONTENIDO: edita solo este archivo
├── js/building.js          # Edificio y paisaje generados en SVG
├── js/main.js              # Cámara, salas e interacción
├── designs/neon/           # Diseño neón guardado (funciona tal cual)
├── assets/                 # Favicon y tu CV (cv.pdf)
├── Dockerfile, nginx.conf  # Imagen de producción con nginx
└── .github/workflows/      # CI/CD: build, smoke test y deploy a Pages
```

## Personalizar

1. Abre `js/data.js` y reemplaza todo lo marcado con `TODO` (nombre, email, enlaces, centros, fechas).
2. Sustituye los **proyectos de ejemplo** por proyectos tuyos reales con enlace al repositorio. El campo `floor` (4–53) decide en qué planta aparece su ventana.
3. Deja en `skills` solo tecnologías que puedas defender en una entrevista.
4. Copia tu CV en `assets/cv.pdf`.

## Ver en local

Abre `index.html` directamente en el navegador, o con Docker:

```bash
docker build -t portfolio .
docker run --rm -p 8080:80 portfolio
# http://localhost:8080
```

## Publicar en GitHub Pages

```bash
git init
git add .
git commit -m "Portfolio inicial"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/TU-USUARIO.github.io.git
git push -u origin main
```

En GitHub: **Settings → Pages → Source: GitHub Actions**. Cada push a `main` construye la imagen, la prueba y publica la web.
Si nombras el repo `TU-USUARIO.github.io`, la URL será `https://TU-USUARIO.github.io`.
