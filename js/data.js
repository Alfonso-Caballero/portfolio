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
   * PROYECTOS — cada uno es una ventana bajo la planta de Proyectos (las
   *        plantas se reparten solas, en este orden).
   * area:  "dev" | "devops" | "data" (el color de su ventana)
   * featured: true en los que más te avalen (salen en "Lo esencial"; si no
   *        marcas ninguno, salen los tres primeros)
   * repo / demo: deja "" si no aplica.
   * TODO: sustituye estos ejemplos por proyectos reales.
   */
  projects: [
    {
      title: "App de gestión de tareas (Android)",
      area: "dev",
      text: "Aplicación Android con Kotlin, arquitectura MVVM, base de datos local con Room y sincronización con API REST.",
      tags: ["Kotlin", "MVVM", "Room", "REST"],
      repo: "https://github.com/tu-usuario/proyecto", // TODO
      demo: "",
    },
    {
      title: "API REST con Spring Boot",
      area: "dev",
      text: "Backend con autenticación JWT, PostgreSQL, tests de integración y documentación OpenAPI.",
      tags: ["Java", "Spring Boot", "PostgreSQL", "JUnit"],
      repo: "https://github.com/tu-usuario/proyecto", // TODO
      demo: "",
    },
    {
      title: "Pipeline CI/CD con despliegue en Kubernetes",
      area: "devops",
      text: "Build, tests y análisis estático en cada push; imagen Docker publicada y desplegada automáticamente en un clúster.",
      tags: ["GitHub Actions", "Docker", "Kubernetes", "Helm"],
      repo: "https://github.com/tu-usuario/proyecto", // TODO
      demo: "",
    },
    {
      title: "Infraestructura en AWS con Terraform",
      area: "devops",
      text: "VPC, instancias EC2 y base de datos RDS definidas como código, con entornos separados para dev y prod.",
      tags: ["Terraform", "AWS", "IaC"],
      repo: "https://github.com/tu-usuario/proyecto", // TODO
      demo: "",
    },
    {
      title: "Pipeline ETL y dashboard de ventas",
      area: "data",
      text: "Extracción de datos de varias fuentes, limpieza con Pandas, carga en PostgreSQL y dashboard en Power BI.",
      tags: ["Python", "Pandas", "Airflow", "Power BI"],
      repo: "https://github.com/tu-usuario/proyecto", // TODO
      demo: "",
    },
    {
      title: "Modelo de predicción de abandono",
      area: "data",
      text: "Análisis exploratorio y modelo de clasificación con scikit-learn, con explicación de las variables más influyentes.",
      tags: ["Python", "scikit-learn", "Jupyter"],
      repo: "https://github.com/tu-usuario/proyecto", // TODO
      demo: "",
    },
  ],
};
