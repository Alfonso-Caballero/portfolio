/*
 * Rascacielos en estilo ilustración vectorial y suelo mojado, generados en SVG.
 * No hace falta tocar este archivo para cambiar contenido: usa js/data.js.
 */
const Building = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const GROUND = 1500;
  const BELOW = 240; // suelo visible delante del edificio
  const HORIZON = GROUND - 70;
  const FH = 30; // altura de planta: plantas altas, con muro entre ventanas
  const WIN_H = 18; // alto de ventana
  const WIN_MARGIN = 9; // muro a cada lado de la ventana dentro del vano (ventanas estrechas)
  const WIN_DEPTH = 4.5; // profundidad del hueco de las ventanas
  const WIN_OPTS = { sill: true, lintel: true };
  const PARAPET = 8;
  const CORNICE = 4;
  const PIER = 6; // pilastras que sobresalen de la fachada
  const BAY = 32; // ancho aproximado de cada vano de ventanas
  const OBLIQUE = { x: 0.55, y: -0.18 }; // proyección oblicua: desplazamiento por unidad de profundidad
  let OB = OBLIQUE; // en alzado (solo la fachada de frente) la profundidad no se ve: { x: 0, y: 0 }
  let ELEV = false; // alzado: el relieve se marca con biseles de luz (arriba e izquierda) y sombra
  const INK = "#111111"; // charcos y antena
  const GLASS = "url(#gGlass)"; // vidrio oscuro con un reflejo sutil
  const GLASS_SIDE = "url(#gGlassSide)";

  // Paletas: "light" (torre blanca) y "dark" (torre negra, dibujada en negativo)
  const THEMES = {
    light: {
      crown: "arches",
      archGrad: ["#e9e9e5", "#ffffff", "#f7f7f4", "#dedeD9", "#cfcfca"],
      line: INK,
      wall: { top: "#ffffff", front: "url(#gWall)", side: "url(#gWallSide)" },
      pier: { top: "#ffffff", front: "#ffffff", side: "#cfcfc9" },
      cornice: { top: "#ffffff", front: "#f1f1ee", side: "#bdbdb7" },
      kit: { top: "#f7f7f4", front: "#d8d8d1", side: "#9e9e97" },
      tank: { top: "#e8e2d6", front: "#cfc6b4", side: "#9c9382" },
      bay: "#f3f3f0",
      baySide: "#c2c2bc",
      jamb: "#d9d9d4",
      jambSide: "#e8e8e3",
      jambBottom: "#bdbdb7",
      sill: { top: "#ffffff", front: "#e2e2dc", side: "#c4c4be" },
      frame: INK,
      lobby: "#24282d",
      band: "#f4f4f0",
      wallGrad: ["#ffffff", "#f6f6f3"],
      wallSideGrad: ["#dadad4", "#cbcbc5"],
      glass: ["#16191d", "#2d343b", "#121417", "#283037", "#111316", "#262d34", "#121417"],
      glassSide: ["#0e1012", "#1b1f23", "#0c0d0f"],
    },
    dark: {
      dark: true,
      crown: "arches",
      archGrad: ["#050505", "#1a1a1c", "#2c2c30", "#141416", "#050505"],
      line: "#2f2f34",
      wall: { top: "#2a2a2e", front: "url(#gWall)", side: "url(#gWallSide)" },
      pier: { top: "#333338", front: "#151517", side: "#030303" },
      cornice: { top: "#3a3a3f", front: "#18181b", side: "#040404" },
      kit: { top: "#333338", front: "#18181b", side: "#040404" },
      tank: { top: "#36322e", front: "#1c1a17", side: "#080706" },
      bay: "#070708",
      baySide: "#020202",
      jamb: "#26262a",
      jambSide: "#2e2e33",
      jambBottom: "#0e0e10",
      sill: { top: "#3c3c42", front: "#1a1a1d", side: "#0a0a0b" },
      frame: "#34343a",
      lobby: "#1c1e21",
      band: "#0b0b0c",
      wallGrad: ["#0c0c0d", "#060607"],
      wallSideGrad: ["#030303", "#000000"],
      glass: ["#1b1e21", "#2c3136", "#17191c", "#282d32", "#16181b", "#262a2f", "#181a1d"],
      glassSide: ["#0d0e10", "#15171a", "#0b0c0d"],
    },
  };
  // Torre negra con las ventanas apagadas en blanco
  THEMES.darkWhite = {
    ...THEMES.dark,
    glass: ["#ffffff", "#eef0f2", "#ffffff", "#e7eaed", "#fbfbfb", "#eceef1", "#ffffff"],
    glassSide: ["#cfd3d7", "#dde0e3", "#c8ccd0"],
  };
  let T = THEMES.light;
  let DEFS = null; // <defs> del edificio actual (para crear degradados bajo demanda)
  let BEACON = null; // baliza de la antena y recorrido de la corriente que baja por la aguja
  let CROWN_INFO = null; // caja y centro de la corona (para la luna)

  const PODIUM = { x0: 120, x1: 480, z0: 0, z1: 120, yBot: GROUND, yTop: GROUND - 100 };
  // Cuerpos del rascacielos, de abajo arriba (retranqueos)
  const TIERS = [
    { x0: 150, x1: 450, z0: 10, z1: 110, floors: 10 },
    { x0: 178, x1: 422, z0: 18, z1: 102, floors: 12 },
    { x0: 206, x1: 394, z0: 26, z1: 94, floors: 7 },
    { x0: 232, x1: 368, z0: 34, z1: 86, floors: 4 },
  ];
  let yCursor = PODIUM.yTop - CORNICE;
  let floorCursor = 5; // plantas 1 a 4: vestíbulo y basamento
  for (const t of TIERS) {
    t.yBot = yCursor;
    t.yTop = yCursor - t.floors * FH - PARAPET;
    t.firstFloor = floorCursor;
    floorCursor += t.floors;
    yCursor = t.yTop - CORNICE;
  }
  const TOP_FLOOR = floorCursor - 1;
  const LAST = TIERS[TIERS.length - 1];
  // Corona escalonada y aguja
  const CROWN = [
    { x0: 250, x1: 350, z0: 40, z1: 80, h: 52, slots: 4 },
    { x0: 266, x1: 334, z0: 46, z1: 74, h: 40, slots: 3 },
    { x0: 280, x1: 320, z0: 52, z1: 68, h: 28, slots: 2 },
  ];
  yCursor = LAST.yTop - CORNICE;
  for (const c of CROWN) {
    c.yBot = yCursor;
    c.yTop = yCursor - c.h;
    yCursor = c.yTop;
  }
  const SPIRE = { base: yCursor, tip: 64 };

  const P = (x, y, z) => [x + z * OB.x, y + z * OB.y];
  const pts = (...ps) => ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const sideMatrix = (v) => `matrix(${OB.x} ${OB.y} 0 1 ${(v.x1 + v.z0 * OB.x).toFixed(2)} ${(v.z0 * OB.y).toFixed(2)})`;

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  // Aleatorio con semilla: los charcos se ven igual en cada visita
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

  function gradient(defs, id, stops, attrs) {
    const g = el("linearGradient", { id, ...attrs }, defs);
    stops.forEach(([offset, color, opacity = 1]) => el("stop", { offset, "stop-color": color, "stop-opacity": opacity }, g));
  }

  function defs(svg) {
    const d = (DEFS = el("defs", {}, svg));
    const user = { gradientUnits: "userSpaceOnUse" };
    // Reflejos del cielo continuos por toda la fachada
    const spread = (colors) => colors.map((c, i) => [i / (colors.length - 1), c]);
    gradient(d, "gGlass", spread(T.glass), { ...user, x1: 120, y1: 0, x2: 480, y2: 1500 });
    gradient(d, "gGlassSide", spread(T.glassSide), { ...user, x1: 0, y1: 0, x2: 0, y2: 1500 });
    gradient(d, "gWall", spread(T.wallGrad), { ...user, x1: 0, y1: 0, x2: 0, y2: 1500 });
    gradient(d, "gWallSide", spread(T.wallSideGrad), { ...user, x1: 0, y1: 0, x2: 0, y2: 1500 });
    gradient(d, "gArch", spread(T.archGrad), { x1: 0, y1: 0, x2: 1, y2: 0 });
    gradient(d, "gShade", [[0, "#000", 0.12], [1, "#000", 0]], { x1: 0, y1: 0, x2: 0, y2: 1 });
    gradient(d, "gLintel", [[0, "#000", 0.65], [1, "#000", 0]], { x1: 0, y1: 0, x2: 0, y2: 1 });
    const soft = el("filter", { id: "mSoft", x: "-50%", y: "-50%", width: "200%", height: "200%" }, d);
    el("feGaussianBlur", { stdDeviation: 9 }, soft);
    // Brillo de neón ceñido a la ventana (el halo amplio lo pone haloFor, en degradado)
    const neon = el("filter", { id: "mNeon", x: "-150%", y: "-150%", width: "400%", height: "400%" }, d);
    el("feGaussianBlur", { in: "SourceGraphic", stdDeviation: 2, result: "b" }, neon);
    el("feGaussianBlur", { in: "SourceGraphic", stdDeviation: 6, result: "mid" }, neon);
    const m = el("feMerge", {}, neon);
    el("feMergeNode", { in: "mid" }, m);
    el("feMergeNode", { in: "b" }, m);
    el("feMergeNode", { in: "b" }, m);
    el("feMergeNode", { in: "b" }, m);
    el("feMergeNode", { in: "SourceGraphic" }, m);
    // El mismo brillo con más tensión, para la luz que se está mirando
    const hot = el("filter", { id: "mNeonHot", x: "-200%", y: "-200%", width: "500%", height: "500%" }, d);
    el("feGaussianBlur", { in: "SourceGraphic", stdDeviation: 2.5, result: "b" }, hot);
    el("feGaussianBlur", { in: "SourceGraphic", stdDeviation: 9, result: "mid" }, hot);
    const mh = el("feMerge", {}, hot);
    for (const n of ["mid", "mid", "b", "b", "b", "SourceGraphic"]) el("feMergeNode", { in: n }, mh);
  }

  // Degradado radial de halo para un color (se crea la primera vez que se pide)
  function haloFor(color) {
    const id = `gHalo-${color.replace(/[^a-z0-9]/gi, "")}`;
    if (!DEFS.querySelector(`#${id}`)) {
      const g = el("radialGradient", { id }, DEFS);
      [[0, 0.9], [0.45, 0.38], [1, 0]].forEach(([offset, a]) => el("stop", { offset, "stop-color": color, "stop-opacity": a }, g));
    }
    return `url(#${id})`;
  }

  // Luz que cae de la ventana sobre el alféizar y el muro: elipse que se apaga hacia abajo
  function spillFor(color) {
    const id = `gSpill-${color.replace(/[^a-z0-9]/gi, "")}`;
    if (!DEFS.querySelector(`#${id}`)) {
      const g = el("radialGradient", { id, cx: 0.5, cy: 0, r: 0.75 }, DEFS);
      [[0, 0.55], [0.5, 0.18], [1, 0]].forEach(([offset, a]) => el("stop", { offset, "stop-color": color, "stop-opacity": a }, g));
    }
    return `url(#${id})`;
  }

  // Charco de luz en el suelo: se apaga al alejarse de la puerta
  function poolFor(color) {
    const id = `gPool-${color.replace(/[^a-z0-9]/gi, "")}`;
    if (!DEFS.querySelector(`#${id}`)) {
      const g = el("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, DEFS);
      [[0, 0.6], [0.45, 0.22], [1, 0]].forEach(([offset, a]) => el("stop", { offset, "stop-color": color, "stop-opacity": a }, g));
    }
    return `url(#${id})`;
  }

  // Caja con las tres caras visibles y aristas marcadas
  function box(g, b, tone = T.wall, edge = 1.3) {
    const { x0, x1, yTop, yBot, z0, z1 } = b;
    const stroke = { stroke: T.line, "stroke-width": edge, "stroke-linejoin": "miter" };
    el("polygon", { points: pts(P(x0, yTop, z0), P(x1, yTop, z0), P(x1, yTop, z1), P(x0, yTop, z1)), fill: tone.top, ...stroke }, g);
    el("polygon", { points: pts(P(x1, yTop, z0), P(x1, yTop, z1), P(x1, yBot, z1), P(x1, yBot, z0)), fill: tone.side, ...stroke }, g);
    el("polygon", { points: pts(P(x0, yTop, z0), P(x1, yTop, z0), P(x1, yBot, z0), P(x0, yBot, z0)), fill: tone.front, ...stroke }, g);
    if (ELEV) bevel(g, x0, yTop, x1 - x0, yBot - yTop, tone);
  }

  // Bisel de alzado: la luz llega de arriba a la izquierda, así que el canto de arriba y el de la
  // izquierda brillan (el color de la cara superior) y el de la derecha queda en sombra
  function bevel(g, x, y, w, h, tone, size = 1.4) {
    const s = Math.min(size, w / 4, h / 4);
    const b = el("g", { class: "bevel", "pointer-events": "none" }, g);
    el("rect", { x, y, width: w, height: s, fill: tone.top }, b);
    el("rect", { x, y, width: s, height: h, fill: tone.top, opacity: 0.55 }, b);
    el("rect", { x: x + w - s, y: y + s, width: s, height: h - s, fill: tone.side }, b);
  }

  function cornice(g, v) {
    box(g, { x0: v.x0 - 3, x1: v.x1 + 3, yTop: v.yTop - CORNICE, yBot: v.yTop, z0: v.z0 - 3, z1: v.z1 + 3 }, T.cornice, 1.1);
  }

  // Azotea de un retranqueo: barandilla, máquinas, respiraderos y depósito de agua
  // part "back": lo que queda tras el cuerpo superior (se dibuja antes que él)
  // part "front": la franja derecha, que queda delante (se dibuja después)
  function rooftop(g, t, next, withTank, part) {
    const base = t.yTop - CORNICE;
    const z0 = t.z0 - 3;
    const z1 = t.z1 + 3;
    const left = { a: t.x0 - 3, b: next.x0 };
    const right = { a: next.x1, b: t.x1 + 3 };
    const thin = { stroke: T.line, "stroke-width": 0.6, fill: "none" };

    // En alzado, en vez de barandillas y máquinas (que de frente se leen como bultos sueltos), un
    // pináculo escalonado sobre cada pilastra de esquina: marca la silueta de los retranqueos
    if (ELEV) {
      if (part === "back") finial(g, t.x0 + PIER / 2, base);
      else {
        finial(g, t.x1 - PIER / 2, base);
        if (withTank) waterTank(g, next.x1 + (t.x1 - next.x1) / 2 - 3, base, t.z0 + 26);
      }
      return;
    }

    // Barandilla en el borde delantero y en el lateral izquierdo
    const rail = (pa, pb) => {
      const [ax, ay] = pa;
      const [bx, by] = pb;
      el("path", { d: `M${ax.toFixed(1)},${(ay - 4).toFixed(1)} L${bx.toFixed(1)},${(by - 4).toFixed(1)}`, ...thin }, g);
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 7));
      let posts = "";
      for (let i = 0; i <= n; i++) {
        const x = ax + ((bx - ax) * i) / n;
        const y = ay + ((by - ay) * i) / n;
        posts += `M${x.toFixed(1)},${y.toFixed(1)} v-4 `;
      }
      el("path", { d: posts, ...thin, "stroke-width": 0.45 }, g);
    };
    if (part === "back") {
      rail(P(left.a, base, z0), P(left.a, base, z1));
      rail(P(left.a, base, z0), P(left.b - 2, base, z0));
      // Franja izquierda: depósito de agua o máquinas de climatización, y un respiradero. Todo va
      // a este lado: en el derecho taparían las ventanas laterales de la planta de título de encima
      const lw = left.b - left.a;
      if (lw > 16) {
        if (withTank) waterTank(g, left.a + lw / 2, base, t.z0 + 4);
        else box(g, { x0: left.a + 4, x1: left.a + 4 + Math.min(18, lw - 8), z0: t.z0 + 14, z1: t.z0 + 32, yTop: base - 10, yBot: base }, T.kit, 0.8);
        box(g, { x0: left.a + 6, x1: left.a + 11, z0: t.z0 + 46, z1: t.z0 + 51, yTop: base - 16, yBot: base }, T.kit, 0.7);
      }
      return;
    }

    // Franja derecha: solo la barandilla
    rail(P(right.a + 2, base, z0), P(right.b, base, z0));
  }

  // Depósito de agua sobre patas, con aros y tejado cónico
  function waterTank(g, cx, base, tz) {
    let legs = "";
    for (const [dx, dz] of [[-6, 0], [6, 0], [-6, 14], [6, 14]]) {
      const [x, y] = P(cx + dx, base, tz + dz);
      legs += `M${x.toFixed(1)},${y.toFixed(1)} v-11 `;
    }
    el("path", { d: legs, stroke: T.line, "stroke-width": 1, fill: "none" }, g);
    const tank = { x0: cx - 8, x1: cx + 8, z0: tz - 1, z1: tz + 15, yTop: base - 32, yBot: base - 11 };
    box(g, tank, T.tank, 0.9);
    // Aros del depósito
    const [hx, hy] = P(tank.x0, tank.yBot - 6, tank.z0);
    el("path", { d: `M${hx.toFixed(1)},${hy.toFixed(1)} h16 M${hx.toFixed(1)},${(hy - 8).toFixed(1)} h16`, stroke: T.line, "stroke-width": 0.6 }, g);
    // Tejado cónico
    const apex = P(cx, tank.yTop - 10, tz + 7);
    el("polygon", { points: pts(P(tank.x1, tank.yTop, tank.z0), P(tank.x1, tank.yTop, tank.z1), apex), fill: T.tank.side, stroke: T.line, "stroke-width": 0.8 }, g);
    el("polygon", { points: pts(P(tank.x0, tank.yTop, tank.z0), P(tank.x1, tank.yTop, tank.z0), apex), fill: T.tank.front, stroke: T.line, "stroke-width": 0.8 }, g);
  }

  // Pináculo Art Deco de tres escalones sobre una pilastra de esquina (alzado)
  function finial(g, cx, base) {
    let y = base;
    for (const [w, h] of [[PIER + 5, 6], [PIER + 1, 7], [PIER - 2.5, 6]]) {
      box(g, { x0: cx - w / 2, x1: cx + w / 2, z0: 0, z1: 0, yTop: y - h, yBot: y }, T.cornice, 0.8);
      y -= h;
    }
  }

  // Hueco hundido: se ven el derrame izquierdo e inferior y el vidrio al fondo
  // Hueco hundido en el muro. Se ven el derrame lateral (más claro) e inferior (más oscuro)
  // y el vidrio al fondo. Opciones: lintel (sombra del muro sobre el cristal) y sill (alféizar)
  function recessed(parent, x, y, w, h, glass, depth = 3, frame = T.frame, opts = {}) {
    // En alzado se deja un derrame lateral fino, como la sombra del muro dentro del hueco
    const rx = ELEV ? depth * 0.3 : depth * OB.x;
    const rb = Math.max(-depth * OB.y, depth * 0.35); // alto del derrame inferior
    const g = el("g", {}, parent);
    el("rect", { x, y, width: w, height: h, fill: T.jambBottom || T.jamb, class: "rev-bottom" }, g);
    el("rect", { x, y, width: rx, height: h, fill: T.jambSide || T.jamb, class: "rev-side" }, g);
    const pane = el("rect", { x: x + rx, y, width: w - rx, height: h - rb, fill: glass }, g);
    const pw = w - rx;
    const ph = h - rb;
    if (glass === GLASS) {
      // Reflejo diagonal muy sutil en el vidrio apagado
      const px = x + rx;
      el("polygon", { points: pts([px + pw * 0.5, y], [px + pw * 0.78, y], [px + pw * 0.3, y + ph], [px + pw * 0.04, y + ph]), fill: "#ffffff", opacity: 0.06, class: "sheen" }, g);
    }
    if (opts.lintel) el("rect", { x: x + rx, y, width: pw, height: ph * 0.42, fill: "url(#gLintel)", class: "lintel" }, g);
    el("rect", { x, y, width: w, height: h, fill: "none", stroke: frame, "stroke-width": 0.8 }, g);
    if (opts.sill) {
      // Alféizar que sobresale bajo la ventana: cara superior, frontal y lateral
      const sx = x - 1.5;
      const sw = w + 3;
      const dx = -2.2 * OB.x;
      const dy = ELEV ? 1.2 : -2.2 * OB.y; // en alzado, el canto de arriba (con luz) y el frente debajo
      const sy = y + h;
      el("polygon", { points: pts([sx, sy], [sx + sw, sy], [sx + sw + dx, sy + dy], [sx + dx, sy + dy]), fill: T.sill.top, class: "sill" }, g);
      el("polygon", { points: pts([sx + sw, sy], [sx + sw + dx, sy + dy], [sx + sw + dx, sy + dy + 1.7], [sx + sw, sy + 1.7]), fill: T.sill.side }, g);
      el("rect", { x: sx + dx, y: sy + dy, width: sw, height: 1.7, fill: T.sill.front, stroke: T.line, "stroke-width": 0.35 }, g);
    }
    return { g, pane, rx, ry: -rb };
  }

  // Ventana encendida: color sólido con brillo ceñido y un halo circular que late.
  // Si es un hueco con derrames, además la luz tiñe sus paredes y cae sobre el alféizar y el muro
  function neonPane(pane, color, { halo = true } = {}) {
    pane.setAttribute("fill", color);
    pane.setAttribute("filter", "url(#mNeon)");
    pane.classList.add("lit");
    if (pane.tagName !== "rect" || !pane.parentNode) return;
    const g = pane.parentNode;
    const x = +pane.getAttribute("x");
    const y = +pane.getAttribute("y");
    const w = +pane.getAttribute("width");
    const h = +pane.getAttribute("height");

    const side = g.querySelector(".rev-side");
    const bottom = g.querySelector(".rev-bottom");
    if (side && bottom) {
      side.setAttribute("fill", color);
      side.setAttribute("fill-opacity", 0.7);
      bottom.setAttribute("fill", color);
      bottom.setAttribute("fill-opacity", 0.4);
      side.classList.add("rev-lit");
      bottom.classList.add("rev-lit");
      g.querySelector(".lintel")?.setAttribute("opacity", 0.5);
      const bx = +bottom.getAttribute("x");
      const bw = +bottom.getAttribute("width");
      const by = +bottom.getAttribute("y") + +bottom.getAttribute("height");
      g.prepend(el("rect", { x: bx - 5, y: by, width: bw + 10, height: 18, fill: spillFor(color), class: "spill" }));
    }

    if (!halo) return;
    pane.before(el("circle", {
      cx: (x + w / 2).toFixed(1),
      cy: (y + h / 2).toFixed(1),
      r: (Math.max(w, h) * 1.3).toFixed(1),
      fill: haloFor(color),
      class: "halo",
      style: `animation-delay:${(-Math.random() * 2.6).toFixed(2)}s`,
    }));
  }

  // Reparto de vanos y pilastras en un ancho dado
  function bays(width, odd) {
    let n = Math.max(2, Math.round((width - PIER) / (BAY + PIER)));
    if (odd && n % 2 === 0) n += 1;
    return { n, w: (width - PIER * (n + 1)) / n };
  }

  // Fachada: vanos hundidos con una ventana por planta y pilastras delante
  function facade(g, t, rows, from = t.yBot, floors = t.floors, firstFloor = t.firstFloor) {
    const w = t.x1 - t.x0;
    const [fx] = P(t.x0, 0, t.z0);
    const dy = t.z0 * OB.y;
    const { n, w: bw } = bays(w, t.odd);
    const depth = t.z1 - t.z0;
    const side = bays(depth);
    // En el tramo más estrecho el muro a los lados de la ventana lateral se reduce para que quepa
    const sm = Math.min(WIN_MARGIN, (side.w - 6) / 2);
    const front = el("g", {}, g);
    const sideG = el("g", { transform: sideMatrix(t) }, g);

    for (let b = 0; b < n; b++) {
      const bx = fx + PIER + b * (bw + PIER);
      el("rect", { x: bx, y: t.yTop + PARAPET + dy, width: bw, height: t.yBot - t.yTop - PARAPET, fill: T.bay }, front);
    }
    for (let b = 0; b < side.n; b++) {
      el("rect", { x: PIER + b * (side.w + PIER), y: t.yTop + PARAPET, width: side.w, height: t.yBot - t.yTop - PARAPET, fill: T.baySide }, sideG);
    }

    for (let k = 0; k < floors; k++) {
      const floor = firstFloor + k;
      const yLocal = from - (k + 1) * FH + (FH - WIN_H) / 2;
      const y = yLocal + dy;
      const ww = bw - 2 * WIN_MARGIN;
      const row = { floor, tier: t, y, h: WIN_H, front: [], side: [] };
      for (let b = 0; b < n; b++) {
        const x = fx + PIER + b * (bw + PIER) + WIN_MARGIN;
        const win = recessed(front, x, y, ww, WIN_H, GLASS, WIN_DEPTH, T.frame, WIN_OPTS);
        row.front.push({ ...win, floor, x, y, w: ww, cx: x + ww / 2, cy: y + WIN_H / 2 });
      }
      for (let b = 0; b < side.n; b++) {
        row.side.push(el("rect", { x: PIER + b * (side.w + PIER) + sm, y: yLocal, width: side.w - 2 * sm, height: WIN_H, fill: GLASS_SIDE, stroke: T.frame, "stroke-width": 0.6 }, sideG));
      }
      row.x0 = row.front[0].x;
      row.x1 = row.front[n - 1].x + row.front[n - 1].w;
      if (rows) rows[floor] = row;
    }

    // Pilastras: sobresalen y proyectan su cara lateral sobre el vano siguiente
    for (let i = 0; i <= n; i++) {
      const x0 = t.x0 + i * (bw + PIER);
      box(g, { x0, x1: x0 + PIER, z0: t.z0 - 3, z1: t.z0, yTop: t.yTop, yBot: t.yBot }, T.pier, 0.8);
    }
    // Sombra bajo la cornisa
    if (!t.odd) {
      const [sx, sy] = P(t.x0 - 3, t.yTop, t.z0 - 3);
      el("rect", { x: sx, y: sy, width: w + 6, height: 16, fill: "url(#gShade)", "pointer-events": "none" }, g);
    }
  }

  function podium(g, name) {
    const v = PODIUM;
    box(g, v);
    const [fx] = P(v.x0, 0, v.z0);
    const w = v.x1 - v.x0;
    // Dos plantas de oficinas arriba, rótulo y vestíbulo acristalado abajo
    facade(g, { ...v, yBot: v.yBot - 52, odd: true }, null, v.yBot - 52, 1, 3);
    const { n, w: bw } = bays(w, true);
    for (let b = 0; b < n; b++) {
      const x = fx + PIER + b * (bw + PIER);
      recessed(g, x, GROUND - 40, bw, 40, T.lobby, 5);
    }
    for (let i = 0; i <= n; i++) {
      const x0 = v.x0 + i * (bw + PIER);
      box(g, { x0, x1: x0 + PIER, z0: v.z0 - 3, z1: v.z0, yTop: GROUND - 40, yBot: GROUND }, T.pier, 0.8);
    }
    // Rótulo con el nombre
    el("rect", { x: fx - 2, y: GROUND - 52, width: w + 4, height: 12, fill: T.band, stroke: T.line, "stroke-width": 1.1 }, g);
    const plate = el("text", { x: fx + w / 2, y: GROUND - 43, "text-anchor": "middle", class: "plate" }, g);
    plate.textContent = name.toUpperCase();
    if (name.length > 26) {
      plate.setAttribute("textLength", w - 60);
      plate.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
    return { fx, n, bw };
  }

  // Corona escalonada con ranuras de neón (torre blanca)
  function crownSteps(zg, color) {
    const panes = [];
    for (const c of CROWN) {
      box(zg, c);
      const [fx, fy] = P(c.x0, c.yTop, c.z0);
      const w = c.x1 - c.x0;
      const sw = Math.min(10, w / (c.slots * 2));
      const gap = (w - c.slots * sw) / (c.slots + 1);
      for (let i = 0; i < c.slots; i++) {
        panes.push(recessed(zg, fx + gap + i * (sw + gap), fy + 7, sw, c.h - 14, GLASS, 3, T.line).pane);
      }
      const side = el("g", { transform: sideMatrix(c) }, zg);
      const d = c.z1 - c.z0;
      panes.push(el("rect", { x: d / 2 - 3, y: c.yTop + 7, width: 6, height: c.h - 14, stroke: T.line, "stroke-width": 0.6 }, side));
    }
    if (color) panes.forEach((p) => neonPane(p, color, { halo: false }));
    spire(zg, SPIRE.base);
    const top = CROWN[0];
    const [fx, fy] = P(top.x0, top.yTop, top.z0);
    return {
      box: { x0: fx, x1: fx + (top.x1 - top.x0) + (top.z1 - top.z0) * OB.x, y0: fy, y1: fy + top.h },
      focus: { x: fx + (top.x1 - top.x0) / 2, y: fy + top.h / 2 },
      ring: { x: fx - 6, y: fy - 6, width: top.x1 - top.x0 + 12, height: top.h + 12 },
      hit: { x: fx, y: P(0, SPIRE.tip, 60)[1], width: top.x1 - top.x0, height: top.yBot - SPIRE.tip },
    };
  }

  // Corona de arcos escalonados tipo Chrysler, extruida, con ventanas triangulares de neón
  function crownArches(zg, color) {
    const base = { x0: 250, x1: 350, z0: 40, z1: 80, yBot: LAST.yTop - CORNICE, yTop: LAST.yTop - CORNICE - 34 };
    box(zg, base);
    const [bx] = P(base.x0, base.yTop, base.z0);
    // En alzado, la base de la corona lleva estrías verticales, como un friso Art Deco
    if (ELEV) {
      let d = "";
      for (let x = base.x0 + 8; x < base.x1 - 4; x += 7) d += `M${x},${base.yTop + 5} V${base.yBot - 4} `;
      el("path", { d, stroke: T.cornice.top, "stroke-width": 1, opacity: 0.6, "pointer-events": "none" }, zg);
    }

    const CX = 300;
    const N = 5;
    const DEPTH = 26;
    const at = (i) => ({ w: 50 - i * 9, yb: base.yTop - i * 22, z: base.z0 + 4 + i * 4 });
    const arch = (w, yb) => `M${CX - w},${base.yTop} L${CX - w},${yb} A${w},${w} 0 0 1 ${CX + w},${yb} L${CX + w},${base.yTop} Z`;
    const shift = (z) => `translate(${(z * OB.x).toFixed(2)} ${(z * OB.y).toFixed(2)})`;

    // Orden: caras traseras (el grosor), aguja (a media profundidad, nace dentro de la corona)
    // y caras delanteras de atrás hacia delante, que tapan la base de la aguja
    for (let i = N - 1; i >= 0; i--) {
      const a = at(i);
      el("path", { d: arch(a.w, a.yb), transform: shift(a.z + DEPTH), fill: T.wall.side, stroke: T.line, "stroke-width": 1.1 }, zg);
    }
    const topArch = at(N - 1);
    spire(zg, topArch.yb, topArch.z + DEPTH / 2, topArch.w - 3);
    for (let i = N - 1; i >= 0; i--) {
      const a = at(i);
      el("path", { d: arch(a.w, a.yb), transform: shift(a.z), fill: "url(#gArch)", stroke: T.line, "stroke-width": 1.2 }, zg);
      const lights = el("g", { transform: shift(a.z) }, zg);
      const r = a.w - 6;
      const span = Math.PI - 0.5;
      const n = Math.max(2, Math.floor((span * r) / 9));
      for (let j = 0; j <= n; j++) {
        const ang = 0.25 + (span * j) / n;
        const px = CX + r * Math.cos(ang);
        const py = a.yb - r * Math.sin(ang);
        if (i > 0) {
          const prev = at(i - 1);
          if (Math.hypot(px - CX, py - prev.yb) < prev.w + 2) continue; // lo tapa el arco de delante
        }
        const da = 2.8 / r;
        const pt = (rr, aa) => `${(CX + rr * Math.cos(aa)).toFixed(1)},${(a.yb - rr * Math.sin(aa)).toFixed(1)}`;
        const tri = el("polygon", { points: `${pt(r + 4, ang)} ${pt(r - 3.5, ang - da)} ${pt(r - 3.5, ang + da)}`, fill: GLASS }, lights);
        if (color) neonPane(tri, color); // apagada (sin sección): vidrio oscuro
      }
    }

    const apex = topArch.yb - topArch.w;
    const [ax0] = P(CX - at(0).w, 0, at(0).z);
    // Contorno al pasar el ratón: sigue la silueta de toda la corona (arcos delanteros y traseros
    // y la base) a unos pasos de distancia, abierto por abajo
    const PAD = 7;
    const domes = [];
    for (let i = 0; i < N; i++) {
      const a = at(i);
      for (const z of [a.z, a.z + DEPTH]) domes.push({ cx: CX + z * OB.x, cy: a.yb + z * OB.y, r: a.w + PAD });
    }
    const [, boxTop] = P(base.x1, base.yTop, base.z1);
    const [boxRight] = P(base.x1, base.yTop, base.z1);
    const [, botL] = P(base.x0, base.yBot, base.z0);
    const [, botR] = P(base.x1, base.yBot, base.z1);
    const xL = Math.min(...domes.map((d) => d.cx - d.r));
    const xR = Math.max(boxRight + PAD, ...domes.map((d) => d.cx + d.r));
    const topAt = (x) => {
      let y = x >= bx - PAD && x <= boxRight + PAD ? boxTop - PAD : Infinity;
      for (const d of domes) if (Math.abs(x - d.cx) <= d.r) y = Math.min(y, d.cy - Math.sqrt(d.r * d.r - (x - d.cx) ** 2));
      return y;
    };
    const outline = [`M${xL.toFixed(1)},${botL.toFixed(1)}`];
    for (let x = xL; x < xR; x += 1) outline.push(`L${x.toFixed(1)},${topAt(x).toFixed(1)}`);
    outline.push(`L${xR.toFixed(1)},${topAt(xR - 0.01).toFixed(1)} L${xR.toFixed(1)},${botR.toFixed(1)}`);

    return {
      box: { x0: bx, x1: bx + 100 + (base.z1 - base.z0) * OB.x, y0: apex, y1: base.yBot },
      focus: { x: CX + at(0).z * OB.x, y: base.yTop - 30 + at(0).z * OB.y },
      ring: { class: "ring outline", d: outline.join(" ") },
      hit: { x: ax0, y: apex - 10, width: at(0).w * 2 + 10, height: base.yBot - apex + 10 },
    };
  }

  // La corona: de arcos (torre negra) o escalonada (torre blanca). color: el de su sección, o null
  // si no es una sección (apagada, solo de adorno)
  const drawCrown = (zg, color) => (T.crown === "arches" ? crownArches : crownSteps)(zg, color);

  // Aguja: tronco de pirámide con dos caras visibles, anillos y antena
  function spire(zg, baseY, zc = 60, half = 14) {
    const b = { x0: 300 - half, x1: 300 + half, z0: zc - 6, z1: zc + 6 };
    const tip = { x0: 299.3, x1: 300.7, z0: zc - 0.7, z1: zc + 0.7 };
    el("polygon", { points: pts(P(b.x1, baseY, b.z0), P(b.x1, baseY, b.z1), P(tip.x1, SPIRE.tip, tip.z1), P(tip.x1, SPIRE.tip, tip.z0)), fill: T.wall.side, stroke: T.line, "stroke-width": 1.1 }, zg);
    el("polygon", { points: pts(P(b.x0, baseY, b.z0), P(b.x1, baseY, b.z0), P(tip.x1, SPIRE.tip, tip.z0), P(tip.x0, SPIRE.tip, tip.z0)), fill: T.wall.front, stroke: T.line, "stroke-width": 1.1 }, zg);
    for (const k of [0.18, 0.4, 0.62]) {
      const y = baseY + (SPIRE.tip - baseY) * k;
      const lerp = (a, c) => a + (c - a) * k;
      box(zg, { x0: lerp(b.x0, tip.x0) - 2, x1: lerp(b.x1, tip.x1) + 2, z0: lerp(b.z0, tip.z0) - 1, z1: lerp(b.z1, tip.z1) + 1, yTop: y - 3, yBot: y }, T.cornice, 0.8);
    }
    const [ax, ay] = P(300, SPIRE.tip, zc);
    el("rect", { x: ax - 0.7, y: ay - 36, width: 1.4, height: 36, fill: INK }, zg);
    el("rect", { x: ax - 1.8, y: ay - 39, width: 3.6, height: 3.6, fill: INK }, zg);
    // La corriente de la entrada: un destello que baja por la antena y la aguja. Va antes que los
    // arcos delanteros de la corona, así que al llegar abajo se mete detrás de ellos
    const spark = el("circle", { cx: ax, cy: ay - 39, r: 1.8, class: "spire-spark" }, zg);
    // Baliza de aviso en la punta, como la de los rascacielos de verdad
    const beacon = el("circle", { cx: ax, cy: ay - 41.5, r: 2.2, class: "beacon" }, zg);
    BEACON = { beacon, spark, path: [[ax, ay - 39], [ax, ay], P(300, baseY, zc - 6)] };
  }

  // Una planta entera encendida en neón con el color de su sección, con su contorno y su zona de
  // clic. Las ventanas de la cara lateral se agrupan (dentro de esa cara) para que respondan con ella
  function lightRow(zg, row, z) {
    row.zone = z.id;
    // En su propio grupo: así la entrada puede apagarla y encenderla entera (con su halo, sus
    // reflejos y sus ventanas laterales) aunque vaya dentro de otra zona, como la corona
    const rg = el("g", { class: "title-row" }, zg);
    el("rect", { x: row.x0 - 5, y: row.y - 4, width: row.x1 - row.x0 + 10, height: row.h + 8, class: "ring" }, rg);
    row.front.forEach((w) => {
      w.g.style.visibility = "hidden";
      neonPane(recessed(rg, w.x, w.y, w.w, row.h, z.color, WIN_DEPTH, T.frame, WIN_OPTS).pane, z.color);
    });
    let sideLights = null;
    if (row.side.length) {
      sideLights = el("g", { class: "hotspot side-lights" }, row.side[0].parentNode);
      row.side.forEach((s) => sideLights.append(s));
    }
    row.side.forEach((s) => neonPane(s, z.color));
    const t = row.tier;
    const [fx] = P(t.x0, 0, t.z0);
    el("rect", { x: fx, y: row.y - 6, width: t.x1 - t.x0, height: FH + 2, class: "hit" }, rg);
    row.g = rg;
    return { side: row.side, sideLights };
  }

  // El cuerpo de una sección: sus plantas encendidas (z.floors, la de título)
  function frameBody(zg, rows, z) {
    const side = [];
    let sideLights = null;
    for (const f of z.floors) {
      const row = rows[f];
      if (!row) continue;
      const r = lightRow(zg, row, z);
      side.push(...r.side);
      sideLights = r.sideLights || sideLights;
    }
    return { side, sideLights };
  }

  // Zonas clicables: corona, plantas enteras encendidas y puerta
  function zones(g, list, rows, doorInfo, handlers) {
    const out = {};
    const layer = el("g", { class: "zones" }, g);
    for (const z of list) {
      const zg = el("g", { class: "hotspot zone", tabindex: 0, role: "button", "aria-label": z.label }, layer);
      let box;
      let side = []; // ventanas de la cara lateral (no cuelgan del grupo de la zona)
      let sideLights = null;
      let focus;

      if (z.type === "crown") {
        // Con arcos, el contorno sigue la silueta de la corona; si no, es un rectángulo
        const c = drawCrown(zg, z.color);
        const ring = el(c.ring.d ? "path" : "rect", { class: "ring" }, zg);
        zg.prepend(ring);
        CROWN_INFO = c;
        for (const k in c.ring) ring.setAttribute(k, c.ring[k]);
        el("rect", { ...c.hit, class: "hit" }, zg);
        box = c.box;
        focus = c.focus;
        // La corona tiene además su cuerpo (el último), enmarcado como los demás
        if (z.floors) ({ side, sideLights } = frameBody(zg, rows, z));
      } else if (z.type === "door") {
        const { fx, n, bw } = doorInfo;
        const x = fx + PIER + Math.floor(n / 2) * (bw + PIER);
        zg.classList.add("door");
        el("rect", { x: x - 4, y: GROUND - 44, width: bw + 8, height: 44, class: "ring" }, zg);
        // Luz que sale por la puerta abierta y cae sobre la acera, hacia el que mira
        // En alzado la acera no se ve en profundidad: la luz se abre hacia abajo, delante de la puerta
        const dx = -80 * OB.x;
        const dy = ELEV ? 34 : -80 * OB.y;
        const spread = ELEV ? 26 : 14;
        el("polygon", { points: pts([x, GROUND], [x + bw, GROUND], [x + bw + spread + dx, GROUND + dy], [x - spread + dx, GROUND + dy]), fill: poolFor(z.color), class: "door-pool" }, zg);
        const r = recessed(zg, x, GROUND - 40, bw, 40, z.color, 5, T.frame, { lintel: true });
        neonPane(r.pane, z.color);
        // Dos hojas de cristal correderas que se esconden en la pared al abrirse
        const px = x + r.rx;
        const pw = bw - r.rx;
        const ph = 40 + r.ry;
        el("rect", { x: px, y: GROUND - 40, width: pw, height: ph }, el("clipPath", { id: "doorway" }, DEFS));
        const leaves = el("g", { "clip-path": "url(#doorway)" }, r.g);
        for (const side of [0, 1]) {
          const lx = px + (side * pw) / 2;
          const leaf = el("g", { class: `leaf leaf-${side ? "r" : "l"}` }, leaves);
          el("rect", { x: lx, y: GROUND - 40, width: pw / 2, height: ph, fill: T.glass[0], "fill-opacity": 0.86, stroke: T.frame, "stroke-width": 0.9 }, leaf);
          const hx = side ? lx + 2.2 : lx + pw / 2 - 2.2; // tirador junto a la junta central
          el("line", { x1: hx, y1: GROUND - 25, x2: hx, y2: GROUND - 15, stroke: T.frame, "stroke-width": 1, "stroke-linecap": "round" }, leaf);
        }
        el("rect", { x: x - 16, y: GROUND - 50, width: bw + 32, height: 50, class: "hit" }, zg);
        box = { x0: fx, x1: fx + PODIUM.x1 - PODIUM.x0, y0: GROUND - 40, y1: GROUND };
        focus = { x: x + bw / 2, y: GROUND - 20 };
      } else {
        // Su cuerpo del edificio, con la planta de título (la última)
        const row = rows[z.floors[0]];
        if (!row) {
          zg.remove();
          continue;
        }
        ({ side, sideLights } = frameBody(zg, rows, z));
        const t = row.tier;
        const [fx] = P(t.x0, 0, t.z0);
        box = { x0: fx, x1: fx + (t.x1 - t.x0) + (t.z1 - t.z0) * OB.x, y0: row.y, y1: row.y + row.h };
        // Al parar en la sección, la cámara centra el cuerpo entero, de su primera planta al título
        const [bottom, top] = z.body ? [rows[z.body.first], rows[z.body.last]] : [row, row];
        focus = { x: (row.x0 + row.x1) / 2, y: (top.y + bottom.y + bottom.h) / 2 };
      }

      const target = { kind: "zone", id: z.id };
      const hot = (on, e = null) => {
        zg.classList.toggle("hot", on);
        sideLights?.classList.toggle("hot", on);
        handlers.hover(target, e, on);
      };
      zg.addEventListener("pointerenter", (e) => hot(true, e));
      zg.addEventListener("pointermove", (e) => handlers.move(e));
      zg.addEventListener("pointerleave", (e) => hot(false, e));
      zg.addEventListener("focus", () => hot(true));
      zg.addEventListener("blur", () => hot(false));
      zg.addEventListener("click", (e) => handlers.open(target, e, zg));
      zg.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlers.open(target, e, zg);
        }
      });
      out[z.id] = { g: zg, box, focus, hot, side, rows: [...zg.querySelectorAll(".title-row")] };
    }
    return out;
  }

  // Ventanas de cada elemento (estudio, proyecto, área de habilidades): la planta y el color
  // vienen dados; aquí solo se elige la ventana de esa planta
  function placeItems(g, list, rows, handlers) {
    const layer = el("g", { class: "projects-layer" }, g);
    const items = [];

    let prev = -9; // columna de la ventana anterior
    list.forEach((p, i) => {
      const floor = Math.min(TOP_FLOOR, Math.max(5, p.floor));
      const row = rows[floor];
      if (!row || row.zone || !row.front.length) return;
      // Cada una lejos de la columna de la anterior (a dos o más), para que dos plantas seguidas no
      // parezcan una sola luz alta
      const n = row.front.length;
      let col = Math.abs(hash(p.title)) % n;
      for (let k = 0; k < n && Math.abs(col - prev) < 2; k++) col = (col + 1) % n;
      prev = col;
      const w = row.front[col];
      w.g.style.visibility = "hidden";

      const color = p.color;
      const pg = el("g", { class: "hotspot pw", tabindex: 0, role: "button", "aria-label": `Planta ${floor}: ${p.title}` }, layer);
      el("rect", { x: w.x - 4, y: w.y - 4, width: w.w + 8, height: row.h + 8, class: "ring" }, pg);
      neonPane(recessed(pg, w.x, w.y, w.w, row.h, color, WIN_DEPTH, T.frame, WIN_OPTS).pane, color);
      el("rect", { x: w.cx - 15, y: w.cy - 15, width: 30, height: 30, class: "hit" }, pg);

      const item = { p, floor, g: pg, focus: { x: w.cx, y: w.cy }, index: i };
      const target = { kind: "project", item };
      pg.addEventListener("pointerenter", (e) => {
        pg.classList.add("hot");
        handlers.hover(target, e, true);
      });
      pg.addEventListener("pointermove", (e) => handlers.move(e));
      pg.addEventListener("pointerleave", (e) => {
        pg.classList.remove("hot");
        handlers.hover(target, e, false);
      });
      pg.addEventListener("click", (e) => handlers.open(target, e, pg));
      pg.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlers.open(target, e, pg);
        }
      });
      items.push(item);
    });
    return items;
  }

  function build(svg, data, handlers) {
    T = THEMES[data.theme] || THEMES.light;
    OB = data.view === "alzado" ? { x: 0, y: 0 } : OBLIQUE;
    ELEV = data.view === "alzado";
    svg.replaceChildren();
    svg.classList.toggle("dark", !!T.dark);
    defs(svg);
    const g = el("g", {}, svg);

    // Sombra difusa de la base (en alzado, una franja a ras de suelo)
    el("polygon", {
      points: ELEV ? pts([112, GROUND - 2], [488, GROUND - 2], [488, GROUND + 7], [112, GROUND + 7]) : pts(P(110, GROUND + 3, -8), P(490, GROUND + 3, -8), P(490, GROUND, PODIUM.z1 + 8), P(110, GROUND, PODIUM.z1 + 8)),
      fill: "#000",
      opacity: 0.1,
      filter: "url(#mSoft)",
    }, g);

    const doorInfo = podium(g, data.name);
    cornice(g, PODIUM);
    const roofs = [PODIUM, ...TIERS];
    const above = (i) => TIERS[i] || CROWN[0];
    const tank = (i) => i === 1; // depósito de agua en la azotea del primer cuerpo
    rooftop(g, PODIUM, above(0), tank(0), "back");
    const rows = {};
    TIERS.forEach((t, i) => {
      box(g, t);
      facade(g, t, rows);
      rooftop(g, roofs[i], t, tank(i), "front");
      cornice(g, t);
      rooftop(g, t, above(i + 1), tank(i + 1), "back");
    });

    CROWN_INFO = null;
    const zoneMap = zones(g, data.zones, rows, doorInfo, handlers);
    // Sin sección en la corona, se dibuja igual, apagada (solo de adorno)
    if (!CROWN_INFO) CROWN_INFO = drawCrown(el("g", { class: "crown-deco" }, g), null);
    const last = roofs.length - 1;
    rooftop(g, roofs[last], above(last), tank(last), "front");
    const items = placeItems(g, data.items, rows, handlers);
    return { items, zones: zoneMap, crown: CROWN_INFO, beacon: BEACON };
  }

  // Planta en una coordenada Y del SVG: número, "PH" (corona) o "L" (vestíbulo)
  function floorAt(y) {
    if (y < LAST.yTop) return "PH";
    if (y >= PODIUM.yTop) return "L";
    for (const t of TIERS) {
      if (y >= t.yTop - CORNICE && y < t.yBot) {
        return Math.min(t.firstFloor + t.floors - 1, Math.max(t.firstFloor, t.firstFloor + Math.floor((t.yBot - y) / FH)));
      }
    }
    return "L";
  }

  // Suelo blanco con charcos planos
  // clear: [x0, x1, y0, y1], un hueco sin charcos ni salpicaduras (donde se queda la leyenda)
  function ground(svg, W, H, { base, avoid, clear }) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.style.width = `${W}px`;
    svg.style.height = `${H}px`;
    const r = rng(5);

    const inClear = (x, y, rx) => clear && x + rx > clear[0] && x - rx < clear[1] && y > clear[2] && y < clear[3];
    // Elipses horizontales, todas con la misma proporción
    const FLAT = 0.16;
    const count = Math.round(W / 60);
    for (let i = 0; i < count; i++) {
      const behind = r() < 0.25;
      const x = r() * W;
      const y = behind ? 6 + r() * (base - 12) : base + 16 + r() * (H - base - 34);
      if (behind && x > avoid[0] && x < avoid[1]) continue;
      const rx = 12 + r() ** 1.6 * (behind ? 30 : 64);
      if (inClear(x, y, rx)) continue;
      const g = el("g", { class: "puddle", transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, svg);
      el("ellipse", { cx: 0, cy: 0, rx: rx.toFixed(1), ry: (rx * FLAT).toFixed(1), fill: INK }, g);
      const blobs = Math.floor(r() * 3);
      for (let b = 0; b < blobs; b++) {
        const brx = rx * (0.4 + r() * 0.35);
        el("ellipse", {
          cx: ((r() - 0.5) * rx * 1.3).toFixed(1),
          cy: ((r() - 0.5) * rx * FLAT * 0.6).toFixed(1),
          rx: brx.toFixed(1),
          ry: (brx * FLAT).toFixed(1),
          fill: INK,
        }, g);
      }
      const ripples = rx > 34 ? 2 : 1;
      for (let j = 0; j < ripples; j++) {
        const rr = rx * (0.25 + r() * 0.2);
        el("ellipse", {
          cx: ((r() - 0.5) * rx * 0.8).toFixed(1),
          cy: 0,
          rx: rr.toFixed(1),
          ry: (rr * FLAT).toFixed(1),
          class: "ripple",
          style: `animation-delay:${(r() * 4).toFixed(2)}s;animation-duration:${(2.4 + r() * 2.4).toFixed(2)}s`,
        }, g);
      }
    }

    // Gotas que salpican el suelo seco
    const splashes = Math.round(W / 45);
    for (let i = 0; i < splashes; i++) {
      const [sx, sy] = [r() * W, base + 10 + r() * (H - base - 20)];
      if (inClear(sx, sy, 6)) continue;
      el("ellipse", {
        cx: sx.toFixed(1),
        cy: sy.toFixed(1),
        rx: 6,
        ry: 6 * FLAT,
        class: "splash",
        style: `animation-delay:${(r() * 5).toFixed(2)}s;animation-duration:${(2 + r() * 3).toFixed(2)}s`,
      }, svg);
    }
  }

  // Cuerpos del edificio, de abajo arriba: su primera y su última planta
  const BODIES = TIERS.map((t) => ({ first: t.firstFloor, last: t.firstFloor + t.floors - 1 }));

  return { build, floorAt, ground, TOP_FLOOR, BODIES, GROUND, BELOW, HORIZON, VIEW_HEIGHT: GROUND };
})();
