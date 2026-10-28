/*
 * ─────────────────────────────────────────────────────────────
 *  CONTENIDO DEL PORTFOLIO
 *  Este es el único archivo que necesitas editar.
 *  Todo lo marcado con "TODO" es un ejemplo: cámbialo por lo tuyo.
 * ─────────────────────────────────────────────────────────────
 */
const PORTFOLIO = {
  name: "Alfonso Caballero.", // TODO (aparece también en la placa del edificio)
  initials: "AC",
  role: "Desarrollador de Software",
  tagline:
    "Construyo aplicaciones, las despliego y analizo los datos que generan. " +
    "Formación en DAM, DevOps y Data, y actualmente estudiando Ingeniería del Software.",
  location: "España", // TODO: ciudad
  // Presentación de la calle (abajo, junto a Sobre mí) y de "Lo esencial": una frase que te resuma
  // y una línea con tu formación
  headline: "Construyo aplicaciones, las despliego y analizo los datos que generan.", // TODO
  summary: "DAM · DevOps · Data — estudiando Ingeniería del Software", // TODO

  email: "alfonso@caballeroalvarez.com",
  links: {
    github: "https://github.com/tu-usuario", // TODO
    linkedin: "https://www.linkedin.com/in/tu-usuario", // TODO
    cv: "assets/cv.pdf", // TODO: añade tu CV en assets/cv.pdf
  },

  about: [
    "Soy desarrollador con una formación que cubre todo el ciclo de vida del software: " +
      "desde programar la aplicación hasta automatizar su despliegue y sacar valor de sus datos.",
    "Empecé con el ciclo de Desarrollo de Aplicaciones Multiplataforma (DAM), lo amplié con " +
      "formación específica en DevOps y en Data Science, Analytics & Engineering, y ahora curso " +
      "Ingeniería del Software para consolidar la base teórica: arquitectura, calidad y gestión de proyectos.",
    "Me interesan los equipos donde pueda aportar en varias capas del producto y seguir aprendiendo.", // TODO: personaliza
  ],

  // Tres áreas que resumen tu perfil (aparecen en "Sobre mí")
  focus: [
    {
      area: "dev",
      title: "Desarrollo",
      text: "Aplicaciones multiplataforma, backend y bases de datos con código limpio y mantenible.",
    },
    {
      area: "devops",
      title: "DevOps",
      text: "Contenedores, pipelines CI/CD e infraestructura como código para entregar rápido y con fiabilidad.",
    },
    {
      area: "data",
      title: "Datos",
      text: "Pipelines ETL, análisis exploratorio, visualización y modelos de machine learning.",
    },
  ],

  // Más reciente primero. Cada estudio es una ventana bajo la planta de Formación; area
  // ("dev" | "devops" | "data") le da su color
  education: [
    {
      title: "Grado en Ingeniería del Software",
      area: "dev",
      center: "Universidad", // TODO
      period: "2025 – Actualidad", // TODO
      current: true,
      text: "Arquitectura del software, ingeniería de requisitos, calidad, testing y gestión de proyectos.",
    },
    {
      title: "Curso de Data Science, Analytics & Engineering",
      area: "data",
      center: "Centro de formación", // TODO
      period: "2024", // TODO
      text: "Python para análisis de datos, SQL, ETL, visualización, machine learning y fundamentos de ingeniería de datos.",
    },
    {
      title: "Curso de DevOps",
      area: "devops",
      center: "Centro de formación", // TODO
      period: "2024", // TODO
      text: "Linux, Docker, Kubernetes, CI/CD, infraestructura como código y despliegue en la nube.",
    },
    {
      title: "CFGS Desarrollo de Aplicaciones Multiplataforma (DAM)",
      area: "dev",
      center: "Instituto", // TODO
      period: "2021 – 2023", // TODO
      text: "Programación orientada a objetos, desarrollo móvil, interfaces, bases de datos y acceso a datos.",
    },
  ],

  // Cada área es una ventana bajo la planta de Habilidades.
  // TODO: deja solo las tecnologías que de verdad sepas defender en una entrevista
  skills: [
    {
      area: "dev",
      title: "Desarrollo",
      items: ["Java", "Kotlin", "Python", "Android", "Spring Boot", "SQL", "Git", "JavaScript"],
    },
    {
      area: "devops",
      title: "DevOps & Cloud",
      items: ["Linux", "Bash", "Docker", "Kubernetes", "GitHub Actions", "Jenkins", "Terraform", "AWS"],
    },
    {
      area: "data",
      title: "Datos",
      items: ["Pandas", "NumPy", "scikit-learn", "Power BI", "PostgreSQL", "Apache Airflow", "Spark", "Jupyter"],
    },
  ],

  /*
   * PROYECTOS — se ven en la sala de Proyectos, en este orden. En el edificio
   *        no tienen ventana propia: el cuerpo de Proyectos tiene una sola luz.
   * featured: true en los que más te avalen (salen en "Lo esencial"; si no
   *        marcas ninguno, salen los tres primeros)
   * repo / demo: deja "" si no aplica.
   */
  projects: [
    {
      title: "Aletheia",
      text: "Los datos oficiales del INE sobre población, empleo, coste de la vida, vivienda, y seguridad y justicia, comparados con el resto de la UE con los de Eurostat, explicados con claridad y siempre con su fuente. Un pipeline en Python descarga y normaliza 101 tablas (más de 4 millones de datos) en DuckDB; la web en Next.js tiene páginas por tema y un explorador para filtrar, comparar y descargar cualquier tabla.",
      tags: ["Python", "DuckDB", "Next.js", "TypeScript", "Datos abiertos", "Eurostat"],
      repo: "", // TODO: enlace cuando el repositorio esté en GitHub
      demo: "", // TODO: enlace cuando la web esté publicada
    },
  ],
};
