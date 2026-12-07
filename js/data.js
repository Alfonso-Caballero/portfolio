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
  projectsLead: "Productos reales, publicados y en marcha.",
  projects: [
    {
      title: "Lookesp",
      text: "Las estadísticas oficiales de España, en gráficos para explorarlas, y un asistente que responde preguntas y comprueba titulares solo con esos datos.",
      tags: ["Next.js", "React", "TypeScript", "Python", "DuckDB", "SQLite", "IA", "Caddy", "Linux"],
      repo: "", // TODO: enlace si el repositorio es público
      demo: "https://lookesp.es",
      demoLabel: "lookesp.es",
      cover: { src: "assets/lookesp/portada.webp", alt: "Portada de Lookesp: «Pregunta a los datos, o comprueba un titular»" },
      // Ficha: lo que se lee de un vistazo
      meta: [
        ["Papel", "Idea, diseño y desarrollo"],
        ["Año", "2026"],
        ["Estado", "Publicado y en uso"],
      ],
      figures: [
        ["224", "tablas oficiales"],
        ["16", "organismos públicos"],
        ["11", "temas explicados"],
        ["Diaria", "actualización automática"],
      ],
      problem:
        "Cada día se oyen cifras sobre el paro, los precios o las pensiones, y casi ninguna llega con el dato que la respalda. " +
        "Los datos existen y son públicos, pero están repartidos entre 16 organismos, cada uno con su formato. " +
        "Lookesp los reúne, los explica y los usa para contrastar lo que se dice, con la fuente de cada cifra.",
      // Lo que se ve: cada parte con su captura
      parts: [
        {
          title: "Cada tema, con lo esencial",
          text: "Once temas, del empleo a las cuentas públicas. Cada uno abre con las cifras que el propio organismo destaca, sigue con sus tablas y termina con gráficos listos para mirar. Sin titulares interpretativos: qué se mide y cómo.",
          img: { src: "assets/lookesp/tema.webp", alt: "Página del tema Empleo, con sus cifras clave" },
        },
        {
          title: "Cada tabla, con su gráfico interactivo",
          text: "Las 224 tablas se pueden recorrer enteras: filtrar por cualquier campo, comparar territorios o años, descargar justo lo que se ve y compartir la selección con un enlace. Cada una explica en lenguaje claro qué mide y cómo leerla.",
          img: { src: "assets/lookesp/tabla.webp", alt: "Explorador de una tabla: filtros a la izquierda y gráfico a la derecha" },
        },
        {
          title: "Un asistente que no responde de memoria",
          text: "Solo puede consultar esas tablas. Cruza las que hagan falta y hace las cuentas; después, el servidor busca cada cifra de la respuesta en la tabla de la que sale, antes de enseñarla. Si el dato no está, contesta «Sin datos para responder».",
          img: { src: "assets/lookesp/asistente.webp", alt: "Respuesta del asistente a un titular, con su veredicto y las cifras enlazadas a su tabla" },
        },
      ],
      // Por dentro: las decisiones que no se ven
      decisions: [
        {
          title: "Datos que se revisan solos",
          text: "Un pipeline en Python descarga y normaliza las tablas en DuckDB. Antes de publicar comprueba que los totales cuadran con sus desgloses y contrasta cifras con las oficiales. Si algo falla, sigue publicada la versión anterior.",
        },
        {
          title: "Un examen antes de elegir modelo",
          text: "Un examen fijo de 59 preguntas y titulares mide cuántas acierta cada modelo de IA y cuánto cuesta. El modelo se elige con ese resultado, no con impresiones.",
        },
        {
          title: "El gasto, bajo control",
          text: "Cupo diario por cuenta, topes de gasto por día y por mes, y respuestas guardadas: la misma pregunta con los mismos datos se sirve al instante y sin coste.",
        },
        {
          title: "Cuentas sin contraseña y sin rastro",
          text: "Se entra con un enlace o un código de seis cifras que llega al correo. Solo se guardan huellas cifradas: ni contraseñas, ni direcciones IP.",
        },
        {
          title: "Hecha para compartirse",
          text: "Cada respuesta genera su propia tarjeta para redes y mensajería, con el veredicto y la cifra principal, y un enlace que abre la respuesta ya comprobada.",
        },
        {
          title: "En servidor propio",
          text: "Un servidor Linux con Caddy y systemd, tareas programadas para actualizar los datos, copias diarias y despliegue desde el repositorio.",
        },
      ],
    },
  ],
};
