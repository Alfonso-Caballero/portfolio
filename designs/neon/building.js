/*
 * Rascacielos y ciudad de fondo, generados en SVG.
 * No hace falta tocar este archivo para cambiar contenido: usa js/data.js.
 */
const Building = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const CX = 300;
  const GROUND = 1500;
  const REFLECT = 170; // reflejo sobre el asfalto mojado
  const BASE_TOP = 1380;
  const BASE_FLOORS = 3;
  const FH = 20; // altura de una planta
  const LEDGE = 8;
  const ARCHES = 5;

  // Cuerpos del edificio, de abajo arriba (retranqueos)
  const TIERS = [
    { x0: 110, x1: 490, floors: 16 },
    { x0: 150, x1: 450, floors: 16 },
    { x0: 190, x1: 410, floors: 12 },
    { x0: 225, x1: 375, floors: 6 },
  ];
  let yCursor = BASE_TOP;
  let floorCursor = BASE_FLOORS + 1;
  for (const t of TIERS) {
    t.yBot = yCursor;
    t.yTop = yCursor - LEDGE - t.floors * FH;
    t.firstFloor = floorCursor;
    t.xs = t.x0 + (t.x1 - t.x0) * 0.72; // arista entre fachada y lateral
    yCursor = t.yTop;
    floorCursor += t.floors;
  }
  const CROWN_BASE = yCursor;
  const TOP_FLOOR = floorCursor - 1;

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  // Aleatorio con semilla: el edificio y la ciudad se ven igual en cada visita
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

  function gradient(defs, type, id, stops, attrs = {}) {
    const g = el(type, { id, ...attrs }, defs);
    stops.forEach(([offset, color, opacity = 1]) =>
      el("stop", { offset, "stop-color": color, "stop-opacity": opacity }, g)
    );
  }

  function blurFilter(defs, id, std, merge) {
    const f = el("filter", { id, x: "-100%", y: "-100%", width: "300%", height: "300%" }, defs);
    el("feGaussianBlur", { stdDeviation: std, result: "b" }, f);
    if (merge) {
      const m = el("feMerge", {}, f);
      el("feMergeNode", { in: "b" }, m);
      el("feMergeNode", { in: "SourceGraphic" }, m);
    }
  }

  function defs(svg) {
    const d = el("defs", {}, svg);
    const V = { x1: 0, y1: 0, x2: 0, y2: 1 };
    const H = { x1: 0, y1: 0, x2: 1, y2: 0 };
    gradient(d, "linearGradient", "gFront", [[0, "#182033"], [0.5, "#0f1421"], [1, "#0b0e18"]], V);
    gradient(d, "linearGradient", "gSide", [[0, "#0b0e18"], [1, "#06080e"]], V);
    gradient(d, "linearGradient", "gSheen", [[0, "#ffffff", 0.07], [0.4, "#ffffff", 0], [1, "#ffffff", 0]], { x1: 0, y1: 0, x2: 1, y2: 0.3 });
    gradient(d, "linearGradient", "gArch", [[0, "#070910"], [0.42, "#1d2539"], [0.58, "#141a2b"], [1, "#06080e"]], H);
    gradient(d, "linearGradient", "gNeon", [[0, "#46d9ff"], [0.5, "#8f7bff"], [1, "#ff4fa6"]], { x1: 225, y1: 0, x2: 375, y2: 0, gradientUnits: "userSpaceOnUse" });
    gradient(d, "linearGradient", "gSpire", [[0, "#ffffff"], [0.45, "#a6ecff"], [1, "#25324d"]], V);
    gradient(d, "linearGradient", "gStore", [[0, "#fff4de", 0.6], [1, "#ffbf80", 0.32]], V);
    gradient(d, "linearGradient", "gDoor", [[0, "#f4fdff"], [1, "#67deff"]], V);
    gradient(d, "radialGradient", "gHalo", [[0, "#ff4fa6", 0.8], [1, "#ff4fa6", 0]]);
    gradient(d, "radialGradient", "gCrownGlow", [[0, "#7d6bff", 0.3], [0.5, "#46d9ff", 0.08], [1, "#46d9ff", 0]]);
    gradient(d, "radialGradient", "gSpill", [[0, "#c6f1ff", 0.45], [1, "#c6f1ff", 0]]);
    gradient(d, "linearGradient", "gReflect", [[0, "#fff", 0.32], [1, "#fff", 0]], { x1: 0, y1: GROUND, x2: 0, y2: GROUND + REFLECT, gradientUnits: "userSpaceOnUse" });
    const mask = el("mask", { id: "mReflect", maskUnits: "userSpaceOnUse", x: -200, y: GROUND, width: 1000, height: REFLECT }, d);
    el("rect", { x: -200, y: GROUND, width: 1000, height: REFLECT, fill: "url(#gReflect)" }, mask);
    blurFilter(d, "fGlow", 1.8, true);
    blurFilter(d, "fBloom", 9, false);
  }

  // Corona de arcos escalonados (estilo Chrysler) perfilada en neón
  function crown(art) {
    const g = el("g", { class: "crown" }, art);
    el("ellipse", { cx: CX, cy: CROWN_BASE - 90, rx: 220, ry: 250, fill: "url(#gCrownGlow)", class: "crown-glow" }, g);

    const archW = (i) => 75 - i * 12;
    const archY = (i) => CROWN_BASE - i * 26;
    const topArch = archY(ARCHES - 1) - archW(ARCHES - 1);

    el("rect", { x: CX - 0.7, y: 18, width: 1.4, height: 30, fill: "#a6ecff", opacity: 0.7 }, g);
    el("polygon", { points: `${CX - 6},${topArch + 14} ${CX},44 ${CX + 6},${topArch + 14}`, fill: "url(#gSpire)" }, g);
    [0.3, 0.55, 0.78].forEach((t) => {
      const y = 44 + (topArch + 14 - 44) * t;
      const hw = 6 * t + 1.4;
      el("rect", { x: CX - hw, y, width: hw * 2, height: 1.6, fill: "#c9f5ff", opacity: 0.85 }, g);
    });
    el("circle", { cx: CX, cy: 17, r: 2.6, class: "beacon" }, g);

    // Del arco más pequeño (al fondo) al más grande (delante)
    for (let i = ARCHES - 1; i >= 0; i--) {
      const w = archW(i);
      const yb = archY(i);
      const d = `M${CX - w},${CROWN_BASE} L${CX - w},${yb} A${w},${w} 0 0 1 ${CX + w},${yb} L${CX + w},${CROWN_BASE} Z`;
      el("path", { d, fill: "url(#gArch)" }, g);
      el("path", { d, fill: "none", stroke: "url(#gNeon)", "stroke-width": 1.3, class: "arch-line", filter: "url(#fGlow)" }, g);

      const lights = el("g", { class: "crown-lights", filter: "url(#fGlow)" }, g);
      const r = w - 7;
      const span = Math.PI - 0.44;
      const n = Math.max(2, Math.floor((span * r) / 11));
      for (let j = 0; j <= n; j++) {
        const a = 0.22 + (span * j) / n;
        const px = CX + r * Math.cos(a);
        const py = yb - r * Math.sin(a);
        // Omitir los triángulos que tapará el arco siguiente
        if (i > 0 && Math.hypot(px - CX, py - archY(i - 1)) < archW(i - 1) + 3) continue;
        const da = 3.2 / r;
        const pt = (rr, aa) => `${(CX + rr * Math.cos(aa)).toFixed(1)},${(yb - rr * Math.sin(aa)).toFixed(1)}`;
        el("polygon", { points: `${pt(r + 5, a)} ${pt(r - 4, a - da)} ${pt(r - 4, a + da)}` }, lights);
      }
    }
    return g;
  }

  function tier(art, t, windows) {
    const g = el("g", { class: "tier" }, art);
    const h = t.yBot - t.yTop;
    el("rect", { x: t.x0, y: t.yTop, width: t.xs - t.x0, height: h, fill: "url(#gFront)" }, g);
    el("rect", { x: t.xs, y: t.yTop, width: t.x1 - t.xs, height: h, fill: "url(#gSide)" }, g);

    const faces = [
      { a: t.x0, b: t.xs, pitch: 20, bay: 14, win: 9, side: false },
      { a: t.xs, b: t.x1, pitch: 13, bay: 9, win: 6, side: true },
    ];
    for (const fc of faces) {
      const n = Math.floor((fc.b - fc.a - 14 + (fc.pitch - fc.bay)) / fc.pitch);
      const total = n * fc.pitch - (fc.pitch - fc.bay);
      const start = fc.a + (fc.b - fc.a - total) / 2;
      for (let c = 0; c < n; c++) {
        const bx = start + c * fc.pitch;
        el("rect", { x: bx, y: t.yTop + LEDGE + 2, width: fc.bay, height: h - LEDGE - 2, fill: fc.side ? "#06080e" : "#0a0d17" }, g);
        for (let k = 0; k < t.floors; k++) {
          const wy = t.yBot - (k + 1) * FH + 5;
          const node = el("rect", {
            x: bx + (fc.bay - fc.win) / 2,
            y: wy,
            width: fc.win,
            height: 12,
            class: fc.side ? "w s" : "w",
          }, g);
          windows.push({ node, floor: t.firstFloor + k, side: fc.side, tier: t, x: bx + fc.bay / 2, y: wy + 6, w: fc.win });
        }
      }
    }

    el("rect", { x: t.x0, y: t.yTop, width: t.xs - t.x0, height: h, fill: "url(#gSheen)", "pointer-events": "none" }, g);
    // Aristas con tira LED
    el("rect", { x: t.x0, y: t.yTop, width: 1, height: h, class: "edge-led" }, g);
    el("rect", { x: t.xs - 0.5, y: t.yTop, width: 1, height: h, fill: "#d6e6ff", opacity: 0.16 }, g);
    // Cornisa con neón
    el("rect", { x: t.x0 - 3, y: t.yTop, width: t.x1 - t.x0 + 6, height: 4, fill: "#151b2b" }, g);
    el("rect", { x: t.x0 - 3, y: t.yTop, width: t.x1 - t.x0 + 6, height: 1.2, class: "neon-line", filter: "url(#fGlow)" }, g);
    // Balizas de aviación en las esquinas
    el("circle", { cx: t.x0 + 2, cy: t.yTop - 3, r: 1.8, class: "avl" }, g);
    el("circle", { cx: t.x1 - 2, cy: t.yTop - 3, r: 1.8, class: "avl" }, g);
  }

  function base(art, name) {
    const g = el("g", { class: "base" }, art);
    el("rect", { x: 70, y: BASE_TOP, width: 460, height: GROUND - BASE_TOP, fill: "#0a0d16" }, g);
    el("rect", { x: 66, y: BASE_TOP - 2, width: 468, height: 3, fill: "#1a2132" }, g);
    el("rect", { x: 66, y: BASE_TOP - 2, width: 468, height: 1.2, class: "neon-line", filter: "url(#fGlow)" }, g);

    const sign = el("text", { x: CX, y: BASE_TOP + 22, "text-anchor": "middle", class: "sign", filter: "url(#fGlow)" }, g);
    sign.textContent = name.toUpperCase();
    if (name.length > 22) {
      sign.setAttribute("textLength", 300);
      sign.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }

    // Vestíbulo acristalado (es la zona de contacto)
    const door = el("g", { class: "door" }, g);
    el("ellipse", { cx: CX, cy: GROUND, rx: 190, ry: 22, fill: "url(#gSpill)", class: "spill" }, door);
    el("rect", { x: 82, y: 1412, width: 436, height: 82, fill: "url(#gStore)", class: "store" }, door);
    let mullions = "M82,1440 H518";
    for (let x = 82; x <= 518; x += 24.2) mullions += ` M${x.toFixed(1)},1412 V1494`;
    el("path", { d: mullions, stroke: "#0a0d16", "stroke-width": 2.2, fill: "none" }, door);
    el("rect", { x: 274, y: 1436, width: 52, height: 64, fill: "#0a0d16" }, door);
    el("rect", { x: 278, y: 1440, width: 44, height: 60, fill: "url(#gDoor)", class: "door-glass" }, door);
    el("path", { d: "M300,1440 V1500", stroke: "#0a0d16", "stroke-width": 1.4 }, door);
    el("rect", { x: 260, y: 1431, width: 80, height: 2.4, class: "canopy", filter: "url(#fGlow)" }, door);
    el("rect", { x: 266, y: 1496, width: 68, height: 4, fill: "#1a2132" }, door);

    // Farolas
    const lamp = (x, dir) => {
      el("circle", { cx: x + dir * 10, cy: 1424, r: 30, fill: "url(#gSpill)" }, g);
      el("rect", { x: x - 1.2, y: 1420, width: 2.4, height: 80, fill: "#141a28" }, g);
      el("rect", { x: dir > 0 ? x : x - 16, y: 1420, width: 16, height: 2, fill: "#141a28" }, g);
      el("rect", { x: dir > 0 ? x + 8 : x - 16, y: 1422, width: 8, height: 1.6, fill: "#e6f9ff", filter: "url(#fGlow)" }, g);
    };
    lamp(36, 1);
    lamp(564, -1);
    return door;
  }

  // Zonas clicables: corona, plantas iluminadas y vestíbulo
  function zones(art, list, windows, crownG, doorG, handlers) {
    const layer = el("g", { class: "zones" }, art);
    const out = {};
    for (const z of list) {
      let g;
      let box;
      let focus;
      let zw = [];
      if (z.type === "crown") {
        g = crownG;
        box = { x0: 225, x1: 375, y0: 210, y1: CROWN_BASE };
        focus = { x: CX, y: CROWN_BASE - 36 };
      } else if (z.type === "door") {
        g = doorG;
        box = { x0: 70, x1: 530, y0: 1412, y1: 1494 };
        focus = { x: CX, y: 1470 };
      } else {
        const [a, b] = z.floors;
        zw = windows.filter((w) => w.floor >= a && w.floor <= b);
        if (!zw.length) continue;
        const t = zw[0].tier;
        const y0 = t.yBot - (b - t.firstFloor + 1) * FH + 2;
        const y1 = t.yBot - (a - t.firstFloor) * FH + 1;
        g = el("g", { class: "zone" }, layer);
        el("rect", { x: t.x0 - 20, y: y0 - 10, width: t.x1 - t.x0 + 40, height: y1 - y0 + 20, class: "zglow", filter: "url(#fBloom)" }, g);
        el("rect", { x: t.x0 - 3, y: y0 - 1.5, width: t.x1 - t.x0 + 6, height: 1.2, class: "zled", filter: "url(#fGlow)" }, g);
        el("rect", { x: t.x0 - 3, y: y1 + 0.5, width: t.x1 - t.x0 + 6, height: 1.2, class: "zled", filter: "url(#fGlow)" }, g);
        el("rect", { x: t.x0, y: y0, width: t.x1 - t.x0, height: y1 - y0, class: "zhit" }, g);
        zw.forEach((w) => {
          w.zone = z.id;
          w.node.classList.add("zw");
        });
        box = { x0: t.x0, x1: t.x1, y0, y1 };
        focus = { x: (t.x0 + t.xs) / 2, y: (y0 + y1) / 2 };
      }

      g.classList.add("hotspot");
      g.setAttribute("tabindex", 0);
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", z.label);
      const target = { kind: "zone", id: z.id };
      const hot = (on) => {
        g.classList.toggle("hot", on);
        zw.forEach((w) => w.node.classList.toggle("hot", on));
        handlers.hover(target, null, on);
      };
      g.addEventListener("pointerenter", () => hot(true));
      g.addEventListener("pointerleave", () => hot(false));
      g.addEventListener("focus", () => hot(true));
      g.addEventListener("blur", () => hot(false));
      g.addEventListener("click", (e) => handlers.open(target, e, g));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlers.open(target, e, g);
        }
      });
      out[z.id] = { g, box, focus, hot };
    }
    return out;
  }

  // Ventanas-proyecto (neón magenta)
  function placeProjects(art, projects, windows, handlers) {
    const layer = el("g", { class: "projects-layer" }, art);
    const zoneFloors = new Set(windows.filter((w) => w.zone).map((w) => w.floor));
    const used = new Set();
    const items = [];

    projects.forEach((p, i) => {
      const fallback = TOP_FLOOR - Math.round(((i + 0.5) * (TOP_FLOOR - BASE_FLOORS - 1)) / projects.length);
      let floor = Math.min(TOP_FLOOR, Math.max(BASE_FLOORS + 1, Math.round(p.floor) || fallback));
      while (zoneFloors.has(floor)) floor = floor < TOP_FLOOR ? floor + 1 : floor - 1;
      let cands = windows.filter((w) => w.floor === floor && !w.side && !used.has(w));
      if (!cands.length) cands = windows.filter((w) => w.floor === floor && !used.has(w));
      if (!cands.length) return;
      const w = cands[Math.abs(hash(p.title)) % cands.length];
      used.add(w);
      w.project = true;
      w.node.style.visibility = "hidden";

      const g = el("g", {
        class: "pw",
        tabindex: 0,
        role: "button",
        "aria-label": `Planta ${floor}: ${p.title}`,
      }, layer);
      el("circle", { cx: w.x, cy: w.y, r: 26, class: "pw-halo", fill: "url(#gHalo)" }, g);
      el("rect", { x: w.x - w.w / 2 - 4, y: w.y - 10, width: w.w + 8, height: 20, rx: 2, class: "pw-ring" }, g);
      el("rect", { x: w.x - w.w / 2, y: w.y - 6, width: w.w, height: 12, class: "pw-win", filter: "url(#fGlow)" }, g);
      el("rect", { x: w.x - 14, y: w.y - 14, width: 28, height: 28, class: "pw-hit" }, g);

      const item = { p, floor, g, focus: { x: w.x, y: w.y }, index: i };
      const target = { kind: "project", item };
      g.addEventListener("pointerenter", (e) => handlers.hover(target, e, true));
      g.addEventListener("pointermove", (e) => handlers.move(e));
      g.addEventListener("pointerleave", (e) => handlers.hover(target, e, false));
      g.addEventListener("click", (e) => handlers.open(target, e, g));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlers.open(target, e, g);
        }
      });
      items.push(item);
    });
    return items;
  }

  // Luces de oficinas que se encienden y apagan
  function ambient(windows, animate) {
    const r = rng(1931);
    const pool = windows.filter((w) => !w.project && !w.zone);
    const TYPES = [["warm", 0.5], ["cool", 0.3], ["dim", 0.14], ["screen", 0.06]];
    const pick = (x) => {
      let acc = 0;
      for (const [t, p] of TYPES) if (x < (acc += p)) return t;
      return "warm";
    };
    const lit = new Set();
    const light = (w, type) => {
      w.type = type;
      w.node.classList.add("on", type);
      lit.add(w);
    };
    const dark = (w) => {
      w.node.classList.remove("on", w.type);
      lit.delete(w);
    };

    pool.forEach((w) => {
      if (r() < (w.side ? 0.08 : 0.13)) light(w, pick(r()));
    });

    if (!animate) return;
    setInterval(() => {
      if (document.hidden) return;
      if (Math.random() < 0.5 && lit.size) {
        const arr = [...lit];
        dark(arr[Math.floor(Math.random() * arr.length)]);
      } else {
        const w = pool[Math.floor(Math.random() * pool.length)];
        if (!lit.has(w)) light(w, pick(Math.random()));
      }
    }, 700);
  }

  function build(svg, data, handlers, { animate = true } = {}) {
    svg.replaceChildren();
    defs(svg);
    const windows = [];
    const art = el("g", { id: "towerArt" }, svg);
    const crownG = crown(art);
    for (let i = TIERS.length - 1; i >= 0; i--) tier(art, TIERS[i], windows);
    const doorG = base(art, data.name);
    const zoneMap = zones(art, data.zones, windows, crownG, doorG, handlers);
    const items = placeProjects(art, data.projects, windows, handlers);
    ambient(windows, animate);

    // Reflejo en el suelo mojado
    const refl = el("g", { class: "reflection", mask: "url(#mReflect)", "aria-hidden": "true" }, svg);
    el("use", { href: "#towerArt", transform: `translate(0 ${GROUND * 2}) scale(1 -1)` }, refl);
    let ripples = "";
    for (let y = GROUND + 3; y < GROUND + REFLECT; y += 4.5) ripples += `M-200,${y.toFixed(1)} H800 `;
    el("path", { d: ripples, stroke: "#04050a", "stroke-width": 1.3, opacity: 0.55, fill: "none" }, refl);

    return { projects: items, zones: zoneMap };
  }

  // Planta en una coordenada Y del SVG: número, "PH" (ático) o "L" (vestíbulo)
  function floorAt(y) {
    if (y < CROWN_BASE) return "PH";
    if (y >= BASE_TOP) return "L";
    for (const t of TIERS) {
      if (y >= t.yTop && y < t.yBot) {
        const k = Math.floor((t.yBot - y) / FH);
        return Math.min(t.firstFloor + t.floors - 1, t.firstFloor + k);
      }
    }
    return "L";
  }

  // Capas de ciudad: "stars", "far" (lejana) y "mid" (cercana, con neones)
  function skyline(svg, kind, W, H, ground, Hv) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.style.width = `${W}px`;
    svg.style.height = `${H}px`;
    const r = rng(kind === "far" ? 42 : kind === "mid" ? 77 : 7);

    if (kind === "stars") {
      const count = Math.round((W * H) / 7000);
      for (let i = 0; i < count; i++) {
        el("circle", {
          cx: (r() * W).toFixed(1),
          cy: (r() * H * 0.75).toFixed(1),
          r: (r() ** 3 * 1.2 + 0.3).toFixed(2),
          opacity: (0.2 + r() * 0.6).toFixed(2),
          class: r() < 0.2 ? "star tw" : "star",
          style: `animation-delay:${(r() * 6).toFixed(1)}s`,
        }, svg);
      }
      return;
    }

    const d = el("defs", {}, svg);
    const far = kind === "far";
    if (far) {
      gradient(d, "linearGradient", "gHazeFar", [[0, "#b03cff", 0], [0.7, "#ff4fa6", 0.1], [1, "#ff4fa6", 0.22]], { x1: 0, y1: 0, x2: 0, y2: 1 });
    } else {
      blurFilter(d, "fNeonMid", 3, true);
    }

    const NEON = ["#ff4fa6", "#46d9ff", "#8f7bff", "#ff4fa6", "#46d9ff"];
    const body = far ? "#0a0e1b" : "#05070d";
    let x = -20;
    while (x < W) {
      const bw = far ? 50 + r() * 100 : 60 + r() * 130;
      const bh = Hv * (far ? 0.25 + r() * 0.55 : 0.08 + r() * 0.32);
      const top = ground - bh;
      el("rect", { x: x.toFixed(1), y: top.toFixed(1), width: bw.toFixed(1), height: (bh + 2).toFixed(1), fill: body }, svg);

      if (far && r() < 0.35) {
        el("rect", { x: (x + bw * 0.22).toFixed(1), y: (top - 24).toFixed(1), width: (bw * 0.56).toFixed(1), height: 24, fill: body }, svg);
        if (r() < 0.7) {
          el("rect", { x: (x + bw / 2 - 1).toFixed(1), y: (top - 78).toFixed(1), width: 2, height: 54, fill: body }, svg);
          el("circle", { cx: (x + bw / 2).toFixed(1), cy: (top - 80).toFixed(1), r: 1.8, class: "avl" }, svg);
        }
      }
      if (!far && r() < 0.28) {
        // Depósito de agua neoyorquino
        const cx = x + bw * (0.25 + r() * 0.5);
        el("path", { d: `M${cx - 8},${top} L${cx - 6},${top - 10} M${cx + 8},${top} L${cx + 6},${top - 10}`, stroke: body, "stroke-width": 1.6, fill: "none" }, svg);
        el("rect", { x: cx - 9, y: top - 27, width: 18, height: 17, rx: 2, fill: body }, svg);
        el("polygon", { points: `${cx - 10.5},${top - 26} ${cx},${top - 36} ${cx + 10.5},${top - 26}`, fill: body }, svg);
      }

      const cell = far ? [7, 10, 2.2, 3.2] : [11, 14, 3, 4.5];
      const p = far ? 0.05 : 0.07;
      for (let wy = top + 12; wy < ground - 12; wy += cell[1]) {
        for (let wx = x + 6; wx < x + bw - 6; wx += cell[0]) {
          if (r() < p) {
            el("rect", {
              x: wx.toFixed(1),
              y: wy.toFixed(1),
              width: cell[2],
              height: cell[3],
              fill: r() < 0.6 ? "#cfe4ff" : "#ffd9a8",
              opacity: (0.15 + r() * (far ? 0.35 : 0.5)).toFixed(2),
            }, svg);
          }
        }
      }

      if (!far && r() < 0.4) {
        // Letrero de neón
        const color = NEON[Math.floor(r() * NEON.length)];
        const vertical = r() < 0.6;
        const nx = x + 8 + r() * (bw - 30);
        const ny = top + 16 + r() * Math.max(10, bh * 0.4);
        el("rect", {
          x: nx.toFixed(1),
          y: ny.toFixed(1),
          width: vertical ? 4 : 26 + r() * 20,
          height: vertical ? 30 + r() * 50 : 6,
          rx: 1.5,
          fill: color,
          opacity: 0.85,
          filter: "url(#fNeonMid)",
          class: r() < 0.3 ? "neon flicker" : "neon",
        }, svg);
      }
      x += bw + r() * 8 - 2;
    }

    if (far) el("rect", { x: 0, y: ground - Hv * 0.7, width: W, height: Hv * 0.7 + 4, fill: "url(#gHazeFar)" }, svg);
  }

  return { build, floorAt, skyline, TOP_FLOOR, GROUND, REFLECT, VIEW_HEIGHT: GROUND + REFLECT };
})();
