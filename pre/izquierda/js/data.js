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
  site: "https://alfonsocaballero.com/", // la dirección pública (para compartir y para los buscadores)
  role: "Desarrollador de producto",
  // Disponibilidad: la frase que acompaña al contacto. Cámbiala cuando sepas qué buscas
  availability: "Abierto a propuestas, de empleo o de proyecto. Si crees que puedo encajar, escríbeme.",
  tagline: "Diseño y construyo productos digitales completos, de la idea al servidor.",
  location: "Madrid",
  // Presentación de la calle (abajo, junto a Sobre mí) y de "Lo esencial": una frase que te resuma
  // y una línea con lo que haces
  headline: "Diseño y construyo productos digitales completos, de la idea al servidor.",
  summary: "Diseño · Desarrollo · Datos — estudiando Ingeniería del Software",

  // Rótulo de cada parada del ascensor: una línea con lo que hay tras las luces de esa sección
  stops: {
    proyectos: "Lookesp: las estadísticas oficiales de España y un asistente que comprueba cada cifra.",
    habilidades: "Diseño, desarrollo y datos: lo que hace falta para llevar un producto de principio a fin.",
    formacion: "Ingeniería del Software, DevOps & Cloud, Data Science y DAM.",
  },

  email: "alfonso@caballeroalvarez.com",
  // Deja "" lo que no tengas todavía: el enlace no se muestra
  links: {
    github: "https://github.com/Alfonso-Caballero",
    linkedin: "https://www.linkedin.com/in/alfonso-caballero-alvarez",
    cv: "../../assets/cv.pdf",
  },

  about: [
    "Me gusta construir productos enteros: entender el problema, diseñar la interfaz, programarla y dejarla funcionando para gente de verdad.",
    "Tengo más de tres años de experiencia desarrollando aplicaciones y automatizando procesos con datos, sobre todo con Python y JavaScript. " +
      "A la vez curso el Grado en Ingeniería del Software, con mención en Ingeniería de Datos, después de formarme en desarrollo de aplicaciones, Data Science y DevOps.",
    "Lookesp es el mejor ejemplo: una web con las estadísticas oficiales de España y un asistente que comprueba cada cifra, " +
      "pensada, diseñada, programada y publicada por mí.",
  ],

  // Tres áreas que resumen tu perfil (aparecen en "Sobre mí")
  focus: [
    {
      area: "diseno",
      title: "Diseño",
      text: "Interfaces claras y cuidadas, también en el móvil: tipografía, gráficos y cada estado de la pantalla.",
    },
    {
      area: "dev",
      title: "Desarrollo",
      text: "Del navegador al servidor: aplicaciones web completas, con pruebas y pensadas para mantenerse.",
    },
    {
      area: "data",
      title: "Datos",
      text: "Datos fiables de principio a fin: descargarlos, comprobarlos y publicarlos cada día, y una IA encima que responde solo con ellos.",
    },
  ],

  // Más reciente primero. Cada estudio es una ventana bajo la planta de Formación; area
  // ("diseno" | "dev" | "data") le da su color
  education: [
    {
      title: "Grado en Ingeniería del Software",
      area: "dev",
      center: "U-tad · Universidad Camilo José Cela",
      period: "2024 – 2028",
      current: true,
      text: "Mención en Ingeniería de Datos. Arquitectura del software, ingeniería de requisitos, calidad, testing y gestión de proyectos.",
    },
    {
      title: "Programa Avanzado en DevOps & Cloud",
      area: "data",
      center: "Universidad Internacional de La Rioja (UNIR)",
      period: "2024",
      text: "Linux, Docker, Kubernetes, CI/CD, infraestructura como código y despliegue en la nube.",
    },
    {
      title: "Data Science, Data Analytics y Data Engineering",
      area: "data",
      center: "The Bridge",
      period: "2023",
      text: "Python para análisis de datos, SQL, ETL, visualización, machine learning y fundamentos de ingeniería de datos.",
    },
    {
      title: "CFGS Desarrollo de Aplicaciones Multiplataforma (DAM)",
      area: "dev",
      center: "CES, Escuela Superior de Imagen y Sonido",
      period: "2021 – 2023",
      text: "Programación orientada a objetos, desarrollo móvil, interfaces, bases de datos y acceso a datos.",
    },
  ],

  // Certificaciones (al final de Formación y en "Lo esencial")
  certs: [
    { title: "Microsoft Certified: Azure Fundamentals", center: "Microsoft" },
    { title: "C1 Advanced (inglés)", center: "Cambridge" },
  ],

  // Experiencia laboral, más reciente primero (aparece en "Sobre mí" y en "Lo esencial")
  experience: [
    {
      title: "Desarrollador de aplicaciones",
      center: "Getronics",
      period: "2023 – 2026",
      text: "Herramientas internas para trabajar con datos: aplicaciones web con Streamlit, web scraping con Selenium, automatización de procesos con Python y SQL, y flujos de trabajo en Google Workspace con Apps Script.",
    },
    {
      title: "Desarrollador en prácticas",
      center: "Aiuken Cybersecurity",
      period: "2023",
      text: "Extracción, limpieza y validación de datos con Python, a partir de archivos Excel y APIs externas.",
    },
  ],

  // Cada área es una ventana bajo la planta de Habilidades. Solo lo que se puede enseñar en un
  // proyecto o defender en una entrevista
  skillsLead: "Tres áreas que se complementan: diseñar, construir y poner en marcha.",
  skills: [
    {
      area: "diseno",
      title: "Diseño de producto",
      items: ["Diseño de interfaces", "Visualización de datos", "HTML y CSS", "SVG y animación", "Diseño para móvil", "Accesibilidad"],
    },
    {
      area: "dev",
      title: "Desarrollo",
      items: ["TypeScript", "JavaScript", "React", "Next.js", "Python", "FastAPI", "SQL"],
    },
    {
      area: "data",
      title: "Datos, IA y despliegue",
      items: ["Pipelines de datos", "Web scraping", "Automatización de procesos", "Integración de modelos de IA", "DuckDB", "Docker", "Linux"],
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
      cover: { src: "../../assets/lookesp/portada.webp", alt: "Portada de Lookesp: «Pregunta a los datos, o comprueba un titular»" },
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
          img: { src: "../../assets/lookesp/tema.webp", alt: "Página del tema Empleo, con sus cifras clave" },
        },
        {
          title: "Cada tabla, con su gráfico interactivo",
          text: "Las 224 tablas se pueden recorrer enteras: filtrar por cualquier campo, comparar territorios o años, descargar justo lo que se ve y compartir la selección con un enlace. Cada una explica en lenguaje claro qué mide y cómo leerla.",
          img: { src: "../../assets/lookesp/tabla.webp", alt: "Explorador de una tabla: filtros a la izquierda y gráfico a la derecha", altMovil: "Explorador de una tabla en el móvil: qué mide, su fuente y el gráfico de la serie" },
        },
        {
          title: "Un asistente que no responde de memoria",
          text: "Solo puede consultar esas tablas. Cruza las que hagan falta y hace las cuentas; después, el servidor busca cada cifra de la respuesta en la tabla de la que sale, antes de enseñarla. Si el dato no está, contesta «Sin datos para responder».",
          img: { src: "../../assets/lookesp/asistente.webp", alt: "Respuesta del asistente a un titular, con su veredicto y las cifras enlazadas a su tabla" },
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
