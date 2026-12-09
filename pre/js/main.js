(() => {
  const P = PORTFOLIO;
  const $ = (sel) => document.querySelector(sel);
  const root = document.documentElement;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Prueba: ?vista=alzado dibuja el edificio de frente, sin perspectiva
  const VIEW = new URLSearchParams(location.search).get("vista");

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const slug = (s) =>
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Paleta neón: el color solo aparece donde se puede hacer clic. En el edificio, cada sección tiene
  // el suyo (su planta de título y su luz); dentro de las salas, cada disciplina tiene otro
  const C = {
    cyan: "#00c8ff",
    pink: "#ff2e97",
    lime: "#a8ff00",
    violet: "#7b2dff",
    orange: "#ff6a00",
    amber: "#ffb300",
    blue: "#4d6dff",
    red: "#ff3344",
  };
  const AREA = {
    diseno: { label: "Diseño", color: C.pink },
    dev: { label: "Desarrollo", color: C.cyan },
    data: { label: "Datos", color: C.lime },
  };
  const areaOf = (k) => AREA[k] || { label: k, color: C.pink };

  // Secciones, de arriba abajo. Cada cuerpo del edificio es una: la visita empieza en la calle
  // (Sobre mí, en el vestíbulo) y sube cuerpo a cuerpo hasta la corona (Contacto, con la luz roja
  // de la baliza encima). El número de cada sección sigue ese recorrido, de abajo arriba
  const SECTIONS = [
    { id: "contacto", n: "05", label: "Contacto", type: "crown", place: "Ático", color: C.red },
    { id: "proyectos", n: "04", label: "Proyectos", type: "floors", color: C.blue },
    { id: "habilidades", n: "03", label: "Habilidades", type: "floors", color: C.amber },
    { id: "formacion", n: "02", label: "Formación", type: "floors", color: C.orange },
    { id: "sobre-mi", n: "01", label: "Sobre mí", type: "door", place: "Vestíbulo", color: C.violet },
  ];
  const placeOf = (s) => s.place || `Planta ${s.floors[0]}`;

  // Lo que hay dentro de cada sección, de abajo arriba (los estudios, del más antiguo al actual)
  // (idx: su posición en data.js, la misma que en la lista de su sala)
  const ITEMS_OF = {
    formacion: P.education.map((e, idx) => ({ ...e, idx })).reverse(),
    proyectos: P.projects.map((p, idx) => ({ ...p, idx })),
    habilidades: P.skills.map((s, idx) => ({ ...s, idx })),
  };
  // Reparto: cada sección ocupa un cuerpo del edificio (retranqueo). Su última planta, encendida
  // entera con su color, es el título (como el letrero de su azotea) y lleva a su sala. Debajo,
  // repartida, una luz del mismo color por cada cosa que tiene dentro (si no caben, dos en una
  // planta): lleva a su planta y abre la sala con esa cosa señalada. La corona es Contacto, y el
  // último cuerpo, el suyo
  const ITEMS = [];
  {
    const bodies = Building.BODIES; // de abajo arriba
    const floored = SECTIONS.filter((s) => s.type === "floors").reverse();
    const crownSec = SECTIONS.find((s) => s.type === "crown");
    const frame = (s, b) => {
      s.body = b;
      s.floors = [b.last];
    };
    floored.forEach((s, k) => {
      const b = bodies[k];
      if (!b) return;
      frame(s, b);
      const list = ITEMS_OF[s.id];
      let [lo, hi] = [b.first, b.last - 1];
      // Si sobra sitio, una planta de aire abajo y otra bajo el título
      if (hi - lo + 1 >= 2 * list.length + 2) [lo, hi] = [lo + 1, hi - 1];
      list.forEach((it, j) => {
        const floor = list.length > 1 ? Math.round(lo + (j * (hi - lo)) / (list.length - 1)) : Math.round((lo + hi) / 2);
        ITEMS.push({ type: "lamp", title: it.title, idx: it.idx, go: s.id, section: s.id, floor, color: s.color });
      });
    });
    if (crownSec && bodies[floored.length]) frame(crownSec, bodies[floored.length]);
  }

  const ICONS = {
    github:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  };

  // ── Textos ────────────────────────────────────────────────
  document.title = `${P.name.replace(/\.$/, "")} · ${P.role}`;
  // Cada palabra del nombre en su caja: la lluvia las lava palabra a palabra (ver washName)
  $("#name").innerHTML = P.name.split(" ").map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
  // Sin CV todavía, el botón no se enseña (un enlace roto es peor que ninguno)
  if (P.links.cv) $("#cv-link").href = P.links.cv;
  else $("#cv-link").hidden = true;
  $("#pitch-role").textContent = P.role;
  $("#pitch-title").textContent = P.headline;
  $("#pitch-sub").textContent = P.summary;

  const navItems = $("#nav-items");
  navItems.innerHTML = SECTIONS.map(
    (s) => `<button type="button" data-go="${s.id}" style="--c:${s.color}"><span>${s.n}</span>${s.label}</button>`
  ).join("");

  // ── Edificio ──────────────────────────────────────────────
  const tower = $("#tower");
  const towerLayer = $("#tower-layer");
  const tip = $("#tip");

  const placeTip = (e) => {
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    let x = e.clientX + 18;
    let y = e.clientY + 18;
    if (x + w > innerWidth - 12) x = e.clientX - w - 18;
    if (y + h > innerHeight - 12) y = e.clientY - h - 18;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  };

  const B = Building.build(
    tower,
    { name: P.name, view: VIEW, items: ITEMS, zones: SECTIONS },
    {
      hover(target, e, on) {
        lightRain(target, on);
        Sound.hover(on, levelOf(target));
        // Ficha al pasar por encima: la planta y qué hay en ella. Con ratón sigue al puntero; al llegar
        // con el teclado a una planta se coloca junto a ella. En pantallas táctiles no hace falta
        const touch = e && e.pointerType && e.pointerType !== "mouse";
        if (!on || touch) {
          tip.hidden = true;
          return;
        }
        // Una planta de título dice su sección; una luz, su planta y su sección, y qué es
        const it = target.item;
        const s = SECTIONS.find((x) => x.id === (it ? it.p.go : target.id));
        tip.style.setProperty("--c", s.color);
        tip.innerHTML = it
          ? `<span class="tip-meta"><i></i>Planta ${it.floor} · ${s.label}</span><strong>${esc(it.p.title)}</strong>`
          : `<span class="tip-meta"><i></i>${placeOf(s)}</span><strong>${s.label}</strong>`;
        tip.hidden = false;
        if (e) placeTip(e);
        else if (it) {
          const p = toScreen(it.focus);
          placeTip({ clientX: p.x + 20, clientY: p.y - 30 });
        } else {
          const z = B.zones[s.id];
          const p = toScreen({ x: z.box.x1, y: (z.box.y0 + z.box.y1) / 2 });
          placeTip({ clientX: p.x, clientY: p.y - 30 });
        }
      },
      move(e) {
        if (!tip.hidden) placeTip(e);
      },
      // Una luz abre la sala de su sección, pero el ascensor va a su planta y la sala la señala
      open: (target, e, el) => {
        const it = target.item;
        enter(it ? { kind: "zone", id: it.p.go, pick: it.p.idx, focus: it.focus, g: it.g } : target, e, el);
      },
    }
  );
  // Las luces llevan a las salas; la ficha de un proyecto se abre desde la suya, y su sitio en el
  // edificio es su luz (o, si no cupo, el propio cuerpo)
  const projSec = SECTIONS.find((s) => s.id === "proyectos");
  const PROJECTS = P.projects.map((p, i) => {
    const lamp = B.items.find((it) => it.p.go === "proyectos" && it.p.idx === i);
    const home = lamp || B.zones.proyectos;
    return {
      p: { ...p, type: "project", section: "proyectos", color: projSec.color },
      index: i,
      floor: lamp ? lamp.floor : projSec.floors?.[0],
      focus: home?.focus,
      g: home?.g,
      lamp,
    };
  });

  const pitch = $("#pitch");
  let pitchTop = 0;

  // Con botones, parado en una sección, el resto del edificio se atenúa: queda claro en qué caja
  // se está. Mientras el ascensor viaja, todo vuelve a verse
  let focused = null;
  function focusSection(id = null) {
    if (id === focused) return;
    focused = id;
    for (const it of B.items) it.g.classList.toggle("away", !!id && it.p.section !== id);
    for (const [zid, z] of Object.entries(B.zones)) {
      const away = !!id && zid !== id;
      z.g.classList.toggle("away", away);
      z.side?.[0]?.closest(".side-lights")?.classList.toggle("away", away);
    }
  }

  // ── Cámara: el scroll baja por el edificio ────────────────
  const groundSvg = $("#ground");
  const space = $("#scroll-space");
  const intro = $("#intro");
  const G = {};
  let lastW = 0;
  let lastH = 0;

  const focusOf = (t) => t.focus || (t.kind === "zone" ? B.zones[t.id].focus : t.item.focus);
  const scrollFor = (focus) => clamp(G.topPad + focus.y * G.s - G.Hv / 2, 0, G.D);
  const toScreen = (pt) => {
    const r = tower.getBoundingClientRect();
    const k = r.width / 600;
    return { x: r.left + pt.x * k, y: r.top + pt.y * k };
  };

  function layout(force) {
    const Wv = innerWidth;
    const Hv = innerHeight;
    // En móvil la barra del navegador cambia la altura: ignoramos saltos pequeños
    if (!force && Wv === lastW && Math.abs(Hv - lastH) < 120) return;
    lastW = Wv;
    lastH = Hv;

    const mobile = Wv < 760;
    const s = mobile
      ? Math.min((Wv * 0.9) / 600, (Hv * 1.5) / 1500)
      : Math.min((Hv * 2.0) / 1500, (Wv * 0.5) / 600);
    const topPad = mobile ? Math.max(Hv * 0.56, 420) : Hv * 0.12;
    const sceneH = topPad + (Building.GROUND + Building.BELOW) * s;
    const D = Math.max(0, sceneH - Hv);
    const cx = Wv >= 1100 ? Wv * 0.6 : Wv / 2;
    const left = cx - 300 * s;
    Object.assign(G, { Wv, Hv, s, topPad, D, mobile, left, edges: null });

    space.style.height = `${Hv + D}px`;
    towerLayer.style.height = `${sceneH}px`;
    tower.style.left = `${left}px`;
    tower.style.top = `${topPad}px`;
    tower.style.width = `${600 * s}px`;

    const horizonY = topPad + Building.HORIZON * s;
    const groundH = sceneH - horizonY;
    groundSvg.style.top = `${horizonY}px`;
    // La presentación de la calle, abajo a la izquierda: ahí el suelo queda sin charcos
    pitchTop = Math.max(96, Hv - pitch.offsetHeight - 80);
    pitch.style.top = `${pitchTop}px`;
    const lx = pitch.offsetLeft;
    const ground0 = D - horizonY; // del suelo a la pantalla, con la cámara en la calle
    Building.ground(groundSvg, Wv, groundH, {
      base: (Building.GROUND - Building.HORIZON) * s,
      avoid: [left + 80 * s, left + 600 * s],
      clear: [lx - 40, lx + pitch.offsetWidth + 40, pitchTop + ground0 - 60, pitchTop + pitch.offsetHeight + ground0 + 70],
      // Reflejos de noche: la puerta (Sobre mí), las luces más bajas (Formación) y la luna
      glints: {
        door: left + (B.zones["sobre-mi"]?.focus.x ?? 300) * s,
        doorColor: SECTIONS.find((x) => x.id === "sobre-mi")?.color || "#ece9e2",
        low: SECTIONS.find((x) => x.id === "formacion")?.color || "#ece9e2",
        moon: "#ece9e2",
      },
    });

    layoutClouds();
    layoutMoon();
    placeStops();
    render();
  }

  // ── Nubes: capas de bruma que la cámara atraviesa al bajar ─
  // Están más cerca que el edificio, así que suben más deprisa que él (f) al hacer scroll.
  // La portada queda limpia: la primera capa entra por abajo al empezar a bajar y se cruza
  // enseguida (pass: scroll, en alturas de pantalla, en el que pasa por el centro)
  const cloudsEl = $("#clouds");
  const CLOUDS = [
    { pass: 0.5, h: 210, f: 1.6, o: 0.9, n: 28 },
    { y: Building.GROUND * 0.56, h: 150, f: 1.35, o: 0.75, n: 16 },
  ];
  let cloudSeed = 11;
  const cloudRnd = () => (cloudSeed = (cloudSeed * 16807) % 2147483647) / 2147483647;
  for (const c of CLOUDS) {
    c.el = document.createElement("div");
    c.el.className = "cloud";
    c.el.style.opacity = c.o;
    const drift = document.createElement("div");
    drift.className = "cloud-drift";
    drift.style.animationDelay = `${(-cloudRnd() * 60).toFixed(1)}s`;
    for (let i = 0; i < c.n; i++) {
      // Bocanadas concentradas hacia el centro (donde está la torre), con alguna sombra debajo
      const u = (cloudRnd() + cloudRnd() + cloudRnd()) / 3;
      const w = 10 + cloudRnd() * 22;
      const top = 4 + cloudRnd() * 60;
      const h = 22 + cloudRnd() * 34;
      const place = (cls, dy) => {
        const p = document.createElement("i");
        p.className = cls;
        p.style.cssText = `left:${(u * 100 - w / 2).toFixed(1)}%;top:${(top + dy).toFixed(1)}%;width:${w.toFixed(1)}%;height:${h.toFixed(1)}%`;
        drift.append(p);
      };
      if (i % 3 === 0) place("puff shade", 14);
      place("puff", 0);
    }
    c.el.append(drift);
    cloudsEl.append(c.el);
  }

  function layoutClouds() {
    for (const c of CLOUDS) {
      const w = 600 * G.s * 2.6;
      const h = c.h * G.s;
      // s0: scroll en el que la capa pasa por el centro de la pantalla
      let top;
      if (c.pass != null) {
        c.s0 = c.pass * G.Hv;
        top = c.s0 + G.Hv / 2 - h / 2;
      } else {
        top = G.topPad + c.y * G.s - h / 2;
        c.s0 = clamp(top + h / 2 - G.Hv / 2, 0, G.D);
      }
      Object.assign(c.el.style, { left: `${G.left + 300 * G.s - w / 2}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
    }
  }

  // Luna (modo noche): detrás de la corona, sin meterse bajo el menú; al bajar sube más despacio
  // que el edificio, como algo que está mucho más lejos
  const moon = $("#moon");
  let moonGeo = null; // centro y radio, en coordenadas del edificio sin desplazar
  function layoutMoon() {
    const c = B.crown?.box;
    if (!c) return;
    const d = Math.min((c.x1 - c.x0) * G.s * 3.3, G.Hv * 0.6);
    const cx = G.left + ((c.x0 + c.x1) / 2) * G.s;
    const cy = Math.max(G.topPad + ((c.y0 + c.y1) / 2) * G.s, 96 + d / 2);
    Object.assign(moon.style, { width: `${d}px`, height: `${d}px`, left: `${cx - d / 2}px`, top: `${cy - d / 2}px` });
    moonGeo = { cx, cy, r: d / 2 };
  }

  // De noche mandan los neones: cada fila encendida tiñe la fachada de su planta (pilastras,
  // dintel y antepecho) con un baño tenue de su color, que solo se ve en modo noche
  (function neonWash() {
    const NS = "http://www.w3.org/2000/svg";
    const defs = tower.querySelector("defs");
    for (const row of tower.querySelectorAll(".title-row")) {
      const ring = row.querySelector(".ring");
      const color = row.querySelector("rect.lit")?.getAttribute("fill");
      if (!ring || !color || !defs) continue;
      const id = `gWash-${color.replace(/[^a-z0-9]/gi, "")}`;
      if (!defs.querySelector(`#${id}`)) {
        const g = document.createElementNS(NS, "linearGradient");
        for (const [k, v] of Object.entries({ id, x1: 0, y1: 0, x2: 0, y2: 1 })) g.setAttribute(k, v);
        for (const [offset, a] of [[0, 0], [0.34, 0.2], [0.5, 0.26], [0.66, 0.2], [1, 0]]) {
          const st = document.createElementNS(NS, "stop");
          for (const [k, v] of Object.entries({ offset, "stop-color": color, "stop-opacity": a })) st.setAttribute(k, v);
          g.append(st);
        }
        defs.append(g);
      }
      const [x, y, w, h] = ["x", "y", "width", "height"].map((k) => +ring.getAttribute(k));
      const wash = document.createElementNS(NS, "rect");
      for (const [k, v] of Object.entries({ x: x - 4, y: y - h * 0.9, width: w + 8, height: h * 2.8, fill: `url(#${id})`, class: "wash" })) wash.setAttribute(k, v);
      row.prepend(wash);
    }
  })();

  // Luz de luna sobre el edificio: las aristas claras del modo noche se pintan con un degradado
  // centrado en la luna, así brillan junto a la corona y se van apagando hacia la calle
  (function moonlight() {
    const c = B.crown?.box;
    const defs = tower.querySelector("defs");
    if (!c || !defs) return;
    const NS = "http://www.w3.org/2000/svg";
    const cy = (c.y0 + c.y1) / 2;
    const make = (id, stops) => {
      const g = document.createElementNS(NS, "radialGradient");
      for (const [k, v] of Object.entries({ id, gradientUnits: "userSpaceOnUse", cx: (c.x0 + c.x1) / 2, cy, r: 1500 - cy })) g.setAttribute(k, v);
      for (const [offset, opacity] of stops) {
        const s = document.createElementNS(NS, "stop");
        for (const [k, v] of Object.entries({ offset, "stop-color": "#e9e6df", "stop-opacity": opacity })) s.setAttribute(k, v);
        g.append(s);
      }
      defs.append(g);
    };
    make("gMoonEdge", [[0, 1], [0.18, 1], [0.45, 0.62], [0.75, 0.36], [1, 0.24]]);
    make("gMoonFrame", [[0, 0.4], [0.18, 0.36], [0.45, 0.2], [0.75, 0.12], [1, 0.08]]);
  })();

  // ── Ascensor: hace de barra de scroll ─────────────────────
  // La cabina baja por su hueco a medida que se baja por el edificio; cada sección es una parada.
  // Se puede arrastrar la cabina, pulsar una parada (viaje con "ding") o pulsar en el hueco
  const dialTicks = $("#dial-ticks");
  const needle = $("#dial-needle");
  // Ángulo de la aguja (desde la vertical) para una posición del hueco. Las marcas de las paradas
  // van repartidas por igual en el arco, la de arriba a la derecha; entre dos paradas, la aguja
  // avanza en proporción a lo que la cabina ha recorrido de una a otra
  let dialStops = [0, 1]; // posición (0…1) de cada parada en el hueco, de arriba abajo
  const tickAngle = (i) => (dialStops.length > 1 ? 70 - (140 * i) / (dialStops.length - 1) : 0);
  function dialAngle(p) {
    const n = dialStops.length;
    if (p <= dialStops[0]) return tickAngle(0);
    for (let i = 1; i < n; i++) {
      if (p <= dialStops[i]) {
        const k = (p - dialStops[i - 1]) / (dialStops[i] - dialStops[i - 1] || 1);
        return tickAngle(i - 1) + k * (tickAngle(i) - tickAngle(i - 1));
      }
    }
    return tickAngle(n - 1);
  }
  const shaft = $("#shaft");
  const car = $("#car");
  const liftButtons = $("#lift-buttons");
  const codeOf = (s) => (s.type === "crown" ? "PH" : s.type === "door" ? "L" : String(s.floors[0]).padStart(2, "0"));
  liftButtons.innerHTML = SECTIONS.filter((s) => B.zones[s.id])
    .map(
      (s) =>
        `<button type="button" class="lift-btn" data-go="${s.id}" style="--c:${s.color}" aria-label="${s.label} (${placeOf(s)})">` +
        `<span class="lift-label">${s.label}</span><b>${codeOf(s)}</b></button>`
    )
    .join("");
  const liftBtnOf = (id) => liftButtons.querySelector(`[data-go="${id}"]`);

  // Paradas a la altura del hueco que les corresponde según su posición de scroll; si dos quedan
  // muy juntas (Proyectos y el vestíbulo, abajo del todo) se separan subiendo la de arriba
  let liftRun = 0; // recorrido de la cabina en el hueco, en px
  function placeStops() {
    const half = car.offsetHeight / 2;
    const run = shaft.clientHeight - 2 * half;
    liftRun = run;
    shaft.style.setProperty("--run", run.toFixed(1));
    const stops = [...liftButtons.children];
    const tops = stops.map((b) => half + (G.D ? scrollFor(B.zones[b.dataset.go].focus) / G.D : 0) * run);
    for (let i = tops.length - 2; i >= 0; i--) tops[i] = Math.min(tops[i], tops[i + 1] - 30);
    // ...y si arriba se salen del hueco (Sobre mí y Formación, a la misma altura), se bajan las de abajo
    tops[0] = Math.max(tops[0], half);
    for (let i = 1; i < tops.length; i++) tops[i] = Math.max(tops[i], tops[i - 1] + 30);
    stops.forEach((b, i) => (b.style.top = `${tops[i].toFixed(1)}px`));
    // Una marca en el arco por parada
    dialStops = tops.map((t) => (run > 0 ? (t - half) / run : 0));
    dialTicks.innerHTML = stops
      .map((b, i) => {
        const a = (tickAngle(i) * Math.PI) / 180;
        const s = SECTIONS.find((x) => x.id === b.dataset.go);
        return `<circle class="dial-tick" data-go="${s.id}" style="--c:${s.color}" cx="${(32 + 26 * Math.sin(a)).toFixed(1)}" cy="${(32 - 26 * Math.cos(a)).toFixed(1)}" r="3" />`;
      })
      .join("");
  }

  // La cabina sigue al scroll; en una sección se enciende su parada y la cabina abre las puertas
  // dejando ver su neón. Dentro de una sala manda la sala abierta
  function updateLift(y) {
    // Parada con botones: la cabina se pone a la altura de su botón (Sobre mí y Formación se ven
    // desde el mismo sitio, pero cada una tiene su parada)
    const stopped = ride?.at(y) && liftBtnOf(ride.at(y).id);
    const p = stopped && liftRun > 0 ? (parseFloat(stopped.style.top) - car.offsetHeight / 2) / liftRun : G.D ? y / G.D : 0;
    shaft.style.setProperty("--p", p.toFixed(4));
    needle.style.transform = `rotate(${dialAngle(p).toFixed(2)}deg)`;
    let current = null;
    if (state.open) current = state.key;
    else if (ride?.at(y)) current = ride.at(y).id; // con botones manda la sección pedida
    else {
      let best = G.Hv * 0.32;
      for (const s of SECTIONS) {
        const z = B.zones[s.id];
        const d = z && Math.abs(scrollFor(z.focus) - y);
        if (z && d < best) [best, current] = [d, s.id];
      }
    }
    for (const b of [...liftButtons.children, ...dialTicks.children]) b.classList.toggle("lit", b.dataset.go === current);
    const s = SECTIONS.find((x) => x.id === current);
    if (s) car.style.setProperty("--c", s.color);
  }

  // Arrastrar la cabina o pulsar en el hueco mueve la cámara a ese punto
  const shaftPoint = (clientY) => {
    const r = shaft.getBoundingClientRect();
    const half = car.offsetHeight / 2;
    return clamp((clientY - r.top - half) / (r.height - 2 * half), 0, 1) * G.D;
  };
  const scrollToShaft = (clientY) => scrollTo({ top: shaftPoint(clientY), behavior: "instant" });
  car.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    car.setPointerCapture(e.pointerId);
    car.classList.add("dragging");
    const move = (ev) => scrollToShaft(ev.clientY);
    const up = () => {
      car.classList.remove("dragging");
      ride?.toY(scrollY); // sin scroll libre, la cabina acaba en la sección más cercana
      car.removeEventListener("pointermove", move);
      car.removeEventListener("pointerup", up);
      car.removeEventListener("pointercancel", up);
    };
    car.addEventListener("pointermove", move);
    car.addEventListener("pointerup", up);
    car.addEventListener("pointercancel", up);
  });
  shaft.addEventListener("click", (e) => {
    if (e.target === shaft) ride.toY(shaftPoint(e.clientY));
  });

  // Con ?mando=botones: el viaje a una sección (ride) y lo que hace al moverse la cámara por otro
  // motivo (onCamera). Los prepara setupButtons
  let ride = null;
  let onCamera = null;
  // Rótulo de la parada: se rellena al cambiar de sección y se enseña mientras la cámara está en ella
  const stopBox = $("#stop");
  let stopShown = null;
  let stopY = 0;
  let stopTimer = 0;
  function showStop(id, y) {
    if (id === stopShown) return;
    // Se va y llega acompañando al edificio: si la cámara baja, el texto sube, y al revés
    stopBox.style.setProperty("--dir", y >= stopY ? 1 : -1);
    stopY = y;
    stopShown = id;
    clearTimeout(stopTimer);
    const s = id && SECTIONS.find((x) => x.id === id);
    if (!s) return stopBox.classList.remove("on");
    const fill = () => {
      stopBox.style.setProperty("--c", s.color);
      $("#stop-kicker").textContent = `${s.n} — ${placeOf(s)}`;
      $("#stop-title").textContent = s.label;
      $("#stop-text").textContent = P.stops[id];
      void stopBox.offsetWidth; // que entre desde su lado, no desde donde salió el anterior
      stopBox.classList.add("on");
    };
    // Si el anterior aún se está yendo, espera a que termine para no cambiarle el texto a la vista
    if (parseFloat(getComputedStyle(stopBox).opacity) > 0.05) {
      stopBox.classList.remove("on");
      stopTimer = setTimeout(fill, 320);
    } else fill();
  }
  // A qué altura de la escena empiezan los charcos de la calle y acaba la baliza de la antena (se
  // mide una vez por tamaño de ventana): con eso se sabe cuándo quedan fuera de la pantalla
  function sceneEdges(y) {
    const tops = [...groundSvg.querySelectorAll(".puddle, .splash")].map((el) => el.getBoundingClientRect().top + y);
    const beacon = tower.querySelector(".beacon");
    return { street: tops.length ? Math.min(...tops) : 0, spire: beacon ? beacon.getBoundingClientRect().bottom + y : Infinity };
  }
  function render() {
    const y = clamp(scrollY, 0, G.D);
    towerLayer.style.transform = `translate3d(0, ${-y}px, 0)`;

    const fade = Math.max(0, 1 - y / (G.Hv * 0.3));
    intro.style.opacity = fade;
    intro.style.translate = `0 ${-y * 0.2}px`;
    intro.style.visibility = fade ? "visible" : "hidden";
    // Parado en una sección con rótulo, a la izquierda se lee qué hay tras sus luces
    // Entra ya mientras el ascensor frena, desde el lado del que viene el edificio
    const powering = tower.classList.contains("powering");
    const stopId = !state.open && !powering ? (ride?.at(y) ?? ride?.arriving(y))?.id : null;
    showStop(stopId && P.stops?.[stopId] ? stopId : null, y);
    // Al llegar a la calle, la presentación sube un poco y aparece (como el nombre, al revés). Es
    // la de Sobre mí: con ascensor solo se ve parado en esa sección o yendo hacia ella, no al pasar
    // entre otras dos (Formación está a esa altura)
    const dest = ride && !powering ? (ride.at(y) ?? ride.going())?.id : "sobre-mi";
    const near = dest === "sobre-mi" ? clamp((y - (G.D - G.Hv * 0.45)) / (G.Hv * 0.35), 0, 1) : 0;
    pitch.style.opacity = near;
    pitch.style.translate = `0 ${((1 - near) * 24).toFixed(1)}px`;
    pitch.classList.toggle("off", near <= 0.02); // se oculta al acabar de desvanecerse, no de golpe

    moon.style.transform = `translate3d(0, ${(y * 0.25).toFixed(1)}px, 0)`;
    for (const c of CLOUDS) c.el.style.transform = `translate3d(0, ${(-(c.f - 1) * (y - c.s0)).toFixed(1)}px, 0)`;

    // Lo que queda fuera de la pantalla deja de animarse (lo para el CSS)
    const e = (G.edges ??= sceneEdges(y));
    root.classList.toggle("no-street", e.street - y > G.Hv + 40);
    root.classList.toggle("no-spire", e.spire - y < -40);

    updateLift(y);
    const at = ride?.at(y);
    focusSection(!state.open && !tower.classList.contains("powering") ? at?.id : null);
    onCamera?.(y);
  }

  let ticking = false;
  addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        render();
      });
    },
    { passive: true }
  );

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => layout(false), 150);
  });

  // Viaje en ascensor: arranca y frena con suavidad, y tarda más cuanto más lejos va.
  // Si el usuario mueve la rueda o toca la pantalla, se para donde esté
  function scrollToY(y, ms) {
    return new Promise((resolve) => {
      const from = scrollY;
      const dist = y - from;
      if (Math.abs(dist) < 2 || reduceMotion) {
        scrollTo(0, y);
        return resolve();
      }
      const duration = ms || clamp(500 + Math.abs(dist) * 0.45, 600, 2200);
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const t0 = performance.now();
      let stopped = false;
      const stop = () => (stopped = true);
      const opts = { passive: true, once: true };
      addEventListener("wheel", stop, opts);
      addEventListener("touchstart", stop, opts);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        if (!stopped) {
          scrollTo({ top: from + dist * ease(p), behavior: "instant" });
          render();
        }
        if (p < 1 && !stopped) return requestAnimationFrame(step);
        removeEventListener("wheel", stop);
        removeEventListener("touchstart", stop);
        resolve();
      };
      requestAnimationFrame(step);
    });
  }

  // ── Salas ─────────────────────────────────────────────────
  // Al abrir una ventana, el ascensor viaja hasta su piso y se pasa la página: debajo del edificio
  // está el separador del color del sitio y, debajo de este, la sala. Para volver, las hojas
  // vuelven atrás, con un separador negro
  const scene = $("#scene");
  const room = $("#room");
  const roomBody = $("#room-body");
  const crumb = $("#room-crumb");
  const band = $("#push");
  const state = { open: false, busy: false, key: null, target: null, pushed: false, returnEl: null, locate: null };

  // Enlace de cada sala: la sección, o el tipo y el nombre del elemento (p. ej. #proyecto-api-rest…)
  const itemKey = (it) => `proyecto-${slug(it.p.title)}`;
  // Además de las secciones y sus elementos, hojas sueltas que no están en el edificio: "Lo esencial"
  const keyOf = (t) => (t.kind === "zone" || t.kind === "page" ? t.id : itemKey(t.item));
  function targetFromKey(key) {
    if (key === "esencial") return { kind: "page", id: key };
    if (SECTIONS.some((s) => s.id === key && B.zones[s.id])) return { kind: "zone", id: key };
    const item = PROJECTS.find((it) => itemKey(it) === key);
    return item ? { kind: "project", item } : null;
  }
  const accentOf = (t) => (t.kind === "project" ? t.item.p.color : SECTIONS.find((s) => s.id === t.id).color);
  const groupOf = (t) => (t.kind === "page" ? null : t.g || (t.kind === "zone" ? B.zones[t.id].g : t.item.g));

  // Pasar página: cada pantalla es una hoja del portafolio con el lomo a la izquierda. Entre la
  // pantalla actual y la nueva hay un separador del color del sitio, con su nombre, como los
  // separadores de cartulina de un archivador.
  // Hacia delante, las hojas se levantan desde la derecha y giran hacia quien mira dejando ver
  // lo que hay debajo; hacia atrás, llegan desde el lomo y se posan, con un pequeño rebote
  const pageTurn = (deg) => `perspective(${Math.max(2400, innerWidth * 1.7)}px) rotateY(${deg}deg)`;
  function turn(el, lift) {
    if (reduceMotion) return Promise.resolve();
    el.style.transformOrigin = "left center";
    // Sombra que recorre la hoja mientras gira: más oscura lejos del lomo
    const shade = document.createElement("i");
    shade.className = "page-shade";
    el.append(shade);
    const frames = lift
      ? [
          { transform: pageTurn(0), easing: "cubic-bezier(0.45, 0, 0.8, 0.5)" },
          { transform: pageTurn(-90) },
        ]
      : [
          { transform: pageTurn(-90), easing: "cubic-bezier(0.2, 0.5, 0.55, 1)" },
          { transform: pageTurn(2.2), offset: 0.78, easing: "ease-in-out" },
          { transform: pageTurn(0) },
        ];
    const a = el.animate(frames, { duration: lift ? 760 : 900, fill: "forwards" });
    shade.animate([{ opacity: lift ? 0 : 1 }, { opacity: lift ? 1 : 0 }], { duration: lift ? 760 : 700, fill: "forwards" });
    return a.finished.then(() => {
      el.style.transform = lift ? pageTurn(-90) : "";
      el.style.transformOrigin = lift ? "left center" : "";
      a.cancel();
      shade.remove();
    });
  }
  const setZ = (els, z) => els.forEach((el) => (el.style.zIndex = z));

  // Al pulsar una luz la página cambia antes de que el ratón salga de ella: se limpia a mano todo
  // lo que estaba señalado (la luz y su planta lateral, la lluvia de color, la ficha)
  function clearHover() {
    tower.querySelectorAll(".hot").forEach((el) => el.classList.remove("hot"));
    glow.target = null;
    tip.hidden = true;
  }
  // Si se navega con teclado o con ratón (para saber si devolver el foco al volver)
  let usingKeyboard = false;
  addEventListener("keydown", (e) => e.key === "Tab" && (usingKeyboard = true));
  addEventListener("pointerdown", () => (usingKeyboard = false));

  // from: la hoja de arriba; to: la que queda al final; swap: cambia el contenido a mitad
  async function flip(from, to, swap, { color, ink, kicker, title }, dir) {
    band.style.setProperty("--band", color);
    band.style.setProperty("--band-ink", ink);
    $("#push-kicker").textContent = kicker;
    $("#push-title").textContent = title;
    root.classList.add("pushing");
    if (dir > 0) {
      // Hacia delante: la hoja actual se levanta y deja ver el separador; luego el separador
      // se levanta y deja ver la nueva
      setZ([from], 63);
      setZ([band], 62);
      band.style.transform = "";
      band.hidden = false;
      await turn(from, true);
      swap();
      from.style.transform = "";
      from.style.transformOrigin = "";
      setZ([from, to], 61);
      await wait(reduceMotion ? 0 : 380); // el separador con su nombre
      await turn(band, true);
    } else {
      // Hacia atrás: el separador llega y se posa sobre la hoja actual; luego llega la anterior
      setZ([from], 61);
      setZ([band], 62);
      setZ([to], 63);
      to.style.transform = pageTurn(-90);
      band.style.transform = pageTurn(-90);
      band.hidden = false;
      await turn(band, false);
      swap();
      await wait(reduceMotion ? 0 : 380);
      await turn(to, false);
    }
    band.hidden = true;
    band.style.transform = "";
    band.style.transformOrigin = "";
    setZ([from, to, band], "");
    root.classList.remove("pushing");
  }
  // Para los que no tienen tiempo: el edificio cae hacia quien mira, como un panel abatible que gira
  // sobre su borde de abajo y se oscurece al caer, y deja ver detrás la hoja de lo esencial. Al
  // volver, el panel sube y se posa con un pequeño rebote. down: true al caer, false al volver
  const fallTurn = (deg) => `perspective(${Math.max(1800, innerHeight * 2.6)}px) rotateX(${deg}deg)`;
  // ── De la torre a la planta: la ventana crece hasta ser la pantalla ──
  // No se entra en la sala: uno se acerca a su ventana hasta tener el vidrio delante. El rectángulo de color
  // se abre desde su sitio en la fachada y, mientras crece, el color liso se retira y queda el vidrio de la
  // planta. Al volver, el vidrio se encoge hasta ser otra vez su ventana
  // La ventana de la que se parte: la encendida más cercana al clic o, sin clic (ascensor, menú), toda la fila
  function litRect(target, e) {
    const g = groupOf(target);
    if (!g) return null;
    const rs = [...g.querySelectorAll(".lit")].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 1 && r.bottom > 0 && r.top < innerHeight);
    if (!rs.length) return null;
    if (e && e.clientX != null && (e.clientX || e.clientY)) {
      const d = (r) => Math.hypot((r.left + r.right) / 2 - e.clientX, (r.top + r.bottom) / 2 - e.clientY);
      return rs.reduce((a, b) => (d(b) < d(a) ? b : a));
    }
    return { left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)), right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) };
  }
  const roomParts = () => [room.querySelector(".room-bar"), roomBody];
  // El contenido de la sala se desvanece antes de que el vidrio se mueva o cambie de planta
  async function fadeRoom() {
    if (reduceMotion) return () => {};
    const as = roomParts().map((el) => el.animate({ opacity: [1, 0] }, { duration: 170, fill: "forwards" }));
    await Promise.all(as.map((a) => a.finished));
    return () => as.forEach((a) => a.cancel());
  }
  function arriveRoom() {
    room.classList.remove("arriving");
    void room.offsetWidth;
    room.classList.add("arriving");
    setTimeout(() => room.classList.remove("arriving"), 900);
  }
  async function grow(rect, accent, swap, dir) {
    if (reduceMotion || !rect) return swap();
    const W = innerWidth;
    const H = innerHeight;
    const small = `inset(${rect.top.toFixed(1)}px ${(W - rect.right).toFixed(1)}px ${(H - rect.bottom).toFixed(1)}px ${rect.left.toFixed(1)}px)`;
    const full = "inset(0px 0px 0px 0px)";
    const pane = document.createElement("div");
    pane.className = "grow";
    pane.style.setProperty("--accent", accent);
    pane.innerHTML = '<i class="grow-glass"></i><i class="grow-color"></i>';
    const tint = pane.lastChild;
    const opt = { duration: 680, easing: "cubic-bezier(0.62, 0, 0.18, 1)", fill: "both" };
    root.classList.add("pushing");
    if (dir > 0) {
      pane.style.clipPath = small;
      document.body.append(pane);
      tint.animate({ opacity: [1, 1, 0], offset: [0, 0.28, 1] }, opt);
      await pane.animate({ clipPath: [small, full] }, opt).finished;
      swap();
      arriveRoom();
    } else {
      const undo = await fadeRoom();
      tint.style.opacity = 0;
      document.body.append(pane);
      swap(); // debajo vuelve a estar el edificio
      undo();
      tint.animate({ opacity: [0, 1, 1], offset: [0, 0.72, 1] }, opt);
      await pane.animate({ clipPath: [full, small] }, opt).finished;
      await pane.animate({ opacity: [1, 0] }, { duration: 160, fill: "forwards" }).finished; // la ventana de verdad está debajo
    }
    pane.remove();
    root.classList.remove("pushing");
  }

  async function fall(swap, down) {
    const shade = document.createElement("i");
    shade.className = "page-shade fall-shade";
    scene.append(shade);
    root.classList.add("falling"); // lo que va pintado en el panel no se esconde mientras cae
    setZ([scene], 63);
    setZ([room], 61);
    scene.style.transformOrigin = "center bottom";
    if (down) swap(); // la hoja ya está debajo del panel
    if (!reduceMotion) {
      const frames = down
        ? [{ transform: fallTurn(0), easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" }, { transform: fallTurn(-89) }]
        : [
            { transform: fallTurn(-89), easing: "cubic-bezier(0.15, 0.55, 0.45, 1)" },
            { transform: fallTurn(1.6), offset: 0.8, easing: "ease-in-out" },
            { transform: fallTurn(0) },
          ];
      const a = scene.animate(frames, { duration: down ? 700 : 900, fill: "forwards" });
      shade.animate([{ opacity: down ? 0 : 1 }, { opacity: down ? 1 : 0 }], { duration: down ? 700 : 650, fill: "forwards" });
      await a.finished;
      a.cancel();
    }
    if (!down) swap();
    scene.style.transformOrigin = "";
    shade.remove();
    setZ([scene, room], "");
    root.classList.remove("falling");
  }

  const bandFor = (t) => {
    const v = view(t);
    if (t.kind === "page") return { color: "#121212", ink: "#f4f4f0", kicker: v.crumb, title: v.title };
    return { color: v.accent, ink: "#121212", kicker: v.crumb, title: t.kind === "zone" ? SECTIONS.find((s) => s.id === t.id).label : t.item.p.title };
  };

  // Abrir (o cambiar de) sala
  async function enter(target, e, returnEl) {
    if (state.busy || (state.open && keyOf(target) === state.key)) return;
    state.busy = true;
    tip.hidden = true;
    setMenu(false);
    clearHover();
    // Una hoja suelta no está en el edificio: se pasa la página sin viajar
    const y = target.kind === "page" ? scrollY : scrollFor(focusOf(target));
    const called = target.kind === "zone" ? liftBtnOf(target.id) : null;

    if (!state.open) {
      // Desde el edificio: el ascensor viaja hasta el piso y luego se pasa la página
      explored = true;
      state.returnEl = returnEl || null;
      if (Math.abs(scrollY - y) > 4) {
        called?.classList.add("called");
        await scrollToY(y);
        called?.classList.remove("called");
        Sound.ding();
      }
      if (target.kind === "page") await fall(() => show(target), true);
      else await grow(litRect(target, e), view(target).accent, () => show(target), 1);
    } else {
      // De sala a sala: el ascensor viaja por detrás mientras el separador lo tapa
      const swap = () => {
        scrollTo({ top: y, behavior: "instant" });
        show(target);
      };
      if (target.kind === "page" || state.target?.kind === "page") await flip(room, room, swap, bandFor(target), 1);
      else {
        // De planta a planta se sigue ante el vidrio: se va el contenido, cambia la luz y llega el nuevo
        const undo = await fadeRoom();
        swap();
        undo();
        arriveRoom();
      }
      Sound.ding();
    }
    state.busy = false;
  }

  function show(target) {
    const v = view(target);
    if (state.target) groupOf(state.target)?.classList.remove("selected");
    state.target = target;
    state.key = keyOf(target);
    groupOf(target)?.classList.add("selected");
    root.classList.toggle("on-page", target.kind === "page"); // en una hoja suelta no hay ascensor
    room.style.setProperty("--accent", v.accent);
    crumb.innerHTML = `<i></i>${v.crumb}`;
    roomBody.innerHTML = v.html + (target.kind === "zone" ? floorNav(target.id) : "");
    barTitle.textContent = roomBody.querySelector("#room-title")?.textContent || "";
    room.scrollTop = 0;
    room.classList.remove("scrolled");
    if (target.kind === "zone" && target.id === "habilidades") skillField();
    // Si se llegó desde una luz, la sala se abre con su elemento a la vista
    const picked = roomBody.querySelector(".picked");
    if (picked) {
      let y = 0;
      for (let n = picked; n && n !== room; n = n.offsetParent) y += n.offsetTop;
      room.scrollTop = Math.max(0, y - room.clientHeight * 0.3);
    }
    if (location.hash !== `#${state.key}`) {
      if (state.pushed) history.replaceState({ room: state.key }, "", `#${state.key}`);
      else {
        history.pushState({ room: state.key }, "", `#${state.key}`);
        state.pushed = true;
      }
    }
    if (!state.open) {
      state.open = true;
      root.classList.add("room-open");
      room.classList.add("open");
      room.setAttribute("aria-hidden", "false");
      scene.inert = true;
    }
    markNav();
    roomBody.classList.add("in");
    room.focus({ preventScroll: true });
  }

  function leave() {
    if (!state.open || state.busy) return;
    if (state.pushed) history.back(); // popstate cierra la sala
    else {
      history.replaceState(null, "", location.pathname + location.search);
      close();
    }
  }

  // Volver al edificio: se vuelve la página hacia atrás; llega el separador negro y, sobre él,
  // la hoja del edificio en el mismo piso
  async function close() {
    state.busy = true;
    const floor = Building.floorAt((clamp(scrollY, 0, G.D) + G.Hv / 2 - G.topPad) / G.s);
    const fromPage = state.target?.kind === "page";
    const back = () => {
      state.open = false;
      state.pushed = false;
      state.key = null;
      if (state.target) groupOf(state.target)?.classList.remove("selected");
      state.target = null;
      markNav();
      room.classList.remove("open");
      room.setAttribute("aria-hidden", "true");
      root.classList.remove("room-open", "on-page");
      scene.inert = false;
      // El edificio se repinta al volver: con la sala abierta no hay sección resaltada, y si no hubo scroll
      // entre medias (se cambió de planta con el ascensor de la sala) se quedaban todas las luces igual
      render();
    };
    // Desde lo esencial, el panel del edificio vuelve a subir; desde una sala, se pasa la página atrás
    if (fromPage) await fall(back, false);
    else await grow(litRect(state.target), getComputedStyle(room).getPropertyValue("--accent").trim(), back, -1);
    state.busy = false;

    if (state.locate) {
      const it = state.locate;
      state.locate = null;
      await scrollToY(scrollFor(it.focus));
      it.g.classList.add("ping");
      it.g.focus({ preventScroll: true });
      setTimeout(() => it.g.classList.remove("ping"), 3200);
    } else {
      // Con teclado, el foco vuelve a la ventana o botón de origen; con ratón no hace falta (y la
      // dejaría señalada, con el resto de luces atenuadas)
      if (usingKeyboard) state.returnEl?.focus?.({ preventScroll: true });
    }
  }

  addEventListener("popstate", () => {
    const t = targetFromKey(location.hash.slice(1));
    if (state.open) {
      state.pushed = false;
      if (t) enter(t);
      else close();
    } else if (t) {
      enter(t);
    }
  });

  // ── Acabado de las salas ──────────────────────────────────
  // Al pie de cada planta, las dos vecinas: se puede seguir subiendo o bajando sin volver al edificio
  const FLOORS = SECTIONS.filter((s) => B.zones[s.id]).sort((a, b) => a.n.localeCompare(b.n));
  const neighbour = (id, by) => FLOORS[FLOORS.findIndex((s) => s.id === id) + by];
  const floorNav = (id) => {
    const btn = (s, down) =>
      s
        ? `<button type="button" class="floor-go${down ? "" : " up"}" data-go="${s.id}" style="--c:${s.color}">
             <span class="floor-k"><kbd>${down ? "←" : "→"}</kbd>${down ? "Planta de abajo" : "Planta de arriba"}</span>
             <strong>${s.label}</strong>
             <span class="floor-n"><i></i>${s.n} — ${placeOf(s)}</span>
           </button>`
        : "<span></span>";
    return `<nav class="floors" aria-label="Otras plantas">${btn(neighbour(id, -1), true)}${btn(neighbour(id, 1), false)}</nav>`;
  };
  // Habilidades: un campo de cuadrados, el mismo punto de los títulos repetido. Cada área tiñe su tercio y
  // donde se tocan se mezclan; responde al ratón, y cada columna y cada habilidad encienden lo suyo
  function skillField() {
    const box = roomBody.querySelector(".field");
    if (!box) return;
    const cv = box.querySelector("canvas");
    const ctx = cv.getContext("2d");
    const capEl = box.querySelector(".field-cap");
    const colsEl = roomBody.querySelector(".cols");
    const groups = P.skills.map((g) => areaOf(g.area));
    const rgb = groups.map((g) => [1, 3, 5].map((i) => parseInt(g.color.slice(i, i + 2), 16)));
    const n = groups.length;
    const STEP = 16;
    const rand = (k) => {
      const x = Math.sin(k * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };
    const weights = (u) => {
      const w = groups.map((_, i) => Math.exp(-(((u - (i + 0.5) / n) / 0.19) ** 2)));
      const sum = w.reduce((a, b) => a + b, 0) || 1;
      return w.map((x) => x / sum);
    };
    let W = 0;
    let H = 0;
    let dots = [];
    let raf = 0;
    let area = -1;
    let item = null;
    let intro = reduceMotion ? 1 : 0;
    let introAt = 0;
    const ptr = { x: 0, y: 0, on: false };

    function build() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = box.clientWidth;
      H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.floor(W / STEP);
      const rows = Math.floor(H / STEP);
      const ox = (W - (cols - 1) * STEP) / 2;
      const oy = (H - (rows - 1) * STEP) / 2;
      const old = dots;
      dots = [];
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = ox + c * STEP;
          const y = oy + r * STEP;
          const seed = rand(c * 31.7 + r * 17.3);
          const w = weights(x / W + (seed - 0.5) * 0.12);
          const col = [0, 1, 2].map((k) => Math.round(w.reduce((a, wi, i) => a + wi * rgb[i][k], 0)));
          dots.push({ x, y, w, seed, color: `rgb(${col})`, v: old[dots.length]?.v || 0 });
        }
    }

    function frame(now) {
      raf = 0;
      if (!cv.isConnected) return ro.disconnect(), mo.disconnect();
      if (!introAt) introAt = now + 380;
      if (intro < 1) intro = clamp((now - introAt) / 1500, 0, 1);
      const sweep = intro > 0 && intro < 1 ? intro * (W + 420) - 210 : null;
      ctx.clearRect(0, 0, W, H);
      const ink = getComputedStyle(box).color;
      let moving = intro < 1;
      for (const d of dots) {
        let t = 0;
        if (area >= 0) t = d.w[area] * 0.6;
        if (item) t = Math.max(t, d.w[item.a] > 0.42 && rand(d.seed * 977 + item.j * 13.3) < 0.22 ? 1 : d.w[item.a] * 0.2);
        if (ptr.on) t = Math.max(t, Math.exp(-((d.x - ptr.x) ** 2 + (d.y - ptr.y) ** 2) / 8100));
        if (sweep != null) t = Math.max(t, Math.exp(-(((d.x - sweep) / 120) ** 2)) * 0.85);
        const diff = t - d.v;
        if (Math.abs(diff) > 0.003) {
          d.v += diff * (diff > 0 ? 0.2 : 0.07); // enciende rápido, se apaga despacio
          moving = true;
        } else d.v = t;
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = ink;
        ctx.fillRect(d.x - 1.25, d.y - 1.25, 2.5, 2.5);
        if (d.v > 0.015) {
          const sz = 2.5 + d.v * 8.5;
          ctx.globalAlpha = Math.min(1, 0.3 + d.v * 0.8);
          ctx.fillStyle = d.color;
          ctx.fillRect(d.x - sz / 2, d.y - sz / 2, sz, sz);
        }
      }
      ctx.globalAlpha = 1;
      if (moving) kick();
    }
    const kick = () => (raf ||= requestAnimationFrame(frame));

    // El rótulo dice qué se está señalando: un área, una habilidad o la mezcla bajo el ratón
    function caption(text, color) {
      capEl.classList.toggle("on", !!text);
      if (!text) return;
      capEl.lastElementChild.textContent = text;
      capEl.firstElementChild.style.background = color;
    }
    const lightCol = (i) => colsEl.querySelectorAll(".col").forEach((c, k) => c.classList.toggle("lit", k === i));

    box.addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.on = true;
      const w = weights(ptr.x / W);
      const order = w.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
      const [a, b] = order;
      lightCol(a[1]);
      caption(
        b[0] > 0.2
          ? `${groups[a[1]].label} ${Math.round(a[0] * 100)} · ${groups[b[1]].label} ${Math.round(b[0] * 100)}`
          : groups[a[1]].label,
        `rgb(${[0, 1, 2].map((k) => Math.round(w.reduce((s, wi, i) => s + wi * rgb[i][k], 0)))})`
      );
      kick();
    });
    box.addEventListener("pointerleave", () => {
      ptr.on = false;
      lightCol(-1);
      caption("");
      kick();
    });
    colsEl.addEventListener("pointerover", (e) => {
      const col = e.target.closest(".col");
      if (!col) return;
      area = +col.dataset.area;
      const li = e.target.closest("[data-skill]");
      item = li ? { a: area, j: +li.dataset.skill } : null;
      caption(li ? `${groups[area].label} — ${li.textContent}` : groups[area].label, groups[area].color);
      kick();
    });
    colsEl.addEventListener("pointerleave", () => {
      area = -1;
      item = null;
      caption("");
      kick();
    });

    const ro = new ResizeObserver(() => {
      build();
      kick();
    });
    ro.observe(box);
    // Al cambiar de día a noche, los puntos en reposo toman la tinta nueva
    const mo = new MutationObserver(kick);
    mo.observe(root, { attributes: true, attributeFilter: ["data-mode"] });
  }

  // La barra recoge el título de la sala cuando el grande ya ha pasado por debajo
  const barTitle = $("#room-bar-title");
  room.addEventListener("scroll", () => room.classList.toggle("scrolled", room.scrollTop > 200), { passive: true });
  // Copiar el correo, con su confirmación
  let copyT;
  async function copyMail(btn) {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
    } catch {
      return;
    }
    btn.classList.add("done");
    btn.firstElementChild.textContent = "Copiado";
    clearTimeout(copyT);
    copyT = setTimeout(() => {
      btn.classList.remove("done");
      btn.firstElementChild.textContent = "Copiar";
    }, 1800);
  }
  // Teclado dentro de una planta: ← y → cambian de planta; C copia el correo en Contacto
  addEventListener("keydown", (e) => {
    if (!state.open || state.busy || state.target?.kind !== "zone" || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest?.("input, textarea, [contenteditable]")) return;
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (by) {
      const s = neighbour(state.target.id, by);
      if (s) enter({ kind: "zone", id: s.id });
    } else if (e.key.toLowerCase() === "c") {
      const btn = roomBody.querySelector("[data-copy]");
      if (btn) copyMail(btn);
    }
  });

  // Ir a una sección desde el menú o el ascensor
  function go(target, returnEl) {
    if (target) enter(target, null, returnEl);
  }

  // ── Contenido de cada sala ────────────────────────────────
  const head = (title, lead, cls = "") =>
    `<h1 class="r-title ${cls}" id="room-title">${title}</h1>${lead ? `<p class="r-lead">${lead}</p>` : ""}`;

  // Captura de un proyecto, enmarcada como una ventana de navegador (las capturas son 16:10)
  const shot = (img, eager) =>
    `<span class="shot"><i class="shot-bar"><b></b><b></b><b></b></i><img src="${esc(img.src)}" alt="${esc(img.alt || "")}" width="2160" height="1350" ${eager ? "" : 'loading="lazy" '}decoding="async" /></span>`;

  function view(t) {
    if (t.kind === "page") return essentialView();
    if (t.kind === "project") return projectView(t.item);
    const s = SECTIONS.find((x) => x.id === t.id);
    const base = { accent: s.color, crumb: `${s.n} — ${placeOf(s)}` };

    switch (t.id) {
      case "sobre-mi":
        return {
          ...base,
          html:
            head("Sobre mí", esc(P.about[0])) +
            `<div class="r-prose">${P.about.slice(1).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
             ${
               P.experience?.length
                 ? `<section class="r-sec"><p class="cs-k"><i></i>Experiencia</p><ol class="rows">${P.experience
                     .map(
                       (e) => `
              <li class="row${e.current ? " now" : ""}">
                <span class="row-when">${esc(e.period)}</span>
                <div class="row-main">
                  <h3>${esc(e.title)}</h3>
                  <p class="row-sub">${esc(e.center)}</p>
                  <p>${esc(e.text)}</p>
                </div>
                <span class="row-tag">${e.current ? "<i></i>Actual" : ""}</span>
              </li>`
                     )
                     .join("")}</ol></section>`
                 : ""
             }
             <div class="cols">${P.focus
               .map(
                 (f, i) => `
               <article class="col" style="--c:${areaOf(f.area).color}">
                 <p class="col-n"><i></i>${String(i + 1).padStart(2, "0")}</p>
                 <h3>${esc(f.title)}</h3>
                 <p>${esc(f.text)}</p>
               </article>`
               )
               .join("")}</div>`,
        };

      case "formacion":
        return {
          ...base,
          html:
            head("Formación", "De programar aplicaciones a desplegarlas y analizar sus datos, y ahora la base de ingeniería.") +
            `<ol class="rows">${P.education
              .map(
                (e, i) => `
              <li class="row${e.current ? " now" : ""}${t.pick === i ? " picked" : ""}">
                <span class="row-when">${esc(e.period)}</span>
                <div class="row-main">
                  <h3>${esc(e.title)}</h3>
                  <p class="row-sub">${esc(e.center)}</p>
                  <p>${esc(e.text)}</p>
                </div>
                <span class="row-tag">${e.current ? "<i></i>En curso" : ""}</span>
              </li>`
              )
              .join("")}</ol>
            ${
              P.certs?.length
                ? `<section class="r-sec"><p class="cs-k"><i></i>Certificaciones</p><ul class="certs">${P.certs
                    .map((c) => `<li><strong>${esc(c.title)}</strong><span>${esc(c.center)}</span></li>`)
                    .join("")}</ul></section>`
                : ""
            }`,
        };

      case "habilidades":
        return {
          ...base,
          html:
            head("Habilidades", esc(P.skillsLead || "Tres áreas que se complementan.")) +
            `<div class="field" aria-hidden="true"><canvas></canvas><p class="field-cap"><i></i><span></span></p></div>
             <div class="cols">${P.skills
              .map(
                (g, i) => `
              <article class="col${t.pick === i ? " picked" : ""}" data-area="${i}" style="--c:${areaOf(g.area).color}">
                <p class="col-n"><i></i>${esc(areaOf(g.area).label)}</p>
                <h3>${esc(g.title)}</h3>
                <ul class="list">${g.items.map((it, j) => `<li data-skill="${j}">${esc(it)}</li>`).join("")}</ul>
              </article>`
              )
              .join("")}</div>`,
        };

      case "proyectos": {
        return {
          ...base,
          html:
            head("Proyectos", esc(P.projectsLead || (PROJECTS.length === 1 ? "Un proyecto." : `${PROJECTS.length} proyectos.`))) +
            `<ul class="plist">${PROJECTS
               .map((it) =>
                 // Con portada, una tarjeta grande con su captura; sin ella, la fila de siempre
                 it.p.cover
                   ? `
               <li${t.pick === it.index ? ' class="picked"' : ""}>
                 <button type="button" class="pcard" data-project="${it.index}" style="--c:${it.p.color}">
                   <span class="pcard-shot">${shot(it.p.cover, true)}</span>
                   <span class="pcard-main">
                     <span class="pcard-n"><i></i>${String(it.index + 1).padStart(2, "0")}${it.p.meta ? ` — ${esc(it.p.meta.map((m) => m[1]).slice(1).join(" · "))}` : ""}</span>
                     <strong>${esc(it.p.title)}</strong>
                     <span class="pcard-text">${esc(it.p.text)}</span>
                     <span class="pcard-tags">${(it.p.tags || []).slice(0, 5).map(esc).join(" · ")}</span>
                     <span class="pcard-go">Ver el proyecto${ICONS.arrow}</span>
                   </span>
                 </button>
               </li>`
                   : `
               <li${t.pick === it.index ? ' class="picked"' : ""}>
                 <button type="button" class="prow" data-project="${it.index}" style="--c:${it.p.color}">
                   <span class="prow-floor">${String(it.index + 1).padStart(2, "0")}</span>
                   <span class="prow-main"><strong>${esc(it.p.title)}</strong><span>${esc(it.p.text)}</span></span>
                   <span class="prow-tags"><i></i>${(it.p.tags || []).slice(0, 3).map(esc).join(" · ")}</span>
                   ${ICONS.arrow}
                 </button>
               </li>`
               )
               .join("")}</ul>`,
        };
      }

      case "contacto":
        return {
          ...base,
          html: `
            ${head("¿Hablamos?", P.availability, "no-dot")}
            <p class="mail-row">
              <a class="mail" href="mailto:${esc(P.email)}">${esc(P.email)}${ICONS.arrow}</a>
              <button type="button" class="copy" data-copy="${esc(P.email)}"><span>Copiar</span><kbd>C</kbd></button>
            </p>
            <ul class="links">
              ${P.links.cv ? `<li><a href="${esc(P.links.cv)}" download>Descargar CV${ICONS.out}</a></li>` : ""}
              ${P.links.github ? `<li><a href="${esc(P.links.github)}" target="_blank" rel="noopener">GitHub${ICONS.out}</a></li>` : ""}
              ${P.links.linkedin ? `<li><a href="${esc(P.links.linkedin)}" target="_blank" rel="noopener">LinkedIn${ICONS.out}</a></li>` : ""}
            </ul>`,
        };
    }
    return { ...base, html: "" };
  }

  // Lo esencial: un portfolio de una sola página para quien no tiene tiempo. Es lo que hay detrás
  // de la fachada: los planos del edificio, una lámina de trabajo "en obra" (papel milimetrado,
  // marcas de corte, guías azules, anotaciones y el cajetín). A la izquierda, fijo, quién eres y
  // cómo contactarte; a la derecha, en tres bloques: qué haces en cada disciplina, los proyectos
  // que más te avalan y tu formación
  function essentialView() {
    const featured = PROJECTS.filter((it) => it.p.featured);
    const best = featured.length ? featured : PROJECTS.slice(0, 3);
    const [first, ...rest] = P.name.replace(/\.$/, "").split(" ");
    const block = (n, title, body) => `
      <section class="ess-block">
        <h2 class="ess-h"><b>${n}</b>${title}</h2>
        ${body}
      </section>`;
    return {
      accent: "#121212",
      crumb: "Lo esencial",
      title: "Lo esencial",
      html: `
        <div class="sheet">
        <i class="mark tl"></i><i class="mark tr"></i><i class="mark bl"></i><i class="mark br"></i>
        <div class="ess">
          <aside class="ess-id">
            <p class="ess-note">A — Ficha</p>
            <h1 class="ess-name" id="room-title">${esc(first)}<br />${esc(rest.join(" "))}<i></i></h1>
            <p class="ess-role">${esc(P.role)}</p>
            <p class="ess-headline">${esc(P.headline)}</p>
            <p class="ess-sum">${esc(P.summary)}</p>
            <div class="ess-actions">
              <a class="btn solid" href="mailto:${esc(P.email)}">Escríbeme${ICONS.arrow}</a>
              ${P.links.cv ? `<a class="btn line" href="${esc(P.links.cv)}" download>CV</a>` : ""}
            </div>
            <ul class="ess-links">
              <li><a href="mailto:${esc(P.email)}">${esc(P.email)}</a></li>
              ${P.links.github ? `<li><a href="${esc(P.links.github)}" target="_blank" rel="noopener">GitHub${ICONS.out}</a></li>` : ""}
              ${P.links.linkedin ? `<li><a href="${esc(P.links.linkedin)}" target="_blank" rel="noopener">LinkedIn${ICONS.out}</a></li>` : ""}
            </ul>
            <p class="ess-place"><i></i>${esc(P.location)}</p>
          </aside>

          <div class="ess-main">
            <p class="ess-note">B — Contenido</p>
            ${block("01", "Qué hago", `<ul class="ess-disc">${P.focus
              .map((f) => {
                const a = areaOf(f.area);
                const skills = P.skills.find((g) => g.area === f.area);
                return `
              <li style="--c:${a.color}">
                <h3><i></i>${esc(a.label)}</h3>
                <p>${esc(f.text)}</p>
                ${skills ? `<p class="ess-stack">${skills.items.map(esc).join(" · ")}</p>` : ""}
              </li>`;
              })
              .join("")}</ul>`)}

            ${block("02", "Proyectos destacados", `<div class="ess-projects">${best
              .map((it) => {
                return `
              <article class="ess-proj" style="--c:${it.p.color}">
                <h3>${esc(it.p.title)}</h3>
                <p>${esc(it.p.text)}</p>
                <p class="ess-stack">${(it.p.tags || []).map(esc).join(" · ")}</p>
                <div class="ess-proj-links">
                  ${it.p.repo ? `<a href="${esc(it.p.repo)}" target="_blank" rel="noopener">Código${ICONS.out}</a>` : ""}
                  ${it.p.demo ? `<a href="${esc(it.p.demo)}" target="_blank" rel="noopener">Demo${ICONS.out}</a>` : ""}
                  <button type="button" data-project="${it.index}">Más${ICONS.arrow}</button>
                </div>
              </article>`;
              })
              .join("")}</div>`)}

            ${
              P.experience?.length
                ? block("03", "Experiencia", `<ol class="ess-edu">${P.experience
                    .map(
                      (e) => `
              <li${e.current ? ' class="now"' : ""}>
                <span class="ess-when">${esc(e.period)}</span>
                <span class="ess-what"><strong>${esc(e.title)}</strong>${esc(e.center)}</span>
                ${e.current ? '<span class="ess-now"><i></i>Actual</span>' : ""}
              </li>`
                    )
                    .join("")}</ol>`)
                : ""
            }

            ${block(P.experience?.length ? "04" : "03", "Formación", `<ol class="ess-edu">${P.education
              .map(
                (e) => `
              <li${e.current ? ' class="now"' : ""}>
                <span class="ess-when">${esc(e.period)}</span>
                <span class="ess-what"><strong>${esc(e.title)}</strong>${esc(e.center)}</span>
                ${e.current ? '<span class="ess-now"><i></i>En curso</span>' : ""}
              </li>`
              )
              .join("")}${(P.certs || [])
              .map((c) => `
              <li>
                <span class="ess-when">Certificación</span>
                <span class="ess-what"><strong>${esc(c.title)}</strong>${esc(c.center)}</span>
              </li>`)
              .join("")}</ol>`)}
          </div>
        </div>
        <footer class="cartouche">
          <p><span>Proyecto</span>Portfolio de ${esc(P.name.replace(/\.$/, ""))}</p>
          <p><span>Hoja</span>Lo esencial · 01/01</p>
          <p><span>Escala</span>1:1</p>
          <p><span>Fecha</span>${new Date().getFullYear()}</p>
          <p><span>Estado</span><em><i></i>En obra</em></p>
        </footer>
        </div>`,
    };
  }

  // Ficha de un proyecto. Con lo básico (título, texto, etiquetas y enlaces) queda una ficha corta;
  // si en data.js trae portada, cifras, partes y decisiones, es un caso de estudio completo
  function projectView(it) {
    const p = it.p;
    const links = (primary) => `
        <div class="actions">
          ${p.demo ? `<a class="btn ${primary ? "solid" : "line"}" href="${esc(p.demo)}" target="_blank" rel="noopener">Ver ${esc(p.demoLabel || "la web")}${ICONS.out}</a>` : ""}
          ${p.repo ? `<a class="btn line" href="${esc(p.repo)}" target="_blank" rel="noopener">${ICONS.github}Ver código</a>` : ""}
          ${primary && it.lamp ? `<button type="button" class="btn text" data-locate="${it.lamp.index}">Ver en el edificio</button>` : ""}
        </div>`;
    const kicker = (n, label) => `<p class="cs-k"><i></i>${n} — ${label}</p>`;
    let n = 0;
    const num = () => String(++n).padStart(2, "0");
    return {
      accent: p.color,
      crumb: `Planta ${it.floor} — Proyectos`,
      html: `
        <div class="cs">
        ${head(esc(p.title), esc(p.text))}
        ${p.meta ? `<dl class="cs-meta">${p.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
        ${links(true)}
        ${p.cover ? `<figure class="cs-cover">${shot(p.cover, true)}</figure>` : ""}
        ${p.figures ? `<ul class="cs-figures">${p.figures.map(([v, l]) => `<li><strong>${esc(v)}</strong><span>${esc(l)}</span></li>`).join("")}</ul>` : ""}
        ${p.problem ? `<section class="cs-sec">${kicker(num(), "El problema")}<p class="cs-big">${esc(p.problem)}</p></section>` : ""}
        ${
          p.parts
            ? `<section class="cs-sec">${kicker(num(), "Lo que se ve")}<div class="cs-parts">${p.parts
                .map(
                  (part, i) => `
              <article class="cs-part">
                <div class="cs-part-text">
                  <p class="cs-part-n">${String(i + 1).padStart(2, "0")}</p>
                  <h3>${esc(part.title)}</h3>
                  <p>${esc(part.text)}</p>
                </div>
                ${part.img ? `<figure>${shot(part.img)}</figure>` : ""}
              </article>`
                )
                .join("")}</div></section>`
            : ""
        }
        ${
          p.decisions
            ? `<section class="cs-sec">${kicker(num(), "Por dentro")}<ul class="cs-decisions">${p.decisions
                .map((d) => `<li><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p></li>`)
                .join("")}</ul></section>`
            : ""
        }
        <section class="cs-sec cs-end">
          ${kicker(num(), "Hecho con")}
          <ul class="tags">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          ${p.cover ? links(false) : ""}
        </section>
        <button type="button" class="link-back" data-go="proyectos">← Todos los proyectos</button>
        </div>`,
    };
  }

  room.addEventListener("click", (e) => {
    const cp = e.target.closest("[data-copy]");
    if (cp) return copyMail(cp);
    const goBtn = e.target.closest("[data-go]");
    if (goBtn) return enter(targetFromKey(goBtn.dataset.go));
    const proj = e.target.closest("[data-project]");
    if (proj) return enter({ kind: "project", item: PROJECTS[+proj.dataset.project] });
    const loc = e.target.closest("[data-locate]");
    if (loc) {
      state.locate = B.items.find((i) => i.index === +loc.dataset.locate);
      return leave();
    }
  });
  $("#room-back").addEventListener("click", leave);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.open) leave();
      else setMenu(false);
    }
  });

  // ── Navegación ────────────────────────────────────────────
  const menuBtn = $("#menu-btn");
  function setMenu(open) {
    navItems.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Cerrar" : "Menú";
  }
  menuBtn.addEventListener("click", () => setMenu(!navItems.classList.contains("is-open")));

  function markNav() {
    document.querySelectorAll(".nav [data-go]").forEach((b) => b.classList.toggle("is-active", b.dataset.go === state.key));
    updateLift(clamp(scrollY, 0, G.D));
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest(".nav [data-go], .ruler [data-go]");
    // En el edificio el ascensor solo lleva a la planta: se entra tocando la luz
    if (b && !state.open && b.closest(".ruler")) return ride.to(b.dataset.go);
    if (b) go(targetFromKey(b.dataset.go), b);
  });

  // Sonido: apagado por defecto (los navegadores solo dejan sonar tras un clic)
  const soundBtn = $("#sound-btn");
  soundBtn.addEventListener("click", () => {
    const on = Sound.toggle();
    soundBtn.setAttribute("aria-pressed", String(on));
    soundBtn.setAttribute("aria-label", on ? "Desactivar sonido" : "Activar sonido");
    soundBtn.classList.toggle("on", on);
  });

  // Día y noche: por defecto, de día (se aplica ya en el <head>); la elección se recuerda en este
  // navegador
  const modeBtn = $("#mode-btn");
  const isNight = () => root.dataset.mode === "noche";
  function setMode(night) {
    if (night) root.dataset.mode = "noche";
    else delete root.dataset.mode;
    modeBtn.setAttribute("aria-pressed", String(night));
    modeBtn.setAttribute("aria-label", night ? "Modo día" : "Modo noche");
    modeBtn.title = night ? "Modo día" : "Modo noche";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--paper").trim());
  }
  setMode(isNight());
  // El cambio de modo es quitar o poner el plano de papel: de día a noche, el papel se contrae
  // hasta quedar convertido en la luna; de noche a día, la luna se expande hasta cubrirlo todo.
  // Se hace con una transición de vista del navegador (si no la tiene, cambia sin más)
  modeBtn.addEventListener("click", async () => {
    const night = !isNight();
    Sound.mode(night);
    try {
      localStorage.setItem("modo", night ? "noche" : "dia");
    } catch {}
    if (!document.startViewTransition || reduceMotion || !moonGeo) setMode(night);
    else {
      // Si la luna está a la vista (en el edificio, sin haber bajado mucho) el gesto acaba o empieza
      // en ella; si no (dentro de una sala o más abajo), en la bombilla del menú: se apaga o se
      // enciende la luz. La luna sube al bajar un cuarto menos que el edificio
      let x = moonGeo.cx;
      let y = moonGeo.cy - 0.75 * clamp(scrollY, 0, G.D);
      let r = moonGeo.r;
      if (state.open || y + r * 0.5 < 0) {
        const b = modeBtn.getBoundingClientRect();
        [x, y, r] = [b.left + b.width / 2, b.top + b.height / 2, 0];
      }
      const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
      const big = `circle(${far.toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;
      const small = `circle(${r.toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px)`;
      root.classList.toggle("to-night", night);
      root.classList.toggle("to-day", !night);
      const vt = document.startViewTransition(() => setMode(night));
      let anim = null;
      try {
        await vt.ready;
        // Al final de la contracción el círculo de papel se funde con la luna real, y al inicio de
        // la expansión la luna se funde con el papel: así no hay saltos en ningún extremo
        const ease = "cubic-bezier(0.7, 0, 0.2, 1)";
        const frames = night
          ? [
              { clipPath: big, opacity: 1, easing: ease },
              { clipPath: small, opacity: 1, offset: 0.84 },
              { clipPath: small, opacity: 0 },
            ]
          : [
              { clipPath: small, opacity: 0 },
              { clipPath: small, opacity: 1, offset: 0.16, easing: ease },
              { clipPath: big, opacity: 1 },
            ];
        // fill: se queda en el estado final hasta que el navegador retira la transición; sin esto, la
        // capa vuelve un instante a pantalla completa y se ve un destello
        anim = root.animate(frames, { duration: 1300, fill: "forwards", pseudoElement: night ? "::view-transition-old(root)" : "::view-transition-new(root)" });
        await vt.finished;
      } catch {
        // Si se vuelve a pulsar antes de acabar, esta transición se salta (el modo ya se aplica igual)
      } finally {
        // Se retira al acabar: si se quedara congelada, en el siguiente cambio se aplicaría a la nueva
        // capa y la escondería de golpe, dejando ver el fondo
        anim?.cancel();
      }
      root.classList.remove("to-night", "to-day");
    }
  });

  // ── Lluvia fina ───────────────────────────────────────────
  // La luz que se está mirando tiñe las gotas que caen cerca, como una farola bajo la lluvia
  const glow = { target: null, last: null, k: 0 };
  function lightRain(target, on) {
    if (on) glow.target = glow.last = target;
    else if (glow.target === target) glow.target = null;
  }
  // Altura de una luz entre 0 (calle) y 1 (corona): de ahí sale su nota
  function levelOf(t) {
    const f = Building.floorAt(focusOf(t).y);
    return f === "PH" ? 1 : typeof f === "number" ? f / (Building.TOP_FLOOR + 1) : 0;
  }
  const colorOfTarget = (t) => (t.kind === "zone" ? SECTIONS.find((s) => s.id === t.id).color : t.item.p.color);
  const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  // Dónde están las gotas en cada momento (las usa el nombre mojado de la prueba ?nombre=lluvia)
  const rainNow = { drops: [], slant: 0.08, dpr: 1 };

  function startRain() {
    if (reduceMotion) return;
    const c = $("#rain");
    const ctx = c.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let drops = [];
    // Cuatro intensidades: las gotas de cada una se trazan juntas, de una sola pasada
    const SHADES = [0.07, 0.11, 0.15, 0.19];
    const drop = (init) => ({
      x: Math.random() * (W + H * 0.4), // de más a la derecha: con viento entran en diagonal
      y: init ? Math.random() * H : -30 - Math.random() * 200,
      l: (10 + Math.random() * 18) * dpr,
      v: (9 + Math.random() * 7) * dpr,
    });
    const size = () => {
      W = c.width = innerWidth * dpr;
      H = c.height = innerHeight * dpr;
      drops = Array.from({ length: Math.round(innerWidth / 8) }, (_, i) => ({ ...drop(true), o: SHADES[i % SHADES.length] }));
      drops.sort((a, b) => a.o - b.o);
    };
    size();
    addEventListener("resize", size);
    // Zona iluminada: una elipse centrada en la luz, que se extiende más hacia abajo
    const lightArea = () => {
      glow.k += ((glow.target ? 1 : 0) - glow.k) * 0.12;
      if (glow.k < 0.01 || !glow.last) return null;
      const t = glow.last;
      const p = toScreen(focusOf(t));
      const w = (t.kind === "zone" ? B.zones[t.id].box.x1 - B.zones[t.id].box.x0 : 20) * G.s;
      const rx = (w / 2 + 120) * dpr;
      return { x: p.x * dpr, y: (p.y + 30) * dpr, rx, up: 110 * dpr, down: 230 * dpr, rgb: rgbOf(colorOfTarget(t)), k: glow.k };
    };
    // Gotas de más que solo se ven dentro de la luz (en coordenadas relativas a la zona iluminada)
    const sheen = Array.from({ length: 34 }, () => ({ u: Math.random() * 2 - 1, f: Math.random(), l: 12 + Math.random() * 16, v: 10 + Math.random() * 6 }));
    const frame = () => {
      requestAnimationFrame(frame);
      if (root.classList.contains("room-open") && !root.classList.contains("falling")) return; // la sala la tapa
      ctx.clearRect(0, 0, W, H);
      // Viento: arriba del todo la lluvia cae muy inclinada y se endereza al bajar a la calle
      const alt = G.D ? 1 - clamp(scrollY, 0, G.D) / G.D : 0;
      const slant = 0.07 + 0.32 * alt * alt;
      Object.assign(rainNow, { drops, slant, dpr });
      const L = lightArea();
      if (L) {
        const top = L.y - L.up;
        const span = L.up + L.down;
        for (const s of sheen) {
          const x = L.x + s.u * L.rx;
          const y = top + s.f * span;
          const dy = (y - L.y) / (y < L.y ? L.up : L.down);
          const i = Math.max(0, 1 - s.u * s.u - dy * dy) * L.k;
          s.f += (s.v * dpr) / span;
          if (s.f > 1) Object.assign(s, { f: 0, u: Math.random() * 2 - 1 });
          if (i <= 0) continue;
          ctx.strokeStyle = `rgba(${L.rgb.join(", ")}, ${(0.75 * i).toFixed(3)})`;
          ctx.lineWidth = (0.7 + 0.5 * i) * dpr;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - s.l * dpr * slant, y + s.l * dpr);
          ctx.stroke();
        }
      }
      const base = isNight() ? [226, 230, 240] : [18, 18, 18]; // de noche, gotas claras
      // Las gotas normales van agrupadas por intensidad (un trazo por grupo, no uno por gota);
      // solo las que cruzan una luz se pintan aparte, teñidas
      // De noche, las gotas que pasan por delante de la luna se ven en tinta oscura (claras, sobre el
      // disco claro, desaparecerían)
      let M = null;
      if (isNight() && moonGeo) {
        const my = moonGeo.cy - 0.75 * clamp(scrollY, 0, G.D);
        if (my + moonGeo.r > 0) M = { x: moonGeo.cx * dpr, y: my * dpr, r2: (moonGeo.r * dpr) ** 2 };
      }
      const overMoon = [];
      let shade = -1;
      const flush = () => shade >= 0 && ctx.stroke();
      ctx.lineWidth = 0.8 * dpr;
      for (const d of drops) {
        let i = 0;
        if (L) {
          const dx = (d.x - L.x) / L.rx;
          const dy = (d.y + d.l / 2 - L.y) / (d.y < L.y ? L.up : L.down);
          i = Math.max(0, 1 - dx * dx - dy * dy) * L.k;
        }
        if (i > 0) {
          flush();
          shade = -1;
          const [r, g, b] = L.rgb.map((v, k) => Math.round(base[k] + (v - base[k]) * Math.min(1, i * 1.6)));
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(d.o + (0.9 - d.o) * i).toFixed(3)})`;
          ctx.lineWidth = (0.8 + 0.6 * i) * dpr;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.l * slant, d.y + d.l);
          ctx.stroke();
          ctx.lineWidth = 0.8 * dpr;
        } else if (M && (d.x - M.x) ** 2 + (d.y + d.l / 2 - M.y) ** 2 < M.r2) {
          overMoon.push(d.x, d.y, d.l);
        } else {
          if (d.o !== shade) {
            flush();
            shade = d.o;
            ctx.strokeStyle = `rgba(${base.join(", ")}, ${d.o})`;
            ctx.beginPath();
          }
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.l * slant, d.y + d.l);
        }
        d.y += d.v;
        d.x -= d.v * slant;
        if (d.y > H) Object.assign(d, drop(false));
      }
      flush();
      if (overMoon.length) {
        ctx.strokeStyle = "rgba(11, 11, 12, 0.3)";
        ctx.beginPath();
        for (let i = 0; i < overMoon.length; i += 3) {
          // (ya avanzaron este fotograma: se pintan donde estaban)
          ctx.moveTo(overMoon[i], overMoon[i + 1]);
          ctx.lineTo(overMoon[i] - overMoon[i + 2] * slant, overMoon[i + 1] + overMoon[i + 2]);
        }
        ctx.stroke();
      }
    };
    frame();
  }

  // La lluvia lava la tinta del nombre: cada gota que lo cruza deja un rastro más claro que se va
  // secando hasta que la tinta vuelve. Un lienzo encima del nombre lo pinta en el color del papel,
  // a medias, y solo deja ver la parte mojada; el rastro se guarda en otro lienzo que se va borrando
  function washName() {
    const h1 = $("#name");
    const PAD = 24;
    const view = document.createElement("canvas");
    view.className = "name-wet";
    h1.append(view);
    const wet = document.createElement("canvas");
    const vctx = view.getContext("2d");
    const wctx = wet.getContext("2d");
    let box = null;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const r = h1.getBoundingClientRect();
      box = { w: r.width + 2 * PAD, h: r.height + 2 * PAD, dpr };
      for (const c of [view, wet]) {
        c.width = box.w * dpr;
        c.height = box.h * dpr;
      }
      Object.assign(view.style, { left: `${-PAD}px`, top: `${-PAD}px`, width: `${box.w}px`, height: `${box.h}px` });
    };
    size();
    addEventListener("resize", size);
    const frame = () => {
      requestAnimationFrame(frame);
      if (state.open || intro.style.visibility === "hidden") return;
      const r = h1.getBoundingClientRect();
      const ox = r.left - PAD;
      const oy = r.top - PAD;
      const k = box.dpr;
      // El rastro se seca: se borra un poco cada fotograma
      wctx.globalCompositeOperation = "destination-out";
      wctx.fillStyle = "rgba(0, 0, 0, 0.035)";
      wctx.fillRect(0, 0, wet.width, wet.height);
      // Cada gota que pasa por encima moja su trazo, con un borde suave
      wctx.globalCompositeOperation = "source-over";
      wctx.lineCap = "round";
      const { drops, slant, dpr } = rainNow;
      for (const d of drops) {
        const x = d.x / dpr - ox;
        const y = d.y / dpr - oy;
        const l = d.l / dpr;
        if (x < -10 || x > box.w + 10 || y + l < 0 || y > box.h) continue;
        for (const [width, alpha] of [[10, 0.1], [4, 0.4]]) {
          wctx.strokeStyle = `rgba(0, 0, 0, ${alpha})`;
          wctx.lineWidth = width * k;
          wctx.beginPath();
          wctx.moveTo(x * k, y * k);
          wctx.lineTo((x - l * slant) * k, (y + l) * k);
          wctx.stroke();
        }
      }
      // El nombre lavado, recortado a lo mojado
      const cs = getComputedStyle(h1);
      vctx.setTransform(k, 0, 0, k, 0, 0);
      vctx.globalCompositeOperation = "source-over";
      vctx.clearRect(0, 0, box.w, box.h);
      vctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      vctx.letterSpacing = cs.letterSpacing;
      // En el color del papel y a medias: la lluvia lava la tinta sin llegar a borrarla del todo
      vctx.fillStyle = getComputedStyle(root).getPropertyValue("--paper").trim();
      vctx.globalAlpha = 0.3;
      const ascent = vctx.measureText("A").fontBoundingBoxAscent;
      for (const w of h1.querySelectorAll(".w")) {
        const wr = w.getBoundingClientRect();
        vctx.fillText(w.textContent, wr.left - ox, wr.top - oy + ascent);
      }
      vctx.globalAlpha = 1;
      vctx.setTransform(1, 0, 0, 1, 0, 0);
      vctx.globalCompositeOperation = "destination-in";
      vctx.drawImage(wet, 0, 0);
    };
    frame();
  }

  // ── Arranque ──────────────────────────────────────────────
  layout(true);
  // Con las fuentes ya cargadas, los textos miden otra cosa: se recolocan el nombre, la leyenda y la
  // presentación
  document.fonts?.ready.then(() => layout(true));
  startRain();
  if (!reduceMotion) washName();

  // ── Neones que se encienden: en la entrada y al aparecer en pantalla al bajar ──
  const crownSection = SECTIONS.find((s) => s.type === "crown");
  const crown = B.zones[crownSection?.id]?.g;
  const tubes = [...Object.values(B.zones).map((z) => z.g).filter((g) => g !== crown), ...B.items.map((it) => it.g)];
  const sideOf = new Map(Object.values(B.zones).map((z) => [z.g, z.side || []]));
  // La planta de título de Contacto va dentro de la corona: en la entrada se enciende aparte, con
  // sus ventanas laterales, cuando le llega la corriente
  const crownRows = crown ? B.zones[crownSection.id].rows : [];
  for (const r of crownRows) sideOf.set(r, B.zones[crownSection.id].side || []);
  const inView = (el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  // Enciende o apaga una luz junto con sus ventanas de la cara lateral
  const setLit = (g, on) => {
    for (const el of [g, ...(sideOf.get(g) || [])]) el.classList.toggle("unlit", !on);
  };
  // Apaga una luz hasta que le toque encenderse, o la enciende sin más
  const sleep = (g) => setLit(g, false);
  const wake = (g) => setLit(g, true);

  // Parpadeo de tubo de neón al arrancar.
  // Mientras haya alguno parpadeando, las luces cambian sin transición
  let igniting = 0;
  async function flicker(el, skipped = () => false) {
    tower.classList.toggle("igniting", ++igniting > 0);
    for (const ms of [50, 80, 40, 170, 70, 60]) {
      if (skipped()) break;
      setLit(el, el.classList.contains("unlit"));
      await wait(ms * (0.6 + Math.random() * 0.8));
    }
    setLit(el, true);
    tower.classList.toggle("igniting", --igniting > 0);
  }

  // Lo que está por debajo de la vista arranca apagado y se enciende al entrar en pantalla,
  // en orden y un poco escalonado si aparecen varias luces a la vez
  function igniteOnScroll() {
    let asleep = tubes.filter((g) => g.getBoundingClientRect().top >= innerHeight);
    asleep.forEach(sleep);
    let queue = Promise.resolve();
    const check = () => {
      const due = [];
      asleep = asleep.filter((g) => {
        const r = g.getBoundingClientRect();
        if (r.top > innerHeight * 0.88) return true;
        due.push([g, r]);
        return false;
      });
      due.sort((a, b) => a[1].top - b[1].top);
      for (const [g, r] of due) {
        // Si un salto de scroll la ha dejado atrás sin llegar a verse, se enciende sin más
        if (r.bottom < 0) {
          wake(g);
          continue;
        }
        queue = queue.then(() => {
          flicker(g);
          return wait(140);
        });
      }
      if (!asleep.length) removeEventListener("scroll", onScroll);
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        check();
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
  }

  // La antena despierta: la baliza de la punta da dos destellos y de ella baja la corriente, un
  // destello que recorre la antena y la aguja acelerando hasta meterse en la corona. Ahí empieza el
  // encendido del edificio
  async function wakeAntenna(skipped) {
    const b = B.beacon;
    if (!b) return;
    for (const ms of [130, 150, 130, 320]) {
      if (skipped()) return;
      b.beacon.classList.toggle("flash");
      await wait(ms);
    }
    const pts = b.path;
    const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    const total = segs.reduce((a, c) => a + c, 0);
    b.spark.classList.add("run");
    const t0 = performance.now();
    await new Promise((done) => {
      const step = (now) => {
        if (skipped()) return done();
        const p = clamp((now - t0) / 700, 0, 1);
        let d = total * p * p; // cae acelerando
        let i = 0;
        while (i < segs.length - 1 && d > segs[i]) d -= segs[i++];
        const f = segs[i] ? Math.min(1, d / segs[i]) : 1;
        b.spark.setAttribute("cx", (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f).toFixed(1));
        b.spark.setAttribute("cy", (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f).toFixed(1));
        if (p < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
    b.spark.classList.remove("run");
  }

  // Entrada: la baliza de la antena parpadea y suelta la corriente, que baja por la aguja y
  // enciende la corona en cascada. Luego sigue bajando por el edificio hasta la calle: cada luz se
  // enciende cuando la corriente llega a su altura y la cámara baja con ella en un solo
  // movimiento, hasta quedarse abajo, en Sobre mí (el vestíbulo).
  // Si el visitante toca algo a mitad, se enciende todo de golpe y la cámara se queda donde está
  async function powerOn() {
    let done = false;
    const skipped = () => done;
    // Las luces de la corona (sin su planta de título, que va con las demás)
    const crownLights = crown ? [...crown.querySelectorAll(".lit")].filter((el) => !el.closest(".title-row")) : [];
    // (el sonido y el modo noche no la cortan; ir a algún sitio desde el menú, sí)
    const interrupt = (e) => (!e.target?.closest?.(".nav") || e.target.closest("[data-go], a")) && finish();
    const INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"];
    const finish = () => {
      if (done) return;
      done = true;
      for (const el of [...crownLights, crown]) el?.classList.remove("unlit");
      [...tubes, ...crownRows].forEach(wake);
      tower.classList.remove("powering");
      for (const ev of INPUTS) removeEventListener(ev, interrupt);
    };
    for (const ev of INPUTS) addEventListener(ev, interrupt, { passive: true });

    tower.classList.add("powering");
    [...tubes, ...crownRows].forEach(sleep);
    for (const el of crownLights) el.classList.add("unlit");

    await wait(500);
    await wakeAntenna(skipped);
    if (done) return;
    // La corona, en cascada desde la punta, y un chasquido
    const lights = crownLights.map((el) => [el, el.getBoundingClientRect()]).sort((a, b) => a[1].top - b[1].top || a[1].left - b[1].left);
    for (const [el] of lights) {
      if (done) return;
      el.classList.remove("unlit");
      await wait(600 / lights.length);
    }
    for (const ms of [90, 60, 50, 120]) {
      if (done) return;
      crown?.classList.toggle("unlit");
      await wait(ms);
    }
    crown?.classList.remove("unlit");
    await wait(150);
    if (done) return;
    await runCurrent(skipped);
    if (done) return;
    finish();
    // En la calle, el ascensor llega a Sobre mí, con su "ding"
    ride.land(street.id);
  }

  // La corriente baja por el edificio, de la corona a la calle: arranca y frena suave, y cada luz
  // se enciende con su parpadeo al llegar la corriente a su altura. La cámara va detrás con un
  // muelle (sin arrancar en seco)
  function runCurrent(skipped) {
    const from = B.crown?.box.y1 ?? 0; // la base de la corona
    const to = Building.GROUND;
    const queue = [...tubes, ...crownRows]
      .map((g) => {
        const b = g.getBBox();
        return [g, b.y + b.height / 2];
      })
      .sort((a, b) => a[1] - b[1]);
    const duration = clamp((to - from) * 3.6, 3800, 5600);
    let cam = scrollY;
    return new Promise((resolve) => {
      const t0 = performance.now();
      let last = t0;
      root.classList.add("travelling");
      const step = (now) => {
        if (skipped()) {
          root.classList.remove("travelling");
          return resolve();
        }
        const p = Math.min(1, (now - t0) / duration);
        const y = from + (to - from) * (0.5 - Math.cos(Math.PI * p) / 2);
        while (queue.length && queue[0][1] <= y + 6) flicker(queue.shift()[0], skipped);
        // La cámara sigue a la corriente, con ella algo por encima del centro de la pantalla
        const want = clamp(G.topPad + y * G.s - G.Hv * 0.42, 0, G.D);
        cam += (want - cam) * (1 - Math.exp(-(now - last) / 240));
        last = now;
        scrollTo({ top: cam, behavior: "instant" });
        render();
        if (p < 1 || Math.abs(want - cam) > 0.5) return requestAnimationFrame(step);
        queue.forEach(([g]) => flicker(g, skipped));
        root.classList.remove("travelling");
        resolve();
      };
      requestAnimationFrame(step);
    });
  }

  // La visita empieza en la calle: Sobre mí, en el vestíbulo (la última sección, la de abajo)
  const street = { kind: "zone", id: SECTIONS[SECTIONS.length - 1].id };
  const toStreet = () => scrollTo(0, scrollFor(focusOf(street)));

  // Invitación a tocar el edificio (no hay ascensor ni textos que lo digan): si pasa un rato sin
  // que se toque nada, una de las luces que se ven "llama" con una subida de tensión, y cada poco
  // otra distinta. Deja de hacerlo en cuanto se entra por primera vez en una sala
  let explored = false;
  function inviteToTouch() {
    let idle = performance.now();
    const touched = () => (idle = performance.now());
    for (const ev of ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"]) addEventListener(ev, touched, { passive: true });
    addEventListener("scroll", touched, { passive: true });
    const id = setInterval(() => {
      if (explored) return clearInterval(id);
      if (state.open || state.busy || performance.now() - idle < 4500) return;
      if (tower.querySelector(".hot") || tower.classList.contains("powering")) return; // algo señalado o la entrada aún en marcha
      const lights = [...tubes, crown].filter((g) => g && inView(g) && !g.classList.contains("unlit"));
      if (!lights.length) return;
      const g = lights[Math.floor(Math.random() * lights.length)];
      g.classList.add("calling");
      setTimeout(() => g.classList.remove("calling"), 1300);
      idle = performance.now(); // la siguiente, unos segundos después
    }, 500);
  }

  // ── Ascensor con botones: sin scroll en el edificio ───────
  // La cámara solo va de sección en sección, en ascensor. Las paradas son botones: al pulsarlos
  // se hunden con su clic y su bip, sueltan una onda de su neón y su aro queda encendido hasta que
  // llega la cabina. La rueda, las flechas del teclado o deslizar el dedo llevan a la sección de
  // arriba o de abajo. Para entrar en una sala se toca su luz
  function setupButtons() {
    const stops = SECTIONS.filter((s) => B.zones[s.id]);
    const N = stops.length;
    const yOf = (i) => scrollFor(B.zones[stops[i].id].focus);
    // La sección más cercana a una altura de cámara. Si empatan (dos que se ven desde el mismo
    // sitio, arriba o abajo del todo), la del extremo: la corona arriba y la calle abajo
    const nearest = (y) => {
      const d = stops.map((_, i) => Math.abs(yOf(i) - y));
      const ties = d.map((_, i) => i).filter((i) => d[i] <= Math.min(...d) + 2);
      return y > G.D / 2 ? Math.max(...ties) : Math.min(...ties);
    };
    let target = nearest(clamp(scrollY, 0, G.D));
    let anim = 0;

    // Viaje: arranca y frena suave y tarda más cuanto más lejos va; si se pide otra sección a
    // mitad de camino, sigue hacia ella sin frenar en seco
    function to(i, ms) {
      i = clamp(i, 0, N - 1);
      if (i === target && (anim || Math.abs(yOf(i) - scrollY) < 2)) return; // ya va o ya está ahí
      const moving = !!anim;
      cancelAnimationFrame(anim);
      anim = 0;
      for (const b of liftButtons.children) b.classList.remove("called");
      target = i;
      clearTimeout(doors);
      car.classList.remove("open"); // cierra las puertas antes de salir
      const from = scrollY;
      const dist = yOf(i) - from;
      // A la misma altura (Sobre mí y Formación se ven desde el mismo sitio): cambia sin moverse
      // y la cabina se desliza hasta su botón
      if (Math.abs(dist) < 2) {
        shaft.classList.add("glide");
        setTimeout(() => shaft.classList.remove("glide"), 400);
        return arrive(i);
      }
      const btn = liftBtnOf(stops[i].id);
      btn.classList.add("called");
      root.classList.add("travelling");
      const duration = reduceMotion ? 0 : ms || clamp(500 + Math.abs(dist) * 0.45, 600, 2200);
      const ease = moving ? (t) => 1 - Math.pow(1 - t, 3) : (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const t0 = performance.now();
      const step = (now) => {
        const p = duration ? Math.min(1, (now - t0) / duration) : 1;
        scrollTo({ top: from + dist * ease(p), behavior: "instant" });
        render(); // en el mismo fotograma: el edificio y la cabina van a la vez
        if (p < 1) return (anim = requestAnimationFrame(step));
        anim = 0;
        btn.classList.remove("called");
        root.classList.remove("travelling");
        arrive(i);
      };
      anim = requestAnimationFrame(step);
    }
    // Al llegar: se apaga el aro, suena el "ding", la cabina abre las puertas y la luz de la
    // sección da un chispazo, para que se vea dónde se está
    let doors;
    function arrive(i) {
      root.classList.remove("travelling");
      Sound.ding();
      render();
      // Ha llegado: la cabina abre las puertas, deja ver el neón de la sección y las vuelve a cerrar
      clearTimeout(doors);
      car.classList.add("open");
      doors = setTimeout(() => car.classList.remove("open"), 1500);
      const g = B.zones[stops[i].id].g;
      g.classList.add("calling");
      setTimeout(() => g.classList.remove("calling"), 1300);
    }
    ride = {
      to: (id, ms) => to(stops.findIndex((s) => s.id === id), ms),
      // Llega a una sección en la que ya está la cámara (al acabar la entrada, en la calle)
      land: (id) => {
        target = stops.findIndex((s) => s.id === id);
        shaft.classList.add("glide");
        setTimeout(() => shaft.classList.remove("glide"), 400);
        arrive(target);
      },
      toY: (y) => to(nearest(y)),
      // La sección en la que está parada la cabina (o null si va de camino)
      at: (y) => (!anim && Math.abs(yOf(target) - y) < 3 ? stops[target] : null),
      // De camino: la sección a la que va, y si ya está llegando (frenando, a menos de un tercio de
      // pantalla)
      going: () => (anim ? stops[target] : null),
      arriving: (y) => (anim && Math.abs(yOf(target) - y) < G.Hv * 0.33 ? stops[target] : null),
    };
    // Si la cámara la mueve otro (al volver de una sala, "Ver en el edificio"...), la próxima
    // parada se cuenta desde la sección más cercana
    onCamera = (y) => {
      if (anim || Math.abs(yOf(target) - y) < 3) return;
      target = nearest(y);
    };

    // Pulsar una parada: el botón se hunde con su clic y suelta una onda (también con el teclado)
    const press = (btn) => {
      Sound.press();
      btn.classList.remove("pressed");
      void btn.offsetWidth; // para que la animación vuelva a empezar
      btn.classList.add("pressed");
      clearTimeout(btn.pressTimer);
      btn.pressTimer = setTimeout(() => btn.classList.remove("pressed"), 750);
    };
    liftButtons.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".lift-btn");
      if (btn && e.button === 0) press(btn);
    });
    liftButtons.addEventListener("keydown", (e) => {
      const btn = e.target.closest(".lift-btn");
      if (btn && (e.key === "Enter" || e.key === " ") && !e.repeat) press(btn);
    });

    // Rueda: un gesto, una sección (la inercia del trackpad no cuenta como más gestos).
    // El gesto se da por acabado tras 180 ms de silencio, pero quien gira la rueda deprisa o encadena
    // deslizamientos no deja nunca ese silencio y el edificio se quedaba sin responder hasta que paraba
    // (por ejemplo, para hacer clic). Por eso, con la rueda aún sonando, también cuenta como gesto nuevo:
    // un cambio de sentido, un empujón claro tras haber decaído la inercia, o una rueda que sigue
    // girando con la misma fuerza (la inercia decae; una rueda de ratón, no)
    let acc = 0;
    let wheelLock = false;
    let wheelTimer;
    let lockT = 0, lockDir = 0, peak = 0, valley = 0;
    addEventListener(
      "wheel",
      (e) => {
        if (state.open || e.ctrlKey) return;
        e.preventDefault();
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => ((wheelLock = false), (acc = 0)), 180);
        const d = Math.abs(e.deltaY);
        if (wheelLock) {
          const dt = performance.now() - lockT;
          const again =
            (d >= 4 && Math.sign(e.deltaY) !== lockDir && dt > 120) ||
            (dt > 250 && d > 15 && d > valley * 3) ||
            (dt > 650 && d > 15 && d >= peak * 0.9);
          peak = Math.max(peak, d);
          valley = Math.min(valley, d);
          if (!again) return;
          wheelLock = false;
          acc = 0;
        }
        acc += e.deltaY;
        if (Math.abs(acc) < 24) return;
        wheelLock = true;
        lockT = performance.now();
        lockDir = Math.sign(acc);
        peak = valley = d;
        to(target + Math.sign(acc));
      },
      { passive: false }
    );
    // Teclado: flechas y avance de página; inicio y fin, a la corona y a la calle
    addEventListener("keydown", (e) => {
      if (state.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const onControl = e.target.closest?.("button, [role='button'], a, input, textarea");
      const by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ...(onControl ? {} : { " ": e.shiftKey ? -1 : 1 }) }[e.key];
      if (by) to(target + by);
      else if (e.key === "Home") to(0);
      else if (e.key === "End") to(N - 1);
      else return;
      e.preventDefault();
    });
    // Dedo: deslizar hacia arriba baja por el edificio, como al hacer scroll
    let touchY = null;
    addEventListener("touchstart", (e) => (touchY = state.open ? null : e.touches[0].clientY), { passive: true });
    addEventListener("touchmove", (e) => touchY != null && e.cancelable && e.preventDefault(), { passive: false });
    addEventListener("touchend", (e) => {
      if (touchY == null) return;
      const dy = touchY - e.changedTouches[0].clientY;
      touchY = null;
      if (Math.abs(dy) > 36) to(target + Math.sign(dy));
    });
  }
  setupButtons();

  // Enlace directo a una sala (p. ej. index.html#contacto)
  const initial = targetFromKey(location.hash.slice(1));
  if (initial) {
    scrollTo(0, scrollFor(focusOf(initial)));
    render();
    enter(initial, null, null);
  }
  // La entrada se ve solo la primera vez en cada visita
  let introSeen = false;
  try {
    introSeen = sessionStorage.getItem("intro") === "1" && !new URLSearchParams(location.search).has("intro"); // ?intro la fuerza
    sessionStorage.setItem("intro", "1");
  } catch {}
  // La entrada empieza arriba y acaba bajando a la calle; sin ella (ya vista en esta visita), la
  // cámara ya está en la calle. Al recargar no se recupera el punto en el que se estaba
  history.scrollRestoration = "manual";
  const playIntro = !initial && !reduceMotion && !introSeen;
  if (!initial && !playIntro) {
    toStreet();
    render();
  }
  if (!initial && !reduceMotion) {
    // En la entrada, la corriente enciende cada luz al pasar; si no, se encienden al aparecer
    if (playIntro) powerOn();
    else igniteOnScroll();
    inviteToTouch();
    cursorLight();
  }

  // El cursor como luz: los cristales apagados que quedan cerca del puntero devuelven un reflejo,
  // más fuerte cuanto más cerca, como al pasar una linterna por la fachada
  function cursorLight() {
    if (reduceMotion || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const panes = [...tower.querySelectorAll(".sheen")].map((el) => {
      const b = el.getBBox();
      return { el, x: b.x + b.width / 2, y: b.y + b.height / 2, on: false };
    });
    const R = 85; // alcance, en unidades del dibujo
    let at = null;
    let queued = false;
    const apply = () => {
      queued = false;
      const m = at && tower.getScreenCTM();
      const x = m ? (at.x - m.e) / m.a : 0;
      const y = m ? (at.y - m.f) / m.d : 0;
      for (const p of panes) {
        const d = m ? Math.hypot(p.x - x, p.y - y) : Infinity;
        if (d < R) {
          const k = 1 - d / R;
          p.el.style.opacity = (0.06 + 0.5 * k * k).toFixed(3);
          p.on = true;
        } else if (p.on) {
          p.el.style.opacity = "";
          p.on = false;
        }
      }
    };
    const move = (pt) => {
      at = pt;
      if (!queued) requestAnimationFrame(apply);
      queued = true;
    };
    addEventListener("pointermove", (e) => e.pointerType === "mouse" && move(state.open ? null : { x: e.clientX, y: e.clientY }), { passive: true });
    document.addEventListener("pointerleave", () => move(null));
    addEventListener("blur", () => move(null));
  }

  // Medidor para probar el rendimiento (solo con ?fps en la dirección): fotogramas por segundo y
  // el peor fotograma del último segundo
  if (new URLSearchParams(location.search).has("fps")) {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:999;padding:6px 10px;background:#000;color:#fff;font:12px/1.4 ui-monospace,Consolas,monospace;pointer-events:none";
    document.body.append(box);
    let n = 0;
    let worst = 0;
    let last = performance.now();
    let since = last;
    const tick = (now) => {
      requestAnimationFrame(tick);
      n++;
      worst = Math.max(worst, now - last);
      last = now;
      if (now - since < 1000) return;
      box.textContent = `${Math.round((n * 1000) / (now - since))} fps · peor ${worst.toFixed(0)} ms`;
      n = 0;
      worst = 0;
      since = now;
    };
    requestAnimationFrame(tick);
  }
})();
